import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'danger';
    isLoading?: boolean;
}

const Button: React.FC<ButtonProps> = ({
    children,
    variant = 'primary',
    isLoading,
    className = '',
    disabled,
    style,
    ...props
}) => {
    let baseStyle: React.CSSProperties = {
        padding: '0.75rem 1.5rem',
        borderRadius: 'var(--radius-sm)',
        fontSize: '0.95rem',
        fontWeight: 600,
        cursor: 'pointer',
        border: 'none',
        transition: 'all 0.2s',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: disabled || isLoading ? 0.7 : 1,
        ...style
    };

    if (variant === 'primary') {
        baseStyle = { ...baseStyle, backgroundColor: 'var(--accent-primary)', color: 'white' };
    } else if (variant === 'secondary') {
        baseStyle = { ...baseStyle, backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-primary)' };
    } else if (variant === 'danger') {
        baseStyle = { ...baseStyle, backgroundColor: 'var(--error-bg)', color: 'var(--error)', border: '1px solid var(--error)' };
    }

    return (
        <button
            style={baseStyle}
            disabled={disabled || isLoading}
            {...props}
            onMouseOver={(e) => {
                if (!disabled && !isLoading) {
                    e.currentTarget.style.transform = 'translateY(-1px)';
                    if (variant === 'primary') e.currentTarget.style.backgroundColor = 'var(--accent-hover)';
                }
            }}
            onMouseOut={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                if (variant === 'primary') e.currentTarget.style.backgroundColor = 'var(--accent-primary)';
            }}
        >
            {isLoading ? (
                <>
                    <span style={{
                        width: '16px', height: '16px', border: '2px solid currentColor',
                        borderBottomColor: 'transparent', borderRadius: '50%',
                        display: 'inline-block', marginRight: '8px',
                        animation: 'spin 1s linear infinite'
                    }}></span>
                    Loading...
                </>
            ) : children}
            <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
        </button>
    );
};

export default Button;
