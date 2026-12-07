import React from "react";
import { Link, Navigate } from "react-router-dom";
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  CalendarDays,
  CheckSquare,
  MessageSquare,
  ShieldCheck,
  UserCheck
} from "lucide-react";
import Logo from "../components/Logo.jsx";
import { getHomeRouteForRole, useAuth } from "../context/AuthContext.jsx";

const FEATURES = [
  {
    title: "ClickUp-style Task Boards",
    desc: "Assign tasks with deadlines and visual attachments, tracked cleanly across List and Kanban views.",
    icon: CheckSquare,
    color: "#4f46e5",
    bg: "#eef2ff"
  },
  {
    title: "Leave & Attendance",
    desc: "Employees submit time-off requests with live day calculation while HR approves in one click.",
    icon: CalendarDays,
    color: "#059669",
    bg: "#ecfdf5"
  },
  {
    title: "Slack-like Direct Chat",
    desc: "Focused HR and team conversations with image sharing, unread counters, and timestamps.",
    icon: MessageSquare,
    color: "#2563eb",
    bg: "#eff6ff"
  },
  {
    title: "Workforce Analytics",
    desc: "Real-time insights on team completion velocity, employee workload, and approved leave trends.",
    icon: BarChart3,
    color: "#d97706",
    bg: "#fffbeb"
  }
];

export default function Landing() {
  const { user } = useAuth();

  if (user) {
    return <Navigate to={getHomeRouteForRole(user.role)} replace />;
  }

  return (
    <div className="landing-shell">
      <header className="landing-nav">
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <Logo size={28} />
          <span style={{ fontFamily: "var(--font-display)", fontSize: 20, fontWeight: 700 }}>
            Huddl
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <Link to="/login" className="btn">
            Sign in
          </Link>
          <Link to="/signup" className="btn primary">
            Get started
            <ArrowRight size={15} />
          </Link>
        </div>
      </header>

      <section className="landing-hero">
        <span className="status-badge indigo">
          <ShieldCheck size={13} />
          Enterprise HR &amp; Employee Collaboration
        </span>
        <h1>
          Run HR operations and daily collaboration in{" "}
          <span style={{ color: "var(--brand-primary)" }}>one focused workspace</span>
        </h1>
        <p style={{ fontSize: 16.5, color: "var(--text-muted)", lineHeight: 1.6, margin: "0 auto 28px", maxWidth: 640 }}>
          Built for growing teams using Spring Boot &amp; React. Separate purpose-built portals for HR leadership and employees—connected in real time.
        </p>

        <div style={{ display: "flex", justifyContent: "center", gap: 12, flexWrap: "wrap" }}>
          <Link to="/login?portal=hr" className="btn primary lg">
            <Briefcase size={16} />
            HR Portal Sign In
          </Link>
          <Link to="/login?portal=employee" className="btn lg">
            <UserCheck size={16} />
            Employee Portal Sign In
          </Link>
        </div>

        <div style={{ marginTop: 16, fontSize: 13, color: "var(--text-muted)" }}>
          Setting up a new organization?{" "}
          <Link to="/signup" style={{ color: "var(--brand-primary)", fontWeight: 600 }}>
            Create an HR Manager workspace →
          </Link>
        </div>
      </section>

      <section className="landing-features">
        {FEATURES.map((f) => {
          const Icon = f.icon;
          return (
            <div className="saas-card" key={f.title}>
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 10,
                  background: f.bg,
                  color: f.color,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: 14
                }}
              >
                <Icon size={20} />
              </div>
              <h3 style={{ fontSize: 15.5, marginBottom: 6 }}>{f.title}</h3>
              <p style={{ fontSize: 13, color: "var(--text-muted)", margin: 0, lineHeight: 1.55 }}>
                {f.desc}
              </p>
            </div>
          );
        })}
      </section>
    </div>
  );
}
