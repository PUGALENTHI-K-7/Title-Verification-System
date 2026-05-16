import React from 'react';

interface BadgeProps {
    type: 'success' | 'warning' | 'error' | 'neutral';
    children: React.ReactNode;
}

const Badge: React.FC<BadgeProps> = ({ type, children }) => {
    const getStyle = () => {
        switch (type) {
            case 'success': return { bg: 'var(--success-bg)', color: 'var(--success)' };
            case 'warning': return { bg: 'var(--warning-bg)', color: 'var(--warning)' };
            case 'error': return { bg: 'var(--error-bg)', color: 'var(--error)' };
            default: return { bg: 'var(--bg-tertiary)', color: 'var(--text-secondary)' };
        }
    };

    const style = getStyle();

    return (
        <span style={{
            backgroundColor: style.bg,
            color: style.color,
            padding: '0.25rem 0.75rem',
            borderRadius: '20px',
            fontSize: '0.8rem',
            fontWeight: 600,
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            border: `1px solid ${style.color}20`
        }}>
            {children}
        </span>
    );
};

export default Badge;
