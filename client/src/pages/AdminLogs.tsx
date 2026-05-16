import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import api from "../services/api";

interface LogRow {
  id: string;
  user_email: string;
  action: string;
  entity_type: string | null;
  entity_id: string | null;
  created_at: string;
}

const ACTION_BADGE: Record<string, string> = {
  USER_DELETED: "badge-error",
  "ROLE_CHANGE:ADMIN": "badge-warning",
  "ROLE_CHANGE:user": "badge-neutral",
  LOGIN: "badge-success",
  BULK_DELETE_TITLES: "badge-error",
  TITLE_DELETED: "badge-error",
  TITLE_SUBMITTED: "badge-success",
};

const AdminLogs = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isAdmin = (user as any)?.role === "ADMIN";

  const [logs, setLogs] = useState<LogRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (!isAdmin) navigate("/dashboard", { replace: true });
  }, [isAdmin, navigate]);

  useEffect(() => {
    if (!isAdmin) return;
    setLoading(true);
    setError("");
    api
      .get(`/auth/admin/activity-logs?page=${page}&limit=25`)
      .then((res) => {
        setLogs(res.data?.logs || []);
        setTotalPages(res.data?.totalPages || 1);
        setTotal(res.data?.total || 0);
      })
      .catch(() => {
        setLogs([]);
        setError("Failed to load activity logs.");
      })
      .finally(() => setLoading(false));
  }, [isAdmin, page]);

  const badgeClass = (action: string) => ACTION_BADGE[action] ?? "badge-neutral";

  const filtered = search
    ? logs.filter(l =>
      (l.user_email ?? "").toLowerCase().includes(search.toLowerCase()) ||
      l.action.toLowerCase().includes(search.toLowerCase())
    )
    : logs;

  if (!isAdmin) return null;

  return (
    <div className="page-wrapper animate-fade-in">
      {/* Header */}
      <div className="page-header" style={{ marginBottom: "2.5rem" }}>
        <div className="page-header-left">
          <h1 style={{ fontSize: "1.75rem" }}>Activity Logs</h1>
          <p style={{ fontSize: "1rem", marginTop: "0.25rem" }}>{total} total events — newest first</p>
        </div>
        <span className="badge badge-warning" style={{ fontSize: "0.8rem", padding: "0.4rem 0.75rem" }}>Admin View</span>
      </div>

      {/* Search toolbar */}
      <div className="toolbar">
        <div style={{ position: "relative", flex: 1, maxWidth: 420 }}>
          <Search size={16} style={{
            position: "absolute", left: "0.875rem", top: "50%",
            transform: "translateY(-50%)", color: "var(--text-tertiary)",
            pointerEvents: "none",
          }} />
          <input
            className="search-input"
            style={{ paddingLeft: "2.75rem", width: "100%", height: "2.5rem" }}
            placeholder="Search by user or action…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      {error && (
        <p style={{ color: "var(--error)", marginBottom: "1rem", fontSize: "0.875rem" }}>{error}</p>
      )}

      {loading ? (
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", color: "var(--text-secondary)" }}>
          <span className="spinner" /> Loading logs…
        </div>
      ) : (
        <>
          <div className="table-card">
            <table className="data-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Action</th>
                  <th>Entity</th>
                  <th>Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((log) => (
                  <tr key={log.id}>
                    {/* User */}
                    <td style={{ maxWidth: 200 }}>
                      <div className="truncate" style={{ fontSize: "0.875rem" }}>
                        {log.user_email ?? "—"}
                      </div>
                    </td>

                    {/* Action */}
                    <td>
                      <span className={`badge ${badgeClass(log.action)} mono`}>
                        {log.action}
                      </span>
                    </td>

                    {/* Entity */}
                    <td style={{ color: "var(--text-tertiary)", fontSize: "0.8rem" }}>
                      {log.entity_type ? (
                        <>
                          <span style={{ textTransform: "capitalize" }}>{log.entity_type}</span>
                          {log.entity_id && (
                            <div className="mono" style={{ fontSize: "0.7rem", opacity: 0.6 }}>
                              {log.entity_id.slice(0, 8)}…
                            </div>
                          )}
                        </>
                      ) : "—"}
                    </td>

                    {/* Timestamp */}
                    <td style={{ color: "var(--text-tertiary)", fontSize: "0.8rem", whiteSpace: "nowrap" }}>
                      {new Date(log.created_at).toLocaleString()}
                    </td>
                  </tr>
                ))}

                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={4} style={{ textAlign: "center", padding: "2rem", color: "var(--text-tertiary)" }}>
                      {search ? "No logs match your search." : "No activity recorded yet."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: "0.75rem", marginTop: "1.25rem" }}>
              <button
                className="btn btn-secondary"
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                style={{ gap: "0.25rem" }}
              >
                <ChevronLeft size={15} /> Prev
              </button>
              <span style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>
                {page} / {totalPages}
              </span>
              <button
                className="btn btn-secondary"
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                style={{ gap: "0.25rem" }}
              >
                Next <ChevronRight size={15} />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AdminLogs;