import React, { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { ClipboardList, CheckCircle2, RefreshCw } from "lucide-react";
import CameraCapture from "../../components/CameraCapture";
import ThemedSelect from "../../components/ThemedSelect";
import { createHeadOfficeSubmission, reportHeadOfficeFailure } from "../../api/headOffice";
import { uploadFileDirect } from "../../api/cloudinaryDirectUpload";
import { HEAD_OFFICE_FORMS } from "../../layouts/navConfig";
import { saveDraft, loadDraft, clearDraft } from "../../utils/headOfficeDraft";

export default function HeadOfficePublicForm() {
  const { formNumber } = useParams();
  const form = HEAD_OFFICE_FORMS.find((f) => f.formNumber === Number(formNumber));

  const [draftChecked, setDraftChecked] = useState(false);
  const [submittedBy, setSubmittedBy] = useState("");
  const [captures, setCaptures] = useState({});
  const [textAnswers, setTextAnswers] = useState({});
  const [restoredNotice, setRestoredNotice] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [failedLabels, setFailedLabels] = useState([]);
  // Caches successful uploads by checkpoint label, keyed to the exact
  // capture object used — so retrying a failed submit only re-uploads the
  // checkpoints that actually failed, not every photo again (keeps Cloudinary
  // credit usage down and avoids re-sending photos that already succeeded).
  const uploadedCacheRef = useRef({});

  useEffect(() => {
    if (!form) return;
    const draft = loadDraft(form.formNumber);
    if (draft && (Object.keys(draft.captures).length > 0 || Object.keys(draft.textAnswers || {}).length > 0)) {
      setSubmittedBy(draft.submittedBy);
      setCaptures(draft.captures);
      setTextAnswers(draft.textAnswers || {});
      setRestoredNotice(true);
    }
    setDraftChecked(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!form) return;
    if (Object.keys(captures).length > 0 || Object.keys(textAnswers).length > 0) {
      saveDraft(form.formNumber, submittedBy, captures, textAnswers);
    }
  }, [captures, textAnswers, submittedBy, form]);

  if (!form) {
    return <CenteredMessage title="Form not found" message="This Head Office form link is invalid." />;
  }

  if (!draftChecked) {
    return <CenteredMessage title="Loading..." message="Preparing checklist" />;
  }

  if (done) {
    return (
      <CenteredMessage
        title="Submitted"
        message="Checklist has been recorded. Thank you."
        icon={<CheckCircle2 size={28} className="text-green-600 dark:text-green-400" />}
      />
    );
  }

  const photoCheckpoints = form.checkpoints.filter((c) => c.type !== "text" && c.type !== "select");
  const textCheckpoints = form.checkpoints.filter((c) => c.type === "text" || c.type === "select");

  const missingPhotos = photoCheckpoints.filter((c) => c.required !== false && !captures[c.label]).length;
  const missingText = textCheckpoints.filter((c) => c.required !== false && !(textAnswers[c.label] || "").trim()).length;
  const missingCount = missingPhotos + missingText;
  const allDone = missingCount === 0;

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setFailedLabels([]);

    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      setError("Aapka internet disconnected hai — connection wapas aane ka wait karke dobara try karein.");
      return;
    }

    setSubmitting(true);

    const entries = Object.entries(captures).filter(([, cap]) => cap);
    const results = await Promise.allSettled(
      entries.map(async ([checkpointLabel, cap]) => {
        const cached = uploadedCacheRef.current[checkpointLabel];
        if (cached && cached.sourceCapture === cap) return { checkpointLabel, ...cached };

        const photoUrl = await uploadFileDirect(cap.file, { account: "housekeeping", resourceType: "image" });
        const uploaded = { photoUrl, capturedAt: cap.capturedAt, geoLocation: cap.geoLocation, sourceCapture: cap };
        uploadedCacheRef.current[checkpointLabel] = uploaded;
        return { checkpointLabel, ...uploaded };
      })
    );

    const failed = [];
    const photos = [];
    results.forEach((r, i) => {
      const [checkpointLabel] = entries[i];
      if (r.status === "fulfilled") {
        const { sourceCapture, ...rest } = r.value;
        photos.push(rest);
      } else {
        failed.push(checkpointLabel);
      }
    });

    if (failed.length > 0) {
      setFailedLabels(failed);
      setError(`Yeh checkpoint upload nahi ho paye: ${failed.join(", ")} — dobara "Submit" dabayein (baaki photos already upload ho chuki hain).`);
      reportHeadOfficeFailure({
        formNumber: form.formNumber,
        submittedBy,
        stage: "photo-upload",
        errorMessage: `Failed checkpoints: ${failed.join(", ")}`,
      });
      setSubmitting(false);
      return;
    }

    try {
      await createHeadOfficeSubmission({
        formNumber: form.formNumber,
        submittedBy,
        photos,
        textAnswers: textCheckpoints.map((c) => ({ label: c.label, value: textAnswers[c.label] || "" })),
      });
      clearDraft(form.formNumber);
      setDone(true);
    } catch (err) {
      setError(err.response?.data?.message || "Submission save nahi ho payi — dobara try karein (aapki photos already upload ho chuki hain).");
      reportHeadOfficeFailure({
        formNumber: form.formNumber,
        submittedBy,
        stage: "save-submission",
        errorMessage: err.response?.data?.message || err?.message || String(err),
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB] dark:bg-gray-900 px-4 py-8">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-11 h-11 rounded-xl bg-primary flex items-center justify-center">
            <ClipboardList size={20} className="text-white" />
          </div>
          <div>
            <p className="font-bold text-heading dark:text-gray-100 text-lg">Head Office — {form.label}</p>
            <p className="text-sm text-subtext dark:text-gray-400">Capture a photo (or fill the answer) for each checkpoint below.</p>
          </div>
        </div>

        <form onSubmit={submit} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm p-5 space-y-5">
          {restoredNotice && (
            <div className="flex items-center gap-2 text-xs text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl px-3 py-2">
              <RefreshCw size={13} />
              Aapka pehle bhara hua data restore ho gaya hai — bas baaki checkpoints puri karein.
            </div>
          )}

          {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Aapka Naam</label>
            <input
              required
              type="text"
              value={submittedBy}
              onChange={(e) => setSubmittedBy(e.target.value)}
              className="input"
              placeholder="Apna naam likhein"
            />
          </div>

          {textCheckpoints.length > 0 && (
            <div className="space-y-3">
              {textCheckpoints.map((c) => (
                <div key={c.label}>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{c.label}</label>
                  {c.type === "select" ? (
                    <ThemedSelect
                      value={textAnswers[c.label] || ""}
                      onChange={(v) => setTextAnswers((prev) => ({ ...prev, [c.label]: v }))}
                      options={c.options || []}
                      placeholder="Select..."
                      className="px-3 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 text-sm text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-primary/40 flex items-center justify-between gap-2 w-full"
                    />
                  ) : (
                    <input
                      type="text"
                      value={textAnswers[c.label] || ""}
                      onChange={(e) => setTextAnswers((prev) => ({ ...prev, [c.label]: e.target.value }))}
                      className="input"
                      placeholder="Apna jawab likhein"
                    />
                  )}
                </div>
              ))}
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {photoCheckpoints.map((c) => {
              const failed = failedLabels.includes(c.label);
              return (
                <div key={c.label} className={failed ? "rounded-xl ring-2 ring-red-500" : ""}>
                  <CameraCapture
                    label={c.label}
                    initialCapture={captures[c.label]}
                    onCapture={(cap) => {
                      setCaptures((prev) => ({ ...prev, [c.label]: cap }));
                      setFailedLabels((prev) => prev.filter((l) => l !== c.label));
                    }}
                    allowGallery
                  />
                  {failed && <p className="text-[11px] text-red-600 dark:text-red-400 text-center mt-1">Upload fail — dobara Submit dabayein</p>}
                </div>
              );
            })}
          </div>

          {!allDone && (
            <p className="text-xs text-amber-600 dark:text-amber-400 text-center">
              Baaki {missingCount} checkpoint{missingCount > 1 ? "s" : ""} complete karna zaroori hai submit karne se pehle.
            </p>
          )}

          <button
            type="submit"
            disabled={!submittedBy || !allDone || submitting}
            className="w-full py-3 rounded-xl bg-primary text-white font-semibold text-sm hover:bg-orange-600 disabled:opacity-50"
          >
            {submitting ? "Submitting..." : "Submit"}
          </button>
        </form>
      </div>
    </div>
  );
}

function CenteredMessage({ title, message, icon }) {
  return (
    <div className="min-h-screen bg-[#F9FAFB] dark:bg-gray-900 flex items-center justify-center px-4">
      <div className="text-center max-w-sm">
        {icon && <div className="flex justify-center mb-3">{icon}</div>}
        <p className="font-semibold text-heading dark:text-gray-100 text-lg">{title}</p>
        <p className="text-sm text-subtext dark:text-gray-400 mt-1">{message}</p>
      </div>
    </div>
  );
}
