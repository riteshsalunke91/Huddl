import React, { useEffect, useState } from 'react'
import Layout from '../components/Layout.jsx'
import { ListRowSkeleton, MetricSkeleton } from '../components/Skeleton.jsx'
import EmptyState from '../components/EmptyState.jsx'
import { leaveService } from '../api/services'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../context/ToastContext.jsx'

export default function Leave() {
  const { user } = useAuth()
  const toast = useToast()
  const [requests, setRequests] = useState([])
  const [balance, setBalance] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [filterTab, setFilterTab] = useState('ALL')
  const [form, setForm] = useState({
    startDate: '',
    endDate: '',
    reason: 'Vacation / Annual Leave'
  })

  const isManager = user?.role === 'MANAGER'

  function loadData() {
    setLoading(true)
    Promise.all([leaveService.list(), leaveService.getBalance()])
      .then(([reqRes, balRes]) => {
        setRequests(reqRes.data)
        setBalance(balRes.data)
      })
      .catch(() => toast.error('Could not load leave information'))
      .finally(() => setLoading(false))
  }

  useEffect(loadData, [])

  // Calculate day count between selected dates
  const calculatedDays = React.useMemo(() => {
    if (!form.startDate || !form.endDate) return 0
    const start = new Date(form.startDate)
    const end = new Date(form.endDate)
    if (end < start) return -1
    const diffTime = Math.abs(end - start)
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1
  }, [form.startDate, form.endDate])

  async function handleApply(e) {
    e.preventDefault()
    if (!form.startDate || !form.endDate || !form.reason.trim()) return
    if (new Date(form.endDate) < new Date(form.startDate)) {
      toast.error('End date cannot be earlier than start date')
      return
    }
    setSubmitting(true)
    try {
      await leaveService.apply(form)
      setForm({ startDate: '', endDate: '', reason: 'Vacation / Annual Leave' })
      toast.success('Leave request submitted for manager review')
      loadData()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not submit request')
    } finally {
      setSubmitting(false)
    }
  }

  async function decide(id, decision) {
    try {
      await leaveService.decide(id, { status: decision })
      toast.success(decision === 'APPROVED' ? 'Leave approved successfully' : 'Leave request rejected')
      loadData()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update leave request')
    }
  }

  const pendingRequests = requests.filter((r) => r.status === 'PENDING')
  const filteredRequests = requests.filter((r) => {
    if (filterTab === 'ALL') return true
    return r.status === filterTab
  })

  return (
    <Layout>
      <div className="page-header">
        <div>
          <span className="eyebrow">Time Off &amp; Attendance</span>
          <h1>Leave Management</h1>
        </div>
      </div>

      {/* Employee Leave Balance Card with Visual Progress */}
      {loading && !isManager && <MetricSkeleton count={2} />}

      {!loading && balance && !isManager && (
        <div className="card tab" style={{ marginBottom: '1.75rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <span className="eyebrow" style={{ color: 'var(--green)' }}>Annual Entitlement</span>
              <h2 style={{ fontSize: 22, marginTop: 2 }}>{balance.remaining} days remaining</h2>
              <div style={{ fontSize: 13, color: 'var(--slate)', marginTop: 2 }}>
                {balance.taken} days taken out of 18 annual allocated days.
              </div>
            </div>

            {/* Visual Progress Bar */}
            <div style={{ minWidth: 200, flex: 1, maxWidth: 320 }}>
              <div className="progress-bar-track">
                <div
                  className="progress-bar-fill"
                  style={{ width: `${Math.min((balance.remaining / 18) * 100, 100)}%` }}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--slate)', marginTop: 4 }}>
                <span>0 days</span>
                <span>18 days total</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Employee Apply Form */}
      {!isManager && (
        <div className="card tab" style={{ marginBottom: '1.75rem' }}>
          <div className="section-title" style={{ marginTop: 0 }}>Apply for Time Off</div>
          <form onSubmit={handleApply}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
              <div className="field">
                <label htmlFor="start">Start date *</label>
                <input
                  id="start"
                  type="date"
                  value={form.startDate}
                  onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="end">End date *</label>
                <input
                  id="end"
                  type="date"
                  value={form.endDate}
                  onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="reason">Reason / Category *</label>
                <select
                  id="reason"
                  value={form.reason}
                  onChange={(e) => setForm({ ...form, reason: e.target.value })}
                  required
                >
                  <option value="Vacation / Annual Leave">Vacation / Annual Leave</option>
                  <option value="Sick Leave">Sick Leave</option>
                  <option value="Personal Emergency">Personal Emergency</option>
                  <option value="Bereavement">Bereavement</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            {calculatedDays > 0 && (
              <div style={{ fontSize: 13, color: 'var(--green)', marginBottom: 12 }}>
                ✓ Selected duration: <strong>{calculatedDays} day{calculatedDays > 1 ? 's' : ''}</strong>
              </div>
            )}
            {calculatedDays < 0 && (
              <div style={{ fontSize: 13, color: 'var(--brick)', marginBottom: 12 }}>
                ⚠ End date cannot precede start date.
              </div>
            )}

            <button type="submit" className="btn primary" disabled={submitting || calculatedDays <= 0}>
              {submitting ? 'Submitting…' : 'Submit Leave Request'}
            </button>
          </form>
        </div>
      )}

      {/* Manager Decision Section (Pending Requests highlighted at top) */}
      {isManager && pendingRequests.length > 0 && (
        <div className="pending-decision-section" style={{ marginBottom: '2rem' }}>
          <div className="section-title" style={{ color: 'var(--brass)', display: 'flex', alignItems: 'center', gap: 6 }}>
            <span>⚡</span> Pending Decision Requests ({pendingRequests.length})
          </div>

          {pendingRequests.map((req) => (
            <div className="list-row approval-card" key={req.id}>
              <div>
                <div className="title" style={{ fontSize: 15 }}>
                  {req.employeeName} &middot; <span style={{ color: 'var(--ink-soft)' }}>{req.reason}</span>
                </div>
                <div className="sub">
                  From <strong>{req.startDate}</strong> to <strong>{req.endDate}</strong>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  className="btn ghost-green"
                  onClick={() => decide(req.id, 'APPROVED')}
                  style={{ fontWeight: 600 }}
                >
                  ✓ Approve
                </button>
                <button
                  className="btn ghost-brick"
                  onClick={() => decide(req.id, 'REJECTED')}
                >
                  ✕ Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* History Table & Filter Tabs */}
      <div className="task-toolbar">
        <div className="filter-pill-group">
          <button className={`filter-pill ${filterTab === 'ALL' ? 'active' : ''}`} onClick={() => setFilterTab('ALL')}>
            All ({requests.length})
          </button>
          <button className={`filter-pill ${filterTab === 'PENDING' ? 'active' : ''}`} onClick={() => setFilterTab('PENDING')}>
            Pending ({requests.filter((r) => r.status === 'PENDING').length})
          </button>
          <button className={`filter-pill ${filterTab === 'APPROVED' ? 'active' : ''}`} onClick={() => setFilterTab('APPROVED')}>
            Approved ({requests.filter((r) => r.status === 'APPROVED').length})
          </button>
          <button className={`filter-pill ${filterTab === 'REJECTED' ? 'active' : ''}`} onClick={() => setFilterTab('REJECTED')}>
            Rejected ({requests.filter((r) => r.status === 'REJECTED').length})
          </button>
        </div>
      </div>

      {loading && <ListRowSkeleton count={3} />}

      {!loading && filteredRequests.length === 0 && (
        <EmptyState
          icon="calendar"
          title="No leave requests found"
          subtitle={isManager ? "Your team members haven't submitted leave in this category." : "You haven't submitted any leave requests yet."}
        />
      )}

      {!loading && filteredRequests.map((req) => (
        <div className="list-row" key={req.id}>
          <div>
            <div className="title">{req.employeeName} — {req.reason}</div>
            <div className="sub">{req.startDate} to {req.endDate}</div>
          </div>
          <span className={`stamp ${req.status === 'APPROVED' ? 'done' : req.status === 'REJECTED' ? 'rejected' : 'progress'}`}>
            {req.status.toLowerCase()}
          </span>
        </div>
      ))}
    </Layout>
  )
}
