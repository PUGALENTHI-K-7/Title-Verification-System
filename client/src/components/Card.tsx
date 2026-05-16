import React from "react";

interface CardProps {
  children: React.ReactNode;
  title?: string;
  style?: React.CSSProperties;
  className?: string;
}

const Card: React.FC<CardProps> = ({ children, title, style, className }) => {
  return (
    <div
      className={`animate-fade-in ${className || ''}`}
      style={{
        background: "var(--bg-secondary)",
        padding: "1.5rem",
        borderRadius: "var(--radius-md)",
        border: "1px solid var(--border)",
        boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
        marginBottom: "1rem",
        ...style
      }}
    >
      {title && (
        <h3 style={{
          margin: "0 0 1rem 0",
          fontSize: "1.25rem",
          fontWeight: 600,
          borderBottom: "1px solid var(--border)",
          paddingBottom: "0.75rem"
        }}>
          {title}
        </h3>
      )}
      {children}
    </div>
  );
};

export default Card;
