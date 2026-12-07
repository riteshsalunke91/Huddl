import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  Calendar,
  CalendarClock,
  Check,
  CheckCircle2,
  CheckSquare,
  Megaphone,
  Plus,
  UserCheck,
  UserPlus,
  Users,
  X
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import Layout from "../../components/Layout.jsx";
import DashboardCard from "../../components/DashboardCard.jsx";
import StatusBadge from "../../components/StatusBadge.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import ConfirmationDialog from "../../components/ConfirmationDialog.jsx";
import { ListRowSkeleton, MetricSkeleton } from "../../components/LoadingSkeleton.jsx";
import {
  analyticsService,
  calendarService,
  employeeService,
  extractErrorMessage,
  leaveService,
  taskService
} from "../../api/services";
import { useToast } from "../../context/ToastContext.jsx";

const STATUS_CHART_COLORS = ["#64748b", "#2563eb", "#059669"];

function getCurrentMonthKey() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

export default function HrDashboard() {
  const toast = useToast();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [employees, setEmployees] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [events, setEvents] = useState([]);

  const [confirmDecision, setConfirmDecision] = useState(null);
  const [deciding, setDeciding] = useState(false);

  function loadAll() {
    setLoading(true);
    Promise.all([
      employeeService.listMyTeam().catch(() => ({ data: [] })),
      taskService.list().catch(() => ({ data: [] })),
      leaveService.list().catch(() => ({ data: [] })),
      analyticsService.getSummary().catch(() => ({ data: null })),
      calendarService.getEvents(getCurrentMonthKey()).catch(() => ({ data: [] }))
    ])
      .then(([empRes, taskRes, leaveRes, analyticsRes, calRes]) => {
        setEmployees(empRes.data || []);
        setTasks(taskRes.data || []);
        setLeaves(leaveRes.data || []);
        setAnalytics(analyticsRes.data || null);
        setEvents(calRes.data || []);
      })
      .finally(() => setLoading(false));
  }

  useEffect(loadAll, []);

  const stats = useMemo(() => {
    const totalEmployees = employees.length;
    const activeEmployees = employees.filter((e) => e.status === "ACTIVE").length;
    const tasksAssigned = tasks.length;
    const tasksCompleted = tasks.filter((t) => t.status === "DONE").length;
    const pendingLeaves = leaves.filter((l) => l.status === "PENDING");
    return {
      totalEmployees,
      activeEmployees,
      tasksAssigned,
      tasksCompleted,
      pendingLeaves
    };
  }, [employees, tasks, leaves]);

  // Real recent activities derived from tasks and leave requests
  const recentActivities = useMemo(() => {
    const taskEvents = tasks.slice(0, 6).map((t) => ({
      id: `task-${t.id}`,
      title:
        t.status === "DONE"
          ? `${t.assigneeName || "Employee"} completed "${t.title}"`
          : `Task "${t.title}" assigned to ${t.assigneeName || "Employee"}`,
      meta: t.status === "DONE" && t.completedAt
        ? new Date(t.completedAt).toLocaleDateString()
        : t.createdAt
        ? new Date(t.createdAt).toLocaleDateString()
        : "Recent",
      status: t.status
    }));

    const leaveEvents = leaves.slice(0, 4).map((l) => ({
      id: `leave-${l.id}`,
      title: `${l.employeeName} requested leave (${l.reason})`,
      meta: `${l.startDate} to ${l.endDate}`,
      status: l.status
    }));

    return [...leaveEvents, ...taskEvents].slice(0, 6);
  }, [tasks, leaves]);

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
      loadAll();
    } catch (err) {
      toast?.error(extractErrorMessage(err, "Could not update leave request"));
    } finally {
      setDeciding(false);
    }
  }

  return (
    <Layout headerTitle="Good morning, HR Team">
      <div className="page-header">
        <div>
          <span className="page-eyebrow">HR Command Center</span>
          <h1 className="page-title">Workforce &amp; Operations Overview</h1>
          <p className="page-subtitle">
            Monitor team capacity, active task completion, leave approvals, and organizational schedules.
          </p>
        </div>

        <div className="page-actions">
          <Link to="/hr/employees?invite=1" className="btn">
            <UserPlus size={15} />
            Add Employee
          </Link>
          <Link to="/hr/tasks?create=1" className="btn primary">
            <Plus size={15} />
            Assign Task
          </Link>
        </div>
      </div>

      {/* Top 5 KPI Analytics Cards */}
      {loading ? (
        <MetricSkeleton count={5} />
      ) : (
        <div className="kpi-grid kpi-grid-5">
          <DashboardCard
            label="Total Employees"
            value={stats.totalEmployees}
            footnote="Registered in your team"
            icon={Users}
            tone="indigo"
            onClick={() => navigate("/hr/employees")}
          />
          <DashboardCard
            label="Active Employees"
            value={stats.activeEmployees}
            footnote={`${stats.totalEmployees - stats.activeEmployees} pending activation`}
            icon={UserCheck}
            tone="success"
            onClick={() => navigate("/hr/employees")}
          />
          <DashboardCard
            label="Tasks Assigned"
            value={stats.tasksAssigned}
            footnote="Across all workflows"
            icon={CheckSquare}
            tone="blue"
            onClick={() => navigate("/hr/tasks")}
          />
          <DashboardCard
            label="Tasks Completed"
            value={stats.tasksCompleted}
            footnote={
              stats.tasksAssigned > 0
                ? `${Math.round((stats.tasksCompleted / stats.tasksAssigned) * 100)}% completion rate`
                : "No tasks yet"
            }
            icon={CheckCircle2}
            tone="success"
            onClick={() => navigate("/hr/reports")}
          />
          <DashboardCard
            label="Pending Leave Requests"
            value={stats.pendingLeaves.length}
            footnote="Awaiting HR decision"
            icon={CalendarClock}
            tone={stats.pendingLeaves.length > 0 ? "warning" : "neutral"}
            onClick={() => navigate("/hr/leave")}
          />
        </div>
      )}

      {/* Charts Section: Employee Statistics & Task Completion Overview */}
      <div className="dashboard-grid-main">
        <div className="saas-card">
          <div className="saas-card-header">
            <div>
              <div className="saas-card-title">Employee Workload Statistics</div>
              <div className="saas-card-sub">Open vs completed tasks per team member</div>
            </div>
            <Link to="/hr/reports" className="btn ghost sm" style={{ color: "var(--brand-primary)" }}>
              Full Reports <ArrowRight size={13} />
            </Link>
          </div>

          {loading ? (
            <ListRowSkeleton count={3} />
          ) : !analytics?.tasksByEmployee || analytics.tasksByEmployee.length === 0 ? (
            <EmptyState
              icon="users"
              title="No employee workload data yet"
              subtitle="Add employees and assign tasks to visualize workload distribution."
            />
          ) : (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={analytics.tasksByEmployee}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11.5, fill: "#64748b" }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11.5, fill: "#64748b" }} />
                <Tooltip />
                <Bar dataKey="open" name="Open Tasks" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                <Bar dataKey="done" name="Completed Tasks" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="saas-card">
          <div className="saas-card-header">
            <div>
              <div className="saas-card-title">Task Completion Overview</div>
              <div className="saas-card-sub">Current pipeline breakdown</div>
            </div>
            <Link to="/hr/tasks" className="btn ghost sm" style={{ color: "var(--brand-primary)" }}>
              Open Board <ArrowRight size={13} />
            </Link>
          </div>

          {loading ? (
            <ListRowSkeleton count={3} />
          ) : !analytics?.tasksByStatus || stats.tasksAssigned === 0 ? (
            <EmptyState
              icon="inbox"
              title="No tasks assigned yet"
              subtitle="Task status ratios will appear once tasks are created."
            />
          ) : (
            <>
              <ResponsiveContainer width="100%" height={195}>
                <PieChart>
                  <Pie
                    data={analytics.tasksByStatus}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={48}
                    outerRadius={76}
                    paddingAngle={3}
                  >
                    {analytics.tasksByStatus.map((entry, idx) => (
                      <Cell
                        key={entry.name || idx}
                        fill={STATUS_CHART_COLORS[idx % STATUS_CHART_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display: "flex", justifyContent: "center", gap: 16, flexWrap: "wrap", marginTop: 4 }}>
                {analytics.tasksByStatus.map((entry, idx) => (
                  <div key={entry.name} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12 }}>
                    <span
                      style={{
                        width: 9,
                        height: 9,
                        borderRadius: "50%",
                        background: STATUS_CHART_COLORS[idx % STATUS_CHART_COLORS.length]
                      }}
                    />
                    <span style={{ color: "var(--text-secondary)" }}>{entry.name}:</span>
                    <strong>{entry.value}</strong>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Lower Grid: Pending Leave Requests & Recent Employee Activities */}
      <div className="dashboard-grid-2">
        <div className="saas-card">
          <div className="saas-card-header">
            <div>
              <div className="saas-card-title">Pending Leave Requests</div>
              <div className="saas-card-sub">Requests waiting for HR approval</div>
            </div>
            <Link to="/hr/leave" className="btn ghost sm" style={{ color: "var(--brand-primary)" }}>
              Manage All <ArrowRight size={13} />
            </Link>
          </div>

          {loading ? (
            <ListRowSkeleton count={3} />
          ) : stats.pendingLeaves.length === 0 ? (
            <EmptyState
              icon="calendar"
              title="No pending leave requests"
              subtitle="All employee leave applications have been reviewed."
            />
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {stats.pendingLeaves.slice(0, 5).map((req) => (
                <div
                  key={req.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 12,
                    padding: "11px 13px",
                    borderRadius: "var(--radius-md)",
                    border: "1px solid var(--border-subtle)",
                    background: "var(--bg-canvas)"
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 13.5, fontWeight: 600, color: "var(--text-primary)" }}>
                      {req.employeeName}
                    </div>
                    <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>
                      {req.reason} · {req.startDate} to {req.endDate}
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
                    <button
                      type="button"
                      className="btn sm success-outline"
                      onClick={() =>
                        setConfirmDecision({
                          id: req.id,
                          status: "APPROVED",
                          name: req.employeeName
                        })
                      }
                      title="Approve leave"
                    >
                      <Check size={13} /> Approve
                    </button>
                    <button
                      type="button"
                      className="btn sm danger-outline"
                      onClick={() =>
                        setConfirmDecision({
                          id: req.id,
                          status: "REJECTED",
                          name: req.employeeName
                        })
                      }
                      title="Reject leave"
                    >
                      <X size={13} /> Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="saas-card">
          <div className="saas-card-header">
            <div>
              <div className="saas-card-title">Recent Employee Activities</div>
              <div className="saas-card-sub">Latest task assignments &amp; leave updates</div>
            </div>
            <Activity size={16} color="var(--text-muted)" />
          </div>

          {loading ? (
            <ListRowSkeleton count={4} />
          ) : recentActivities.length === 0 ? (
            <EmptyState
              icon="inbox"
              title="No recent activity"
              subtitle="Workspace updates will appear here as your team works."
            />
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {recentActivities.map((act) => (
                <div
                  key={act.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 12,
                    paddingBottom: 10,
                    borderBottom: "1px solid var(--border-subtle)"
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 500, color: "var(--text-primary)" }}>
                      {act.title}
                    </div>
                    <div style={{ fontSize: 11.5, color: "var(--text-muted)", marginTop: 2 }}>
                      {act.meta}
                    </div>
                  </div>
                  <StatusBadge status={act.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Grid: Upcoming Events & Recent Announcements */}
      <div className="dashboard-grid-2">
        <div className="saas-card">
          <div className="saas-card-header">
            <div>
              <div className="saas-card-title">Upcoming Events &amp; Deadlines</div>
              <div className="saas-card-sub">This month's team schedule</div>
            </div>
            <Link to="/hr/calendar" className="btn ghost sm" style={{ color: "var(--brand-primary)" }}>
              Full Calendar <ArrowRight size={13} />
            </Link>
          </div>

          {loading ? (
            <ListRowSkeleton count={3} />
          ) : events.length === 0 ? (
            <EmptyState
              icon="calendar"
              title="No scheduled events this month"
              subtitle="Task deadlines and approved leave dates appear here automatically."
            />
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {events.slice(0, 5).map((ev, idx) => (
                <div
                  key={idx}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "10px 12px",
                    borderRadius: "var(--radius-md)",
                    border: "1px solid var(--border-subtle)"
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                    <Calendar size={15} color={ev.type === "leave" ? "var(--success)" : "var(--brand-primary)"} />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 500, color: "var(--text-primary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {ev.title}
                      </div>
                      <div style={{ fontSize: 11.5, color: "var(--text-muted)" }}>
                        {ev.date || ev.startDate}
                        {ev.endDate ? ` → ${ev.endDate}` : ""}
                      </div>
                    </div>
                  </div>
                  <StatusBadge
                    status={ev.status}
                    tone={ev.type === "leave" ? "success" : "indigo"}
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="saas-card">
          <div className="saas-card-header">
            <div>
              <div className="saas-card-title">Recent Announcements</div>
              <div className="saas-card-sub">Company-wide &amp; department broadcasts</div>
            </div>
            <Link to="/hr/announcements" className="btn ghost sm" style={{ color: "var(--brand-primary)" }}>
              Manage <ArrowRight size={13} />
            </Link>
          </div>

          <EmptyState
            icon={Megaphone}
            title="Announcements API Not Configured"
            subtitle="The Spring Boot backend does not expose /api/announcements yet. See the Announcements module for required backend specs."
            action={
              <Link to="/hr/announcements" className="btn sm">
                View Integration Spec
              </Link>
            }
          />
        </div>
      </div>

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
        message={`Are you sure you want to ${
          confirmDecision?.status === "APPROVED" ? "approve" : "reject"
        } the leave request submitted by ${confirmDecision?.name}?`}
        confirmLabel={confirmDecision?.status === "APPROVED" ? "Approve Leave" : "Reject Leave"}
      />
    </Layout>
  );
}
