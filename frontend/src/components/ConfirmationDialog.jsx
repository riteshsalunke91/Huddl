import React from "react";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import Modal from "./Modal.jsx";

export default function ConfirmationDialog({
  open,
  onClose,
  onConfirm,
  title = "Confirm action",
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  variant = "danger",
  loading = false
}) {
  const isDanger = variant === "danger";

  return (
    <Modal
      open={open}
      onClose={loading ? undefined : onClose}
      title={title}
      maxWidth={440}
      footer={
        <>
          <button type="button" className="btn" onClick={onClose} disabled={loading}>
            {cancelLabel}
          </button>
          <button
            type="button"
            className={`btn ${isDanger ? "danger" : "primary"}`}
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? "Processing…" : confirmLabel}
          </button>
        </>
      }
    >
      <div style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
        <div
          style={{
            width: 38,
            height: 38,
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            background: isDanger ? "var(--danger-soft)" : "var(--brand-primary-soft)",
            color: isDanger ? "var(--danger)" : "var(--brand-primary)"
          }}
        >
          {isDanger ? <AlertTriangle size={18} /> : <CheckCircle2 size={18} />}
        </div>
        <p style={{ margin: 0, fontSize: 13.5, color: "var(--text-secondary)", lineHeight: 1.55 }}>
          {message}
        </p>
      </div>
    </Modal>
  );
}
