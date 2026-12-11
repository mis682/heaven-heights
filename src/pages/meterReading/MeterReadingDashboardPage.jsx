import React, { useEffect, useMemo, useState } from "react";
import { LineChart as LineChartIcon, Table2, FileText } from "lucide-react";
import PageHeader from "../../components/PageHeader";
import ThemedSelect from "../../components/ThemedSelect";
import ThemedDatePicker from "../../components/ThemedDatePicker";
import DataTable from "../../components/DataTable";
import { getMeterReadingMeta, meterReadingDashboardExportPdfUrl } from "../../api/meterReading";
import api from "../../api/client";

function today() {
  return new Date().toISOString().slice(0, 10);
}

function firstOfMonth() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`;
}

const getMeterReadingDashboard = (siteName, from, to) =>
  api.get("/meter-reading/dashboard", { params: { siteName, from, to } }).then((r) => r.data);

const CHART_WIDTH = 760;
const CHART_HEIGHT = 220;
const PAD = 36;

// Plain inline SVG line chart — only draws segments between ACTUAL data
// points (days with no submission are simply absent, never shown as a 0
// dip), and flags any segment spanning more than 1 day so a gap doesn't
// read as one unusually large day's reading.
function LineChart({ points, valueKey, color, label }) {
  const values = points.map((p) => p[valueKey]).filter((v) => v != null);
  if (values.length === 0) {
    return <p className="text-sm text-subtext dark:text-gray-400 py-8 text-center">Is date range mein {label} ke liye koi data nahi hai.</p>;
  }
  const maxV = Math.max(...values, 0);
  const minV = Math.min(...values, 0);
  const range = maxV - minV || 1;

  const usable = points.map((p, i) => ({ ...p, idx: i })).filter((p) => p[valueKey] != null);
  const xStep = (CHART_WIDTH - PAD * 2) / Math.max(points.length - 1, 1);
  const xAt = (idx) => PAD + idx * xStep;
  const yAt = (v) => CHART_HEIGHT - PAD - ((v - minV) / range) * (CHART_HEIGHT - PAD * 2);

  let pathD = "";
  usable.forEach((p, i) => {
    const cmd = i === 0 ? "M" : "L";
    pathD += `${cmd}${xAt(p.idx)},${yAt(p[valueKey])} `;
  });

  return (
    <div>
      <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">{label}</p>
      <svg viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`} className="w-full h-auto">
        <line x1={PAD} y1={CHART_HEIGHT - PAD} x2={CHART_WIDTH - PAD} y2={CHART_HEIGHT - PAD} stroke="currentColor" className="text-gray-300 dark:text-gray-600" />
        <path d={pathD.trim()} fill="none" stroke={color} strokeWidth="2" />
        {usable.map((p) => (
          <g key={p.date}>
            <circle cx={xAt(p.idx)} cy={yAt(p[valueKey])} r="3" fill={color} />
            {p.spansDays > 1 && (
              <text x={xAt(p.idx)} y={yAt(p[valueKey]) - 8} fontSize="9" textAnchor="middle" className="fill-amber-600 dark:fill-amber-400">
                {p.spansDays}d
              </text>
            )}
          </g>
        ))}
      </svg>
      <div className="flex justify-between text-[10px] text-gray-400 dark:text-gray-500 mt-1">
        <span>{points[0]?.date}</span>
        <span>{points[points.length - 1]?.date}</span>
      </div>
    </div>
  );
}

export default function MeterReadingDashboardPage() {
  const [sites, setSites] = useState([]);
  const [site, setSite] = useState("");
  const [from, setFrom] = useState(firstOfMonth());
  const [to, setTo] = useState(today());
  const [points, setPoints] = useState([]);
  const [loading, setLoading] = useState(false);
  const [view, setView] = useState("graph");

  useEffect(() => {
    getMeterReadingMeta().then((m) => setSites(m.sites));
  }, []);

  useEffect(() => {
    if (!site) {
      setPoints([]);
      return;
    }
    setLoading(true);
    getMeterReadingDashboard(site, from, to).then((data) => {
      setPoints(data.points);
      setLoading(false);
    });
  }, [site, from, to]);

  const missingDaysCount = useMemo(() => {
    const totalDays = Math.round((new Date(to) - new Date(from)) / 86400000) + 1;
    return Math.max(0, totalDays - points.length);
  }, [points, from, to]);

  return (
    <div>
      <PageHeader
        title="Meter Reading — Dashboard"
        subtitle="Automatic, public-form submissions se seedha — coordinator review ka wait nahi karta."
        primaryAction={
          site && points.length > 0
            ? { label: "Download PDF", icon: <FileText size={16} />, onClick: () => window.open(meterReadingDashboardExportPdfUrl(site, from, to), "_blank") }
            : undefined
        }
      />

      <div className="flex flex-wrap items-center gap-3 mb-4">
        <ThemedSelect
          value={site}
          onChange={setSite}
          options={sites}
          placeholder="Select site"
          className="max-w-[280px] px-3 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 text-sm text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-primary/40 flex items-center justify-between gap-2"
        />
        <ThemedDatePicker value={from} max={to} onChange={setFrom} />
        <span className="text-sm text-subtext dark:text-gray-400">to</span>
        <ThemedDatePicker value={to} max={today()} onChange={setTo} />

        <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-gray-100 dark:bg-gray-900/40 ml-auto">
          <button
            onClick={() => setView("graph")}
            title="Graph view"
            className={`p-1.5 rounded-md ${view === "graph" ? "bg-white dark:bg-gray-800 text-primary shadow-sm" : "text-gray-500 dark:text-gray-400"}`}
          >
            <LineChartIcon size={16} />
          </button>
          <button
            onClick={() => setView("table")}
            title="Table view"
            className={`p-1.5 rounded-md ${view === "table" ? "bg-white dark:bg-gray-800 text-primary shadow-sm" : "text-gray-500 dark:text-gray-400"}`}
          >
            <Table2 size={16} />
          </button>
        </div>
      </div>

      {!site ? (
        <p className="text-sm text-subtext dark:text-gray-400">Pehle ek site select karein.</p>
      ) : loading ? (
        <p className="text-sm text-subtext dark:text-gray-400">Loading...</p>
      ) : (
        <div className="space-y-6">
          {missingDaysCount > 0 && (
            <p className="text-xs text-amber-600 dark:text-amber-400">
              ⚠️ Is date range mein {missingDaysCount} din ka koi submission nahi mila — {view === "graph" ? "graph" : "table"} mein woh din gap ki tarah dikh raha hai (0 nahi).
            </p>
          )}

          {view === "graph" ? (
            <>
              <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm p-4">
                <LineChart points={points} valueKey="perDayReading" color="#F97316" label="Per Day Reading" />
              </div>
              <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm p-4">
                <LineChart points={points} valueKey="md" color="#4472C4" label="MD" />
              </div>
            </>
          ) : (
            <DataTable
              rowKey="date"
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
              ]}
              rows={points}
              emptyMessage="No records found"
              emptyHint="Is date range mein koi submission nahi mila"
            />
          )}
        </div>
      )}
    </div>
  );
}
