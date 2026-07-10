import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ListChecks, Search as SearchIcon } from "lucide-react";
import { listTasks } from "../api/client";
import { useAuth } from "../context/AuthContext";
import StatCard from "../components/StatCard";

export default function UserDashboard() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    listTasks()
      .then((res) => setTasks(res.data))
      .finally(() => setLoading(false));
  }, []);

  const pending = tasks.filter((t) => t.status === "pending");
  const completed = tasks.filter((t) => t.status === "completed");

  return (
    <div>
      <div className="page-head">
        <div>
          <span className="eyebrow">Overview</span>
          <h1>Welcome, {user?.name?.split(" ")[0]}</h1>
          <p className="page-sub">Here's what's on your plate today.</p>
        </div>
      </div>

      <div className="stat-grid">
        <StatCard label="Pending tasks" value={loading ? "…" : pending.length} />
        <StatCard label="Completed" value={loading ? "…" : completed.length} tone="teal" />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr", gap: "1.25rem" }}>
        <div className="card">
          <div className="card-pad" style={{ paddingBottom: "0.75rem" }}>
            <div className="section-title" style={{ marginBottom: 0 }}>Your pending tasks</div>
          </div>
          {loading ? (
            <p className="muted" style={{ padding: "0 1.5rem 1.25rem" }}>Loading…</p>
          ) : pending.length === 0 ? (
            <div className="empty-state">
              <ListChecks size={22} />
              <strong>All caught up</strong>
              <p>You have no pending tasks right now.</p>
            </div>
          ) : (
            pending.slice(0, 6).map((t) => (
              <div className="list-row" key={t.id}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: "0.9rem" }}>{t.title}</div>
                  {t.description && (
                    <div className="muted" style={{ fontSize: "0.8rem", marginTop: "0.15rem" }}>
                      {t.description}
                    </div>
                  )}
                </div>
                <span className="badge badge-pending">Pending</span>
              </div>
            ))
          )}
        </div>

        <div className="card card-pad" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div>
            <div className="section-title">Quick search</div>
            <p className="muted" style={{ fontSize: "0.88rem", marginBottom: "1.1rem" }}>
              Find answers across every document in the knowledge base using semantic
              search — not just keyword matching.
            </p>
          </div>
          <button className="btn btn-signal" onClick={() => navigate("/search")}>
            <SearchIcon size={16} /> Go to search
          </button>
        </div>
      </div>
    </div>
  );
}
