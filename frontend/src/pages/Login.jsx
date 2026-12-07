import React, { useState } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { AlertCircle, Briefcase, Loader2, UserCheck, X } from "lucide-react";
import AuthSplitShell from "../components/AuthSplitShell.jsx";
import FormInput from "../components/FormInput.jsx";
import Logo from "../components/Logo.jsx";
import { extractErrorMessage } from "../api/services";
import { getHomeRouteForRole, useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";

export default function Login() {
  const { user, login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const initialPortal = searchParams.get("portal") === "employee" ? "EMPLOYEE" : "HR";
  const [portal, setPortal] = useState(initialPortal);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [fieldErrors, setFieldErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (user) {
    return <Navigate to={getHomeRouteForRole(user.role)} replace />;
  }

  function validate() {
    const errs = {};
    if (!email.trim()) {
      errs.email = "Email address is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errs.email = "Please enter a valid work email address.";
    }
    if (!password) {
      errs.password = "Password is required.";
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setApiError("");
    if (!validate()) return;

    setSubmitting(true);
    try {
      // Authenticate via Spring Boot & rely strictly on backend JWT role for routing
      const authenticatedUser = await login(email.trim(), password, rememberMe);
      const actualRole = authenticatedUser.role;

      if (portal === "HR" && actualRole !== "MANAGER") {
        toast?.info("Signed in with your Employee account. Redirecting to Employee Workspace.");
      } else if (portal === "EMPLOYEE" && actualRole === "MANAGER") {
        toast?.info("Signed in with your HR Manager account. Redirecting to HR Console.");
      }

      navigate(getHomeRouteForRole(actualRole), { replace: true });
    } catch (err) {
      setApiError(extractErrorMessage(err, "Invalid email or password. Please verify your credentials."));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthSplitShell>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
        <Logo size={26} />
        <span style={{ fontFamily: "var(--font-display)", fontSize: 19, fontWeight: 700 }}>
          Huddl
        </span>
      </div>

      <h2 style={{ fontSize: 22, marginBottom: 4 }}>Welcome back</h2>
      <p style={{ fontSize: 13.5, color: "var(--text-muted)", margin: "0 0 20px" }}>
        Choose your portal below and sign in with your Huddl credentials.
      </p>

      {/* Two Distinct Entry Options: HR Login & Employee Login */}
      <div className="portal-switch" role="tablist" aria-label="Login Portal Selection">
        <button
          type="button"
          role="tab"
          aria-selected={portal === "HR"}
          className={`portal-switch-btn ${portal === "HR" ? "active" : ""}`}
          onClick={() => {
            setPortal("HR");
            setApiError("");
          }}
        >
          <Briefcase size={15} />
          HR Login
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={portal === "EMPLOYEE"}
          className={`portal-switch-btn ${portal === "EMPLOYEE" ? "active" : ""}`}
          onClick={() => {
            setPortal("EMPLOYEE");
            setApiError("");
          }}
        >
          <UserCheck size={15} />
          Employee Login
        </button>
      </div>

      <div
        style={{
          fontSize: 12,
          color: "var(--text-muted)",
          background: "var(--bg-canvas)",
          border: "1px solid var(--border-subtle)",
          borderRadius: "var(--radius-md)",
          padding: "9px 12px",
          marginBottom: 18
        }}
      >
        {portal === "HR"
          ? "Sign in to manage employees, assign tasks, review leave requests, and inspect analytics."
          : "Sign in to view your assigned tasks, collaborate with HR, and manage time off."}
      </div>

      {apiError && (
        <div className="alert-banner error" style={{ marginBottom: 16 }}>
          <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
          <span style={{ flex: 1 }}>{apiError}</span>
          <button
            type="button"
            onClick={() => setApiError("")}
            aria-label="Dismiss error"
            style={{ background: "transparent", border: "none", color: "inherit", cursor: "pointer", padding: 0 }}
          >
            <X size={14} />
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <FormInput
          id="email"
          label="Email address"
          type="email"
          placeholder="name@company.com"
          value={email}
          error={fieldErrors.email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: "" }));
          }}
          autoComplete="email"
          required
        />

        <FormInput
          id="password"
          label="Password"
          type="password"
          placeholder="Enter your password"
          value={password}
          error={fieldErrors.password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: "" }));
          }}
          rightLabel={
            <Link
              to="/forgot-password"
              style={{ fontSize: 12.5, fontWeight: 500, color: "var(--brand-primary)" }}
            >
              Forgot password?
            </Link>
          }
          autoComplete="current-password"
          required
        />

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
          <label style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 13, color: "var(--text-secondary)", cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              style={{ accentColor: "var(--brand-primary)", width: 15, height: 15 }}
            />
            Remember me
          </label>
        </div>

        <button
          type="submit"
          className="btn primary lg"
          style={{ width: "100%" }}
          disabled={submitting}
        >
          {submitting && <Loader2 size={16} style={{ animation: "spin 1s linear infinite" }} />}
          {submitting
            ? "Authenticating…"
            : portal === "HR"
            ? "Sign in to HR Workspace"
            : "Sign in to Employee Portal"}
        </button>
      </form>

      <div
        style={{
          marginTop: 20,
          paddingTop: 16,
          borderTop: "1px solid var(--border-subtle)",
          textAlign: "center",
          fontSize: 13,
          color: "var(--text-muted)"
        }}
      >
        {portal === "HR" ? (
          <>
            Launching a new organization?{" "}
            <Link to="/signup?role=hr" style={{ color: "var(--brand-primary)", fontWeight: 600 }}>
              Create HR account →
            </Link>
          </>
        ) : (
          <>
            New employee?{" "}
            <Link to="/signup?role=employee" style={{ color: "var(--brand-primary)", fontWeight: 600 }}>
              Create Employee account →
            </Link>
          </>
        )}
      </div>
    </AuthSplitShell>
  );
}
