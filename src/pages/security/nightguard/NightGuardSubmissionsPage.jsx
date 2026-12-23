import React, { useEffect, useMemo, useState } from "react";
import { Link as LinkIcon, ExternalLink } from "lucide-react";
import PageHeader from "../../../components/PageHeader";
import FilterBar, { Select } from "../../../components/FilterBar";
import DataTable from "../../../components/DataTable";
import PhotoLightbox from "../../../components/PhotoLightbox";
import ThemedDatePicker from "../../../components/ThemedDatePicker";
import { getNightGuardMeta, listNightGuardSubmissions } from "../../../api/nightguard";
import { cloudinaryThumbnailUrl } from "../../../utils/cloudinary";

export default function NightGuardSubmissionsPage() {
  const [sites, setSites] = useState([]);
  const [site, setSite] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [guardFilter, setGuardFilter] = useState("");
  const [search, setSearch] = useState("");
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(null);

  useEffect(() => {
    getNightGuardMeta().then((m) => setSites(m.sites));
  }, []);

  useEffect(() => {
    setLoading(true);
    listNightGuardSubmissions({ site: site || undefined, dateFrom: dateFrom || undefined, dateTo: dateTo || undefined }).then((data) => {
      setSubmissions(data);
      setLoading(false);
    });
  }, [site, dateFrom, dateTo]);

  const guardOptions = useMemo(
    () => [...new Set(submissions.map((s) => s.guardName))].sort(),
    [submissions]
  );

  const filteredSubmissions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return submissions.filter((s) => {
      if (guardFilter && s.guardName !== guardFilter) return false;
      if (q && !s.guardName.toLowerCase().includes(q) && !s.projectName.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [submissions, guardFilter, search]);

  const formUrl = `${window.location.origin}/night-guard-form`;

  const copyLink = async () => {
    await navigator.clipboard.writeText(formUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div>
      <PageHeader
        title="Night Guard Submissions"
        subtitle="Guard proof-of-presence photos — reference only."
        secondaryActions={[
          { label: copied ? "Link Copied!" : "Copy Guard Form Link", icon: <LinkIcon size={16} />, onClick: copyLink },
        ]}
        primaryAction={{
          label: "Open Guard Form",
          icon: <ExternalLink size={16} />,
          onClick: () => window.open("/night-guard-form", "_blank"),
        }}
      />

      <FilterBar
        search={search}
        onSearchChange={setSearch}
        filters={
          <>
            <Select value={site} onChange={setSite} options={sites} placeholder="All sites" />
            <Select value={guardFilter} onChange={setGuardFilter} options={guardOptions} placeholder="All guards" />
            <span className="text-sm text-subtext dark:text-gray-400">Captured between</span>
            <ThemedDatePicker value={dateFrom} onChange={setDateFrom} className="max-w-[160px]" />
            <span className="text-sm text-subtext dark:text-gray-400">and</span>
            <ThemedDatePicker value={dateTo} onChange={setDateTo} className="max-w-[160px]" />
          </>
        }
      />

      <DataTable
        columns={[
          {
            key: "guardPhotoUrl",
            header: "Photo",
            render: (r) => (
              <img
                src={cloudinaryThumbnailUrl(r.guardPhotoUrl, 100)}
                alt={r.guardName}
                onClick={() => setLightboxIndex(filteredSubmissions.indexOf(r))}
                className="w-14 h-14 rounded-lg object-cover border border-gray-200 dark:border-gray-700 cursor-pointer hover:opacity-80 transition-opacity"
              />
            ),
          },
          { key: "guardName", header: "Guard Name" },
          { key: "projectName", header: "Project" },
          { key: "capturedAt", header: "Captured At", render: (r) => new Date(r.capturedAt).toLocaleString() },
          {
            key: "geoLocation",
            header: "Location",
            render: (r) => r.geoLocation?.address || (r.geoLocation?.lat ? `${r.geoLocation.lat.toFixed(4)}, ${r.geoLocation.lng.toFixed(4)}` : "—"),
          },
        ]}
        rows={loading ? [] : filteredSubmissions}
        emptyMessage={loading ? "Loading..." : "No records found"}
        emptyHint={loading ? "" : "No guard proof submissions match these filters"}
      />

      {lightboxIndex !== null && (
        <PhotoLightbox
          photos={filteredSubmissions}
          index={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onNavigate={setLightboxIndex}
          caption={(p) => `${p.guardName} — ${p.projectName} — ${new Date(p.capturedAt).toLocaleString()}`}
          downloadName={(p) => `${p.guardName}-${p.projectName}-${new Date(p.capturedAt).toISOString().slice(0, 10)}`}
        />
      )}
    </div>
  );
}
