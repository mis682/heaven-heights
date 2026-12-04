import React, { useEffect, useState } from "react";
import PageHeader from "../../components/PageHeader";
import ThemedDatePicker from "../../components/ThemedDatePicker";
import DataTable from "../../components/DataTable";
import { getMeterReadingKpi } from "../../api/meterReadingReport";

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

export default function MeterReadingKpiPage() {
  const [from, setFrom] = useState(firstOfMonth());
  const [to, setTo] = useState(today());
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    getMeterReadingKpi(from, to).then((data) => {
      setRows(data.rows);
      setLoading(false);
    });
  }, [from, to]);

  const totalConsumption = rows.reduce((sum, r) => sum + r.totalConsumption, 0);
  const totalSites = rows.length;

  return (
    <div>
      <PageHeader title="KPI" subtitle={`Site-wise consumption — ${from} to ${to}`} />

      {!loading && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-4">
          <StatCard label="Total Consumption" value={Math.round(totalConsumption * 100) / 100} />
          <StatCard label="Sites Reported" value={totalSites} />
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
        rowKey="siteName"
        columns={[
          { key: "siteName", header: "Site Name" },
          { key: "totalConsumption", header: "Total Consumption" },
          { key: "averagePerDay", header: "Average / Day" },
          { key: "highestDay", header: "Highest Day" },
          { key: "lowestDay", header: "Lowest Day" },
          { key: "daysReported", header: "Days Reported" },
        ]}
        rows={loading ? [] : rows}
        emptyMessage={loading ? "Loading..." : "No KPI data found"}
        emptyHint={loading ? "" : "Is date range mein koi submitted report nahi mila"}
      />
    </div>
  );
}
