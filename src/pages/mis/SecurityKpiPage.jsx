import React, { useEffect, useState } from "react";
import { FileText, ChevronDown, ChevronRight } from "lucide-react";
import PageHeader from "../../components/PageHeader";
import ThemedDatePicker from "../../components/ThemedDatePicker";
import { getSecurityKpi, securityKpiPdfUrl, securityKpiDetailPdfUrl } from "../../api/mis";

function today() {
  return new Date().toISOString().slice(0, 10);
}

function firstOfMonth() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`;
}

function StatCard({ label, value, valueClass }) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm p-4">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-1">{label}</p>
      <p className={`text-2xl font-bold ${valueClass || "text-heading dark:text-gray-100"}`}>{value}</p>
    </div>
  );
}

export default function SecurityKpiPage() {
  const [from, setFrom] = useState(firstOfMonth());
  const [to, setTo] = useState(today());
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    setLoading(true);
    setExpanded(false);
    getSecurityKpi(from, to).then((d) => {
      setData(d);
      setLoading(false);
    });
  }, [from, to]);

  return (
    <div>
      <PageHeader
        title="Security KPI"
        subtitle="All guard checkpoints (Patrol, every site) + Night Guard — combined On Time / Late / Missed compliance."
        primaryAction={
          data && data.total > 0
            ? { label: "Download PDF", icon: <FileText size={16} />, onClick: () => window.open(securityKpiPdfUrl(from, to), "_blank") }
            : undefined
        }
      />

      {!loading && data && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
          <StatCard label="Total Checkpoints" value={data.total} />
          <StatCard label="On Time" value={data.onTime} valueClass="text-green-600 dark:text-green-400" />
          <StatCard
            label="Late"
            value={`${data.late} (${data.latePercent > 0 ? "-" : ""}${data.latePercent}%)`}
            valueClass="text-amber-600 dark:text-amber-400"
          />
          <StatCard
            label="Missed"
            value={`${data.missed} (${data.missedPercent > 0 ? "-" : ""}${data.missedPercent}%)`}
            valueClass="text-red-600 dark:text-red-400"
          />
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3 mb-4">
        <label className="text-sm text-subtext dark:text-gray-400 flex items-center gap-2">
          From
          <ThemedDatePicker value={from} max={to} onChange={setFrom} />
        </label>
        <label className="text-sm text-subtext dark:text-gray-400 flex items-center gap-2">
          To
          <ThemedDatePicker value={to} max={today()} onChange={setTo} />
        </label>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="text-sm w-full">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-900/40 border-b border-gray-200 dark:border-gray-700">
                <th className="w-8" />
                <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Doer Name</th>
                <th className="text-right px-4 py-3 text-[11px] font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Total</th>
                <th className="text-right px-4 py-3 text-[11px] font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">On Time</th>
                <th className="text-right px-4 py-3 text-[11px] font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Late</th>
                <th className="text-right px-4 py-3 text-[11px] font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Missed</th>
                <th className="text-right px-4 py-3 text-[11px] font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Late %</th>
                <th className="text-right px-4 py-3 text-[11px] font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Missed %</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {!loading && data && (
                <>
                  <tr
                    className="border-b border-gray-100 dark:border-gray-700 last:border-b-0 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/40"
                    onClick={() => setExpanded((e) => !e)}
                  >
                    <td className="px-2 text-gray-400">
                      {data.details.length > 0 ? expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} /> : null}
                    </td>
                    <td className="px-4 py-2.5 font-medium text-heading dark:text-gray-100 whitespace-nowrap">{data.doerName}</td>
                    <td className="px-4 py-2.5 text-right text-gray-700 dark:text-gray-200">{data.total}</td>
                    <td className="px-4 py-2.5 text-right text-green-700 dark:text-green-400">{data.onTime}</td>
                    <td className="px-4 py-2.5 text-right text-amber-700 dark:text-amber-400">{data.late}</td>
                    <td className="px-4 py-2.5 text-right text-red-700 dark:text-red-400">{data.missed}</td>
                    <td className="px-4 py-2.5 text-right text-amber-700 dark:text-amber-400 font-semibold">
                      {data.latePercent > 0 ? "-" : ""}
                      {data.latePercent}%
                    </td>
                    <td className="px-4 py-2.5 text-right text-red-700 dark:text-red-400 font-semibold">
                      {data.missedPercent > 0 ? "-" : ""}
                      {data.missedPercent}%
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          window.open(securityKpiDetailPdfUrl(from, to), "_blank");
                        }}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                        title="Download negative points detail PDF"
                      >
                        <FileText size={13} /> PDF
                      </button>
                    </td>
                  </tr>
                  {expanded && data.details.length > 0 && (
                    <tr>
                      <td colSpan={9} className="bg-gray-50 dark:bg-gray-900/40 px-4 py-3">
                        <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">Late / Missed checkpoints</p>
                        <div className="space-y-1 max-h-80 overflow-y-auto custom-scrollbar">
                          {data.details.map((d, i) => (
                            <div
                              key={i}
                              className="flex flex-wrap items-center gap-3 text-xs text-gray-600 dark:text-gray-300 py-1 border-b border-gray-100 dark:border-gray-700 last:border-b-0"
                            >
                              <span className="w-24 shrink-0 font-medium">{d.date}</span>
                              <span className="w-44 shrink-0">{d.module}</span>
                              <span className="w-32 shrink-0 text-gray-500 dark:text-gray-400">{d.guardName}</span>
                              <span className="flex-1 min-w-0">{d.checkpoint}</span>
                              <span className="w-36 shrink-0">{d.scheduledTime}</span>
                              {d.lateByMinutes == null ? (
                                <span className="text-red-700 dark:text-red-400 font-semibold shrink-0">Missed</span>
                              ) : (
                                <span className="text-amber-700 dark:text-amber-400 font-semibold shrink-0">Late by {d.lateByMinutes} min</span>
                              )}
                            </div>
                          ))}
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              )}
              {!loading && (!data || data.total === 0) && (
                <tr>
                  <td colSpan={9} className="px-4 py-8 text-center text-sm text-subtext dark:text-gray-400">
                    Is date range mein koi submitted round nahi mila.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
