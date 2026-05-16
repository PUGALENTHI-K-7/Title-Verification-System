import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    LayoutDashboard,
    FileText,
    PlusCircle,
    Users,
    ScrollText,
    LogOut,
    CheckCircle2,
} from 'lucide-react';

const Sidebar = () => {
    const { isAuthenticated, logout, user } = useAuth();
    const navigate = useNavigate();
    const isAdmin = (user as any)?.role === 'ADMIN';

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    if (!isAuthenticated) return null;

    return (
        <aside className="sidebar">
            {/* Logo */}
            <div style={{
                padding: '1.25rem 1rem 0.75rem',
                borderBottom: '1px solid var(--border)',
                marginBottom: '0.5rem',
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <div style={{
                        width: 28, height: 28,
                        background: 'var(--accent-primary)',
                        borderRadius: 6,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        flexShrink: 0,
                    }}>
                        <CheckCircle2 size={16} color="white" />
                    </div>
                    <span style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-primary)', letterSpacing: '-0.01em' }}>
                        Title Verifier
                    </span>
                </div>
            </div>

            {/* Nav */}
            <nav style={{ flex: 1, padding: '0.5rem 0.5rem' }}>

                {/* Main navigation */}
                <div className="nav-section-label">Main</div>

                <NavLink
                    to="/dashboard"
                    className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
                >
                    <LayoutDashboard size={16} />
                    Dashboard
                </NavLink>

                <NavLink
                    to="/titles"
                    className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
                >
                    <FileText size={16} />
                    Titles
                </NavLink>

                <NavLink
                    to="/titles/new"
                    className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
                >
                    <PlusCircle size={16} />
                    Submit Title
                </NavLink>

                {/* Admin section */}
                {isAdmin && (
                    <>
                        <div className="nav-section-label">Admin</div>

                        <NavLink
                            to="/admin/users"
                            className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
                        >
                            <Users size={16} />
                            Users
                        </NavLink>

                        <NavLink
                            to="/admin/logs"
                            className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
                        >
                            <ScrollText size={16} />
                            Activity Logs
                        </NavLink>
                    </>
                )}
            </nav>

            {/* Footer: user info + logout */}
            <div style={{
                borderTop: '1px solid var(--border)',
                padding: '0.875rem 1rem',
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '0.625rem' }}>
                    <div style={{
                        width: 30, height: 30,
                        borderRadius: '50%',
                        background: isAdmin
                            ? 'linear-gradient(135deg, #f59e0b, #d97706)'
                            : 'linear-gradient(135deg, var(--accent-primary), var(--accent-hover))',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontWeight: 700, fontSize: '0.8rem', color: 'white',
                        flexShrink: 0,
                    }}>
                        {user?.email?.charAt(0).toUpperCase()}
                    </div>
                    <div style={{ overflow: 'hidden' }}>
                        <div style={{
                            fontSize: '0.8rem', fontWeight: 500,
                            color: 'var(--text-primary)',
                            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                        }}>
                            {user?.email?.split('@')[0]}
                        </div>
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)' }}>
                            {isAdmin ? 'Admin' : 'User'}
                        </div>
                    </div>
                </div>
                <button
                    onClick={handleLogout}
                    className="nav-item"
                    style={{ width: '100%', border: 'none', background: 'none', cursor: 'pointer' }}
                >
                    <LogOut size={15} />
                    Sign out
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;
