import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Button from './Button';
import { LogOut, LayoutDashboard, FileText, PlusCircle, Users, ScrollText } from 'lucide-react';

const Navbar: React.FC = () => {
    const { isAuthenticated, logout, user } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const isAdmin = (user as any)?.role === 'ADMIN';

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const isActive = (path: string) => {
        const active = location.pathname === path || location.pathname.startsWith(path + '/');
        return {
            color: active ? 'var(--accent-primary)' : 'var(--text-secondary)',
            fontWeight: active ? 600 : 500
        };
    };

    return (
        <nav style={{
            backgroundColor: 'rgba(24, 24, 27, 0.8)',
            backdropFilter: 'blur(12px)',
            borderBottom: '1px solid var(--border)',
            padding: '1rem 2rem',
            position: 'sticky',
            top: 0,
            zIndex: 100
        }}>
            <div style={{
                maxWidth: '1200px',
                margin: '0 auto',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
            }}>
                <Link to="/" style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                    TitleVerifier<span style={{ color: 'var(--accent-primary)' }}>.</span>
                </Link>

                {isAuthenticated && (
                    <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                        {/* Standard nav links */}
                        <Link to="/dashboard" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', ...isActive('/dashboard') }}>
                            <LayoutDashboard size={18} /> Dashboard
                        </Link>
                        <Link to="/titles" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', ...isActive('/titles') }}>
                            <FileText size={18} /> Titles
                        </Link>
                        <Link to="/titles/new" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', ...isActive('/titles/new') }}>
                            <PlusCircle size={18} /> Submit
                        </Link>

                        {/* Admin-only links */}
                        {isAdmin && (
                            <>
                                <div style={{ width: '1px', height: '24px', backgroundColor: 'var(--border)' }} />
                                <Link
                                    to="/admin/users"
                                    style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', ...isActive('/admin/users') }}
                                    title="User Management"
                                >
                                    <Users size={18} /> Users
                                </Link>
                                <Link
                                    to="/admin/logs"
                                    style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', ...isActive('/admin/logs') }}
                                    title="Activity Logs"
                                >
                                    <ScrollText size={18} /> Logs
                                </Link>
                            </>
                        )}

                        <div style={{ width: '1px', height: '24px', backgroundColor: 'var(--border)' }} />

                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <div
                                title={isAdmin ? 'Admin' : 'User'}
                                style={{
                                    width: '32px', height: '32px', borderRadius: '50%',
                                    background: isAdmin
                                        ? 'linear-gradient(135deg, #f59e0b, #d97706)'
                                        : 'linear-gradient(135deg, var(--accent-primary), var(--accent-hover))',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    fontWeight: 'bold', fontSize: '0.9rem',
                                }}>
                                {user?.email?.charAt(0).toUpperCase()}
                            </div>
                        </div>

                        <Button onClick={handleLogout} variant="secondary" style={{ padding: '0.5rem' }} title="Logout">
                            <LogOut size={18} />
                        </Button>
                    </div>
                )}
            </div>
        </nav>
    );
};

export default Navbar;

