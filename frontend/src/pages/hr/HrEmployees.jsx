import React, { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  AlertCircle,
  Check,
  Copy,
  Eye,
  Info,
  LayoutGrid,
  List,
  MessageSquare,
  UserPlus
} from "lucide-react";
import Layout from "../../components/Layout.jsx";
import DataTable from "../../components/DataTable.jsx";
import SearchBar from "../../components/SearchBar.jsx";
import StatusBadge from "../../components/StatusBadge.jsx";
import Modal from "../../components/Modal.jsx";
import FormInput from "../../components/FormInput.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import { CardGridSkeleton } from "../../components/LoadingSkeleton.jsx";
import { employeeService, extractErrorMessage, taskService } from "../../api/services";
import { useAuth } from "../../context/AuthContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";

export default function HrEmployees() {
  const { user } = useAuth();
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [employees, setEmployees] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState("table");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  // Invite modal state
  const [inviteOpen, setInviteOpen] = useState(searchParams.get("invite") === "1");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [lastInvite, setLastInvite] = useState(null);
  const [copiedType, setCopiedType] = useState("");

  // Selected employee profile modal
  const [selectedEmp, setSelectedEmp] = useState(null);

  function loadData() {
    setLoading(true);
    Promise.all([
      employeeService.listMyTeam(),
      taskService.list().catch(() => ({ data: [] }))
    ])
      .then(([empRes, taskRes]) => {
        setEmployees(empRes.data || []);
        setTasks(taskRes.data || []);
      })
      .catch((err) => toast?.error(extractErrorMessage(err, "Could not load employee directory")))
      .finally(() => setLoading(false));
  }

  useEffect(loadData, []);

  async function handleInviteSubmit(e) {
    e.preventDefault();
    setFormError("");
    if (!form.name.trim() || !form.email.trim()) {
      setFormError("Full name and working email are required.");
      return;
    }
    if (form.password && form.password.trim().length < 6) {
      setFormError("Initial password must be at least 6 characters.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await employeeService.invite({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password.trim() ? form.password.trim() : null
      });
      setLastInvite(res.data);
      setForm({ name: "", email: "", password: "" });
      setInviteOpen(false);
      if (searchParams.get("invite")) setSearchParams({});
      toast?.success(`Onboarding credentials generated for ${res.data.name}`);
      loadData();
    } catch (err) {
      setFormError(extractErrorMessage(err, "Failed to invite employee."));
    } finally {
      setSubmitting(false);
    }
  }

  function copyValue(label, text) {
    navigator.clipboard
      .writeText(text)
      .then(() => {
        setCopiedType(label);
        toast?.success(`${label} copied to clipboard`);
        setTimeout(() => setCopiedType(""), 2400);
      })
      .catch(() => toast?.info(text));
  }

  function handleCopyShareMessage(invite) {
    const fullUrl = `${window.location.origin}${invite.inviteLink}`;
    const loginUrl = `${window.location.origin}/login?portal=employee`;
    const managerName = user?.name || "HR Team";
    const msg = invite.temporaryPassword
      ? `Hi ${invite.name},\n\nWelcome to Huddl! ${managerName} created your employee account.\n\nSign in here: ${loginUrl}\nEmail: ${invite.email}\nTemporary Password: ${invite.temporaryPassword}\n\n(Or set your own password: ${fullUrl})`
      : `Hi ${invite.name},\n\n${managerName} invited you to join Huddl!\n\nActivate your employee account and choose your password here:\n${fullUrl}`;
    copyValue("Invitation message", msg);
  }

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return employees.filter((e) => {
      const matchesStatus = statusFilter === "ALL" || e.status === statusFilter;
      const matchesQuery =
        !q ||
        e.name?.toLowerCase().includes(q) ||
        e.email?.toLowerCase().includes(q) ||
        e.destination?.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [employees, statusFilter, search]);

  const activeCount = employees.filter((e) => e.status === "ACTIVE").length;
  const invitedCount = employees.filter((e) => e.status === "INVITED").length;

  const selectedEmpTasks = useMemo(() => {
    if (!selectedEmp) return [];
    return tasks.filter(
      (t) =>
        t.assigneeEmail?.toLowerCase() === selectedEmp.email?.toLowerCase() ||
        t.assigneeName === selectedEmp.name
    );
  }, [selectedEmp, tasks]);

  const columns = [
    {
      key: "name",
      header: "Employee",
      render: (emp) => {
        const initials = emp.name
          ? emp.name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase()
          : "?";
        return (
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div className="avatar-circle" style={{ width: 34, height: 34, fontSize: 12 }}>
              {initials}
            </div>
            <div>
              <div style={{ fontWeight: 600, color: "var(--text-primary)" }}>{emp.name}</div>
              <div style={{ fontSize: 12, color: "var(--text-muted)" }}>{emp.email}</div>
            </div>
          </div>
        );
      }
    },
    {
      key: "id",
      header: "Employee ID",
      render: (emp) => <code>EMP-{emp.id}</code>
    },
    {
      key: "destination",
      header: "Department / Role",
      render: (emp) => emp.destination || <span style={{ color: "var(--text-muted)" }}>General Team</span>
    },
    {
      key: "status",
      header: "Status",
      render: (emp) => <StatusBadge status={emp.status} />
    },
    {
      key: "leaveBalance",
      header: "Leave Balance",
      render: (emp) => <strong>{emp.leaveBalance} days</strong>
    },
    {
      key: "actions",
      header: "Actions",
      render: (emp) => (
        <div style={{ display: "flex", gap: 6 }} onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            className="btn sm"
            onClick={() => setSelectedEmp(emp)}
          >
            <Eye size={13} /> Profile
          </button>
          <Link to={`/hr/messages?with=${emp.id}`} className="btn sm">
            <MessageSquare size={13} /> Message
          </Link>
        </div>
      )
    }
  ];

  return (
    <Layout>
      <div className="page-header">
        <div>
          <span className="page-eyebrow">People Operations</span>
          <h1 className="page-title">Employee Directory</h1>
          <p className="page-subtitle">
            Manage your workforce, onboard new employees, inspect leave balances, and jump to 1:1 chats.
          </p>
        </div>

        <div className="page-actions">
          {user?.email && (
            <button
              type="button"
              className="btn"
              onClick={() => copyValue("HR Manager email", user.email)}
              title="Share this email so employees can join your team on Signup"
            >
              <Copy size={14} />
              Team Email: {user.email}
            </button>
          )}
          <button
            type="button"
            className="btn primary"
            onClick={() => setInviteOpen(true)}
          >
            <UserPlus size={15} />
            Add Employee
          </button>
        </div>
      </div>

      {/* Generated Invitation Credential Banner */}
      {lastInvite && (
        <div className="alert-banner success" style={{ marginBottom: 20, justifyContent: "space-between", flexWrap: "wrap", gap: 14 }}>
          <div style={{ flex: 1, minWidth: 260 }}>
            <div style={{ fontWeight: 700, marginBottom: 4 }}>
              Invitation Ready for {lastInvite.name} ({lastInvite.status})
            </div>
            <div style={{ fontSize: 12.5, lineHeight: 1.6 }}>
              <div>Email: <code>{lastInvite.email}</code></div>
              {lastInvite.temporaryPassword && (
                <div>Temporary Password: <code>{lastInvite.temporaryPassword}</code></div>
              )}
              <div style={{ marginTop: 4, wordBreak: "break-all" }}>
                Activation URL: <code>{window.location.origin}{lastInvite.inviteLink}</code>
              </div>
            </div>
          </div>

          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <button
              type="button"
              className="btn primary sm"
              onClick={() => handleCopyShareMessage(lastInvite)}
            >
              {copiedType === "Invitation message" ? <Check size={13} /> : <Copy size={13} />}
              Copy Share Message
            </button>
            <button
              type="button"
              className="btn sm"
              onClick={() =>
                copyValue("Activation link", `${window.location.origin}${lastInvite.inviteLink}`)
              }
            >
              <Copy size={13} /> Copy Link
            </button>
          </div>
        </div>
      )}

      {/* Toolbar: Filters, View Mode Toggle, Search */}
      <div className="toolbar-row">
        <div className="segmented-control">
          <button
            type="button"
            className={`segmented-btn ${statusFilter === "ALL" ? "active" : ""}`}
            onClick={() => setStatusFilter("ALL")}
          >
            All <span className="segmented-count">{employees.length}</span>
          </button>
          <button
            type="button"
            className={`segmented-btn ${statusFilter === "ACTIVE" ? "active" : ""}`}
            onClick={() => setStatusFilter("ACTIVE")}
          >
            Active <span className="segmented-count">{activeCount}</span>
          </button>
          <button
            type="button"
            className={`segmented-btn ${statusFilter === "INVITED" ? "active" : ""}`}
            onClick={() => setStatusFilter("INVITED")}
          >
            Invited <span className="segmented-count">{invitedCount}</span>
          </button>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search employees by name or email…"
          />
          <div className="segmented-control">
            <button
              type="button"
              className={`segmented-btn ${viewMode === "table" ? "active" : ""}`}
              onClick={() => setViewMode("table")}
              title="Table View"
            >
              <List size={14} />
            </button>
            <button
              type="button"
              className={`segmented-btn ${viewMode === "grid" ? "active" : ""}`}
              onClick={() => setViewMode("grid")}
              title="Card View"
            >
              <LayoutGrid size={14} />
            </button>
          </div>
        </div>
      </div>

      {viewMode === "table" ? (
        <DataTable
          columns={columns}
          data={filtered}
          loading={loading}
          onRowClick={(emp) => setSelectedEmp(emp)}
          emptyIcon="users"
          emptyTitle={search ? "No matching employees" : "No employees onboarded yet"}
          emptySubtitle={
            search
              ? "Try another name or email keyword."
              : "Click \"Add Employee\" to invite your first team member."
          }
        />
      ) : loading ? (
        <CardGridSkeleton count={3} />
      ) : filtered.length === 0 ? (
        <div className="saas-card">
          <EmptyState
            icon="users"
            title="No employees found"
            subtitle="Adjust your search or add a new team member."
          />
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 16 }}>
          {filtered.map((emp) => {
            const initials = emp.name
              ? emp.name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase()
              : "?";
            return (
              <div
                key={emp.id}
                className="saas-card"
                style={{ cursor: "pointer" }}
                onClick={() => setSelectedEmp(emp)}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div className="avatar-circle" style={{ width: 42, height: 42, fontSize: 14 }}>
                    {initials}
                  </div>
                  <StatusBadge status={emp.status} />
                </div>

                <div style={{ marginTop: 12 }}>
                  <div style={{ fontSize: 15, fontWeight: 600, color: "var(--text-primary)" }}>
                    {emp.name}
                  </div>
                  <div style={{ fontSize: 12.5, color: "var(--text-muted)", marginTop: 2 }}>
                    {emp.email}
                  </div>
                  <div style={{ fontSize: 12, color: "var(--text-secondary)", marginTop: 6 }}>
                    ID: <code>EMP-{emp.id}</code> · {emp.destination || "General Team"}
                  </div>
                </div>

                <div
                  style={{
                    marginTop: 14,
                    paddingTop: 12,
                    borderTop: "1px solid var(--border-subtle)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between"
                  }}
                >
                  <span style={{ fontSize: 12.5, color: "var(--text-muted)" }}>
                    Leave balance: <strong style={{ color: "var(--text-primary)" }}>{emp.leaveBalance}d</strong>
                  </span>
                  <Link
                    to={`/hr/messages?with=${emp.id}`}
                    className="btn sm"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <MessageSquare size={13} /> Message
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Employee Modal */}
      <Modal
        open={inviteOpen}
        onClose={() => {
          setInviteOpen(false);
          setFormError("");
          if (searchParams.get("invite")) setSearchParams({});
        }}
        title="Add New Employee"
        subtitle="Onboard an employee to your organization via invite link or initial password."
      >
        <form onSubmit={handleInviteSubmit} noValidate>
          {formError && (
            <div className="alert-banner error" style={{ marginBottom: 14 }}>
              <AlertCircle size={16} />
              <span>{formError}</span>
            </div>
          )}

          <FormInput
            id="emp-name"
            label="Full name *"
            placeholder="Marcus Vance"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />

          <FormInput
            id="emp-email"
            label="Working email *"
            type="email"
            placeholder="marcus@company.com"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />

          <FormInput
            id="emp-pass"
            label="Initial password (optional)"
            type="password"
            placeholder="Leave blank to send self-service invite link"
            hint="If provided (min 6 chars), the employee account activates immediately."
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />

          <div className="alert-banner info" style={{ marginBottom: 16 }}>
            <Info size={16} style={{ flexShrink: 0, marginTop: 2 }} />
            <div style={{ fontSize: 12 }}>
              Note: Backend <code>POST /api/employees</code> currently persists <code>name</code>,{" "}
              <code>email</code>, and optional <code>password</code>. Department/designation assignment requires a backend DTO update.
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
            <button type="button" className="btn" onClick={() => setInviteOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn primary" disabled={submitting}>
              {submitting ? "Creating employee…" : "Create & Generate Invite"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Employee Profile Inspection Modal */}
      <Modal
        open={Boolean(selectedEmp)}
        onClose={() => setSelectedEmp(null)}
        title="Employee Profile"
        subtitle={selectedEmp ? `EMP-${selectedEmp.id}` : ""}
        maxWidth={560}
      >
        {selectedEmp && (
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 18 }}>
              <div className="avatar-circle" style={{ width: 52, height: 52, fontSize: 18 }}>
                {selectedEmp.name
                  ? selectedEmp.name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase()
                  : "?"}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 18, fontWeight: 700 }}>{selectedEmp.name}</div>
                <div style={{ fontSize: 13, color: "var(--text-muted)" }}>{selectedEmp.email}</div>
              </div>
              <StatusBadge status={selectedEmp.status} />
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 12,
                padding: 14,
                borderRadius: "var(--radius-md)",
                background: "var(--bg-canvas)",
                border: "1px solid var(--border-subtle)",
                marginBottom: 18
              }}
            >
              <div>
                <div style={{ fontSize: 11.5, color: "var(--text-muted)" }}>Department / Designation</div>
                <div style={{ fontSize: 13.5, fontWeight: 600, marginTop: 2 }}>
                  {selectedEmp.destination || "Not assigned"}
                </div>
              </div>
              <div>
                <div style={{ fontSize: 11.5, color: "var(--text-muted)" }}>Leave Balance</div>
                <div style={{ fontSize: 13.5, fontWeight: 600, marginTop: 2 }}>
                  {selectedEmp.leaveBalance} days remaining
                </div>
              </div>
              <div>
                <div style={{ fontSize: 11.5, color: "var(--text-muted)" }}>Reporting Manager</div>
                <div style={{ fontSize: 13.5, fontWeight: 600, marginTop: 2 }}>
                  {selectedEmp.managerName || user?.name}
                </div>
              </div>
              <div>
                <div style={{ fontSize: 11.5, color: "var(--text-muted)" }}>Assigned Tasks</div>
                <div style={{ fontSize: 13.5, fontWeight: 600, marginTop: 2 }}>
                  {selectedEmpTasks.length} total
                </div>
              </div>
            </div>

            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>Recent Assigned Tasks</div>
            {selectedEmpTasks.length === 0 ? (
              <div style={{ fontSize: 12.5, color: "var(--text-muted)", marginBottom: 16 }}>
                No tasks assigned to this employee yet.
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 16 }}>
                {selectedEmpTasks.slice(0, 4).map((t) => (
                  <div
                    key={t.id}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "8px 10px",
                      border: "1px solid var(--border-subtle)",
                      borderRadius: "var(--radius-sm)"
                    }}
                  >
                    <span style={{ fontSize: 13 }}>{t.title}</span>
                    <StatusBadge status={t.status} />
                  </div>
                ))}
              </div>
            )}

            <div className="alert-banner warning" style={{ fontSize: 12 }}>
              <Info size={15} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>
                Editing employee fields, changing departments, and deactivating accounts require adding{" "}
                <code>PATCH /api/employees/&#123;id&#125;</code> and <code>AccountStatus.INACTIVE</code> in the backend.
              </span>
            </div>
          </div>
        )}
      </Modal>
    </Layout>
  );
}
