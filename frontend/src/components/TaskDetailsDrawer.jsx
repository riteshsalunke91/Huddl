import React, { useEffect } from "react";
import { Calendar, CheckCircle2, Clock, Mail, Paperclip, User, X } from "lucide-react";
import StatusBadge from "./StatusBadge.jsx";
import { isTaskOverdue } from "./TaskCard.jsx";

const STATUS_OPTIONS = [
  { value: "TODO", label: "To Do" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "DONE", label: "Completed" }
];

export default function TaskDetailsDrawer({
  task,
  onClose,
  onStatusChange,
  updating = false,
  onPreviewImage
}) {
  useEffect(() => {
    if (!task) return;
    function onKeyDown(e) {
      if (e.key === "Escape") onClose?.();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [task, onClose]);

  if (!task) return null;

  const overdue = isTaskOverdue(task);
  const image = task.photoDataUrl || task.photoUrl;

  return (
    <div className="drawer-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--text-muted)" }}>
              TASK-{task.id}
            </span>
            <StatusBadge status={task.status} />
            {overdue && <StatusBadge status="OVERDUE" label="Overdue" />}
          </div>
          <button
            type="button"
            className="btn ghost sm"
            onClick={onClose}
            aria-label="Close task details"
            style={{ width: 32, padding: 0 }}
          >
            <X size={17} />
          </button>
        </div>

        <div className="drawer-body">
          <h2 style={{ fontSize: 20, marginBottom: 12, lineHeight: 1.3 }}>{task.title}</h2>

          <div
            style={{
              background: "var(--bg-canvas)",
              border: "1px solid var(--border-subtle)",
              borderRadius: "var(--radius-md)",
              padding: 14,
              marginBottom: 20
            }}
          >
            <div style={{ fontSize: 11.5, fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase", marginBottom: 6 }}>
              Description
            </div>
            <p style={{ margin: 0, fontSize: 13.5, color: "var(--text-secondary)", whiteSpace: "pre-wrap", lineHeight: 1.55 }}>
              {task.description || "No additional description provided for this task."}
            </p>
          </div>

          {/* Workflow Status Selector (strictly backend-supported TaskStatus values) */}
          <div style={{ marginBottom: 22 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: "var(--text-secondary)", marginBottom: 8 }}>
              Update Task Status
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
              {STATUS_OPTIONS.map((opt) => {
                const active = task.status === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    disabled={updating || active}
                    className={`btn ${active ? "primary" : ""}`}
                    onClick={() => onStatusChange?.(task, opt.value)}
                    style={{ fontSize: 12.5 }}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Metadata Table */}
          <div
            style={{
              border: "1px solid var(--border-subtle)",
              borderRadius: "var(--radius-md)",
              overflow: "hidden",
              marginBottom: 20
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "11px 14px", borderBottom: "1px solid var(--border-subtle)" }}>
              <span style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 12.5, color: "var(--text-muted)" }}>
                <User size={14} /> Assignee
              </span>
              <span style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)" }}>
                {task.assigneeName || "Unassigned"}
              </span>
            </div>

            {task.assigneeEmail && (
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "11px 14px", borderBottom: "1px solid var(--border-subtle)" }}>
                <span style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 12.5, color: "var(--text-muted)" }}>
                  <Mail size={14} /> Email
                </span>
                <span style={{ fontSize: 12.5, color: "var(--text-secondary)" }}>
                  {task.assigneeEmail}
                </span>
              </div>
            )}

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "11px 14px", borderBottom: "1px solid var(--border-subtle)" }}>
              <span style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 12.5, color: "var(--text-muted)" }}>
                <Calendar size={14} /> Deadline
              </span>
              <span style={{ fontSize: 13, fontWeight: 500, color: overdue ? "var(--danger)" : "var(--text-primary)" }}>
                {task.deadline || "No deadline set"}
              </span>
            </div>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "11px 14px", borderBottom: task.completedAt ? "1px solid var(--border-subtle)" : "none" }}>
              <span style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 12.5, color: "var(--text-muted)" }}>
                <Clock size={14} /> Created
              </span>
              <span style={{ fontSize: 12.5, color: "var(--text-secondary)" }}>
                {task.createdAt ? new Date(task.createdAt).toLocaleString() : "—"}
              </span>
            </div>

            {task.completedAt && (
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "11px 14px" }}>
                <span style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 12.5, color: "var(--success)" }}>
                  <CheckCircle2 size={14} /> Completed
                </span>
                <span style={{ fontSize: 12.5, color: "var(--success)", fontWeight: 500 }}>
                  {new Date(task.completedAt).toLocaleString()}
                </span>
              </div>
            )}
          </div>

          {/* Attachment */}
          {image && (
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12.5, fontWeight: 600, color: "var(--text-secondary)", marginBottom: 8 }}>
                <Paperclip size={14} /> Reference Attachment
              </div>
              <img
                src={image}
                alt="Task attachment"
                onClick={() => onPreviewImage?.(image)}
                style={{
                  width: "100%",
                  maxHeight: 260,
                  objectFit: "cover",
                  borderRadius: "var(--radius-md)",
                  border: "1px solid var(--border-subtle)",
                  cursor: "zoom-in"
                }}
              />
            </div>
          )}
        </div>

        <div className="drawer-footer">
          <button type="button" className="btn" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
