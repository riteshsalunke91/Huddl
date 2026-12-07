import React from "react";
import { ArrowRight, Calendar, Paperclip, User } from "lucide-react";
import StatusBadge from "./StatusBadge.jsx";

export function isTaskOverdue(task) {
  if (!task?.deadline || task.status === "DONE") return false;
  const todayStr = new Date().toISOString().split("T")[0];
  return task.deadline < todayStr;
}

export function isTaskDueSoon(task) {
  if (!task?.deadline || task.status === "DONE") return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(`${task.deadline}T00:00:00`);
  const diffDays = Math.ceil((due - today) / (1000 * 60 * 60 * 24));
  return diffDays >= 0 && diffDays <= 2;
}

const NEXT_STATUS = {
  TODO: "IN_PROGRESS",
  IN_PROGRESS: "DONE"
};

export default function TaskCard({ task, onOpenDetails, onStatusChange, updating = false }) {
  const overdue = isTaskOverdue(task);
  const dueSoon = isTaskDueSoon(task);
  const image = task.photoDataUrl || task.photoUrl;
  const next = NEXT_STATUS[task.status];

  return (
    <div className="task-card" onClick={() => onOpenDetails?.(task)}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8, marginBottom: 8 }}>
        <StatusBadge status={task.status} />
        {overdue && <StatusBadge status="OVERDUE" label="Overdue" />}
        {!overdue && dueSoon && <StatusBadge status="DUE_SOON" label="Due Soon" />}
      </div>

      <div className="task-card-title">{task.title}</div>

      {task.description && <div className="task-card-desc">{task.description}</div>}

      <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", fontSize: 12, color: "var(--text-muted)" }}>
        {task.deadline && (
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 4,
              color: overdue ? "var(--danger)" : "var(--text-muted)",
              fontWeight: overdue ? 600 : 400
            }}
          >
            <Calendar size={12} />
            {task.deadline}
          </span>
        )}
        {image && (
          <span style={{ display: "inline-flex", alignItems: "center", gap: 4, color: "var(--brand-primary)" }}>
            <Paperclip size={12} />
            Attachment
          </span>
        )}
      </div>

      <div className="task-card-meta">
        <div style={{ display: "flex", alignItems: "center", gap: 6, minWidth: 0 }}>
          <div className="avatar-circle" style={{ width: 22, height: 22, fontSize: 10 }}>
            <User size={11} />
          </div>
          <span
            style={{
              fontSize: 12,
              color: "var(--text-secondary)",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap"
            }}
          >
            {task.assigneeName || "Unassigned"}
          </span>
        </div>

        {next && onStatusChange && (
          <button
            type="button"
            className="btn sm"
            disabled={updating}
            onClick={(e) => {
              e.stopPropagation();
              onStatusChange(task, next);
            }}
          >
            {next === "IN_PROGRESS" ? "Start" : "Complete"}
            <ArrowRight size={12} />
          </button>
        )}
      </div>
    </div>
  );
}
