import api from "./client";

export const createHeadOfficeSubmission = (payload) => api.post("/head-office/submissions", payload).then((r) => r.data);

export const listHeadOfficeSubmissions = (params = {}) =>
  api.get("/head-office/submissions", { params }).then((r) => r.data);

export const getHeadOfficeSubmission = (id) => api.get(`/head-office/submissions/${id}`).then((r) => r.data);

// Fire-and-forget — reports a failed submission attempt so it doesn't
// vanish without a trace; never awaited by the caller, never shown to the
// doer if it itself fails.
export const reportHeadOfficeFailure = (payload) => api.post("/head-office/report-failure", payload).catch(() => {});
