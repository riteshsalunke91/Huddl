import React, { useEffect, useMemo, useState } from "react";
import { CalendarDays, CheckCircle2, Layers, Users } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import Layout from "../../components/Layout.jsx";
import DashboardCard from "../../components/DashboardCard.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import { MetricSkeleton } from "../../components/LoadingSkeleton.jsx";
import { analyticsService, extractErrorMessage } from "../../api/services";
import { useToast } from "../../context/ToastContext.jsx";

const STATUS_COLORS = ["#64748b", "#2563eb", "#059669"];
const LEAVE_COLORS = ["#4f46e5", "#059669", "#d97706", "#dc2626", "#64748b"];

export default function HrReports() {
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    analyticsService
      .getSummary()
      .then((res) => setData(res.data))
      .catch((err) => toast?.error(extractErrorMessage(err, "Could not load analytics reports")))
      .finally(() => setLoading(false));
  }, []);

  const totalTasks = useMemo(() => {
    if (!data?.tasksByStatus) return 0;
    return data.tasksByStatus.reduce((acc, s) => acc + (s.value || 0), 0);
  }, [data]);

  const doneTasks = useMemo(() => {
    if (!data?.tasksByStatus) return 0;
    const found = data.tasksByStatus.find((s) => s.name?.toLowerCase().includes("done"));
    return found ? found.value : 0;
  }, [data]);

  const completionRate = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;

  return (
    <Layout>
      <div className="page-header">
        <div>
          <span className="page-eyebrow">Workforce Intelligence</span>
          <h1 className="page-title">HR Reports &amp; Analytics</h1>
          <p className="page-subtitle">
            Live metrics aggregated from Spring Boot analytics APIs across tasks, workload, and leave.
          </p>
        </div>
      </div>

      {loading && <MetricSkeleton count={4} />}

      {!loading && !data && (
        <div className="saas-card">
          <EmptyState
            icon="inbox"
            title="Analytics unavailable"
            subtitle="Metrics will populate once tasks and leave records are recorded."
          />
        </div>
      )}

      {!loading && data && (
        <>
          <div className="kpi-grid kpi-grid-4">
            <DashboardCard
              label="Total Tasks Tracked"
              value={totalTasks}
              footnote="Assigned across organization"
              icon={Layers}
              tone="indigo"
            />
            <DashboardCard
              label="Completion Rate"
              value={`${completionRate}%`}
              footnote={`${doneTasks} of ${totalTasks} completed`}
              icon={CheckCircle2}
              tone="success"
            />
            <DashboardCard
              label="Active Team Members"
              value={data.tasksByEmployee?.length || 0}
              footnote="Tracked in workload distribution"
              icon={Users}
              tone="blue"
            />
            <DashboardCard
              label="Leave Categories"
              value={data.leaveBreakdown?.length || 0}
              footnote="Approved leave categories"
              icon={CalendarDays}
              tone="warning"
            />
          </div>

          <div className="dashboard-grid-2">
            <div className="saas-card">
              <div className="saas-card-header">
                <div>
                  <div className="saas-card-title">Tasks by Status</div>
                  <div className="saas-card-sub">Current pipeline status distribution</div>
                </div>
              </div>
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie
                    data={data.tasksByStatus}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={56}
                    outerRadius={88}
                    paddingAngle={3}
                    label
                  >
                    {data.tasksByStatus?.map((entry, idx) => (
                      <Cell key={entry.name || idx} fill={STATUS_COLORS[idx % STATUS_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="saas-card">
              <div className="saas-card-header">
                <div>
                  <div className="saas-card-title">Weekly Completion Velocity</div>
                  <div className="saas-card-sub">Tasks completed over the past 6 weeks</div>
                </div>
              </div>
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={data.completedPerWeek}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="week" tick={{ fontSize: 12, fill: "#64748b" }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "#64748b" }} />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="completed"
                    name="Completed Tasks"
                    stroke="#4f46e5"
                    strokeWidth={2.5}
                    dot={{ r: 4, fill: "#4f46e5" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="saas-card">
              <div className="saas-card-header">
                <div>
                  <div className="saas-card-title">Workload by Employee</div>
                  <div className="saas-card-sub">Open vs completed assignments per colleague</div>
                </div>
              </div>
              <ResponsiveContainer width="100%" height={270}>
                <BarChart data={data.tasksByEmployee}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#64748b" }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "#64748b" }} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="open" name="Open" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="done" name="Completed" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="saas-card">
              <div className="saas-card-header">
                <div>
                  <div className="saas-card-title">Approved Leave Breakdown (Days)</div>
                  <div className="saas-card-sub">Distribution of approved time off by reason</div>
                </div>
              </div>
              {!data.leaveBreakdown || data.leaveBreakdown.length === 0 ? (
                <EmptyState
                  icon="calendar"
                  title="No approved leave recorded"
                  subtitle="Approved leave days will populate automatically."
                />
              ) : (
                <ResponsiveContainer width="100%" height={270}>
                  <PieChart>
                    <Pie
                      data={data.leaveBreakdown}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={88}
                      label
                    >
                      {data.leaveBreakdown.map((entry, idx) => (
                        <Cell key={entry.name || idx} fill={LEAVE_COLORS[idx % LEAVE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </>
      )}
    </Layout>
  );
}
