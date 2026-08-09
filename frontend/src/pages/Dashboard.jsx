import React, { useEffect, useState } from 'react'
import Layout from '../components/Layout.jsx'
import { ListRowSkeleton, MetricSkeleton } from '../components/Skeleton.jsx'
import EmptyState from '../components/EmptyState.jsx'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../context/ToastContext.jsx'

const stampClass = { TODO: 'todo', IN_PROGRESS: 'progress', DONE: 'done' }

export default function Dashboard() {
  const { user } = useAuth()
  const toast = useToast()
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/dashboard/summary')
      .then((res) => setSummary(res.data))
      .catch(() => {
        setSummary(null)
        toast.error('Could not load dashboard data')
      })
      .finally(() => setLoading(false))
  }, [])

  return (
    <Layout>
        <div className="page-header">
          <div>
            <span className="eyebrow">Overview</span>
            <h1>Good to see you, {user?.name?.split(' ')[0] || 'there'}</h1>
          </div>
        </div>

        {loading && (
          <>
            <MetricSkeleton count={4} />
            <div className="section-title">Recent tasks</div>
            <ListRowSkeleton count={3} />
          </>
        )}

        {!loading && summary && (
          <>
            <div className="metric-row">
              <div className="metric-card">
                <div className="label">Team size</div>
                <div className="value">{summary.teamSize}</div>
              </div>
              <div className="metric-card">
                <div className="label">Tasks open</div>
                <div className="value">{summary.tasksOpen}</div>
              </div>
              <div className="metric-card">
                <div className="label">Done this week</div>
                <div className="value">{summary.tasksDoneThisWeek}</div>
              </div>
              <div className="metric-card">
                <div className="label">Leave pending</div>
                <div className="value">{summary.leavePending}</div>
              </div>
            </div>

            <div className="section-title">Recent tasks</div>
            {summary.recentTasks?.length ? summary.recentTasks.map((t) => (
              <div className="list-row" key={t.id}>
                <div>
                  <div className="title">{t.title}</div>
                  <div className="sub">Assigned to {t.assigneeName}</div>
                </div>
                <span className={`stamp ${stampClass[t.status] || 'todo'}`}>
                  {t.status.replace('_', ' ').toLowerCase()}
                </span>
              </div>
            )) : <EmptyState icon="inbox" title="No recent tasks" />}
          </>
        )}

        {!loading && !summary && (
          <EmptyState icon="inbox" title="Couldn't load dashboard data" subtitle="Please try refreshing the page." />
        )}
    </Layout>

  )
}
