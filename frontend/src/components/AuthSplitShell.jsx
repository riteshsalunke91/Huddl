import React from "react";
import { CalendarDays, CheckCircle2, MessageSquare, ShieldCheck, Users } from "lucide-react";
import Logo from "./Logo.jsx";

export default function AuthSplitShell({
  children,
  badgeText = "Enterprise HR & Workforce Collaboration",
  headline = "One unified hub for HR operations, tasks, and team communication.",
  subtext = "Manage employee directories, task pipelines, leave approvals, and direct messaging with role-based access control."
}) {
  return (
    <div className="auth-split-shell">
      {/* Left Enterprise Visual Panel */}
      <div className="auth-visual-pane">
        <div className="auth-visual-grid" />

        <div style={{ position: "relative", zIndex: 2 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 42 }}>
            <Logo size={32} light />
            <span style={{ fontFamily: "var(--font-display)", fontSize: 22, fontWeight: 700, color: "#ffffff" }}>
              Huddl
            </span>
          </div>

          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "5px 11px",
              borderRadius: 9999,
              background: "rgba(99, 102, 241, 0.16)",
              border: "1px solid rgba(129, 140, 248, 0.3)",
              color: "#a5b4fc",
              fontSize: 12,
              fontWeight: 600,
              marginBottom: 18
            }}
          >
            <ShieldCheck size={14} />
            {badgeText}
          </span>

          <h1 style={{ fontSize: 34, lineHeight: 1.2, color: "#ffffff", marginBottom: 14, maxWidth: 480 }}>
            {headline}
          </h1>

          <p style={{ fontSize: 15, color: "#94a3b8", lineHeight: 1.6, maxWidth: 460, margin: 0 }}>
            {subtext}
          </p>
        </div>

        {/* Clean Abstract SaaS Workspace Architectural Illustration */}
        <div className="auth-preview-card">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ width: 9, height: 9, borderRadius: "50%", background: "#ef4444" }} />
              <span style={{ width: 9, height: 9, borderRadius: "50%", background: "#f59e0b" }} />
              <span style={{ width: 9, height: 9, borderRadius: "50%", background: "#10b981" }} />
            </div>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "#94a3b8" }}>
              huddl-workspace.app
            </span>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div style={{ background: "rgba(15, 23, 42, 0.65)", border: "1px solid rgba(148,163,184,0.14)", borderRadius: 10, padding: 14 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#a5b4fc", fontSize: 12, fontWeight: 600, marginBottom: 6 }}>
                <Users size={15} /> HR Administration
              </div>
              <div style={{ fontSize: 12.5, color: "#cbd5e1", lineHeight: 1.45 }}>
                Employee onboarding, team visibility, task delegation, and analytics.
              </div>
            </div>

            <div style={{ background: "rgba(15, 23, 42, 0.65)", border: "1px solid rgba(148,163,184,0.14)", borderRadius: 10, padding: 14 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#6ee7b7", fontSize: 12, fontWeight: 600, marginBottom: 6 }}>
                <CheckCircle2 size={15} /> Task Pipeline
              </div>
              <div style={{ fontSize: 12.5, color: "#cbd5e1", lineHeight: 1.45 }}>
                Structured Kanban boards, deadlines, and visual proof of work.
              </div>
            </div>

            <div style={{ background: "rgba(15, 23, 42, 0.65)", border: "1px solid rgba(148,163,184,0.14)", borderRadius: 10, padding: 14 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#93c5fd", fontSize: 12, fontWeight: 600, marginBottom: 6 }}>
                <MessageSquare size={15} /> Direct Messaging
              </div>
              <div style={{ fontSize: 12.5, color: "#cbd5e1", lineHeight: 1.45 }}>
                Dedicated HR-to-employee threads with image sharing and read receipts.
              </div>
            </div>

            <div style={{ background: "rgba(15, 23, 42, 0.65)", border: "1px solid rgba(148,163,184,0.14)", borderRadius: 10, padding: 14 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#fcd34d", fontSize: 12, fontWeight: 600, marginBottom: 6 }}>
                <CalendarDays size={15} /> Leave &amp; Schedule
              </div>
              <div style={{ fontSize: 12.5, color: "#cbd5e1", lineHeight: 1.45 }}>
                Automated leave balances, 1-click approvals, and shared team calendar.
              </div>
            </div>
          </div>
        </div>

        <div style={{ position: "relative", zIndex: 2, fontSize: 12, color: "#64748b" }}>
          Protected by Spring Security &amp; JWT Role-Based Authorization
        </div>
      </div>

      {/* Right Authentication Form Panel */}
      <div className="auth-form-pane">
        <div className="auth-form-card">{children}</div>
      </div>
    </div>
  );
}
