import React, { useState } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { AlertCircle, Briefcase, ShieldCheck, UserCheck, X } from "lucide-react";
import AuthSplitShell from "../components/AuthSplitShell.jsx";
import FormInput from "../components/FormInput.jsx";
import Logo from "../components/Logo.jsx";
import { extractErrorMessage } from "../api/services";
import { getHomeRouteForRole, useAuth } from "../context/AuthContext.jsx";

export default function Signup() {
  const { user, signup } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const initialRole = searchParams.get("role") === "employee" ? "EMPLOYEE" : "MANAGER";
  const [role, setRole] = useState(initialRole);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [managerEmail, setManagerEmail] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (user) {
    return <Navigate to={getHomeRouteForRole(user.role)} replace />;
  }

  function validate() {
    const errs = {};
    if (!name.trim()) errs.name = "Full name is required.";
    if (!email.trim()) errs.email = "Email address is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errs.email = "Enter a valid email address.";
    }
    if (!password || password.length < 6) {
      errs.password = "Password must be at least 6 characters.";
    }
    if (
      role === "EMPLOYEE" &&
      managerEmail.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(managerEmail.trim())
    ) {
      errs.managerEmail = "Enter a valid HR Manager email address or leave blank.";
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
      const authenticated = await signup(
        name.trim(),
        email.trim(),
        password,
        role,
        role === "EMPLOYEE" ? managerEmail.trim() : null
      );
      navigate(getHomeRouteForRole(authenticated.role), { replace: true });
    } catch (err) {
      setApiError(extractErrorMessage(err, "Could not create account."));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthSplitShell
      badgeText="Open Workspace Access"
      headline="Start collaborating on Huddl as HR or an Employee."
      subtext="Create an HR Manager workspace to manage your team, or sign up as an Employee to collaborate immediately."
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
        <Logo size={26} />
        <span style={{ fontFamily: "var(--font-display)", fontSize: 19, fontWeight: 700 }}>
          Huddl
        </span>
      </div>

      <h2 style={{ fontSize: 22, marginBottom: 4 }}>Create your account</h2>
      <p style={{ fontSize: 13.5, color: "var(--text-muted)", margin: "0 0 18px" }}>
        Select your access type to get started immediately.
      </p>

      {/* Role Selector: HR Manager vs Employee */}
      <div className="portal-switch" role="tablist" aria-label="Account Type Selection">
        <button
          type="button"
          role="tab"
          aria-selected={role === "MANAGER"}
          className={`portal-switch-btn ${role === "MANAGER" ? "active" : ""}`}
          onClick={() => {
            setRole("MANAGER");
            setApiError("");
          }}
        >
          <Briefcase size={15} />
          HR Manager
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={role === "EMPLOYEE"}
          className={`portal-switch-btn ${role === "EMPLOYEE" ? "active" : ""}`}
          onClick={() => {
            setRole("EMPLOYEE");
            setApiError("");
          }}
        >
          <UserCheck size={15} />
          Employee
        </button>
      </div>

      <div className="alert-banner info" style={{ marginBottom: 18 }}>
        <ShieldCheck size={16} style={{ flexShrink: 0, marginTop: 2 }} />
        <div>
          <strong>{role === "MANAGER" ? "HR Manager Workspace" : "Employee Account"}</strong>
          <div style={{ fontSize: 12, marginTop: 2 }}>
            {role === "MANAGER"
              ? "Full administrative access to onboard employees, assign tasks, approve leave, and inspect analytics."
              : "Access your personal task board, direct messaging, leave requests, and profile."}
          </div>
        </div>
      </div>

      {apiError && (
        <div className="alert-banner error" style={{ marginBottom: 16 }}>
          <AlertCircle size={16} style={{ flexShrink: 0 }} />
          <span style={{ flex: 1 }}>{apiError}</span>
          <button
            type="button"
            onClick={() => setApiError("")}
            style={{ background: "transparent", border: "none", color: "inherit", cursor: "pointer" }}
          >
            <X size={14} />
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <FormInput
          id="name"
          label="Full name"
          placeholder="Jordan Miller"
          value={name}
          error={fieldErrors.name}
          onChange={(e) => {
            setName(e.target.value);
            if (fieldErrors.name) setFieldErrors((p) => ({ ...p, name: "" }));
          }}
          autoComplete="name"
          required
        />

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

        {role === "EMPLOYEE" && (
          <FormInput
            id="manager-email"
            label="HR Manager Email (optional)"
            type="email"
            placeholder="hr.manager@company.com"
            hint="Enter your HR Manager's email to join their team, or leave blank."
            value={managerEmail}
            error={fieldErrors.managerEmail}
            onChange={(e) => {
              setManagerEmail(e.target.value);
              if (fieldErrors.managerEmail) setFieldErrors((p) => ({ ...p, managerEmail: "" }));
            }}
          />
        )}

        <FormInput
          id="password"
          label="Password"
          type="password"
          placeholder="At least 6 characters"
          value={password}
          error={fieldErrors.password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: "" }));
          }}
          autoComplete="new-password"
          required
        />

        <button
          type="submit"
          className="btn primary lg"
          style={{ width: "100%", marginTop: 6 }}
          disabled={submitting}
        >
          {submitting
            ? "Creating account…"
            : role === "MANAGER"
            ? "Create HR Workspace"
            : "Create Employee Account"}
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
        Already have an account?{" "}
        <Link to="/login" style={{ color: "var(--brand-primary)", fontWeight: 600 }}>
          Sign in →
        </Link>
      </div>
    </AuthSplitShell>
  );
}
