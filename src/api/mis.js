import api, { apiOrigin } from "./client";

export const getDoerAssignmentMeta = () => api.get("/mis/doer-assignments/meta").then((r) => r.data);

export const listDoerAssignments = () => api.get("/mis/doer-assignments").then((r) => r.data);

export const createDoerAssignment = (data) => api.post("/mis/doer-assignments", data).then((r) => r.data);

export const updateDoerAssignment = (id, data) => api.put(`/mis/doer-assignments/${id}`, data).then((r) => r.data);

export const deleteDoerAssignment = (id) => api.delete(`/mis/doer-assignments/${id}`).then((r) => r.data);

export const getDoerKpi = (from, to) => api.get("/mis/kpi", { params: { from, to } }).then((r) => r.data);

export const misKpiPdfUrl = (from, to) => `${apiOrigin}/api/mis/kpi/export-pdf?from=${from}&to=${to}`;

export const getDoerNotOkDetails = (doerName, from, to) =>
  api.get("/mis/kpi/doer-detail", { params: { doerName, from, to } }).then((r) => r.data.details);

export const misDoerDetailPdfUrl = (doerName, from, to) =>
  `${apiOrigin}/api/mis/kpi/doer-detail/export-pdf?doerName=${encodeURIComponent(doerName)}&from=${from}&to=${to}`;

export const getSecurityKpi = (from, to) => api.get("/mis/security-kpi", { params: { from, to } }).then((r) => r.data);

export const securityKpiPdfUrl = (from, to) => `${apiOrigin}/api/mis/security-kpi/export-pdf?from=${from}&to=${to}`;

export const securityKpiDetailPdfUrl = (from, to) => `${apiOrigin}/api/mis/security-kpi/detail/export-pdf?from=${from}&to=${to}`;
