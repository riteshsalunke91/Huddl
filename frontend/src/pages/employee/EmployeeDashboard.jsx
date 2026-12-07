import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  CalendarPlus,
  CheckCircle2,
  CheckSquare,
  Clock,
  Megaphone,
  MessageSquare
} from "lucide-react";
import Layout from "../../components/Layout.jsx";
import DashboardCard from "../../components/DashboardCard.jsx";
import StatusBadge from "../../components/StatusBadge.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import TaskDetailsDrawer from "../../components/TaskDetailsDrawer.jsx";
import { isTaskOverdue } from "../../components/TaskCard.jsx";
import { ListRowSkeleton, MetricSkeleton } from "../../components/LoadingSkeleton.jsx";
import {
  calendarService,
  extractErrorMessage,
  leaveService,
  messageService,
  taskService
} from "../../api/services";
import { useAuth } from "../../context/AuthContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";

function getCurrentMonthKey() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

export default function EmployeeDashboard() {
  const { user } = useAuth();
  const toast = useToast();

  const [loading, setLoading] = useState(true);
  const [tasks, setTasks] = useState([]);
  const [threads, setThreads] = useState([]);
  const [events, setEvents] = useState([]);
  const [balance, setBalance] = useState(null);

  const [drawerTask, setDrawerTask] = useState(null);
  const [updatingTask, setUpdatingTask] = useState(false);
  const [lightboxImage, setLightboxImage] = useState(null);

  function loadData() {
    setLoading(true);
    Promise.all([
      taskService.list().catch(() => ({ data: [] })),
      messageService.listThreads().catch(() => ({ data: [] })),
      calendarService.getEvents(getCurrentMonthKey()).catch(() => ({ data: [] })),
      leaveService.getBalance().catch(() => ({ data: null }))
    ])
      .then(([taskRes, msgRes, calRes, balRes]) => {
        setTasks(taskRes.data || []);
        setThreads(msgRes.data || []);
        setEvents(calRes.data || []);
        setBalance(balRes.data || null);
      })
      .finally(() => setLoading(false));
  }

  useEffect(loadData, []);

  const stats = useMemo(() => {
    const assigned = tasks.length;
    const inProgress = tasks.filter((t) => t.status === "IN_PROGRESS").length;
    const completed = tasks.filter((t) => t.status === "DONE").length;
    const overdue = tasks.filter((t) => isTaskOverdue(t)).length;
    const todo = tasks.filter((t) => t.status === "TODO").length;
    const pct = assigned > 0 ? Math.round((completed / assigned) * 100) : 0;
    return { assigned, inProgress, completed, overdue, todo, pct };
  }, [tasks]);

  const upcomingDeadlines = useMemo(() => {
    return tasks
      .filter((t) => t.deadline && t.status !== "DONE")
      .slice()
      .sort((a, b) => (a.deadline > b.deadline ? 1 : -1))
      .slice(0, 5);
  }, [tasks]);

  async function handleStatusUpdate(task, nextStatus) {
    setUpdatingTask(true);
    try {
      const res = await taskService.updateStatus(task.id, { status: nextStatus });
      toast?.success(`Task moved to ${nextStatus.replace("_", " ").toLowerCase()}`);
      setTasks((prev) => prev.map((t) => (t.id === task.id ? res.data : t)));
      if (drawerTask?.id === task.id) setDrawerTask(res.data);
    } catch (err) {
      toast?.error(extractErrorMessage(err, "Could not update task status"));
    } finally {
      setUpdatingTask(false);
    }
  }

  const employeeName = user?.name || "Team Member";

  return (
    <Layout headerTitle={`Good morning, ${employeeName}`}>
      {/* Personal Welcome Banner */}
      <div
        className="saas-card"
        style={{
          marginBottom: 22,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 16,
          flexWrap: "wrap",
          background: "#ffffff"
        }}
      >
        <div>
          <span className="page-eyebrow">Personal Workspace</span>
          <h1 className="page-title">Good morning, {employeeName}</h1>
          <p className="page-subtitle">Here is your work overview for today.</p>
        </div>

        <div className="page-actions">
          <Link to="/employee/leave" className="btn">
            <CalendarPlus size={15} />
            Request Leave
          </Link>
          <Link to="/employee/messages" className="btn primary">
            <MessageSquare size={15} />
            Message HR
          </Link>
        </div>
      </div>

      {/* 4 Employee KPI Cards */}
      {loading ? (
        <MetricSkeleton count={4} />
      ) : (
        <div className="kpi-grid kpi-grid-4">
          <DashboardCard
            label="Assigned Tasks"
            value={stats.assigned}
            footnote={`${stats.todo} waiting in To Do`}
            icon={CheckSquare}
            tone="indigo"
          />
          <DashboardCard
            label="In Progress"
            value={stats.inProgress}
            footnote="Currently active work"
            icon={Clock}
            tone="blue"
          />
          <DashboardCard
            label="Completed Tasks"
            value={stats.completed}
            footnote={`${stats.pct}% overall completion`}
            icon={CheckCircle2}
            tone="success"
          />
          <DashboardCard
            label="Overdue Tasks"
            value={stats.overdue}
            footnote={stats.overdue === 0 ? "All deadlines on track" : "Needs attention today"}
            icon={AlertTriangle}
            tone={stats.overdue > 0 ? "danger" : "neutral"}
          />
        </div>
      )}

      {/* Primary Section: My Tasks & Task Completion Progress */}
      <div className="dashboard-grid-main">
        <div className="saas-card">
          <div className="saas-card-header">
            <div>
              <div className="saas-card-title">My Tasks</div>
              <div className="saas-card-sub">Click any task to inspect details or advance progress</div>
            </div>
            <Link to="/employee/tasks" className="btn ghost sm" style={{ color: "var(--brand-primary)" }}>
              Open Task Board <ArrowRight size={13} />
            </Link>
          </div>

          {loading ? (
            <ListRowSkeleton count={4} />
          ) : tasks.length === 0 ? (
            <EmptyState
              icon="inbox"
              title="No tasks assigned yet"
              subtitle="Tasks assigned to you by HR/Management will show up here."
            />
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {tasks.slice(0, 6).map((t) => {
                const overdue = isTaskOverdue(t);
                return (
                  <div
                    key={t.id}
                    onClick={() => setDrawerTask(t)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 12,
                      padding: "11px 14px",
                      borderRadius: "var(--radius-md)",
                      border: "1px solid var(--border-subtle)",
                      cursor: "pointer",
                      background: "var(--bg-canvas)"
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 13.5, fontWeight: 600, color: "var(--text-primary)" }}>
                        {t.title}
                      </div>
                      <div style={{ fontSize: 12, color: overdue ? "var(--danger)" : "var(--text-muted)", marginTop: 2 }}>
                        {t.deadline ? `Deadline: ${t.deadline}${overdue ? " (Overdue)" : ""}` : "No deadline"}
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
                      <StatusBadge status={t.status} />
                      {t.status !== "DONE" && (
                        <button
                          type="button"
                          className="btn sm"
                          disabled={updatingTask}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleStatusUpdate(
                              t,
                              t.status === "TODO" ? "IN_PROGRESS" : "DONE"
                            );
                          }}
                        >
                          {t.status === "TODO" ? "Start" : "Complete"}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Progress & Upcoming Deadlines Column */}
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div className="saas-card">
            <div className="saas-card-header">
              <div>
                <div className="saas-card-title">Task Completion Progress</div>
                <div className="saas-card-sub">Personal delivery rate &amp; leave balance</div>
              </div>
              <strong style={{ fontSize: 18, color: "var(--brand-primary)" }}>{stats.pct}%</strong>
            </div>

            <div style={{ width: "100%", height: 10, borderRadius: 999, background: "var(--bg-subtle)", overflow: "hidden", marginBottom: 14 }}>
              <div
                style={{
                  width: `${stats.pct}%`,
                  height: "100%",
                  background: "var(--brand-primary)",
                  borderRadius: 999,
                  transition: "width 0.3s ease"
                }}
              />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, marginBottom: 14 }}>
              <div style={{ padding: 10, borderRadius: "var(--radius-md)", background: "var(--bg-canvas)", textAlign: "center" }}>
                <div style={{ fontSize: 16, fontWeight: 700 }}>{stats.todo}</div>
                <div style={{ fontSize: 11.5, color: "var(--text-muted)" }}>To Do</div>
              </div>
              <div style={{ padding: 10, borderRadius: "var(--radius-md)", background: "var(--info-soft)", textAlign: "center" }}>
                <div style={{ fontSize: 16, fontWeight: 700, color: "var(--info)" }}>{stats.inProgress}</div>
                <div style={{ fontSize: 11.5, color: "var(--info)" }}>In Progress</div>
              </div>
              <div style={{ padding: 10, borderRadius: "var(--radius-md)", background: "var(--success-soft)", textAlign: "center" }}>
                <div style={{ fontSize: 16, fontWeight: 700, color: "var(--success)" }}>{stats.completed}</div>
                <div style={{ fontSize: 11.5, color: "var(--success)" }}>Completed</div>
              </div>
            </div>

            {balance && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "10px 12px",
                  borderRadius: "var(--radius-md)",
                  border: "1px solid var(--border-subtle)"
                }}
              >
                <span style={{ fontSize: 12.5, color: "var(--text-secondary)" }}>
                  Leave Allowance Remaining
                </span>
                <strong style={{ fontSize: 13.5, color: "var(--success)" }}>
                  {balance.remaining} / 18 days
                </strong>
              </div>
            )}
          </div>

          <div className="saas-card">
            <div className="saas-card-header">
              <div>
                <div className="saas-card-title">Upcoming Deadlines</div>
                <div className="saas-card-sub">Sorted by nearest due date</div>
              </div>
            </div>

            {upcomingDeadlines.length === 0 ? (
              <EmptyState
                icon="calendar"
                title="No pending deadlines"
                subtitle="You are caught up on all scheduled tasks."
              />
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {upcomingDeadlines.map((t) => {
                  const overdue = isTaskOverdue(t);
                  return (
                    <div
                      key={t.id}
                      onClick={() => setDrawerTask(t)}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "9px 11px",
                        borderRadius: "var(--radius-sm)",
                        border: "1px solid var(--border-subtle)",
                        cursor: "pointer"
                      }}
                    >
                      <span style={{ fontSize: 13, fontWeight: 500, color: "var(--text-primary)" }}>
                        {t.title}
                      </span>
                      <StatusBadge
                        status={overdue ? "OVERDUE" : "DUE_SOON"}
                        label={t.deadline}
                      />
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Grid: Recent HR Messages, Upcoming Events, Announcements */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 20 }}>
        <div className="saas-card">
          <div className="saas-card-header">
            <div>
              <div className="saas-card-title">Recent HR Messages</div>
              <div className="saas-card-sub">Direct channel with your manager / HR</div>
            </div>
            <Link to="/employee/messages" className="btn ghost sm" style={{ color: "var(--brand-primary)" }}>
              Open Chat <ArrowRight size={13} />
            </Link>
          </div>

          {threads.length === 0 ? (
            <EmptyState
              icon="message"
              title="No active messages"
              subtitle="Send a message to your manager anytime from Messages."
            />
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {threads.map((t) => {
                const unread = t.unreadCount ?? t.unread ?? 0;
                return (
                  <Link
                    key={t.contactId}
                    to={`/employee/messages?with=${t.contactId}`}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 10,
                      padding: "10px 12px",
                      borderRadius: "var(--radius-md)",
                      border: "1px solid var(--border-subtle)"
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 13.5, fontWeight: 600 }}>{t.contactName}</div>
                      <div style={{ fontSize: 12, color: "var(--text-muted)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {t.lastMessage || "Click to start messaging"}
                      </div>
                    </div>
                    {unread > 0 && <StatusBadge status="INVITED" label={`${unread} new`} />}
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        <div className="saas-card">
          <div className="saas-card-header">
            <div>
              <div className="saas-card-title">Upcoming Events</div>
              <div className="saas-card-sub">Leave dates &amp; milestones this month</div>
            </div>
            <Link to="/employee/calendar" className="btn ghost sm" style={{ color: "var(--brand-primary)" }}>
              Calendar <ArrowRight size={13} />
            </Link>
          </div>

          {events.length === 0 ? (
            <EmptyState
              icon="calendar"
              title="No upcoming events"
              subtitle="Your approved leaves and task deadlines show here."
            />
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {events.slice(0, 4).map((ev, idx) => (
                <div
                  key={idx}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "9px 12px",
                    borderRadius: "var(--radius-md)",
                    border: "1px solid var(--border-subtle)"
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
                    <Calendar size={14} color="var(--brand-primary)" />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {ev.title}
                      </div>
                      <div style={{ fontSize: 11.5, color: "var(--text-muted)" }}>
                        {ev.date || ev.startDate}
                      </div>
                    </div>
                  </div>
                  <StatusBadge status={ev.status} />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="saas-card">
          <div className="saas-card-header">
            <div>
              <div className="saas-card-title">Latest Announcements</div>
              <div className="saas-card-sub">Company notices &amp; updates</div>
            </div>
            <Link to="/employee/announcements" className="btn ghost sm" style={{ color: "var(--brand-primary)" }}>
              View <ArrowRight size={13} />
            </Link>
          </div>

          <EmptyState
            icon={Megaphone}
            title="Announcements Backend Pending"
            subtitle="Once /api/announcements is added to Spring Boot, organization-wide broadcasts will appear here."
          />
        </div>
      </div>

      <TaskDetailsDrawer
        task={drawerTask}
        onClose={() => setDrawerTask(null)}
        onStatusChange={handleStatusUpdate}
        updating={updatingTask}
        onPreviewImage={(img) => setLightboxImage(img)}
      />

      {lightboxImage && (
        <div className="lightbox-overlay" onClick={() => setLightboxImage(null)}>
          <div className="lightbox-box" onClick={(e) => e.stopPropagation()}>
            <img src={lightboxImage} alt="Attachment preview" />
            <button type="button" className="btn" onClick={() => setLightboxImage(null)}>
              Close Preview
            </button>
          </div>
        </div>
      )}
    </Layout>
  );
}
