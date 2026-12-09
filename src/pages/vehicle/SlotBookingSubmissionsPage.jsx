import React, { useEffect, useState } from "react";
import { Link as LinkIcon, ExternalLink, Save } from "lucide-react";
import PageHeader from "../../components/PageHeader";
import DataTable from "../../components/DataTable";
import ThemedSelect from "../../components/ThemedSelect";
import { alertMessage } from "../../utils/confirmDialog";
import { useAuth } from "../../context/AuthContext";
import { getSlotBookingMeta, listSlotBookings, assignSlotBookingVehicle } from "../../api/slotBooking";

export default function SlotBookingSubmissionsPage() {
  const { hasPermission } = useAuth();
  const canEdit = hasPermission("vehicleManagement", "edit");
  const [vehicles, setVehicles] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  // Draft vehicle-name per booking, kept separate from saved `bookings` so
  // picking from the dropdown doesn't save anything until the coordinator
  // explicitly clicks Save — same pattern as Key Handover's Out-Time picker.
  const [drafts, setDrafts] = useState({});
  const [savingId, setSavingId] = useState(null);

  const formUrl = `${window.location.origin}/slot-booking-form`;
  const copyLink = async () => {
    await navigator.clipboard.writeText(formUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  useEffect(() => {
    getSlotBookingMeta().then((m) => setVehicles(m.vehicles));
    listSlotBookings().then((data) => {
      setBookings(data);
      setLoading(false);
    });
  }, []);

  const draftVehicle = (b) => (b._id in drafts ? drafts[b._id] : b.vehicleName);
  const isDirty = (b) => b._id in drafts && drafts[b._id] !== b.vehicleName;

  const saveVehicle = async (b) => {
    const vehicleName = draftVehicle(b);
    setSavingId(b._id);
    try {
      await assignSlotBookingVehicle(b._id, vehicleName);
      setBookings((prev) => prev.map((x) => (x._id === b._id ? { ...x, vehicleName } : x)));
      setDrafts((prev) => {
        const next = { ...prev };
        delete next[b._id];
        return next;
      });
      await alertMessage("Vehicle assigned.", { title: "Saved", icon: "success" });
    } catch {
      await alertMessage("Saving failed — please try again.");
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div>
      <PageHeader
        title="Slot Booking — Submissions"
        subtitle="Every submitted slot booking — assign a vehicle to each."
        secondaryActions={[{ label: copied ? "Link Copied!" : "Copy Form Link", icon: <LinkIcon size={16} />, onClick: copyLink }]}
        primaryAction={{ label: "Open Form", icon: <ExternalLink size={16} />, onClick: () => window.open(formUrl, "_blank") }}
      />

      <DataTable
        columns={[
          { key: "date", header: "Date" },
          { key: "department", header: "Department" },
          { key: "personName", header: "Person Name" },
          { key: "description", header: "Description" },
          { key: "fromLocation", header: "From" },
          { key: "toLocation", header: "To" },
          { key: "slotTiming", header: "Slot Timing" },
          {
            key: "vehicleName",
            header: "Vehicle Name",
            render: (b) => (
              <div className="flex items-center gap-2">
                <ThemedSelect
                  disabled={!canEdit}
                  value={draftVehicle(b)}
                  onChange={(v) => setDrafts((prev) => ({ ...prev, [b._id]: v }))}
                  options={vehicles}
                  placeholder="Select vehicle"
                  className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 text-sm text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-primary/40 flex items-center justify-between gap-2 min-w-[140px] disabled:opacity-50 disabled:cursor-not-allowed"
                />
                {canEdit && isDirty(b) && (
                  <button
                    onClick={() => saveVehicle(b)}
                    disabled={savingId === b._id}
                    className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-primary text-white text-xs font-semibold hover:opacity-90 disabled:opacity-50"
                  >
                    <Save size={13} /> {savingId === b._id ? "Saving..." : "Save"}
                  </button>
                )}
              </div>
            ),
          },
        ]}
        rows={loading ? [] : bookings}
        emptyMessage={loading ? "Loading..." : "No records found"}
        emptyHint={loading ? "" : "Koi slot booking nahi mili"}
      />
    </div>
  );
}
