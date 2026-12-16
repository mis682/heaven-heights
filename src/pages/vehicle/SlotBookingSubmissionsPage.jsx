import React, { useEffect, useState } from "react";
import { Link as LinkIcon, ExternalLink, Save, Eye, Pencil, Trash2 } from "lucide-react";
import PageHeader from "../../components/PageHeader";
import DataTable from "../../components/DataTable";
import Modal from "../../components/Modal";
import ThemedSelect from "../../components/ThemedSelect";
import ThemedDatePicker from "../../components/ThemedDatePicker";
import { alertMessage, confirmAction } from "../../utils/confirmDialog";
import { useAuth } from "../../context/AuthContext";
import {
  getSlotBookingMeta,
  listSlotBookings,
  assignSlotBookingVehicle,
  updateSlotBooking,
  deleteSlotBooking,
} from "../../api/slotBooking";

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

function ViewModal({ booking, onClose }) {
  return (
    <Modal title="Slot Booking Details" onClose={onClose}>
      <div className="space-y-3">
        {[
          ["Date", booking.date],
          ["Department", booking.department],
          ["Person Name", booking.personName],
          ["Description", booking.description],
          ["From", booking.fromLocation],
          ["To", booking.toLocation],
          ["Slot Timing", booking.slotTiming],
          ["Remarks", booking.remarks || "—"],
          ["Vehicle Name", booking.vehicleName || "—"],
        ].map(([label, value]) => (
          <div key={label}>
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">{label}</p>
            <p className="text-sm text-heading dark:text-gray-100">{value}</p>
          </div>
        ))}
      </div>
    </Modal>
  );
}

function EditModal({ booking, departments, slotTimings, onClose, onSaved }) {
  const [date, setDate] = useState(booking.date);
  const [department, setDepartment] = useState(booking.department);
  const [personName, setPersonName] = useState(booking.personName);
  const [description, setDescription] = useState(booking.description);
  const [fromLocation, setFromLocation] = useState(booking.fromLocation);
  const [toLocation, setToLocation] = useState(booking.toLocation);
  const [slotTiming, setSlotTiming] = useState(booking.slotTiming);
  const [remarks, setRemarks] = useState(booking.remarks || "");
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      const updated = await updateSlotBooking(booking._id, { date, department, personName, description, fromLocation, toLocation, slotTiming, remarks });
      onSaved(updated);
      await alertMessage("Slot booking updated.", { title: "Saved", icon: "success" });
      onClose();
    } catch (err) {
      await alertMessage(err.response?.data?.message || "Update failed — please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title="Edit Slot Booking" onClose={onClose}>
      <div className="space-y-4">
        <Field label="Date">
          <ThemedDatePicker value={date} onChange={setDate} />
        </Field>
        <Field label="Department">
          <ThemedSelect value={department} onChange={setDepartment} options={departments} placeholder="Select department" />
        </Field>
        <Field label="Person Name">
          <input type="text" value={personName} onChange={(e) => setPersonName(e.target.value)} className={inputClass} />
        </Field>
        <Field label="Description">
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className={inputClass} />
        </Field>
        <Field label="From">
          <input type="text" value={fromLocation} onChange={(e) => setFromLocation(e.target.value)} className={inputClass} />
        </Field>
        <Field label="To">
          <input type="text" value={toLocation} onChange={(e) => setToLocation(e.target.value)} className={inputClass} />
        </Field>
        <Field label="Slot Timing">
          <ThemedSelect value={slotTiming} onChange={setSlotTiming} options={slotTimings} placeholder="Select slot" />
        </Field>
        <Field label="Remarks (if Extra Slot need then pls mention)">
          <textarea value={remarks} onChange={(e) => setRemarks(e.target.value)} rows={2} className={inputClass} />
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

export default function SlotBookingSubmissionsPage() {
  const { hasPermission } = useAuth();
  const canEdit = hasPermission("vehicleManagement", "edit");
  const canDelete = hasPermission("vehicleManagement", "delete");
  const [vehicles, setVehicles] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [slotTimings, setSlotTimings] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  // Draft vehicle-name per booking, kept separate from saved `bookings` so
  // picking from the dropdown doesn't save anything until the coordinator
  // explicitly clicks Save — same pattern as Key Handover's Out-Time picker.
  const [drafts, setDrafts] = useState({});
  const [savingId, setSavingId] = useState(null);
  const [viewing, setViewing] = useState(null);
  const [editing, setEditing] = useState(null);

  const formUrl = `${window.location.origin}/slot-booking-form`;
  const copyLink = async () => {
    await navigator.clipboard.writeText(formUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  useEffect(() => {
    getSlotBookingMeta().then((m) => {
      setVehicles(m.vehicles);
      setDepartments(m.departments);
      setSlotTimings(m.slotTimings);
    });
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

  const remove = async (id) => {
    const proceed = await confirmAction({ title: "Delete booking?", text: "Delete this slot booking?", confirmText: "Delete", danger: true });
    if (!proceed) return;
    await deleteSlotBooking(id);
    setBookings((prev) => prev.filter((b) => b._id !== id));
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
          {
            key: "actions",
            header: "Actions",
            render: (b) => (
              <div className="flex gap-3">
                <button onClick={() => setViewing(b)} className="text-gray-500 dark:text-gray-400 hover:text-primary" title="View">
                  <Eye size={16} />
                </button>
                {canEdit && (
                  <button onClick={() => setEditing(b)} className="text-gray-500 dark:text-gray-400 hover:text-primary" title="Edit">
                    <Pencil size={16} />
                  </button>
                )}
                {canDelete && (
                  <button onClick={() => remove(b._id)} className="text-gray-500 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400" title="Delete">
                    <Trash2 size={16} />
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

      {viewing && <ViewModal booking={viewing} onClose={() => setViewing(null)} />}
      {editing && (
        <EditModal
          booking={editing}
          departments={departments}
          slotTimings={slotTimings}
          onClose={() => setEditing(null)}
          onSaved={(updated) => setBookings((prev) => prev.map((b) => (b._id === updated._id ? updated : b)))}
        />
      )}
    </div>
  );
}
