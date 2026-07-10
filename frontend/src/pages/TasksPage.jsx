import { useEffect, useState } from "react";
import { Plus, ListChecks, X } from "lucide-react";
import { listTasks, createTask, updateTaskStatus, listUsers } from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function TasksPage() {
  const { isAdmin } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");
  const [assigneeFilter, setAssigneeFilter] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", assigned_to: "" });
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const fetchTasks = () => {
    setLoading(true);
    const params = {};
    if (statusFilter) params.status_filter = statusFilter;
    if (isAdmin && assigneeFilter) params.assigned_to = assigneeFilter;
    listTasks(params)
      .then((res) => setTasks(res.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchTasks();
    if (isAdmin) {
      listUsers().then((res) => setUsers(res.data));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter, assigneeFilter]);

  const toggleStatus = async (task) => {
    const next = task.status === "pending" ? "completed" : "pending";
    await updateTaskStatus(task.id, next);
    fetchTasks();
  };

  const submitTask = async (e) => {
    e.preventDefault();
    setFormError("");
    if (!form.title || !form.assigned_to) {
      setFormError("Title and assignee are required.");
      return;
    }
    setSaving(true);
    try {
      await createTask({ ...form, assigned_to: Number(form.assigned_to) });
      setShowModal(false);
      setForm({ title: "", description: "", assigned_to: "" });
      fetchTasks();
    } catch (err) {
      setFormError(err.response?.data?.detail || "Could not create task.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="page-head">
        <div>
          <span className="eyebrow">Tasks</span>
          <h1>{isAdmin ? "All tasks" : "My tasks"}</h1>
          <p className="page-sub">
            {isAdmin ? "Create, assign, and track task progress." : "Mark tasks complete as you finish them."}
          </p>
        </div>
        {isAdmin && (
          <button className="btn btn-signal" onClick={() => setShowModal(true)}>
            <Plus size={16} /> New task
          </button>
        )}
      </div>

      <div className="row" style={{ marginBottom: "1.25rem", flexWrap: "wrap" }}>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={selectStyle}>
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="completed">Completed</option>
        </select>

        {isAdmin && (
          <select value={assigneeFilter} onChange={(e) => setAssigneeFilter(e.target.value)} style={selectStyle}>
            <option value="">All assignees</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>{u.name}</option>
            ))}
          </select>
        )}
      </div>

      <div className="card">
        {loading ? (
          <p className="muted" style={{ padding: "1.5rem" }}>Loading…</p>
        ) : tasks.length === 0 ? (
          <div className="empty-state">
            <ListChecks size={22} />
            <strong>No tasks here</strong>
            <p>{isAdmin ? "Create a task to get started." : "Nothing assigned to you yet."}</p>
          </div>
        ) : (
          tasks.map((t) => (
            <div className="list-row" key={t.id}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600, fontSize: "0.92rem" }}>{t.title}</div>
                {t.description && (
                  <div className="muted" style={{ fontSize: "0.82rem", marginTop: "0.15rem" }}>{t.description}</div>
                )}
                {isAdmin && (
                  <div className="mono muted" style={{ fontSize: "0.72rem", marginTop: "0.3rem" }}>
                    assigned to {t.assignee_name || `user #${t.assigned_to}`}
                  </div>
                )}
              </div>
              <span className={`badge ${t.status === "completed" ? "badge-completed" : "badge-pending"}`}>
                {t.status}
              </span>
              <button className="btn btn-ghost btn-sm" onClick={() => toggleStatus(t)}>
                Mark {t.status === "pending" ? "completed" : "pending"}
              </button>
            </div>
          ))
        )}
      </div>

      {showModal && (
        <div className="modal-backdrop" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="spread" style={{ marginBottom: "1.25rem" }}>
              <h3>New task</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => setShowModal(false)} aria-label="Close">
                <X size={16} />
              </button>
            </div>

            {formError && <div className="form-error">{formError}</div>}

            <form onSubmit={submitTask}>
              <div className="field">
                <label htmlFor="title">Title</label>
                <input id="title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
              </div>
              <div className="field">
                <label htmlFor="description">Description</label>
                <textarea id="description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>
              <div className="field">
                <label htmlFor="assignee">Assign to</label>
                <select id="assignee" value={form.assigned_to} onChange={(e) => setForm({ ...form, assigned_to: e.target.value })} required>
                  <option value="">Select a person</option>
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>{u.name} ({u.role_name})</option>
                  ))}
                </select>
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: "100%", justifyContent: "center" }} disabled={saving}>
                {saving ? "Creating…" : "Create task"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

const selectStyle = {
  fontFamily: "inherit",
  fontSize: "0.85rem",
  padding: "0.5rem 0.75rem",
  borderRadius: "6px",
  border: "1px solid var(--line)",
  background: "var(--surface)",
};
