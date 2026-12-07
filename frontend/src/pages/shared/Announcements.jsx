import React from "react";
import { Info, Megaphone, Server } from "lucide-react";
import Layout from "../../components/Layout.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import { useAuth } from "../../context/AuthContext.jsx";

export default function Announcements() {
  const { isHR } = useAuth();

  return (
    <Layout>
      <div className="page-header">
        <div>
          <span className="page-eyebrow">Internal Broadcasts</span>
          <h1 className="page-title">Company Announcements</h1>
          <p className="page-subtitle">
            {isHR
              ? "Broadcast policy updates, events, and company news to all employees or specific departments."
              : "Stay informed on official company notices and HR announcements."}
          </p>
        </div>
      </div>

      <div className="alert-banner info" style={{ marginBottom: 20 }}>
        <Info size={16} style={{ flexShrink: 0, marginTop: 2 }} />
        <div>
          <strong>Missing Backend Endpoint Detected:</strong> The current Spring Boot backend does not include an{" "}
          <code>Announcement</code> entity or <code>/api/announcements</code> controller. To keep data 100% authentic and avoid simulated persistence, publishing and listing require implementing the backend endpoints below.
        </div>
      </div>

      <div className="dashboard-grid-2">
        <div className="saas-card">
          <EmptyState
            icon={Megaphone}
            title="No Backend Announcements Feed Available"
            subtitle="Connect /api/announcements on Spring Boot to enable live company-wide and department-targeted broadcasts."
          />
        </div>

        <div className="saas-card">
          <div className="saas-card-header">
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Server size={17} color="var(--brand-primary)" />
              <div>
                <div className="saas-card-title">Required Spring Boot API Specification</div>
                <div className="saas-card-sub">Endpoints needed to power this module</div>
              </div>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 10, fontSize: 13 }}>
            <div style={{ padding: 12, borderRadius: "var(--radius-md)", background: "var(--bg-canvas)", border: "1px solid var(--border-subtle)" }}>
              <code>GET /api/announcements</code>
              <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 4 }}>
                Returns organization announcements scoped to the user's manager/company and department.
              </div>
            </div>

            <div style={{ padding: 12, borderRadius: "var(--radius-md)", background: "var(--bg-canvas)", border: "1px solid var(--border-subtle)" }}>
              <code>POST /api/announcements</code> <span style={{ fontSize: 11, color: "var(--brand-primary)" }}>(MANAGER only)</span>
              <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 4 }}>
                Accepts <code>&#123; title, body, targetAudience, department &#125;</code> and triggers notifications.
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
