import React from "react";

const TONE_STYLES = {
  indigo: { bg: "#eef2ff", color: "#4f46e5" },
  blue: { bg: "#eff6ff", color: "#2563eb" },
  success: { bg: "#ecfdf5", color: "#059669" },
  warning: { bg: "#fffbeb", color: "#d97706" },
  danger: { bg: "#fef2f2", color: "#dc2626" },
  neutral: { bg: "#f1f5f9", color: "#475569" }
};

export default function DashboardCard({
  label,
  value,
  footnote,
  icon: Icon,
  tone = "indigo",
  onClick
}) {
  const iconColors = TONE_STYLES[tone] || TONE_STYLES.indigo;

  return (
    <div
      className={`kpi-card ${onClick ? "clickable" : ""}`}
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
    >
      <div className="kpi-card-top">
        <span className="kpi-label">{label}</span>
        {Icon && (
          <div
            className="kpi-icon-box"
            style={{ background: iconColors.bg, color: iconColors.color }}
          >
            <Icon size={17} />
          </div>
        )}
      </div>
      <div className="kpi-value">{value ?? 0}</div>
      {footnote && <div className="kpi-footnote">{footnote}</div>}
    </div>
  );
}
