import React, { useEffect, useState } from "react";
import { CalendarClock, CheckCircle2 } from "lucide-react";
import ThemedSelect from "../../components/ThemedSelect";
import ThemedDatePicker from "../../components/ThemedDatePicker";
import { getSlotBookingMeta, createSlotBooking, getSlotBookingBookedSlots } from "../../api/slotBooking";

function today() {
  return new Date().toISOString().slice(0, 10);
}

export default function SlotBookingPublicForm() {
  const [departments, setDepartments] = useState([]);
  const [allSlotTimings, setAllSlotTimings] = useState([]);
  const [date, setDate] = useState(today());
  const [department, setDepartment] = useState("");
  const [personName, setPersonName] = useState("");
  const [description, setDescription] = useState("");
  const [fromLocation, setFromLocation] = useState("");
  const [toLocation, setToLocation] = useState("");
  const [slotTimings, setSlotTimings] = useState([]);
  const [remarks, setRemarks] = useState("");
  const [bookedSlots, setBookedSlots] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getSlotBookingMeta().then((m) => {
      setDepartments(m.departments);
      setAllSlotTimings(m.slotTimings);
    });
  }, []);

  // Re-fetch whenever the date changes, so a slot someone else just booked
  // for that date disappears from the dropdown without a page refresh.
  useEffect(() => {
    if (!date) return;
    getSlotBookingBookedSlots(date).then((slots) => {
      setBookedSlots(slots);
      setSlotTimings((prev) => prev.filter((s) => !slots.includes(s)));
    });
  }, [date]);

  const availableSlotTimings = allSlotTimings.filter((s) => !bookedSlots.includes(s));

  if (done) {
    return (
      <div className="min-h-screen bg-[#F9FAFB] dark:bg-gray-900 flex items-center justify-center px-4">
        <div className="text-center max-w-sm">
          <div className="flex justify-center mb-3">
            <CheckCircle2 size={28} className="text-green-600" />
          </div>
          <p className="font-semibold text-heading dark:text-gray-100 text-lg">Submitted</p>
          <p className="text-sm text-subtext dark:text-gray-400 mt-1">Slot booking record ho gayi hai. Dhanyavaad.</p>
        </div>
      </div>
    );
  }

  // One or more slots can be picked at once (e.g. a trip spanning several
  // consecutive slots) — each becomes its own booking under the hood (same
  // schema, same per-slot double-booking protection), submitted one at a
  // time so a slot someone else just took doesn't block the rest.
  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    const succeeded = [];
    const failed = [];
    for (const slot of slotTimings) {
      try {
        await createSlotBooking({ date, department, personName, description, fromLocation, toLocation, slotTiming: slot, remarks });
        succeeded.push(slot);
      } catch (err) {
        failed.push(slot);
      }
    }
    setSubmitting(false);

    if (failed.length === 0) {
      setDone(true);
      return;
    }

    setError(
      succeeded.length > 0
        ? `${succeeded.length} slot(s) book ho gaye. ${failed.length} slot(s) book nahi ho paaye (already taken ho chuke): ${failed.join(", ")}.`
        : "Selected slot(s) already book ho chuke hain — koi aur slot select karein."
    );
    getSlotBookingBookedSlots(date).then((slots) => {
      setBookedSlots(slots);
      setSlotTimings((prev) => prev.filter((s) => failed.includes(s) && !slots.includes(s)));
    });
  };

  const canSubmit =
    date &&
    department &&
    personName.trim() &&
    description.trim() &&
    fromLocation.trim() &&
    toLocation.trim() &&
    slotTimings.length > 0 &&
    !submitting;

  return (
    <div className="min-h-screen bg-[#F9FAFB] dark:bg-gray-900 px-4 py-8">
      <div className="max-w-md mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-11 h-11 rounded-xl bg-primary flex items-center justify-center">
            <CalendarClock size={20} className="text-white" />
          </div>
          <div>
            <p className="font-bold text-heading dark:text-gray-100 text-lg">Slot Booking Form</p>
            <p className="text-sm text-subtext dark:text-gray-400">Vehicle slot booking ke details bharein.</p>
          </div>
        </div>

        <form onSubmit={submit} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm p-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Date</label>
            <ThemedDatePicker value={date} min={today()} onChange={setDate} />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Department</label>
            <ThemedSelect required value={department} onChange={setDepartment} options={departments} placeholder="Select department" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Person Name</label>
            <input
              required
              type="text"
              value={personName}
              onChange={(e) => setPersonName(e.target.value)}
              placeholder="Apna naam likhein"
              className="w-full px-3 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 text-sm text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
            <textarea
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="Booking ka purpose likhein"
              className="w-full px-3 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 text-sm text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">From</label>
            <input
              required
              type="text"
              value={fromLocation}
              onChange={(e) => setFromLocation(e.target.value)}
              placeholder="Pickup location"
              className="w-full px-3 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 text-sm text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">To</label>
            <input
              required
              type="text"
              value={toLocation}
              onChange={(e) => setToLocation(e.target.value)}
              placeholder="Drop location"
              className="w-full px-3 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 text-sm text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Slot Timing (ek se zyada select kar sakte hain)</label>
            <ThemedSelect multiple required value={slotTimings} onChange={setSlotTimings} options={availableSlotTimings} placeholder="Select slot(s)" />
            {availableSlotTimings.length === 0 && (
              <p className="text-xs text-amber-600 dark:text-amber-400 mt-1">Is date ke saare slots book ho chuke hain.</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Remarks (if Extra Slot need then pls mention)</label>
            <textarea
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              rows={2}
              placeholder="Optional"
              className="w-full px-3 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 text-sm text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>

          {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}

          <button
            type="submit"
            disabled={!canSubmit}
            className="w-full py-3 rounded-xl bg-primary text-white font-semibold text-sm hover:bg-orange-600 disabled:opacity-50"
          >
            {submitting ? "Submitting..." : "Submit"}
          </button>
        </form>
      </div>
    </div>
  );
}
