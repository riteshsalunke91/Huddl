import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import AuthSplitShell from "../components/AuthSplitShell.jsx";
import FormInput from "../components/FormInput.jsx";
import Logo from "../components/Logo.jsx";
import { authService, extractErrorMessage } from "../api/services";

export default function SetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token");
  const mode = searchParams.get("mode") || "reset";

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setSubmitting(true);
    try {
      await authService.setPassword({ token, password });
      setDone(true);
      setTimeout(() => navigate("/login"), 1800);
    } catch (err) {
      setError(extractErrorMessage(err, "Could not set password. The link may be invalid or expired."));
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

      {!token ? (
        <div>
          <h2 style={{ fontSize: 22, marginBottom: 8 }}>Invalid activation link</h2>
          <p style={{ fontSize: 13.5, color: "var(--text-muted)", marginBottom: 20 }}>
            This URL is missing a valid activation token. Please use the complete link provided by your HR Manager.
          </p>
          <Link to="/login" className="btn primary" style={{ width: "100%" }}>
            Back to Sign In
          </Link>
        </div>
      ) : done ? (
        <div className="alert-banner success">
          <CheckCircle2 size={18} />
          <div>
            <strong>Password saved successfully!</strong>
            <div style={{ fontSize: 12.5, marginTop: 2 }}>
              Redirecting you to the login screen…
            </div>
          </div>
        </div>
      ) : (
        <>
          <h2 style={{ fontSize: 22, marginBottom: 4 }}>
            {mode === "invite" ? "Activate your account" : "Set new password"}
          </h2>
          <p style={{ fontSize: 13.5, color: "var(--text-muted)", margin: "0 0 20px" }}>
            {mode === "invite"
              ? "Welcome to Huddl. Create a password to access your employee workspace."
              : "Choose a strong new password for your account."}
          </p>

          {error && (
            <div className="alert-banner error" style={{ marginBottom: 14 }}>
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <FormInput
              id="password"
              label="New password"
              type="password"
              placeholder="At least 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <FormInput
              id="confirm"
              label="Confirm password"
              type="password"
              placeholder="Re-enter your password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              required
            />

            <button
              type="submit"
              className="btn primary lg"
              style={{ width: "100%" }}
              disabled={submitting}
            >
              {submitting
                ? "Activating…"
                : mode === "invite"
                ? "Activate Employee Account"
                : "Update Password"}
            </button>
          </form>
        </>
      )}
    </AuthSplitShell>
  );
}
