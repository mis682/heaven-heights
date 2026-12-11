import api, { apiOrigin } from "./client";

export const getMeterReadingMeta = () => api.get("/meter-reading/meta").then((r) => r.data);

export const meterReadingDashboardExportPdfUrl = (siteName, from, to) =>
  `${apiOrigin}/api/meter-reading/dashboard/export-pdf?siteName=${encodeURIComponent(siteName)}&from=${from}&to=${to}`;

export const createMeterReadingSubmission = (formData) =>
  api.post("/meter-reading", formData, { headers: { "Content-Type": "multipart/form-data" } }).then((r) => r.data);

export const listMeterReadingSubmissions = (params = {}) => api.get("/meter-reading", { params }).then((r) => r.data);

export const updateMeterReadingSubmission = (id, data) => api.put(`/meter-reading/${id}`, data).then((r) => r.data);

export const deleteMeterReadingSubmission = (id) => api.delete(`/meter-reading/${id}`).then((r) => r.data);
