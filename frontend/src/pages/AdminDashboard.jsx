import { useEffect, useState } from "react";
import { Activity } from "lucide-react";
import { getAnalytics, listActivityLogs } from "../api/client";
import StatCard from "../components/StatCard";
import SignalBar from "../components/SignalBar";

export default function AdminDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getAnalytics(), listActivityLogs()])
      .then(([a, l]) => {
        setAnalytics(a.data);
        setLogs(l.data.slice(0, 8));
      })
      .finally(() => setLoading(false));
  }, []);

  const maxCount = analytics?.top_search_queries?.[0]?.count || 1;

  return (
    <div>
      <div className="page-head">
        <div>
          <span className="eyebrow">Overview</span>
          <h1>Command center</h1>
          <p className="page-sub">A snapshot of tasks, documents, and search activity.</p>
        </div>
      </div>

      {loading || !analytics ? (
        <p className="muted">Loading…</p>
      ) : (
        <>
          <div className="stat-grid">
            <StatCard label="Total tasks" value={analytics.total_tasks} />
            <StatCard label="Completed" value={analytics.completed_tasks} tone="teal" />
            <StatCard label="Pending" value={analytics.pending_tasks} />
            <StatCard label="Documents" value={analytics.total_documents} tone="signal" />
            <StatCard label="Users" value={analytics.total_users} />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1.1fr 1fr", gap: "1.25rem" }}>
            <div className="card card-pad">
              <div className="section-title">Most searched queries</div>
              {analytics.top_search_queries.length === 0 ? (
                <div className="empty-state" style={{ padding: "1.5rem 0" }}>
                  <strong>No searches yet</strong>
                  <p>Once users start searching, the most common queries show up here.</p>
                </div>
              ) : (
                <div className="stack" style={{ gap: "0.85rem" }}>
                  {analytics.top_search_queries.map((q) => (
                    <SignalBar
                      key={q.query}
                      label={q.query}
                      value={q.count / maxCount}
                      showScore={false}
                    />
                  ))}
                </div>
              )}
            </div>

            <div className="card">
              <div className="card-pad" style={{ paddingBottom: "0.75rem" }}>
                <div className="section-title" style={{ marginBottom: 0 }}>Recent activity</div>
              </div>
              {logs.length === 0 ? (
                <div className="empty-state">
                  <Activity size={22} />
                  <strong>Nothing logged yet</strong>
                  <p>Logins, uploads, searches, and task updates will appear here.</p>
                </div>
              ) : (
                logs.map((log) => (
                  <div className="list-row" key={log.id} style={{ padding: "0.7rem 1.5rem" }}>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ fontSize: "0.86rem" }}>
                        <strong>{log.user_name || "Unknown"}</strong>{" "}
                        <span className="muted">{describeAction(log.action)}</span>
                      </div>
                      {log.details && (
                        <div className="muted mono" style={{ fontSize: "0.76rem", marginTop: "0.15rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {log.details}
                        </div>
                      )}
                    </div>
                    <span className="mono muted" style={{ fontSize: "0.72rem", flexShrink: 0 }}>
                      {new Date(log.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function describeAction(action) {
  switch (action) {
    case "login":
      return "logged in";
    case "search":
      return "ran a search";
    case "document_upload":
      return "uploaded a document";
    case "task_update":
      return "updated a task";
    default:
      return action;
  }
}
