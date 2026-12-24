import React, { useEffect, useState } from "react";
import { FileText, ChevronDown, ChevronRight } from "lucide-react";
import PageHeader from "../../components/PageHeader";
import ThemedDatePicker from "../../components/ThemedDatePicker";
import { getDoerKpi, getDoerNotOkDetails, misKpiPdfUrl, misDoerDetailPdfUrl } from "../../api/mis";

function today() {
  return new Date().toISOString().slice(0, 10);
}

function firstOfMonth() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`;
}

function percentClasses(pct) {
  if (pct <= 10) return "bg-green-100 dark:bg-green-900/40 text-green-800 dark:text-green-400";
  if (pct <= 30) return "bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-400";
  return "bg-red-100 dark:bg-red-900/40 text-red-800 dark:text-red-400";
}

function StatCard({ label, value, valueClass }) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm p-4">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-1">{label}</p>
      <p className={`text-2xl font-bold ${valueClass || "text-heading dark:text-gray-100"}`}>{value}</p>
    </div>
  );
}

function DoerDetailPanel({ doerName, from, to }) {
  const [details, setDetails] = useState(null);

  useEffect(() => {
    getDoerNotOkDetails(doerName, from, to).then(setDetails);
  }, [doerName, from, to]);

  if (details === null) return <p className="text-xs text-gray-400 dark:text-gray-500">Loading...</p>;
  if (details.length === 0) return <p className="text-xs text-gray-400 dark:text-gray-500">Is date range mein koi Not OK entry nahi mili.</p>;

  return (
    <div className="space-y-1 max-h-80 overflow-y-auto custom-scrollbar">
      {details.map((d, i) => (
        <div key={i} className="flex flex-wrap items-center gap-3 text-xs text-gray-600 dark:text-gray-300 py-1 border-b border-gray-100 dark:border-gray-700 last:border-b-0">
          <span className="w-24 shrink-0 font-medium">{d.date}</span>
          <span className="w-40 shrink-0">{d.module}</span>
          <span className="w-44 shrink-0 text-gray-500 dark:text-gray-400">{d.scope}</span>
          <span className="flex-1 min-w-0">{d.checkpoint}</span>
          <span className="text-red-700 dark:text-red-400 font-semibold shrink-0">{d.status}</span>
        </div>
      ))}
    </div>
  );
}

export default function MisKpiPage() {
  const [from, setFrom] = useState(firstOfMonth());
  const [to, setTo] = useState(today());
  const [summary, setSummary] = useState({ totalCount: 0, totalOk: 0, totalNotOk: 0, notOkPercent: 0 });
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    setLoading(true);
    setExpanded(null);
    getDoerKpi(from, to).then((data) => {
      setSummary(data.summary);
      setRows(data.rows);
      setLoading(false);
    });
  }, [from, to]);

  return (
    <div>
      <PageHeader
        title="KPI"
        subtitle={`Doer-wise compliance KPI — ${from} to ${to}`}
        primaryAction={
          rows.length > 0 ? { label: "Download PDF", icon: <FileText size={16} />, onClick: () => window.open(misKpiPdfUrl(from, to), "_blank") } : undefined
        }
      />

      {!loading && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
          <StatCard label="Total Count" value={summary.totalCount} />
          <StatCard label="Total OK" value={summary.totalOk} valueClass="text-green-600 dark:text-green-400" />
          <StatCard label="Total Not OK" value={summary.totalNotOk} valueClass="text-red-600 dark:text-red-400" />
          <StatCard label="Not OK %" value={`${summary.notOkPercent > 0 ? "-" : ""}${summary.notOkPercent}%`} valueClass="text-red-600 dark:text-red-400" />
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
                <th className="text-right px-4 py-3 text-[11px] font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Total Count</th>
                <th className="text-right px-4 py-3 text-[11px] font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Total OK Count</th>
                <th className="text-right px-4 py-3 text-[11px] font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Total Not OK Count</th>
                <th className="text-right px-4 py-3 text-[11px] font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Not OK %</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {(loading ? [] : [...rows].sort((a, b) => b.notOkPercent - a.notOkPercent)).map((r) => (
                <React.Fragment key={r.doerName}>
                  <tr
                    className="border-b border-gray-100 dark:border-gray-700 last:border-b-0 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/40"
                    onClick={() => setExpanded(expanded === r.doerName ? null : r.doerName)}
                  >
                    <td className="px-2 text-gray-400">
                      {r.totalNotOk > 0 ? (expanded === r.doerName ? <ChevronDown size={14} /> : <ChevronRight size={14} />) : null}
                    </td>
                    <td className="px-4 py-2.5 font-medium text-heading dark:text-gray-100 whitespace-nowrap">{r.doerName}</td>
                    <td className="px-4 py-2.5 text-right text-gray-700 dark:text-gray-200">{r.totalCount}</td>
                    <td className="px-4 py-2.5 text-right text-green-700 dark:text-green-400">{r.totalOk}</td>
                    <td className="px-4 py-2.5 text-right text-red-700 dark:text-red-400">{r.totalNotOk}</td>
                    <td className="px-4 py-2.5 text-right">
                      <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${percentClasses(r.notOkPercent)}`}>
                        {r.notOkPercent > 0 ? "-" : ""}
                        {r.notOkPercent}%
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      {r.totalNotOk > 0 && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            window.open(misDoerDetailPdfUrl(r.doerName, from, to), "_blank");
                          }}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                          title="Download this doer's Not OK detail PDF"
                        >
                          <FileText size={13} /> PDF
                        </button>
                      )}
                    </td>
                  </tr>
                  {expanded === r.doerName && r.totalNotOk > 0 && (
                    <tr>
                      <td colSpan={7} className="bg-gray-50 dark:bg-gray-900/40 px-4 py-3">
                        <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">Not OK details</p>
                        <DoerDetailPanel doerName={r.doerName} from={from} to={to} />
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
              {!loading && rows.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-sm text-subtext dark:text-gray-400">
                    Is date range mein koi KPI data nahi mila.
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
