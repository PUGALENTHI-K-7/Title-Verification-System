import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  Users,
  FileText,
  CheckCircle,
  AlertTriangle,
  Plus,
  ArrowRight,
} from "lucide-react";
import api from "../services/api";

interface AdminStats {
  totalUsers: number;
}

interface Title {
  id: string;
  status: 'ACCEPTED' | 'FLAGGED' | 'PENDING';
}

const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [adminStats, setAdminStats] = useState<AdminStats | null>(null);
  const [titles, setTitles] = useState<Title[]>([]);
  const [loading, setLoading] = useState(true);

  const isAdmin = (user as any)?.role === "ADMIN";
  const username = user?.email ? user.email.split("@")[0] : "User";

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const titlesRes = await api.get("/titles");
        setTitles(titlesRes.data);

        if (isAdmin) {
          const statsRes = await api.get("/auth/admin/dashboard");
          setAdminStats(statsRes.data);
        }
      } catch (err) {
        console.error("Failed to load dashboard data", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [isAdmin]);

  const totalTitles = titles.length;
  const acceptedCount = titles.filter(t => t.status === "ACCEPTED").length;
  const flaggedCount = titles.filter(t => t.status === "FLAGGED").length;

  return (
    <div className="page-wrapper animate-fade-in">

      {/* Page Header */}
      <div style={{ marginBottom: "2.5rem" }}>
        <h1>Welcome back, <span style={{ color: "var(--accent-primary)" }}>{username}</span></h1>
        <p className="text-muted" style={{ marginTop: "0.5rem", fontSize: "1rem" }}>
          {isAdmin ? "Full admin access — system overview below." : "Manage and verify your research titles."}
        </p>
      </div>

      {/* Stats Overview */}
      <section style={{ marginBottom: "2rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1rem" }}>
          <h2 style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--text-secondary)" }}>
            {isAdmin ? "SYSTEM OVERVIEW" : "YOUR SUMMARY"}
          </h2>
        </div>

        <div className="stats-grid">
          {isAdmin && (
            <div className="stat-card">
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span className="stat-label">Total Users</span>
                <Users size={16} style={{ color: "var(--accent-primary)", opacity: 0.7 }} />
              </div>
              <div className="stat-value">
                {!loading && adminStats != null ? adminStats.totalUsers : "—"}
              </div>
            </div>
          )}

          <div className="stat-card">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span className="stat-label">Total Titles</span>
              <FileText size={16} style={{ color: "var(--text-tertiary)", opacity: 0.7 }} />
            </div>
            <div className="stat-value">
              {loading ? "—" : totalTitles}
            </div>
          </div>

          <div className="stat-card" style={{ borderColor: "rgba(16, 185, 129, 0.2)" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span className="stat-label">Accepted</span>
              <CheckCircle size={16} style={{ color: "var(--success)", opacity: 0.7 }} />
            </div>
            <div className="stat-value" style={{ color: "var(--success)" }}>
              {loading ? "—" : acceptedCount}
            </div>
          </div>

          <div className="stat-card" style={{ borderColor: "rgba(239, 68, 68, 0.2)" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span className="stat-label">Flagged</span>
              <AlertTriangle size={16} style={{ color: "var(--error)", opacity: 0.7 }} />
            </div>
            <div className="stat-value" style={{ color: "var(--error)" }}>
              {loading ? "—" : flaggedCount}
            </div>
          </div>
        </div>
      </section>

      {/* Quick Actions */}
      <div style={{ marginBottom: "1rem" }}>
        <h2 style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--text-secondary)", marginBottom: "1rem" }}>
          QUICK ACTIONS
        </h2>
      </div>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
        gap: "1.5rem",
      }}>
        {/* Verify Title */}
        <div
          className="card"
          style={{ cursor: "pointer", transition: "border-color 0.2s", borderColor: "var(--border)" }}
          onClick={() => navigate("/titles/new")}
          onMouseEnter={e => (e.currentTarget as HTMLDivElement).style.borderColor = "var(--accent-primary)"}
          onMouseLeave={e => (e.currentTarget as HTMLDivElement).style.borderColor = "var(--border)"}
        >
          <div style={{
            width: 38, height: 38,
            borderRadius: 8,
            background: "var(--accent-subtle)",
            display: "flex", alignItems: "center", justifyContent: "center",
            marginBottom: "1rem",
          }}>
            <Plus size={20} style={{ color: "var(--accent-primary)" }} />
          </div>
          <h3 style={{ marginBottom: "0.35rem" }}>Verify New Title</h3>
          <p style={{ fontSize: "0.8rem", marginBottom: "1.25rem" }}>
            Submit a title and check similarity against our database.
          </p>
          <button className="btn btn-primary" style={{ fontSize: "0.8rem", gap: "0.35rem" }}>
            Start Check <ArrowRight size={14} />
          </button>
        </div>

        {/* View History */}
        <div
          className="card"
          style={{ cursor: "pointer", transition: "border-color 0.2s" }}
          onClick={() => navigate("/titles")}
          onMouseEnter={e => (e.currentTarget as HTMLDivElement).style.borderColor = "var(--border-hover)"}
          onMouseLeave={e => (e.currentTarget as HTMLDivElement).style.borderColor = "var(--border)"}
        >
          <div style={{
            width: 38, height: 38,
            borderRadius: 8,
            background: "var(--bg-tertiary)",
            display: "flex", alignItems: "center", justifyContent: "center",
            marginBottom: "1rem",
          }}>
            <FileText size={20} style={{ color: "var(--text-secondary)" }} />
          </div>
          <h3 style={{ marginBottom: "0.35rem" }}>Your History</h3>
          <p style={{ fontSize: "0.8rem", marginBottom: "1.25rem" }}>
            Browse all previously submitted titles and scores.
          </p>
          <button className="btn btn-secondary" style={{ fontSize: "0.8rem" }}>
            View History
          </button>
        </div>

        {/* Status */}
        <div className="card">
          <div style={{
            width: 38, height: 38,
            borderRadius: 8,
            background: "var(--success-bg)",
            display: "flex", alignItems: "center", justifyContent: "center",
            marginBottom: "1rem",
          }}>
            <CheckCircle size={20} style={{ color: "var(--success)" }} />
          </div>
          <h3 style={{ marginBottom: "0.75rem" }}>System Status</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.8rem", color: "var(--text-secondary)" }}>
              <span style={{ width: 7, height: 7, borderRadius: "50%", background: "var(--success)", display: "inline-block" }} />
              All Services Operational
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.8rem", color: "var(--text-secondary)" }}>
              <span style={{ width: 7, height: 7, borderRadius: "50%", background: "var(--success)", display: "inline-block" }} />
              Database Connected
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.8rem", color: "var(--text-secondary)" }}>
              <span style={{ width: 7, height: 7, borderRadius: "50%", background: "var(--success)", display: "inline-block" }} />
              Similarity Engine Ready
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
