import React, { useEffect, useState } from "react";
import { Link as LinkIcon, ExternalLink, Eye, Pencil, Trash2, Save } from "lucide-react";
import PageHeader from "../../components/PageHeader";
import FilterBar, { Select } from "../../components/FilterBar";
import DataTable from "../../components/DataTable";
import Modal from "../../components/Modal";
import ThemedSelect from "../../components/ThemedSelect";
import ThemedDatePicker from "../../components/ThemedDatePicker";
import { alertMessage, confirmAction } from "../../utils/confirmDialog";
import { useAuth } from "../../context/AuthContext";
import {
  getMeterReadingMeta,
  listMeterReadingSubmissions,
  updateMeterReadingSubmission,
  deleteMeterReadingSubmission,
} from "../../api/meterReading";
import { cloudinaryThumbnailUrl } from "../../utils/cloudinary";

function Field({ label, children }) {
  return (
    <div>
      <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">{label}</label>
      {children}
    </div>
  );
}

const inputClass =
  "w-full px-3 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 text-sm text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-primary/40";

function EditModal({ submission, sites, authorisedPersons, onClose, onSaved }) {
  const [siteName, setSiteName] = useState(submission.siteName);
  const [submittedBy, setSubmittedBy] = useState(submission.submittedBy);
  const [readingDate, setReadingDate] = useState(submission.readingDate);
  const [meterReading, setMeterReading] = useState(submission.meterReading);
  const [md, setMd] = useState(submission.md ?? "");
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      const updated = await updateMeterReadingSubmission(submission._id, {
        siteName,
        submittedBy,
        readingDate,
        meterReading,
        md,
      });
      onSaved(updated);
      await alertMessage("Submission updated.", { title: "Saved", icon: "success" });
      onClose();
    } catch (err) {
      await alertMessage(err.response?.data?.message || "Update failed — please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title="Edit Meter Reading" onClose={onClose}>
      <div className="space-y-4">
        <Field label="Date">
          <ThemedDatePicker value={readingDate} onChange={setReadingDate} />
        </Field>
        <Field label="Site Name">
          <ThemedSelect value={siteName} onChange={setSiteName} options={sites} placeholder="Select site" />
        </Field>
        <Field label="Authorised Person">
          <ThemedSelect value={submittedBy} onChange={setSubmittedBy} options={authorisedPersons} placeholder="Select person" />
        </Field>
        <Field label="Meter Reading">
          <input type="number" inputMode="decimal" step="any" value={meterReading} onChange={(e) => setMeterReading(e.target.value)} className={inputClass} />
        </Field>
        <Field label="MD">
          <input type="number" inputMode="decimal" step="any" value={md} onChange={(e) => setMd(e.target.value)} className={inputClass} />
        </Field>
        <button
          onClick={save}
          disabled={saving}
          className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:opacity-90 disabled:opacity-50"
        >
          <Save size={16} /> {saving ? "Saving..." : "Save"}
        </button>
      </div>
    </Modal>
  );
}

export default function MeterReadingSubmissionsPage() {
  const { hasPermission } = useAuth();
  const canEdit = hasPermission("meterReading", "edit");
  const canDelete = hasPermission("meterReading", "delete");
  const [sites, setSites] = useState([]);
  const [authorisedPersons, setAuthorisedPersons] = useState([]);
  const [search, setSearch] = useState("");
  const [siteFilter, setSiteFilter] = useState("");
  const [personFilter, setPersonFilter] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [viewing, setViewing] = useState(null);
  const [editing, setEditing] = useState(null);

  const formUrl = `${window.location.origin}/meter-reading-form`;
  const copyLink = async () => {
    await navigator.clipboard.writeText(formUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  useEffect(() => {
    getMeterReadingMeta().then((m) => {
      setSites(m.sites);
      setAuthorisedPersons(m.authorisedPersons);
    });
  }, []);

  useEffect(() => {
    setLoading(true);
    listMeterReadingSubmissions({
      siteName: siteFilter || undefined,
      submittedBy: personFilter || undefined,
      dateFrom: dateFrom || undefined,
      dateTo: dateTo || undefined,
    }).then((data) => {
      setSubmissions(data);
      setLoading(false);
    });
  }, [siteFilter, personFilter, dateFrom, dateTo]);

  const filteredSubmissions = submissions.filter((s) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return s.siteName.toLowerCase().includes(q) || s.submittedBy.toLowerCase().includes(q);
  });

  const remove = async (id) => {
    const proceed = await confirmAction({ title: "Delete submission?", text: "Delete this meter reading submission?", confirmText: "Delete", danger: true });
    if (!proceed) return;
    await deleteMeterReadingSubmission(id);
    setSubmissions((prev) => prev.filter((s) => s._id !== id));
  };

  return (
    <div>
      <PageHeader
        title="Meter Reading — Submissions"
        subtitle="Every submitted meter reading (raw, as submitted via the public form)."
        secondaryActions={[{ label: copied ? "Link Copied!" : "Copy Form Link", icon: <LinkIcon size={16} />, onClick: copyLink }]}
        primaryAction={{ label: "Open Form", icon: <ExternalLink size={16} />, onClick: () => window.open("/meter-reading-form", "_blank") }}
      />

      <FilterBar
        search={search}
        onSearchChange={setSearch}
        placeholder="Search..."
        filters={
          <>
            <Select value={siteFilter} onChange={setSiteFilter} options={sites} placeholder="All sites" />
            <Select value={personFilter} onChange={setPersonFilter} options={authorisedPersons} placeholder="All authorised persons" />
            <span className="text-sm text-subtext dark:text-gray-400">Submitted between</span>
            <ThemedDatePicker value={dateFrom} onChange={setDateFrom} className="max-w-[160px]" />
            <span className="text-sm text-subtext dark:text-gray-400">and</span>
            <ThemedDatePicker value={dateTo} onChange={setDateTo} className="max-w-[160px]" />
          </>
        }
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
              <div className="flex gap-3">
                <button onClick={() => setViewing(r)} className="text-gray-500 dark:text-gray-400 hover:text-primary" title="View">
                  <Eye size={16} />
                </button>
                {canEdit && (
                  <button onClick={() => setEditing(r)} className="text-gray-500 dark:text-gray-400 hover:text-primary" title="Edit">
                    <Pencil size={16} />
                  </button>
                )}
                {canDelete && (
                  <button onClick={() => remove(r._id)} className="text-gray-500 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400" title="Delete">
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            ),
          },
        ]}
        rows={loading ? [] : filteredSubmissions}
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

      {editing && (
        <EditModal
          submission={editing}
          sites={sites}
          authorisedPersons={authorisedPersons}
          onClose={() => setEditing(null)}
          onSaved={(updated) => setSubmissions((prev) => prev.map((s) => (s._id === updated._id ? updated : s)))}
        />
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
