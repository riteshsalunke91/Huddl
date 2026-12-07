import React, { useEffect, useState } from 'react'
import Layout from '../components/Layout.jsx'
import EmptyState from '../components/EmptyState.jsx'
import { analyticsService } from '../api/services'
import { useToast } from '../context/ToastContext.jsx'
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts'

const STATUS_COLORS = ['#b8863e', '#3b82f6', '#4c7a5d', '#6b7280']
const LEAVE_COLORS = ['#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#64748b']

export default function Analytics() {
  const toast = useToast()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    analyticsService.getSummary()
      .then((res) => setData(res.data))
      .catch(() => toast.error('Could not load analytics summary'))
      .finally(() => setLoading(false))
  }, [])

  // Calculate high-level summary KPIs
  const totalTasks = React.useMemo(() => {
    if (!data?.tasksByStatus) return 0
    return data.tasksByStatus.reduce((acc, curr) => acc + (curr.value || 0), 0)
  }, [data])

  const doneTasks = React.useMemo(() => {
    if (!data?.tasksByStatus) return 0
    const doneObj = data.tasksByStatus.find((s) => s.name?.toLowerCase().includes('done'))
    return doneObj ? doneObj.value : 0
  }, [data])

  const completionRate = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0

  return (
    <Layout>
      <div className="page-header">
        <div>
          <span className="eyebrow">Executive Intelligence</span>
          <h1>Team Analytics &amp; Velocity</h1>
        </div>
      </div>

      {loading && <p style={{ color: 'var(--slate)' }}>Calculating workspace statistics…</p>}

      {!loading && !data && (
        <EmptyState
          icon="inbox"
          title="No analytics available"
          subtitle="Metrics will populate automatically once your team completes tasks and logs leave."
        />
      )}

      {!loading && data && (
        <>
          {/* Executive KPI Overview Cards */}
          <div className="metric-row" style={{ marginBottom: '1.75rem' }}>
            <div className="metric-card">
              <div className="label">Total Tasks Tracked</div>
              <div className="value">{totalTasks}</div>
              <div className="metric-footnote">Across entire assigned team</div>
            </div>

            <div className="metric-card">
              <div className="label">Completion Rate</div>
              <div className="value" style={{ color: completionRate >= 70 ? 'var(--green)' : 'inherit' }}>
                {completionRate}%
              </div>
              <div className="metric-footnote">{doneTasks} of {totalTasks} tasks closed</div>
            </div>

            <div className="metric-card">
              <div className="label">Team Members Active</div>
              <div className="value">{data.tasksByEmployee?.length || 0}</div>
              <div className="metric-footnote">Contributing to active sprint</div>
            </div>

            <div className="metric-card">
              <div className="label">Leave Categories</div>
              <div className="value">{data.leaveBreakdown?.length || 0}</div>
              <div className="metric-footnote">Approved absence reasons</div>
            </div>
          </div>

          {/* SaaS Charts Grid */}
          <div className="chart-grid">
            {/* Chart 1: Tasks by Status */}
            <div className="chart-card">
              <div className="chart-header">
                <h3>Tasks Breakdown by Status</h3>
                <span className="chart-sub">Pipeline status distribution</span>
              </div>
              <ResponsiveContainer width="100%" height={230}>
                <PieChart>
                  <Pie
                    data={data.tasksByStatus}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={3}
                    label
                  >
                    {data.tasksByStatus?.map((entry, i) => (
                      <Cell key={entry.name || i} fill={STATUS_COLORS[i % STATUS_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Chart 2: Weekly Completion Velocity */}
            <div className="chart-card">
              <div className="chart-header">
                <h3>Velocity Trend (Weekly)</h3>
                <span className="chart-sub">Tasks marked DONE per week</span>
              </div>
              <ResponsiveContainer width="100%" height={230}>
                <LineChart data={data.completedPerWeek}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="week" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="completed"
                    stroke="#4c7a5d"
                    strokeWidth={2.5}
                    dot={{ r: 4, fill: '#4c7a5d' }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Chart 3: Workload by Employee */}
            <div className="chart-card">
              <div className="chart-header">
                <h3>Workload Distribution by Employee</h3>
                <span className="chart-sub">Active vs completed tasks</span>
              </div>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={data.tasksByEmployee}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="open" name="Open Tasks" fill="#b8863e" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="done" name="Completed Tasks" fill="#4c7a5d" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Chart 4: Approved Leave Breakdown */}
            <div className="chart-card">
              <div className="chart-header">
                <h3>Approved Leave Breakdown (Days)</h3>
                <span className="chart-sub">Absences categorized by reason</span>
              </div>
              {!data.leaveBreakdown || data.leaveBreakdown.length === 0 ? (
                <EmptyState icon="calendar" title="No approved leave yet" subtitle="Leave data will display after requests are approved." />
              ) : (
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={data.leaveBreakdown}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      label
                    >
                      {data.leaveBreakdown.map((entry, i) => (
                        <Cell key={entry.name || i} fill={LEAVE_COLORS[i % LEAVE_COLORS.length]} />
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
  )
}
