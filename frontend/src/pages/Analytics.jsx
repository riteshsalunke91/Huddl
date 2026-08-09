import React, { useEffect, useState } from 'react'
import Layout from '../components/Layout.jsx'
import EmptyState from '../components/EmptyState.jsx'
import api from '../api/axios'
import { useToast } from '../context/ToastContext.jsx'
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts'

const COLORS = ['#b8863e', '#4c7a5d', '#a6453c', '#6b7280']

export default function Analytics() {
  const toast = useToast()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/analytics/summary')
      .then((res) => setData(res.data))
      .catch(() => toast.error('Could not load analytics'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <Layout>
      <div className="page-header">
        <div>
          <span className="eyebrow">Insights</span>
          <h1>Analytics</h1>
        </div>
      </div>

      {loading && <p style={{ color: 'var(--slate)' }}>Loading analytics…</p>}

      {!loading && !data && (
        <EmptyState icon="inbox" title="No analytics available" subtitle="Data will appear once your team has tasks and leave history." />
      )}

      {!loading && data && (
        <div className="chart-grid">
          <div className="chart-card">
            <h3>Tasks by status</h3>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={data.tasksByStatus} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={75} label>
                  {data.tasksByStatus.map((entry, i) => (
                    <Cell key={entry.name} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="chart-card">
            <h3>Tasks completed per week</h3>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={data.completedPerWeek}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e0e1db" />
                <XAxis dataKey="week" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Line type="monotone" dataKey="completed" stroke="#4c7a5d" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="chart-card">
            <h3>Workload by employee</h3>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={data.tasksByEmployee}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e0e1db" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="open" name="Open" fill="#b8863e" radius={[3, 3, 0, 0]} />
                <Bar dataKey="done" name="Done" fill="#4c7a5d" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="chart-card">
            <h3>Approved leave by reason</h3>
            {data.leaveBreakdown.length === 0 ? (
              <EmptyState icon="calendar" title="No approved leave yet" />
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={data.leaveBreakdown} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={75} label>
                    {data.leaveBreakdown.map((entry, i) => (
                      <Cell key={entry.name} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      )}
    </Layout>
  )
}
