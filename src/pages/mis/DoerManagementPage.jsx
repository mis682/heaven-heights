import React, { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Save } from "lucide-react";
import PageHeader from "../../components/PageHeader";
import DataTable from "../../components/DataTable";
import Modal from "../../components/Modal";
import ThemedSelect from "../../components/ThemedSelect";
import { alertMessage, confirmAction } from "../../utils/confirmDialog";
import { useAuth } from "../../context/AuthContext";
import {
  getDoerAssignmentMeta,
  listDoerAssignments,
  createDoerAssignment,
  updateDoerAssignment,
  deleteDoerAssignment,
} from "../../api/mis";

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

function AddModal({ modules, onClose, onSaved }) {
  const [moduleKey, setModuleKey] = useState("");
  const [scopeKey, setScopeKey] = useState("");
  const [scopeLabel, setScopeLabel] = useState("");
  const [doerName, setDoerName] = useState("");
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      const created = await createDoerAssignment({ moduleKey, scopeKey, scopeLabel, doerName });
      onSaved(created);
      onClose();
    } catch {
      await alertMessage("Add failed — check the module isn't already assigned with this scope key.");
    } finally {
      setSaving(false);
    }
  };

  const canSave = moduleKey && scopeLabel.trim() && doerName.trim() && !saving;

  return (
    <Modal title="Add Doer Assignment" onClose={onClose}>
      <div className="space-y-4">
        <Field label="Module">
          <ThemedSelect value={moduleKey} onChange={setModuleKey} options={modules} placeholder="Select module" />
        </Field>
        <Field label="Scope Key (leave blank unless this module has internal scopes, e.g. Maintenance Uniform's 'Garden City|Gardener')">
          <input type="text" value={scopeKey} onChange={(e) => setScopeKey(e.target.value)} className={inputClass} />
        </Field>
        <Field label="Scope Label (what shows in the list)">
          <input type="text" value={scopeLabel} onChange={(e) => setScopeLabel(e.target.value)} className={inputClass} />
        </Field>
        <Field label="Doer Name">
          <input type="text" value={doerName} onChange={(e) => setDoerName(e.target.value)} className={inputClass} />
        </Field>
        <button
          onClick={save}
          disabled={!canSave}
          className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:opacity-90 disabled:opacity-50"
        >
          <Save size={16} /> {saving ? "Saving..." : "Save"}
        </button>
      </div>
    </Modal>
  );
}

function EditModal({ assignment, onClose, onSaved }) {
  const [scopeLabel, setScopeLabel] = useState(assignment.scopeLabel);
  const [doerName, setDoerName] = useState(assignment.doerName);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      const updated = await updateDoerAssignment(assignment._id, { scopeLabel, doerName });
      onSaved(updated);
      onClose();
    } catch {
      await alertMessage("Update failed — please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title="Edit Doer Assignment" onClose={onClose}>
      <div className="space-y-4">
        <Field label="Scope Label">
          <input type="text" value={scopeLabel} onChange={(e) => setScopeLabel(e.target.value)} className={inputClass} />
        </Field>
        <Field label="Doer Name">
          <input type="text" value={doerName} onChange={(e) => setDoerName(e.target.value)} className={inputClass} />
        </Field>
        <button
          onClick={save}
          disabled={!doerName.trim() || saving}
          className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:opacity-90 disabled:opacity-50"
        >
          <Save size={16} /> {saving ? "Saving..." : "Save"}
        </button>
      </div>
    </Modal>
  );
}

export default function DoerManagementPage() {
  const { hasPermission } = useAuth();
  const canEdit = hasPermission("mis", "edit");
  const canDelete = hasPermission("mis", "delete");
  const [modules, setModules] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    getDoerAssignmentMeta().then((m) => setModules(m.modules.map((mod) => ({ value: mod.key, label: mod.label }))));
    listDoerAssignments().then((data) => {
      setAssignments(data);
      setLoading(false);
    });
  }, []);

  const moduleLabel = (key) => modules.find((m) => m.value === key)?.label || key;

  const remove = async (id) => {
    const proceed = await confirmAction({ title: "Delete assignment?", text: "Remove this doer assignment?", confirmText: "Delete", danger: true });
    if (!proceed) return;
    await deleteDoerAssignment(id);
    setAssignments((prev) => prev.filter((a) => a._id !== id));
  };

  return (
    <div>
      <PageHeader
        title="Doer Management"
        subtitle="Module/site-wise responsible person (doer) — used by the KPI page to attribute compliance to each doer."
        primaryAction={canEdit ? { label: "Add Assignment", icon: <Plus size={16} />, onClick: () => setAdding(true) } : undefined}
      />

      <DataTable
        columns={[
          { key: "module", header: "Module", render: (r) => moduleLabel(r.moduleKey) },
          { key: "scopeLabel", header: "Scope" },
          { key: "doerName", header: "Doer Name" },
          {
            key: "actions",
            header: "Actions",
            render: (r) => (
              <div className="flex gap-3">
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
        rows={loading ? [] : assignments}
        emptyMessage={loading ? "Loading..." : "No assignments found"}
        emptyHint={loading ? "" : "Koi doer assignment nahi mila"}
      />

      {adding && (
        <AddModal modules={modules} onClose={() => setAdding(false)} onSaved={(created) => setAssignments((prev) => [...prev, created])} />
      )}
      {editing && (
        <EditModal
          assignment={editing}
          onClose={() => setEditing(null)}
          onSaved={(updated) => setAssignments((prev) => prev.map((a) => (a._id === updated._id ? updated : a)))}
        />
      )}
    </div>
  );
}
