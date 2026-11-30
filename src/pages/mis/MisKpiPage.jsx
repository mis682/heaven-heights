import React, { useEffect, useState } from "react";
import { FileText } from "lucide-react";
import PageHeader from "../../components/PageHeader";
import ThemedDatePicker from "../../components/ThemedDatePicker";
import DataTable from "../../components/DataTable";
import { getDoerKpi, misKpiPdfUrl } from "../../api/mis";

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

export default function MisKpiPage() {
  const [from, setFrom] = useState(firstOfMonth());
  const [to, setTo] = useState(today());
  const [summary, setSummary] = useState({ totalCount: 0, totalOk: 0, totalNotOk: 0, notOkPercent: 0 });
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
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
          <StatCard label="Not OK %" value={`${summary.notOkPercent}%`} valueClass="text-red-600 dark:text-red-400" />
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

      <DataTable
        rowKey="doerName"
        columns={[
          { key: "doerName", header: "Doer Name" },
          { key: "totalCount", header: "Total Count" },
          { key: "totalOk", header: "Total OK Count", render: (r) => <span className="text-green-700 dark:text-green-400">{r.totalOk}</span> },
          { key: "totalNotOk", header: "Total Not OK Count", render: (r) => <span className="text-red-700 dark:text-red-400">{r.totalNotOk}</span> },
          {
            key: "notOkPercent",
            header: "Not OK %",
            render: (r) => (
              <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${percentClasses(r.notOkPercent)}`}>{r.notOkPercent}%</span>
            ),
          },
        ]}
        rows={loading ? [] : rows}
        emptyMessage={loading ? "Loading..." : "No KPI data found"}
        emptyHint={loading ? "" : "Is date range mein koi submitted report nahi mila"}
      />
    </div>
  );
}
