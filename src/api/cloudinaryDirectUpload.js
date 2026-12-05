import { apiOrigin } from "./client";

async function getVideoUploadSignature() {
  const res = await fetch(`${apiOrigin}/api/fire-mock-drill/upload-signature`);
  if (!res.ok) throw new Error("Could not prepare video upload");
  return res.json();
}

async function getUploadSignature(account, resourceType) {
  const res = await fetch(`${apiOrigin}/api/media/upload-signature`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ account, resourceType }),
  });
  if (!res.ok) throw new Error("Could not prepare upload");
  return res.json();
}

async function attemptUploadFileDirect(file, account, resourceType) {
  // Fetches a fresh signature every attempt (not reused across retries) —
  // Cloudinary signatures are timestamp-bound and a stale one from a first
  // attempt could itself be why a retry fails.
  const { signature, timestamp, apiKey, cloudName, folder, transformation } = await getUploadSignature(
    account,
    resourceType
  );

  const form = new FormData();
  form.append("file", file);
  form.append("api_key", apiKey);
  form.append("timestamp", timestamp);
  form.append("signature", signature);
  form.append("folder", folder);
  if (transformation) form.append("transformation", transformation);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`, {
    method: "POST",
    body: form,
  });
  if (!res.ok) throw new Error("Upload failed");
  const data = await res.json();
  return data.secure_url;
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const RETRY_DELAYS_MS = [800, 1600];

// General-purpose version of uploadVideoDirect below — straight to
// Cloudinary from the browser, so a multi-photo submission (patrol
// checkpoints, club checklists) never has to relay large payloads through a
// serverless function's execution-time limit. `account` picks which
// Cloudinary credentials/folder to use ("main" or "housekeeping");
// `resourceType` is "image" (default), "video", or "raw".
//
// Retries up to twice (3 attempts total) with a short growing delay — a
// multi-photo form (e.g. Head Office's 12-checkpoint Lobby form) uploads
// every photo concurrently via Promise.all/allSettled, which is
// all-or-nothing per photo: without retries, one transient network/
// Cloudinary blip fails that photo even though a moment later it would
// have gone through fine.
export async function uploadFileDirect(file, { account = "main", resourceType = "image" } = {}) {
  let lastError;
  for (let attempt = 0; attempt <= RETRY_DELAYS_MS.length; attempt += 1) {
    try {
      return await attemptUploadFileDirect(file, account, resourceType);
    } catch (err) {
      lastError = err;
      if (attempt < RETRY_DELAYS_MS.length) await delay(RETRY_DELAYS_MS[attempt]);
    }
  }
  throw lastError;
}

// Uploads a video straight from the browser to Cloudinary using a
// server-issued signature, instead of relaying the file through our own
// server first — halves the transfer time and avoids tying up server
// bandwidth for large files.
export async function uploadVideoDirect(file, onProgress) {
  const { signature, timestamp, apiKey, cloudName, folder } = await getVideoUploadSignature();

  const form = new FormData();
  form.append("file", file);
  form.append("api_key", apiKey);
  form.append("timestamp", timestamp);
  form.append("signature", signature);
  form.append("folder", folder);

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `https://api.cloudinary.com/v1_1/${cloudName}/video/upload`);
    xhr.upload.onprogress = (e) => {
      if (onProgress && e.lengthComputable) onProgress(e.loaded / e.total);
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(JSON.parse(xhr.responseText).secure_url);
      } else {
        reject(new Error("Video upload failed"));
      }
    };
    xhr.onerror = () => reject(new Error("Video upload failed"));
    xhr.send(form);
  });
}
