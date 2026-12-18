import React, { useEffect, useState } from "react";
import { Save, Send, Lock, Unlock, FileText, Download, Search } from "lucide-react";
import PageHeader from "../../components/PageHeader";
import ThemedSelect from "../../components/ThemedSelect";
import ThemedDatePicker from "../../components/ThemedDatePicker";
import { alertMessage, confirmAction } from "../../utils/confirmDialog";
import { useAuth } from "../../context/AuthContext";
import {
  getMeterReadingReportMeta,
  getMeterReadingReportByDate,
  saveMeterReadingReportDraft,
  submitMeterReadingReport,
  unlockMeterReadingReport,
  meterReadingReportExportUrl,
  meterReadingReportExportPdfUrl,
} from "../../api/meterReadingReport";

const STATUS_LABELS = { normal: "Normal", holiday: "Holiday", closed: "Closed" };

function today() {
  return new Date().toISOString().slice(0, 10);
}

const inputClass =
  "w-full px-2 py-1.5 rounded-lg border border-gray-300 dark:border-gray-700 text-sm text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-primary/40 disabled:opacity-50 disabled:cursor-not-allowed";

export default function MeterReadingDailyReportPage() {
  const { user } = useAuth();
  const [metaLoaded, setMetaLoaded] = useState(false);
  const [date, setDate] = useState(today());
  const [report, setReport] = useState(null);
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    getMeterReadingReportMeta().then(() => setMetaLoaded(true));
  }, []);

  useEffect(() => {
    if (!metaLoaded) return;
    setLoading(true);
    getMeterReadingReportByDate(date).then((r) => {
      setReport(r);
      setEntries(r.entries);
      setLoading(false);
    });
  }, [date, metaLoaded]);

  const isLocked = report?.status === "submitted";

  const updateEntry = (idx, patch) => setEntries((prev) => prev.map((e, i) => (i === idx ? { ...e, ...patch } : e)));

  const handleUnlock = async () => {
    const proceed = await confirmAction({
      title: "Unlock this report?",
      text: "Report dobara editable ho jayegi — correction ke baad usse dobara Submit karna zaroori hai.",
      confirmText: "Unlock",
    });
    if (!proceed) return;
    await unlockMeterReadingReport(report._id);
    // Re-fetch via the enriched by-date endpoint rather than using the raw
    // unlock response directly — Per Day Reading/MD need the same
    // prior-reading lookup enrichReport does, which the bare unlock
    // response doesn't include.
    const refreshed = await getMeterReadingReportByDate(date);
    setReport(refreshed);
    setEntries(refreshed.entries);
  };

  const persist = async (targetStatus) => {
    setSaving(true);
    try {
      const saved = await saveMeterReadingReportDraft({
        reportDate: date,
        entries: entries.map((e) => ({ siteName: e.siteName, status: e.status, reading: e.reading, md: e.md })),
        preparedBy: user?.name || "",
      });
      if (targetStatus === "submitted") {
        try {
          const submitted = await submitMeterReadingReport(saved._id);
          setReport(submitted);
          setEntries(submitted.entries);
        } catch (err) {
          await alertMessage(err.response?.data?.message || "Submit failed — fill at least one site first.");
          setReport(saved);
          setEntries(saved.entries);
        }
      } else {
        setReport(saved);
        setEntries(saved.entries);
      }
    } catch {
      await alertMessage("Saving failed — please try again.");
    } finally {
      setSaving(false);
    }
  };

  if (!metaLoaded || loading) {
    return <p className="text-sm text-subtext dark:text-gray-400">Loading...</p>;
  }

  const filteredEntries = entries
    .map((entry, idx) => ({ entry, idx }))
    .filter(({ entry }) => entry.siteName.toLowerCase().includes(search.trim().toLowerCase()));

  return (
    <div>
      <PageHeader
        title="Meter Reading — Daily Report"
        subtitle="Date chunein, phir har site ki meter reading bharein."
        primaryAction={
          isLocked ? undefined : { label: saving ? "Saving..." : "Submit Report", icon: <Send size={16} />, onClick: () => persist("submitted") }
        }
      />

      <div className="flex flex-wrap items-center gap-3 mb-4">
        <ThemedDatePicker value={date} max={today()} onChange={setDate} className="max-w-[180px]" />
        <div className="relative max-w-[240px]">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search site name..."
            className="w-full pl-8 pr-3 py-2 rounded-xl border border-gray-300 dark:border-gray-700 text-sm text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-primary/40"
          />
        </div>
        {isLocked && (
          <>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-xs font-semibold">
              <Lock size={12} /> Submitted — read only
            </span>
            <button
              onClick={handleUnlock}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 text-xs font-semibold hover:bg-amber-200 dark:hover:bg-amber-900/50"
            >
              <Unlock size={12} /> Unlock for correction
            </button>
          </>
        )}
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
        <div className="overflow-x-auto max-h-[70vh]">
          <table className="text-sm border-collapse w-full">
            <thead className="sticky top-0 z-10">
              <tr className="bg-gray-50 dark:bg-gray-900/40 border-b border-gray-200 dark:border-gray-700">
                <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 whitespace-nowrap">Site Name</th>
                <th className="text-left px-3 py-3 text-[11px] font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 whitespace-nowrap">Status</th>
                <th className="text-left px-3 py-3 text-[11px] font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 whitespace-nowrap">Meter Reading</th>
                <th className="text-left px-3 py-3 text-[11px] font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 whitespace-nowrap">Per Day Reading</th>
                <th className="text-left px-3 py-3 text-[11px] font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 whitespace-nowrap">MD</th>
                <th className="text-left px-3 py-3 text-[11px] font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 whitespace-nowrap">Per Day MD</th>
              </tr>
            </thead>
            <tbody>
              {filteredEntries.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-6 text-center text-sm text-subtext dark:text-gray-400">
                    Is naam se koi site nahi mila.
                  </td>
                </tr>
              )}
              {filteredEntries.map(({ entry, idx }) => (
                <tr key={entry.siteName} className="border-b border-gray-100 dark:border-gray-700 last:border-b-0">
                  <td className="px-4 py-2 whitespace-nowrap font-medium text-heading dark:text-gray-100">{entry.siteName}</td>
                  <td className="px-3 py-2 whitespace-nowrap min-w-[120px]">
                    <ThemedSelect
                      disabled={isLocked}
                      value={entry.status}
                      onChange={(v) =>
                        updateEntry(idx, {
                          status: v,
                          reading: v === "normal" ? entry.reading : null,
                          md: v === "normal" ? entry.md : null,
                        })
                      }
                      options={Object.entries(STATUS_LABELS).map(([value, label]) => ({ value, label }))}
                      className={inputClass + " flex items-center justify-between gap-2"}
                    />
                  </td>
                  <td className="px-3 py-2 min-w-[130px]">
                    <input
                      type="number"
                      inputMode="decimal"
                      step="any"
                      disabled={isLocked || entry.status !== "normal"}
                      value={entry.reading ?? ""}
                      onChange={(e) => updateEntry(idx, { reading: e.target.value === "" ? null : e.target.value })}
                      className={inputClass}
                    />
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap text-gray-600 dark:text-gray-400">
                    {entry.perDayReading == null
                      ? "—"
                      : entry.spansDays > 1
                      ? `${entry.perDayReading} (${entry.spansDays}d)`
                      : entry.perDayReading}
                  </td>
                  <td className="px-3 py-2 min-w-[100px]">
                    <input
                      type="number"
                      inputMode="decimal"
                      step="any"
                      disabled={isLocked || entry.status !== "normal"}
                      value={entry.md ?? ""}
                      onChange={(e) => updateEntry(idx, { md: e.target.value === "" ? null : e.target.value })}
                      className={inputClass}
                    />
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap text-gray-600 dark:text-gray-400">
                    {entry.perDayMd == null ? "—" : entry.mdSpansDays > 1 ? `${entry.perDayMd} (${entry.mdSpansDays}d)` : entry.perDayMd}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex items-center gap-2 mt-4">
        {!isLocked && (
          <button
            onClick={() => persist("draft")}
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-700 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
          >
            <Save size={16} /> {saving ? "Saving..." : "Save as Draft"}
          </button>
        )}
        {report?._id && (
          <>
            <a
              href={meterReadingReportExportPdfUrl(report._id)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-700 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
            >
              <FileText size={16} /> Download PDF
            </a>
            <a
              href={meterReadingReportExportUrl(report._id)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-700 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
            >
              <Download size={16} /> Download Excel
            </a>
          </>
        )}
      </div>
    </div>
  );
}
