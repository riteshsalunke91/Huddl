import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export default function FormInput({
  id,
  label,
  rightLabel,
  type = "text",
  as = "input",
  error,
  hint,
  className = "",
  children,
  ...props
}) {
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";
  const resolvedType = isPassword && visible ? "text" : type;

  return (
    <div className={`form-field ${className}`}>
      {(label || rightLabel) && (
        <label className="form-label" htmlFor={id}>
          <span>{label}</span>
          {rightLabel}
        </label>
      )}

      <div className="form-input-wrap">
        {as === "textarea" ? (
          <textarea
            id={id}
            className={`form-textarea ${error ? "has-error" : ""}`}
            {...props}
          />
        ) : as === "select" ? (
          <select
            id={id}
            className={`form-select ${error ? "has-error" : ""}`}
            {...props}
          >
            {children}
          </select>
        ) : (
          <input
            id={id}
            type={resolvedType}
            className={`form-input ${error ? "has-error" : ""}`}
            style={isPassword ? { paddingRight: 38 } : undefined}
            {...props}
          />
        )}

        {isPassword && as === "input" && (
          <button
            type="button"
            className="password-toggle-btn"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? "Hide password" : "Show password"}
          >
            {visible ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        )}
      </div>

      {error && <div className="form-error">{error}</div>}
      {!error && hint && <div className="form-hint">{hint}</div>}
    </div>
  );
}
