import React, { useEffect, useMemo, useState } from "react";
import { AlertCircle, CalendarDays, CalendarPlus } from "lucide-react";
import Layout from "../../components/Layout.jsx";
import DataTable from "../../components/DataTable.jsx";
import FormInput from "../../components/FormInput.jsx";
import StatusBadge from "../../components/StatusBadge.jsx";
import { MetricSkeleton } from "../../components/LoadingSkeleton.jsx";
import { extractErrorMessage, leaveService } from "../../api/services";
import { useToast } from "../../context/ToastContext.jsx";

function countDays(startStr, endStr) {
  if (!startStr || !endStr) return 0;
  const s = new Date(startStr);
  const e = new Date(endStr);
  if (e < s) return -1;
  return Math.ceil(Math.abs(e - s) / (1000 * 60 * 60 * 24)) + 1;
}

export default function EmployeeLeave() {
  const toast = useToast();
  const [requests, setRequests] = useState([]);
  const [balance, setBalance] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [form, setForm] = useState({
    startDate: "",
    endDate: "",
    reason: "Vacation / Annual Leave"
  });

  function loadData() {
    setLoading(true);
    Promise.all([leaveService.list(), leaveService.getBalance()])
      .then(([reqRes, balRes]) => {
        setRequests(reqRes.data || []);
        setBalance(balRes.data || null);
      })
      .catch((err) => toast?.error(extractErrorMessage(err, "Could not load leave data")))
      .finally(() => setLoading(false));
  }

  useEffect(loadData, []);

  const selectedDays = useMemo(
    () => countDays(form.startDate, form.endDate),
    [form.startDate, form.endDate]
  );

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError("");
    if (!form.startDate || !form.endDate || !form.reason.trim()) {
      setFormError("Start date, end date, and reason are required.");
      return;
    }
    if (selectedDays < 1) {
      setFormError("End date cannot be earlier than start date.");
      return;
    }
    setSubmitting(true);
    try {
      await leaveService.apply(form);
      setForm({ startDate: "", endDate: "", reason: "Vacation / Annual Leave" });
      toast?.success("Leave request submitted for approval");
      loadData();
    } catch (err) {
      setFormError(extractErrorMessage(err, "Failed to submit leave request."));
    } finally {
      setSubmitting(false);
    }
  }

  const columns = [
    {
      key: "reason",
      header: "Leave Type / Reason",
      render: (r) => <strong style={{ color: "var(--text-primary)" }}>{r.reason}</strong>
    },
    {
      key: "dates",
      header: "Dates",
      render: (r) => `${r.startDate} → ${r.endDate}`
    },
    {
      key: "days",
      header: "Duration",
      render: (r) => `${Math.max(1, countDays(r.startDate, r.endDate))} day(s)`
    },
    {
      key: "status",
      header: "Approval Status",
      render: (r) => <StatusBadge status={r.status} />
    }
  ];

  const remainingPct = balance ? Math.min(Math.round((balance.remaining / 18) * 100), 100) : 0;

  return (
    <Layout>
      <div className="page-header">
        <div>
          <span className="page-eyebrow">Time Off</span>
          <h1 className="page-title">Leave Requests</h1>
          <p className="page-subtitle">
            Check your annual leave allowance, submit new time-off requests, and track approval status.
          </p>
        </div>
      </div>

      {loading && <MetricSkeleton count={2} />}

      {!loading && balance && (
        <div
          className="saas-card"
          style={{
            marginBottom: 22,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 24,
            flexWrap: "wrap"
          }}
        >
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 600, color: "var(--success)", textTransform: "uppercase" }}>
              <CalendarDays size={15} /> Annual Leave Entitlement
            </div>
            <div style={{ fontFamily: "var(--font-display)", fontSize: 26, fontWeight: 700, marginTop: 4 }}>
              {balance.remaining} days remaining
            </div>
            <div style={{ fontSize: 13, color: "var(--text-muted)", marginTop: 2 }}>
              {balance.taken} days used out of 18 annual allocated days.
            </div>
          </div>

          <div style={{ minWidth: 220, flex: 1, maxWidth: 340 }}>
            <div style={{ width: "100%", height: 10, background: "var(--bg-subtle)", borderRadius: 999, overflow: "hidden" }}>
              <div
                style={{
                  width: `${remainingPct}%`,
                  height: "100%",
                  background: "var(--success)",
                  borderRadius: 999
                }}
              />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11.5, color: "var(--text-muted)", marginTop: 6 }}>
              <span>0 days</span>
              <span>18 days annual pool</span>
            </div>
          </div>
        </div>
      )}

      {/* Apply for Leave Form */}
      <div className="saas-card" style={{ marginBottom: 22 }}>
        <div className="saas-card-header">
          <div>
            <div className="saas-card-title">Submit Leave Request</div>
            <div className="saas-card-sub">Sent directly to your manager/HR for review</div>
          </div>
          <CalendarPlus size={18} color="var(--brand-primary)" />
        </div>

        <form onSubmit={handleSubmit} noValidate>
          {formError && (
            <div className="alert-banner error" style={{ marginBottom: 14 }}>
              <AlertCircle size={16} />
              <span>{formError}</span>
            </div>
          )}

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 14 }}>
            <FormInput
              id="leave-start"
              label="Start date *"
              type="date"
              value={form.startDate}
              onChange={(e) => setForm({ ...form, startDate: e.target.value })}
              required
            />

            <FormInput
              id="leave-end"
              label="End date *"
              type="date"
              value={form.endDate}
              onChange={(e) => setForm({ ...form, endDate: e.target.value })}
              required
            />

            <FormInput
              id="leave-reason"
              label="Reason / Category *"
              as="select"
              value={form.reason}
              onChange={(e) => setForm({ ...form, reason: e.target.value })}
              required
            >
              <option value="Vacation / Annual Leave">Vacation / Annual Leave</option>
              <option value="Sick Leave">Sick Leave</option>
              <option value="Personal Emergency">Personal Emergency</option>
              <option value="Bereavement">Bereavement</option>
              <option value="Other">Other</option>
            </FormInput>
          </div>

          {selectedDays > 0 && (
            <div style={{ fontSize: 13, color: "var(--success)", fontWeight: 500, marginBottom: 14 }}>
              Duration selected: <strong>{selectedDays} day{selectedDays > 1 ? "s" : ""}</strong>
            </div>
          )}
          {selectedDays < 0 && (
            <div style={{ fontSize: 13, color: "var(--danger)", fontWeight: 500, marginBottom: 14 }}>
              End date cannot be earlier than start date.
            </div>
          )}

          <button type="submit" className="btn primary" disabled={submitting || selectedDays <= 0}>
            {submitting ? "Submitting request…" : "Submit Leave Request"}
          </button>
        </form>
      </div>

      {/* Previous Requests History Table */}
      <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>My Request History</div>
      <DataTable
        columns={columns}
        data={requests}
        loading={loading}
        emptyIcon="calendar"
        emptyTitle="No leave requests submitted"
        emptySubtitle="Use the form above whenever you need to apply for time off."
      />
    </Layout>
  );
}
