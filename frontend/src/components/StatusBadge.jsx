import React from "react";

const STATUS_MAP = {
  TODO: { label: "To Do", tone: "neutral" },
  IN_PROGRESS: { label: "In Progress", tone: "info" },
  DONE: { label: "Completed", tone: "success" },
  COMPLETED: { label: "Completed", tone: "success" },
  PENDING: { label: "Pending", tone: "warning" },
  APPROVED: { label: "Approved", tone: "success" },
  REJECTED: { label: "Rejected", tone: "danger" },
  ACTIVE: { label: "Active", tone: "success" },
  INVITED: { label: "Invited", tone: "indigo" },
  OVERDUE: { label: "Overdue", tone: "danger" },
  DUE_SOON: { label: "Due Soon", tone: "warning" },
  ON_TRACK: { label: "On Track", tone: "neutral" }
};

export default function StatusBadge({ status, label, tone, showDot = true }) {
  const key = typeof status === "string" ? status.toUpperCase() : "";
  const preset = STATUS_MAP[key] || {
    label: status ? String(status).replace(/_/g, " ") : "Unknown",
    tone: "neutral"
  };

  const resolvedTone = tone || preset.tone;
  const resolvedLabel = label || preset.label;

  return (
    <span className={`status-badge ${resolvedTone}`}>
      {showDot && <span className="status-dot" />}
      {resolvedLabel}
    </span>
  );
}
