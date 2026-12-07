import React, { useEffect, useMemo, useState } from "react";
import { CalendarClock, Check, X } from "lucide-react";
import Layout from "../../components/Layout.jsx";
import DataTable from "../../components/DataTable.jsx";
import SearchBar from "../../components/SearchBar.jsx";
import StatusBadge from "../../components/StatusBadge.jsx";
import ConfirmationDialog from "../../components/ConfirmationDialog.jsx";
import { extractErrorMessage, leaveService } from "../../api/services";
import { useToast } from "../../context/ToastContext.jsx";

function countDays(startStr, endStr) {
  if (!startStr || !endStr) return "—";
  const s = new Date(startStr);
  const e = new Date(endStr);
  if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) return "—";
  return Math.max(1, Math.round((e - s) / (1000 * 60 * 60 * 24)) + 1);
}

export default function HrLeave() {
  const toast = useToast();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [confirmDecision, setConfirmDecision] = useState(null);
  const [deciding, setDeciding] = useState(false);

  function loadRequests() {
    setLoading(true);
    leaveService
      .list()
      .then((res) => setRequests(res.data || []))
      .catch((err) => toast?.error(extractErrorMessage(err, "Could not load leave requests")))
      .finally(() => setLoading(false));
  }

  useEffect(loadRequests, []);

  async function executeDecision() {
    if (!confirmDecision) return;
    setDeciding(true);
    try {
      await leaveService.decide(confirmDecision.id, { status: confirmDecision.status });
      toast?.success(
        confirmDecision.status === "APPROVED"
          ? "Leave request approved"
          : "Leave request rejected"
      );
      setConfirmDecision(null);
      loadRequests();
    } catch (err) {
      toast?.error(extractErrorMessage(err, "Could not update leave request"));
    } finally {
      setDeciding(false);
    }
  }

  const pendingList = useMemo(() => requests.filter((r) => r.status === "PENDING"), [requests]);
  const approvedCount = requests.filter((r) => r.status === "APPROVED").length;
  const rejectedCount = requests.filter((r) => r.status === "REJECTED").length;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return requests.filter((r) => {
      const matchesStatus = statusFilter === "ALL" || r.status === statusFilter;
      const matchesSearch =
        !q ||
        r.employeeName?.toLowerCase().includes(q) ||
        r.reason?.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [requests, statusFilter, search]);

  const columns = [
    {
      key: "employeeName",
      header: "Employee",
      render: (r) => <strong style={{ color: "var(--text-primary)" }}>{r.employeeName}</strong>
    },
    {
      key: "reason",
      header: "Category / Reason"
    },
    {
      key: "dates",
      header: "Dates",
      render: (r) => `${r.startDate} → ${r.endDate}`
    },
    {
      key: "duration",
      header: "Days",
      render: (r) => `${countDays(r.startDate, r.endDate)} day(s)`
    },
    {
      key: "status",
      header: "Status",
      render: (r) => <StatusBadge status={r.status} />
    },
    {
      key: "actions",
      header: "Decision",
      render: (r) =>
        r.status === "PENDING" ? (
          <div style={{ display: "flex", gap: 6 }}>
            <button
              type="button"
              className="btn sm success-outline"
              onClick={() =>
                setConfirmDecision({ id: r.id, status: "APPROVED", name: r.employeeName })
              }
            >
              <Check size={13} /> Approve
            </button>
            <button
              type="button"
              className="btn sm danger-outline"
              onClick={() =>
                setConfirmDecision({ id: r.id, status: "REJECTED", name: r.employeeName })
              }
            >
              <X size={13} /> Reject
            </button>
          </div>
        ) : (
          <span style={{ fontSize: 12, color: "var(--text-muted)" }}>Processed</span>
        )
    }
  ];

  return (
    <Layout>
      <div className="page-header">
        <div>
          <span className="page-eyebrow">Time Off Administration</span>
          <h1 className="page-title">Leave Requests &amp; Approvals</h1>
          <p className="page-subtitle">
            Review employee time-off requests, inspect leave durations, and audit historical approvals.
          </p>
        </div>
      </div>

      {/* Pending Action Queue Highlight */}
      {!loading && pendingList.length > 0 && (
        <div className="alert-banner warning" style={{ marginBottom: 20, alignItems: "center", justifyContent: "space-between", flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <CalendarClock size={18} />
            <span>
              <strong>{pendingList.length} pending leave request{pendingList.length !== 1 ? "s" : ""}</strong> require HR review.
            </span>
          </div>
          <button
            type="button"
            className="btn sm"
            onClick={() => setStatusFilter("PENDING")}
          >
            Filter Pending Only
          </button>
        </div>
      )}

      <div className="toolbar-row">
        <div className="segmented-control">
          <button
            type="button"
            className={`segmented-btn ${statusFilter === "ALL" ? "active" : ""}`}
            onClick={() => setStatusFilter("ALL")}
          >
            All <span className="segmented-count">{requests.length}</span>
          </button>
          <button
            type="button"
            className={`segmented-btn ${statusFilter === "PENDING" ? "active" : ""}`}
            onClick={() => setStatusFilter("PENDING")}
          >
            Pending <span className="segmented-count">{pendingList.length}</span>
          </button>
          <button
            type="button"
            className={`segmented-btn ${statusFilter === "APPROVED" ? "active" : ""}`}
            onClick={() => setStatusFilter("APPROVED")}
          >
            Approved <span className="segmented-count">{approvedCount}</span>
          </button>
          <button
            type="button"
            className={`segmented-btn ${statusFilter === "REJECTED" ? "active" : ""}`}
            onClick={() => setStatusFilter("REJECTED")}
          >
            Rejected <span className="segmented-count">{rejectedCount}</span>
          </button>
        </div>

        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search by employee or reason…"
        />
      </div>

      <DataTable
        columns={columns}
        data={filtered}
        loading={loading}
        emptyIcon="calendar"
        emptyTitle="No leave requests found"
        emptySubtitle="Team time-off applications will appear here."
      />

      <ConfirmationDialog
        open={Boolean(confirmDecision)}
        onClose={() => setConfirmDecision(null)}
        onConfirm={executeDecision}
        loading={deciding}
        variant={confirmDecision?.status === "REJECTED" ? "danger" : "primary"}
        title={
          confirmDecision?.status === "APPROVED"
            ? "Approve Leave Request"
            : "Reject Leave Request"
        }
        message={`Confirm ${confirmDecision?.status === "APPROVED" ? "approval" : "rejection"} of ${confirmDecision?.name}'s leave request? Approved days will be deducted from their balance automatically.`}
        confirmLabel={confirmDecision?.status === "APPROVED" ? "Approve" : "Reject"}
      />
    </Layout>
  );
}
