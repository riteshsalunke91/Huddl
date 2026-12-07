import React, { useState } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, ArrowLeft, CheckCircle2 } from "lucide-react";
import AuthSplitShell from "../components/AuthSplitShell.jsx";
import FormInput from "../components/FormInput.jsx";
import Logo from "../components/Logo.jsx";
import { authService, extractErrorMessage } from "../api/services";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [devLink, setDevLink] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (!email.trim()) {
      setError("Please enter your registered work email.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await authService.forgotPassword({ email: email.trim() });
      setSubmitted(true);
      if (res.data?.devResetLink) {
        setDevLink(res.data.devResetLink);
      }
    } catch (err) {
      setError(extractErrorMessage(err, "Unable to process password reset request."));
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

      <h2 style={{ fontSize: 22, marginBottom: 6 }}>Reset your password</h2>
      <p style={{ fontSize: 13.5, color: "var(--text-muted)", margin: "0 0 20px" }}>
        Enter your work email and we will generate a secure password reset token.
      </p>

      {!submitted ? (
        <form onSubmit={handleSubmit} noValidate>
          {error && (
            <div className="alert-banner error" style={{ marginBottom: 14 }}>
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          <FormInput
            id="email"
            label="Work email"
            type="email"
            placeholder="name@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <button
            type="submit"
            className="btn primary lg"
            style={{ width: "100%" }}
            disabled={submitting}
          >
            {submitting ? "Generating reset link…" : "Send Reset Link"}
          </button>
        </form>
      ) : (
        <div>
          <div className="alert-banner success" style={{ marginBottom: 16 }}>
            <CheckCircle2 size={17} style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <strong>Request processed</strong>
              <div style={{ fontSize: 12.5, marginTop: 2 }}>
                If an active account exists for <strong>{email}</strong>, a reset token has been generated.
              </div>
            </div>
          </div>

          {devLink && (
            <div className="alert-banner info" style={{ marginBottom: 16, flexDirection: "column" }}>
              <strong style={{ fontSize: 12.5 }}>Direct Reset Link (Returned by Server)</strong>
              <Link to={devLink} className="btn primary sm" style={{ marginTop: 4 }}>
                Proceed to Reset Password →
              </Link>
            </div>
          )}
        </div>
      )}

      <div style={{ marginTop: 20, textAlign: "center" }}>
        <Link
          to="/login"
          style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13, color: "var(--text-muted)", fontWeight: 500 }}
        >
          <ArrowLeft size={14} /> Back to Sign In
        </Link>
      </div>
    </AuthSplitShell>
  );
}
