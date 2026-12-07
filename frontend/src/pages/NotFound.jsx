import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { getHomeRouteForRole, useAuth } from "../context/AuthContext.jsx";

export default function NotFound() {
  const { user } = useAuth();
  const target = user ? getHomeRouteForRole(user.role) : "/";

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "var(--bg-canvas)",
        padding: 24
      }}
    >
      <div className="saas-card" style={{ maxWidth: 400, width: "100%", textAlign: "center", padding: 36 }}>
        <div style={{ fontFamily: "var(--font-mono)", fontSize: 38, fontWeight: 700, color: "var(--brand-primary)", marginBottom: 8 }}>
          404
        </div>
        <h2 style={{ fontSize: 20, marginBottom: 8 }}>Page not found</h2>
        <p style={{ fontSize: 13.5, color: "var(--text-muted)", marginBottom: 22 }}>
          This route does not exist or you do not have role permission to view it.
        </p>
        <Link to={target} className="btn primary">
          <ArrowLeft size={15} />
          Return to Workspace
        </Link>
      </div>
    </div>
  );
}
