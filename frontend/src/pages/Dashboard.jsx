import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Layout from '../components/Layout.jsx'
import { ListRowSkeleton, MetricSkeleton } from '../components/Skeleton.jsx'
import EmptyState from '../components/EmptyState.jsx'
import { dashboardService } from '../api/services'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../context/ToastContext.jsx'

const stampClass = { TODO: 'todo', IN_PROGRESS: 'progress', DONE: 'done' }

export default function Dashboard() {
  const { user } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)

  const isManager = user?.role === 'MANAGER'

  useEffect(() => {
    dashboardService.getSummary()
      .then((res) => setSummary(res.data))
      .catch(() => {
        setSummary(null)
        toast.error('Could not load dashboard data')
      })
      .finally(() => setLoading(false))
  }, [])

  const firstName = user?.name ? user.name.split(' ')[0] : 'there'
  const todayFormatted = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric'
  })

  return (
    <Layout>
      {/* Top Banner / Welcome Header */}
      <div className="page-header" style={{ alignItems: 'flex-start' }}>
        <div>
          <span className="eyebrow">{isManager ? 'Manager Console' : 'My Workspace'} &middot; {todayFormatted}</span>
          <h1>Welcome back, {firstName}</h1>
          <p style={{ margin: '4px 0 0', fontSize: 14, color: 'var(--slate)' }}>
            {isManager
              ? 'Here is an overview of your team velocity, workload, and pending approvals.'
              : 'Here is what is on your plate today, your time-off balance, and recent tasks.'}
          </p>
        </div>

        {/* Quick Action Buttons */}
        <div className="header-actions">
          {isManager ? (
            <>
              <Link to="/tasks" className="btn primary">
                + Assign Task
              </Link>
              <Link to="/employees" className="btn">
                + Invite Teammate
              </Link>
            </>
          ) : (
            <>
              <Link to="/leave" className="btn primary">
                Apply for Leave
              </Link>
              <Link to="/tasks" className="btn">
                View My Tasks
              </Link>
            </>
          )}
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
          {/* High Priority Alerts (e.g. Pending Leave for Manager) */}
          {isManager && summary.leavePending > 0 && (
            <div className="alert-card-warning" style={{ marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span className="alert-icon">⚡</span>
                <div>
                  <strong>{summary.leavePending} pending leave request{summary.leavePending > 1 ? 's' : ''}</strong>
                  <div style={{ fontSize: 12, color: 'var(--ink-soft)' }}>Your team members are awaiting your decision.</div>
                </div>
              </div>
              <Link to="/leave" className="btn ghost-brass" style={{ textDecoration: 'none', fontSize: 12 }}>
                Review Requests &rarr;
              </Link>
            </div>
          )}

          {/* Metric Cards Row */}
          <div className="metric-row">
            <div className="metric-card">
              <div className="label">{isManager ? 'Team size' : 'Assigned Team'}</div>
              <div className="value">{summary.teamSize}</div>
              <div className="metric-footnote">
                {isManager ? 'Direct reports in your unit' : 'Your collaborative group'}
              </div>
            </div>

            <div className="metric-card">
              <div className="label">{isManager ? 'Open tasks' : 'My open tasks'}</div>
              <div className="value">{summary.tasksOpen}</div>
              <div className="metric-footnote">
                {summary.tasksOpen === 0 ? 'All caught up' : 'Pending completion'}
              </div>
            </div>

            <div className="metric-card">
              <div className="label">Done this week</div>
              <div className="value" style={{ color: 'var(--green)' }}>{summary.tasksDoneThisWeek}</div>
              <div className="metric-footnote">Completed in last 7 days</div>
            </div>

            <div className="metric-card">
              <div className="label">{isManager ? 'Pending leave' : 'My pending leave'}</div>
              <div className="value" style={{ color: summary.leavePending > 0 ? 'var(--brass)' : 'inherit' }}>
                {summary.leavePending}
              </div>
              <div className="metric-footnote">Awaiting approval</div>
            </div>
          </div>

          {/* Quick SaaS Hub Grid */}
          <div className="hub-grid" style={{ marginBottom: '2rem' }}>
            <Link to="/tasks" className="hub-card">
              <div className="hub-icon" style={{ background: '#fef3c7', color: '#92400e' }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
                </svg>
              </div>
              <div className="hub-title">Task Pipeline</div>
              <div className="hub-desc">Track tasks across To do, In progress, and Done with photo attachments.</div>
            </Link>

            <Link to="/leave" className="hub-card">
              <div className="hub-icon" style={{ background: '#dcfce7', color: '#166534' }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M8 2v4M16 2v4M3 9h18M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z"/>
                </svg>
              </div>
              <div className="hub-title">Time Off &amp; Leave</div>
              <div className="hub-desc">Manage balances, submit leave requests, and track instant approvals.</div>
            </Link>

            <Link to="/calendar" className="hub-card">
              <div className="hub-icon" style={{ background: '#e0e7ff', color: '#3730a3' }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect width="18" height="18" x="3" y="4" rx="2" ry="2"/>
                  <line x1="16" x2="16" y1="2" y2="6"/>
                  <line x1="8" x2="8" y1="2" y2="6"/>
                  <line x1="3" x2="21" y1="10" y2="10"/>
                </svg>
              </div>
              <div className="hub-title">Shared Calendar</div>
              <div className="hub-desc">Monthly view of team leaves, holidays, and critical task deadlines.</div>
            </Link>

            <Link to="/chat" className="hub-card">
              <div className="hub-icon" style={{ background: '#fee2e2', color: '#991b1b' }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                </svg>
              </div>
              <div className="hub-title">Direct Messaging</div>
              <div className="hub-desc">1-on-1 team chat with photo sharing and unread indicators.</div>
            </Link>
          </div>

          {/* Recent Tasks Section */}
          <div className="section-header-row">
            <div className="section-title" style={{ margin: 0 }}>Recent Tasks</div>
            <Link to="/tasks" style={{ fontSize: 13, color: 'var(--brass)', textDecoration: 'none' }}>
              View all tasks &rarr;
            </Link>
          </div>

          {summary.recentTasks?.length ? (
            summary.recentTasks.map((t) => (
              <div className="list-row" key={t.id}>
                <div>
                  <div className="title">{t.title}</div>
                  <div className="sub">
                    Assigned to {t.assigneeName} &middot; Task #{t.id}
                  </div>
                </div>
                <span className={`stamp ${stampClass[t.status] || 'todo'}`}>
                  {t.status.replace('_', ' ').toLowerCase()}
                </span>
              </div>
            ))
          ) : (
            <EmptyState
              icon="inbox"
              title="No recent tasks"
              subtitle={isManager ? "Assign your first task above to start tracking." : "You have no active tasks at the moment."}
            />
          )}
        </>
      )}

      {!loading && !summary && (
        <EmptyState
          icon="inbox"
          title="Couldn't load dashboard data"
          subtitle="Please ensure your backend is running or refresh."
        />
      )}
    </Layout>
  )
}
