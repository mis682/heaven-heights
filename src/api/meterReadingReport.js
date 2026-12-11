import api, { apiOrigin } from "./client";

export const getMeterReadingReportMeta = () => api.get("/meter-reading-report/meta").then((r) => r.data);

export const getMeterReadingReportByDate = (date) => api.get("/meter-reading-report/by-date", { params: { date } }).then((r) => r.data);

export const saveMeterReadingReportDraft = (data) => api.post("/meter-reading-report/draft", data).then((r) => r.data);

export const submitMeterReadingReport = (id) => api.post(`/meter-reading-report/${id}/submit`).then((r) => r.data);

export const unlockMeterReadingReport = (id) => api.post(`/meter-reading-report/${id}/unlock`).then((r) => r.data);

export const getMeterReadingReport = (id) => api.get(`/meter-reading-report/${id}`).then((r) => r.data);

export const listSubmittedMeterReadingReports = (params = {}) => api.get("/meter-reading-report/submitted", { params }).then((r) => r.data);

export const getMeterReadingSiteHistory = (site, from, to) =>
  api.get("/meter-reading-report/site-history", { params: { site, from, to } }).then((r) => r.data);

export const meterReadingSiteHistoryExportPdfUrl = (site, from, to) =>
  `${apiOrigin}/api/meter-reading-report/site-history/export-pdf?site=${encodeURIComponent(site)}&from=${from}&to=${to}`;

export const getMeterReadingKpi = (from, to) => api.get("/meter-reading-report/kpi", { params: { from, to } }).then((r) => r.data);

export const meterReadingReportExportUrl = (id) => `${apiOrigin}/api/meter-reading-report/${id}/export`;

export const meterReadingReportExportPdfUrl = (id) => `${apiOrigin}/api/meter-reading-report/${id}/export-pdf`;
