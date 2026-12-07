import React, { useEffect, useState } from "react";
import { Bell, KeyRound, User } from "lucide-react";
import Layout from "../../components/Layout.jsx";
import FormInput from "../../components/FormInput.jsx";
import { MetricSkeleton } from "../../components/LoadingSkeleton.jsx";
import { extractErrorMessage, profileService } from "../../api/services";
import { useAuth } from "../../context/AuthContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";

export default function Settings() {
  const { updateUserName } = useAuth();
  const toast = useToast();

  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [savingName, setSavingName] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  const [emailAlerts, setEmailAlerts] = useState(
    () => localStorage.getItem("huddl_pref_email_alerts") !== "false"
  );

  useEffect(() => {
    setLoading(true);
    profileService
      .getProfile()
      .then((res) => {
        setName(res.data.name || "");
        setEmail(res.data.email || "");
      })
      .catch((err) => toast?.error(extractErrorMessage(err, "Could not load account settings")))
      .finally(() => setLoading(false));
  }, []);

  async function handleSaveName(e) {
    e.preventDefault();
    if (!name.trim()) return;
    setSavingName(true);
    try {
      const res = await profileService.updateProfile({ name: name.trim() });
      updateUserName(res.data.name);
      toast?.success("Account display name updated");
    } catch (err) {
      toast?.error(extractErrorMessage(err, "Could not update name"));
    } finally {
      setSavingName(false);
    }
  }

  async function handleSavePassword(e) {
    e.preventDefault();
    if (!currentPassword || !newPassword) return;
    if (newPassword.length < 6) {
      toast?.error("New password must be at least 6 characters.");
      return;
    }
    setSavingPassword(true);
    try {
      await profileService.changePassword({ currentPassword, newPassword });
      setCurrentPassword("");
      setNewPassword("");
      toast?.success("Password updated successfully");
    } catch (err) {
      toast?.error(extractErrorMessage(err, "Could not change password"));
    } finally {
      setSavingPassword(false);
    }
  }

  function toggleEmailAlerts() {
    const next = !emailAlerts;
    setEmailAlerts(next);
    localStorage.setItem("huddl_pref_email_alerts", String(next));
    toast?.success(next ? "Workspace email preferences enabled" : "Workspace email preferences muted");
  }

  return (
    <Layout>
      <div className="page-header">
        <div>
          <span className="page-eyebrow">Account &amp; Security</span>
          <h1 className="page-title">Settings</h1>
          <p className="page-subtitle">
            Manage your display name, security credentials, and notification preferences.
          </p>
        </div>
      </div>

      {loading ? (
        <MetricSkeleton count={2} />
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 20, maxWidth: 720 }}>
          {/* Account Name */}
          <div className="saas-card">
            <div className="saas-card-header">
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <User size={17} color="var(--brand-primary)" />
                <div>
                  <div className="saas-card-title">Display Profile</div>
                  <div className="saas-card-sub">Signed in as {email}</div>
                </div>
              </div>
            </div>

            <form onSubmit={handleSaveName}>
              <FormInput
                id="settings-name"
                label="Full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <button
                type="submit"
                className="btn primary"
                disabled={savingName || !name.trim()}
              >
                {savingName ? "Saving…" : "Save Changes"}
              </button>
            </form>
          </div>

          {/* Password Update */}
          <div className="saas-card">
            <div className="saas-card-header">
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <KeyRound size={17} color="var(--brand-primary)" />
                <div>
                  <div className="saas-card-title">Password &amp; Security</div>
                  <div className="saas-card-sub">Update your login credentials anytime</div>
                </div>
              </div>
            </div>

            <form onSubmit={handleSavePassword}>
              <FormInput
                id="current-pw"
                label="Current password"
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
              />
              <FormInput
                id="new-pw"
                label="New password"
                type="password"
                placeholder="At least 6 characters"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
              <button
                type="submit"
                className="btn primary"
                disabled={savingPassword || !currentPassword || !newPassword}
              >
                {savingPassword ? "Updating…" : "Update Password"}
              </button>
            </form>
          </div>

          {/* Local Preferences */}
          <div className="saas-card">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <Bell size={17} color="var(--brand-primary)" />
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>Browser Notification Preference</div>
                  <div style={{ fontSize: 12.5, color: "var(--text-muted)" }}>
                    Stored locally in your browser for workspace alert preferences.
                  </div>
                </div>
              </div>
              <button
                type="button"
                className={`btn ${emailAlerts ? "primary" : ""}`}
                onClick={toggleEmailAlerts}
              >
                {emailAlerts ? "Enabled" : "Disabled"}
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
