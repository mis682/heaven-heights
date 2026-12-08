import React, { useEffect, useState } from "react";
import { Link as LinkIcon, ExternalLink, Eye } from "lucide-react";
import PageHeader from "../../components/PageHeader";
import FilterBar, { Select } from "../../components/FilterBar";
import DataTable from "../../components/DataTable";
import Modal from "../../components/Modal";
import { getMeterReadingMeta, listMeterReadingSubmissions } from "../../api/meterReading";
import { cloudinaryThumbnailUrl } from "../../utils/cloudinary";

export default function MeterReadingSubmissionsPage() {
  const [sites, setSites] = useState([]);
  const [siteFilter, setSiteFilter] = useState("");
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [viewing, setViewing] = useState(null);

  const formUrl = `${window.location.origin}/meter-reading-form`;
  const copyLink = async () => {
    await navigator.clipboard.writeText(formUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  useEffect(() => {
    getMeterReadingMeta().then((m) => setSites(m.sites));
  }, []);

  useEffect(() => {
    setLoading(true);
    listMeterReadingSubmissions({ siteName: siteFilter || undefined }).then((data) => {
      setSubmissions(data);
      setLoading(false);
    });
  }, [siteFilter]);

  return (
    <div>
      <PageHeader
        title="Meter Reading — Submissions"
        subtitle="Every submitted meter reading (raw, as submitted via the public form)."
        secondaryActions={[{ label: copied ? "Link Copied!" : "Copy Form Link", icon: <LinkIcon size={16} />, onClick: copyLink }]}
        primaryAction={{ label: "Open Form", icon: <ExternalLink size={16} />, onClick: () => window.open("/meter-reading-form", "_blank") }}
      />

      <FilterBar
        search=""
        onSearchChange={() => {}}
        placeholder="Search..."
        filters={<Select value={siteFilter} onChange={setSiteFilter} options={sites} placeholder="All sites" />}
      />

      <DataTable
        columns={[
          { key: "readingDate", header: "Date" },
          { key: "submittedAt", header: "Submitted At", render: (r) => new Date(r.submittedAt).toLocaleString() },
          { key: "siteName", header: "Site Name" },
          { key: "submittedBy", header: "Authorised Person" },
          { key: "meterReading", header: "Meter Reading" },
          { key: "md", header: "MD", render: (r) => r.md ?? "—" },
          {
            key: "actions",
            header: "Actions",
            render: (r) => (
              <button onClick={() => setViewing(r)} className="text-gray-500 dark:text-gray-400 hover:text-primary">
                <Eye size={16} />
              </button>
            ),
          },
        ]}
        rows={loading ? [] : submissions}
        emptyMessage={loading ? "Loading..." : "No records found"}
        emptyHint={loading ? "" : "No submissions match these filters"}
      />

      {viewing && (
        <Modal title={viewing.siteName} onClose={() => setViewing(null)}>
          <div className="space-y-2 text-sm">
            <ViewRow label="Date" value={viewing.readingDate} />
            <ViewRow label="Submitted At" value={new Date(viewing.submittedAt).toLocaleString()} />
            <ViewRow label="Site Name" value={viewing.siteName} />
            <ViewRow label="Authorised Person" value={viewing.submittedBy} />
            <ViewRow label="Meter Reading" value={viewing.meterReading} />
            <ViewRow label="MD" value={viewing.md ?? "—"} />
          </div>

          {viewing.meterImageUrl && (
            <a href={viewing.meterImageUrl} target="_blank" rel="noreferrer" className="block mt-4">
              <img
                src={cloudinaryThumbnailUrl(viewing.meterImageUrl, 400)}
                alt="Meter"
                className="w-full h-48 object-cover rounded-xl border border-gray-200 dark:border-gray-700"
              />
            </a>
          )}
        </Modal>
      )}
    </div>
  );
}

function ViewRow({ label, value }) {
  return (
    <div className="flex justify-between gap-4 py-1 border-b border-gray-100 dark:border-gray-700 last:border-b-0">
      <span className="text-subtext dark:text-gray-400">{label}</span>
      <span className="font-medium text-heading dark:text-gray-100 text-right">{value}</span>
    </div>
  );
}
