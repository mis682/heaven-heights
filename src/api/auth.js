import api from "./client";

export const loginRequest = (email, password) =>
  api.post("/auth/login", { email, password }).then((r) => r.data);

// Resolves to true/false rather than throwing, so a network hiccup doesn't
// look like an invalidated session — only an explicit server "no" logs out.
export const verifySession = (token) =>
  api
    .post("/auth/verify", { token })
    .then(() => true)
    .catch((err) => (err.response?.status === 401 ? false : true));

export const updateMyPhoto = (file) => {
  const form = new FormData();
  form.append("photo", file);
  return api.put("/auth/me/photo", form, { headers: { "Content-Type": "multipart/form-data" } }).then((r) => r.data);
};
