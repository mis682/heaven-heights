import React, { useEffect, useState } from "react";
import { Gauge, CheckCircle2 } from "lucide-react";
import ThemedSelect from "../../components/ThemedSelect";
import ThemedDatePicker from "../../components/ThemedDatePicker";
import CameraCapture from "../../components/CameraCapture";
import { getMeterReadingMeta, createMeterReadingSubmission } from "../../api/meterReading";

const OTHER = "Other";

function today() {
  return new Date().toISOString().slice(0, 10);
}

export default function MeterReadingPublicForm() {
  const [sites, setSites] = useState([]);
  const [authorisedPersons, setAuthorisedPersons] = useState([]);
  const [readingDate, setReadingDate] = useState(today());
  const [siteSelect, setSiteSelect] = useState("");
  const [customSiteName, setCustomSiteName] = useState("");
  const [personSelect, setPersonSelect] = useState("");
  const [customPersonName, setCustomPersonName] = useState("");
  const [meterReading, setMeterReading] = useState("");
  const [md, setMd] = useState("");
  const [meterImage, setMeterImage] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getMeterReadingMeta().then((m) => {
      setSites(m.sites);
      setAuthorisedPersons(m.authorisedPersons);
    });
  }, []);

  if (done) {
    return (
      <div className="min-h-screen bg-[#F9FAFB] dark:bg-gray-900 flex items-center justify-center px-4">
        <div className="text-center max-w-sm">
          <div className="flex justify-center mb-3">
            <CheckCircle2 size={28} className="text-green-600" />
          </div>
          <p className="font-semibold text-heading dark:text-gray-100 text-lg">Submitted</p>
          <p className="text-sm text-subtext dark:text-gray-400 mt-1">Meter reading record ho gayi hai. Dhanyavaad.</p>
        </div>
      </div>
    );
  }

  const siteName = siteSelect === OTHER ? customSiteName.trim() : siteSelect;
  const submittedBy = personSelect === OTHER ? customPersonName.trim() : personSelect;

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    const form = new FormData();
    form.append("siteName", siteName);
    form.append("submittedBy", submittedBy);
    form.append("readingDate", readingDate);
    form.append("meterReading", meterReading);
    if (md !== "") form.append("md", md);
    if (meterImage) form.append("meterImage", meterImage.file);

    try {
      await createMeterReadingSubmission(form);
      setDone(true);
    } catch (err) {
      setError(err.response?.data?.message || "Submission failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const canSubmit = readingDate && siteName && submittedBy && meterReading !== "" && !submitting;

  return (
    <div className="min-h-screen bg-[#F9FAFB] dark:bg-gray-900 px-4 py-8">
      <div className="max-w-md mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-11 h-11 rounded-xl bg-primary flex items-center justify-center">
            <Gauge size={20} className="text-white" />
          </div>
          <div>
            <p className="font-bold text-heading dark:text-gray-100 text-lg">Meter Reading Form</p>
            <p className="text-sm text-subtext dark:text-gray-400">Site ki daily meter reading ke details bharein.</p>
          </div>
        </div>

        <form onSubmit={submit} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm p-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Date</label>
            <ThemedDatePicker value={readingDate} max={today()} onChange={setReadingDate} />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Site Name</label>
            <ThemedSelect required value={siteSelect} onChange={setSiteSelect} options={[...sites, OTHER]} placeholder="Select site" />
          </div>

          {siteSelect === OTHER && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Site Name (Other)</label>
              <input
                type="text"
                required
                value={customSiteName}
                onChange={(e) => setCustomSiteName(e.target.value)}
                placeholder="Enter site name"
                className="w-full px-3 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 text-sm text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Authorised Person</label>
            <ThemedSelect required value={personSelect} onChange={setPersonSelect} options={[...authorisedPersons, OTHER]} placeholder="Select person" />
          </div>

          {personSelect === OTHER && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Authorised Person (Other)</label>
              <input
                type="text"
                required
                value={customPersonName}
                onChange={(e) => setCustomPersonName(e.target.value)}
                placeholder="Enter name"
                className="w-full px-3 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 text-sm text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Meter Reading</label>
            <input
              required
              type="number"
              inputMode="decimal"
              step="any"
              value={meterReading}
              onChange={(e) => setMeterReading(e.target.value)}
              placeholder="Enter meter reading"
              className="w-full px-3 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 text-sm text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">MD (optional)</label>
            <input
              type="number"
              inputMode="decimal"
              step="any"
              value={md}
              onChange={(e) => setMd(e.target.value)}
              placeholder="Enter MD"
              className="w-full px-3 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 text-sm text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Meter Reading Image (optional)</label>
            <CameraCapture label="Meter Image" onCapture={setMeterImage} allowGallery />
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
