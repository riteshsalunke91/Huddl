import React, { useEffect, useState } from "react";
import { Briefcase, Building2, CalendarDays, IdCard, Info, Mail, UserCheck } from "lucide-react";
import Layout from "../../components/Layout.jsx";
import StatusBadge from "../../components/StatusBadge.jsx";
import { MetricSkeleton } from "../../components/LoadingSkeleton.jsx";
import { extractErrorMessage, profileService } from "../../api/services";
import { useToast } from "../../context/ToastContext.jsx";

export default function EmployeeProfile() {
  const toast = useToast();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    profileService
      .getProfile()
      .then((res) => setProfile(res.data))
      .catch((err) => toast?.error(extractErrorMessage(err, "Could not load your profile")))
      .finally(() => setLoading(false));
  }, []);

  const initials = profile?.name
    ? profile.name
        .split(" ")
        .map((p) => p[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "?";

  return (
    <Layout>
      <div className="page-header">
        <div>
          <span className="page-eyebrow">Employee Record</span>
          <h1 className="page-title">My Profile</h1>
          <p className="page-subtitle">
            View your organization identity, reporting line, and annual leave entitlement.
          </p>
        </div>
      </div>

      {loading && <MetricSkeleton count={4} />}

      {!loading && profile && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 20, maxWidth: 860 }}>
          {/* Identity Summary Card */}
          <div
            className="saas-card"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 20,
              flexWrap: "wrap"
            }}
          >
            <div className="avatar-circle" style={{ width: 72, height: 72, fontSize: 24 }}>
              {initials}
            </div>
            <div style={{ flex: 1, minWidth: 220 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                <h2 style={{ fontSize: 22 }}>{profile.name}</h2>
                <StatusBadge status="ACTIVE" label={profile.role} />
              </div>
              <div style={{ fontSize: 13.5, color: "var(--text-muted)", marginTop: 4 }}>
                {profile.email}
              </div>
            </div>
            <div
              style={{
                padding: "10px 16px",
                borderRadius: "var(--radius-md)",
                background: "var(--brand-primary-soft)",
                textAlign: "right"
              }}
            >
              <div style={{ fontSize: 11, fontWeight: 600, color: "var(--brand-primary)", textTransform: "uppercase" }}>
                Employee ID
              </div>
              <div style={{ fontFamily: "var(--font-mono)", fontSize: 16, fontWeight: 700, color: "var(--text-primary)" }}>
                EMP-{profile.id}
              </div>
            </div>
          </div>

          {/* Structured Employment Details */}
          <div className="saas-card">
            <div className="saas-card-header">
              <div>
                <div className="saas-card-title">Employment &amp; Contact Information</div>
                <div className="saas-card-sub">Synced directly from Spring Boot profile service</div>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: 16 }}>
              <div style={{ padding: 14, borderRadius: "var(--radius-md)", border: "1px solid var(--border-subtle)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "var(--text-muted)", marginBottom: 4 }}>
                  <IdCard size={14} /> Employee ID
                </div>
                <div style={{ fontSize: 14.5, fontWeight: 600 }}>EMP-{profile.id}</div>
              </div>

              <div style={{ padding: 14, borderRadius: "var(--radius-md)", border: "1px solid var(--border-subtle)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "var(--text-muted)", marginBottom: 4 }}>
                  <Building2 size={14} /> Department / Designation
                </div>
                <div style={{ fontSize: 14.5, fontWeight: 600 }}>
                  {profile.destination || "General Team"}
                </div>
              </div>

              <div style={{ padding: 14, borderRadius: "var(--radius-md)", border: "1px solid var(--border-subtle)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "var(--text-muted)", marginBottom: 4 }}>
                  <UserCheck size={14} /> Reporting Manager
                </div>
                <div style={{ fontSize: 14.5, fontWeight: 600 }}>
                  {profile.managerName || "HR / Organization Admin"}
                </div>
              </div>

              <div style={{ padding: 14, borderRadius: "var(--radius-md)", border: "1px solid var(--border-subtle)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "var(--text-muted)", marginBottom: 4 }}>
                  <Mail size={14} /> Work Email
                </div>
                <div style={{ fontSize: 14.5, fontWeight: 600 }}>{profile.email}</div>
              </div>

              <div style={{ padding: 14, borderRadius: "var(--radius-md)", border: "1px solid var(--border-subtle)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "var(--text-muted)", marginBottom: 4 }}>
                  <CalendarDays size={14} /> Annual Leave Balance
                </div>
                <div style={{ fontSize: 14.5, fontWeight: 600, color: "var(--success)" }}>
                  {profile.leaveBalance} days remaining
                </div>
              </div>

              <div style={{ padding: 14, borderRadius: "var(--radius-md)", border: "1px solid var(--border-subtle)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "var(--text-muted)", marginBottom: 4 }}>
                  <Briefcase size={14} /> Joining Date
                </div>
                <div style={{ fontSize: 13.5, color: "var(--text-muted)" }}>
                  Not stored in backend DTO yet
                </div>
              </div>
            </div>

            <div className="alert-banner info" style={{ marginTop: 18, fontSize: 12.5 }}>
              <Info size={16} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>
                Fields such as <code>joiningDate</code>, <code>phone</code>, and custom <code>avatarUrl</code> upload require extending{" "}
                <code>Employee</code> and <code>ProfileResponse</code> in the Spring Boot backend.
              </span>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
