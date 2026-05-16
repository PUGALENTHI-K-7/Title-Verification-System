import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ShieldCheck, ShieldOff, Trash2 } from "lucide-react";
import api from "../services/api";

interface UserRow {
    id: string;
    email: string;
    role: string;
    created_at: string;
}

const AdminUsers = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const isAdmin = (user as any)?.role === "ADMIN";

    const [users, setUsers] = useState<UserRow[]>([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState<string | null>(null);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!isAdmin) navigate("/dashboard", { replace: true });
    }, [isAdmin, navigate]);

    useEffect(() => {
        if (!isAdmin) return;
        api
            .get("/auth/admin/users")
            .then((res) => setUsers(res.data))
            .catch(() => setError("Failed to load users."))
            .finally(() => setLoading(false));
    }, [isAdmin]);

    const handleRoleToggle = async (target: UserRow) => {
        const newRole = target.role === "ADMIN" ? "user" : "ADMIN";
        setActionLoading(target.id + "_role");
        try {
            const res = await api.patch(`/auth/admin/users/${target.id}/role`, { role: newRole });
            setUsers((prev) =>
                prev.map((u) => (u.id === target.id ? { ...u, role: res.data.role } : u))
            );
        } catch (err: any) {
            alert(err?.response?.data?.message || "Role update failed.");
        } finally {
            setActionLoading(null);
        }
    };

    const handleDelete = async (target: UserRow) => {
        if (!confirm(`Delete ${target.email}? This cannot be undone.`)) return;
        setActionLoading(target.id + "_del");
        try {
            await api.delete(`/auth/admin/users/${target.id}`);
            setUsers((prev) => prev.filter((u) => u.id !== target.id));
        } catch (err: any) {
            alert(err?.response?.data?.message || "Delete failed.");
        } finally {
            setActionLoading(null);
        }
    };

    if (!isAdmin) return null;

    return (
        <div className="page-wrapper animate-fade-in">
            {/* Header */}
            <div className="page-header" style={{ marginBottom: '2.5rem' }}>
                <div className="page-header-left">
                    <h1 style={{ fontSize: '1.75rem' }}>User Management</h1>
                    <p style={{ fontSize: '1rem', marginTop: '0.25rem' }}>Promote, demote, or remove users from the system.</p>
                </div>
                <span className="badge badge-warning" style={{ fontSize: '0.8rem', padding: '0.4rem 0.75rem' }}>Admin View</span>
            </div>

            {error && (
                <p style={{ color: "var(--error)", marginBottom: "1rem", fontSize: "0.875rem" }}>{error}</p>
            )}

            {loading ? (
                <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", color: "var(--text-secondary)" }}>
                    <span className="spinner" /> Loading users…
                </div>
            ) : (
                <div className="table-card">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>User</th>
                                <th>Role</th>
                                <th>Joined</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map((u) => {
                                const isSelf = u.id === (user as any)?.id;
                                return (
                                    <tr key={u.id}>
                                        {/* Email */}
                                        <td>
                                            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                                                <div style={{
                                                    width: 28, height: 28, borderRadius: "50%", flexShrink: 0,
                                                    background: u.role === "ADMIN"
                                                        ? "linear-gradient(135deg, #f59e0b, #d97706)"
                                                        : "linear-gradient(135deg, var(--accent-primary), var(--accent-hover))",
                                                    display: "flex", alignItems: "center", justifyContent: "center",
                                                    fontSize: "0.75rem", fontWeight: 700, color: "white",
                                                }}>
                                                    {u.email.charAt(0).toUpperCase()}
                                                </div>
                                                <div>
                                                    <div style={{ fontWeight: 500, fontSize: "0.875rem" }}>{u.email}</div>
                                                    {isSelf && (
                                                        <div style={{ fontSize: "0.7rem", color: "var(--accent-primary)" }}>you</div>
                                                    )}
                                                </div>
                                            </div>
                                        </td>

                                        {/* Role badge */}
                                        <td>
                                            <span className={`badge badge-${u.role === "ADMIN" ? "warning" : "neutral"}`}>
                                                {u.role}
                                            </span>
                                        </td>

                                        {/* Joined */}
                                        <td style={{ color: "var(--text-tertiary)", fontSize: "0.8rem", whiteSpace: "nowrap" }}>
                                            {new Date(u.created_at).toLocaleDateString()}
                                        </td>

                                        {/* Actions */}
                                        <td>
                                            <div style={{ display: "flex", gap: "0.5rem" }}>
                                                <button
                                                    className="btn btn-secondary"
                                                    onClick={() => handleRoleToggle(u)}
                                                    disabled={isSelf || actionLoading === u.id + "_role"}
                                                    title={isSelf ? "Cannot change your own role" : u.role === "ADMIN" ? "Demote to User" : "Promote to Admin"}
                                                    style={{ fontSize: "0.8rem", gap: "0.3rem" }}
                                                >
                                                    {u.role === "ADMIN" ? <ShieldOff size={13} /> : <ShieldCheck size={13} />}
                                                    {u.role === "ADMIN" ? "Demote" : "Promote"}
                                                </button>

                                                <button
                                                    className="btn btn-icon btn-danger"
                                                    onClick={() => handleDelete(u)}
                                                    disabled={isSelf || actionLoading === u.id + "_del"}
                                                    title={isSelf ? "Cannot delete yourself" : "Delete user"}
                                                >
                                                    {actionLoading === u.id + "_del"
                                                        ? <span className="spinner" style={{ width: 13, height: 13 }} />
                                                        : <Trash2 size={13} />
                                                    }
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}

                            {users.length === 0 && (
                                <tr>
                                    <td colSpan={4} style={{ textAlign: "center", padding: "2rem", color: "var(--text-tertiary)" }}>
                                        No users found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default AdminUsers;
