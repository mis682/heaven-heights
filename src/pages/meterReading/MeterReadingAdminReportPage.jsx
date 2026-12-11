import React, { useEffect, useState } from "react";
import { FileText } from "lucide-react";
import PageHeader from "../../components/PageHeader";
import ThemedSelect from "../../components/ThemedSelect";
import ThemedDatePicker from "../../components/ThemedDatePicker";
import DataTable from "../../components/DataTable";
import { getMeterReadingReportMeta, getMeterReadingSiteHistory, meterReadingSiteHistoryExportPdfUrl } from "../../api/meterReadingReport";

function today() {
  return new Date().toISOString().slice(0, 10);
}

function firstOfMonth() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`;
}

const STATUS_LABELS = { normal: "Normal", holiday: "Holiday", closed: "Closed" };

export default function MeterReadingAdminReportPage() {
  const [sites, setSites] = useState([]);
  const [site, setSite] = useState("");
  const [from, setFrom] = useState(firstOfMonth());
  const [to, setTo] = useState(today());
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getMeterReadingReportMeta().then((m) => setSites(m.sites));
  }, []);

  useEffect(() => {
    if (!site) {
      setRows([]);
      return;
    }
    setLoading(true);
    getMeterReadingSiteHistory(site, from, to).then((data) => {
      setRows(data.rows);
      setLoading(false);
    });
  }, [site, from, to]);

  return (
    <div>
      <PageHeader
        title="Meter Reading — Admin Report View"
        subtitle="Ek site chunein, uska submitted daily reading history dekhein."
        primaryAction={
          site && rows.length > 0
            ? { label: "Download PDF", icon: <FileText size={16} />, onClick: () => window.open(meterReadingSiteHistoryExportPdfUrl(site, from, to), "_blank") }
            : undefined
        }
      />

      <div className="flex flex-wrap items-center gap-3 mb-4">
        <ThemedSelect value={site} onChange={setSite} options={sites} placeholder="Select site" className="max-w-[280px] px-3 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 text-sm text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-primary/40 flex items-center justify-between gap-2" />
        <ThemedDatePicker value={from} max={to} onChange={setFrom} />
        <span className="text-sm text-subtext dark:text-gray-400">to</span>
        <ThemedDatePicker value={to} max={today()} onChange={setTo} />
      </div>

      {!site ? (
        <p className="text-sm text-subtext dark:text-gray-400">Pehle ek site select karein.</p>
      ) : (
        <DataTable
          columns={[
            { key: "date", header: "Date" },
            { key: "reading", header: "Meter Reading", render: (r) => r.reading ?? "—" },
            {
              key: "perDayReading",
              header: "Per Day Reading",
              render: (r) => (r.perDayReading == null ? "—" : r.spansDays > 1 ? `${r.perDayReading} (${r.spansDays}d)` : r.perDayReading),
            },
            { key: "md", header: "MD", render: (r) => r.md ?? "—" },
            {
              key: "perDayMd",
              header: "Per Day MD",
              render: (r) => (r.perDayMd == null ? "—" : r.mdSpansDays > 1 ? `${r.perDayMd} (${r.mdSpansDays}d)` : r.perDayMd),
            },
            { key: "status", header: "Status", render: (r) => STATUS_LABELS[r.status] || r.status },
          ]}
          rows={loading ? [] : rows}
          rowKey="date"
          emptyMessage={loading ? "Loading..." : "No records found"}
          emptyHint={loading ? "" : "Is date range mein is site ki koi submitted report nahi mili"}
        />
      )}
    </div>
  );
}
