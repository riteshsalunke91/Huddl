import React, { useEffect, useState } from 'react'
import Layout from '../components/Layout.jsx'
import { ListRowSkeleton, MetricSkeleton } from '../components/Skeleton.jsx'
import EmptyState from '../components/EmptyState.jsx'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../context/ToastContext.jsx'

export default function Leave() {
  const { user } = useAuth()
  const toast = useToast()
  const [requests, setRequests] = useState([])
  const [balance, setBalance] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({ startDate: '', endDate: '', reason: 'sick leave' })

  function loadData() {
    setLoading(true)
    Promise.all([api.get('/leave'), api.get('/leave/balance')])
      .then(([reqRes, balRes]) => {
        setRequests(reqRes.data)
        setBalance(balRes.data)
      })
      .catch(() => toast.error('Could not load leave data'))
      .finally(() => setLoading(false))
  }

  useEffect(loadData, [])

  async function handleApply(e) {
    e.preventDefault()
    if (!form.startDate || !form.endDate) return
    setSubmitting(true)
    try {
      await api.post('/leave', form)
      setForm({ startDate: '', endDate: '', reason: 'sick leave' })
      toast.success('Leave request submitted')
      loadData()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not submit request')
    } finally {
      setSubmitting(false)
    }
  }

  async function decide(id, decision) {
    try {
      await api.patch(`/leave/${id}`, { status: decision })
      toast.success(decision === 'APPROVED' ? 'Leave approved' : 'Leave rejected')
      loadData()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update request')
    }
  }

  return (
    <Layout>
        <div className="page-header">
          <div>
            <span className="eyebrow">Time off</span>
            <h1>Leave</h1>
          </div>
        </div>

        {loading && user?.role === 'EMPLOYEE' && <MetricSkeleton count={2} />}

        {!loading && balance && user?.role === 'EMPLOYEE' && (
          <div className="metric-row" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
            <div className="metric-card">
              <div className="label">Leave taken</div>
              <div className="value">{balance.taken} days</div>
            </div>
            <div className="metric-card">
              <div className="label">Leave remaining</div>
              <div className="value">{balance.remaining} days</div>
            </div>
          </div>
        )}

        {user?.role === 'EMPLOYEE' && (
          <div className="card tab" style={{ margin: '1.75rem 0' }}>
            <div className="section-title" style={{ marginTop: 0 }}>Apply for leave</div>
            <form onSubmit={handleApply}>
              <div style={{ display: 'flex', gap: 12 }}>
                <div className="field" style={{ flex: 1 }}>
                  <label htmlFor="start">Start date</label>
                  <input
                    id="start"
                    type="date"
                    value={form.startDate}
                    onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                  />
                </div>
                <div className="field" style={{ flex: 1 }}>
                  <label htmlFor="end">End date</label>
                  <input
                    id="end"
                    type="date"
                    value={form.endDate}
                    onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                  />
                </div>
              </div>
              <div className="field">
                <label htmlFor="reason">Reason</label>
                <select
                  id="reason"
                  value={form.reason}
                  onChange={(e) => setForm({ ...form, reason: e.target.value })}
                >
                  <option value="sick leave">Sick leave</option>
                  <option value="vacation">Vacation</option>
                  <option value="personal">Personal</option>
                </select>
              </div>
              <button type="submit" className="btn primary" disabled={submitting}>
                {submitting ? 'Submitting…' : 'Submit request'}
              </button>
            </form>
          </div>
        )}

        <div className="section-title">
          {user?.role === 'MANAGER' ? 'Team requests' : 'Your requests'}
        </div>

        {loading && <ListRowSkeleton count={2} />}

        {!loading && requests.length === 0 && (
          <EmptyState icon="calendar" title="No leave requests" subtitle="Submitted requests will appear here." />
        )}

        {!loading && requests.map((r) => (
          <div className="list-row" key={r.id}>
            <div>
              <div className="title">{r.employeeName}</div>
              <div className="sub">{r.startDate} – {r.endDate} &middot; {r.reason}</div>
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              {r.status === 'PENDING' && user?.role === 'MANAGER' ? (
                <>
                  <button className="btn ghost-green" onClick={() => decide(r.id, 'APPROVED')}>Approve</button>
                  <button className="btn ghost-brick" onClick={() => decide(r.id, 'REJECTED')}>Reject</button>
                </>
              ) : (
                <span className={`stamp ${r.status === 'APPROVED' ? 'done' : r.status === 'REJECTED' ? 'rejected' : 'progress'}`}>
                  {r.status.toLowerCase()}
                </span>
              )}
            </div>
          </div>
        ))}
    </Layout>

  )
}
