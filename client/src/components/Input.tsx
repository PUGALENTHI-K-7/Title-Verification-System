import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

const Input: React.FC<InputProps> = ({
  label,
  error,
  className = "",
  type,
  id,
  ...props
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const inputId = id || label?.replace(/\s+/g, "-").toLowerCase();
  const isPassword = type === "password";

  // Smart autocomplete handling
  const getAutoComplete = () => {
    if (props.autoComplete) return props.autoComplete;
    if (isPassword) return "current-password";
    if (type === "email") return "email";
    return "off";
  };

  const handleTogglePassword = () => {
    setShowPassword(!showPassword);
  };

  return (
    <div className="relative mb-4" style={{ marginBottom: "1rem" }}>
      {label && (
        <label
          htmlFor={inputId}
          style={{
            display: "block",
            marginBottom: "0.4rem",
            fontSize: "0.9rem",
            fontWeight: 500,
            color: "var(--text-secondary)",
          }}
        >
          {label}
        </label>
      )}

      <div className="input-container">
        <input
          id={inputId}
          type={isPassword ? (showPassword ? "text" : "password") : type}
          autoComplete={getAutoComplete()}
          className={`${className}`}
          style={{
            width: "100%",
            padding: "0.75rem 1rem",
            paddingRight: isPassword ? "2.75rem" : "1rem", // Enough space for icon
            backgroundColor: "var(--bg-secondary)",
            border: error
              ? "1px solid var(--error)"
              : "1px solid var(--border)",
            borderRadius: "var(--radius-sm)",
            color: "var(--text-primary)",
            fontSize: "1rem",
            transition: "all 0.2s ease",
            outline: "none",
            boxSizing: "border-box",
          }}
          onFocus={(e) => {
            if (!error) {
              e.target.style.borderColor = "var(--accent-primary)";
              e.target.style.boxShadow = "0 0 0 2px var(--accent-glow)";
            }
          }}
          onBlur={(e) => {
            if (!error) {
              e.target.style.borderColor = "var(--border)";
              e.target.style.boxShadow = "none";
            }
          }}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={handleTogglePassword}
            className="input-icon-btn"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        )}
      </div>

      {error && (
        <p
          style={{
            margin: "0.4rem 0 0 0",
            color: "var(--error)",
            fontSize: "0.85rem",
          }}
        >
          {error}
        </p>
      )}
    </div>
  );
};

export default Input;
