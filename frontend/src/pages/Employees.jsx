import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Layout from '../components/Layout.jsx'
import { ListRowSkeleton } from '../components/Skeleton.jsx'
import EmptyState from '../components/EmptyState.jsx'
import api from '../api/axios'
import { useToast } from '../context/ToastContext.jsx'

export default function Employees() {
  const toast = useToast()
  const [employees, setEmployees] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({ name: '', email: '' })
  const [lastInvite, setLastInvite] = useState(null)

  function loadEmployees() {
    setLoading(true)
    api.get('/employees')
      .then((res) => setEmployees(res.data))
      .catch(() => toast.error('Could not load employees'))
      .finally(() => setLoading(false))
  }

  useEffect(loadEmployees, [])

  async function handleAdd(e) {
    e.preventDefault()
    if (!form.name || !form.email) return
    setSubmitting(true)
    try {
      const res = await api.post('/employees', form)
      toast.success(`Invite created for ${form.name}`)
      setLastInvite(res.data)
      setForm({ name: '', email: '' })
      loadEmployees()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not add employee')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Layout>
      <div className="page-header">
        <div>
          <span className="eyebrow">Roster</span>
          <h1>Team</h1>
        </div>
      </div>

      <div className="card tab" style={{ marginBottom: '1.75rem' }}>
        <div className="section-title" style={{ marginTop: 0 }}>Invite a team member</div>
        <p style={{ fontSize: 13, color: 'var(--slate)', marginTop: -4, marginBottom: 14 }}>
          They'll show as "Invited" until they activate their account via the link below.
        </p>
        <form onSubmit={handleAdd}>
          <div style={{ display: 'flex', gap: 12 }}>
            <div className="field" style={{ flex: 1 }}>
              <label htmlFor="name">Full name</label>
              <input id="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="field" style={{ flex: 1 }}>
              <label htmlFor="email">Work email</label>
              <input id="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
          </div>
          <button type="submit" className="btn primary" disabled={submitting}>
            {submitting ? 'Sending invite…' : 'Send invite'}
          </button>
        </form>

        {lastInvite && (
          <div className="card" style={{ marginTop: 14, fontSize: 12 }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '0.05em', textTransform: 'uppercase', color: 'var(--brass)', marginBottom: 6 }}>
              Demo mode — no email server
            </div>
            <p style={{ margin: '0 0 8px', color: 'var(--ink-soft)' }}>
              In a real deployment this link is emailed to {lastInvite.name}. Here it is directly so you can test the flow:
            </p>
            <Link to={lastInvite.inviteLink} className="btn primary" style={{ display: 'inline-block', textDecoration: 'none', fontSize: 12 }}>
              Open invite link
            </Link>
          </div>
        )}
      </div>

      <div className="section-title">
        {employees.length > 0 && `${employees.length} ${employees.length === 1 ? 'person' : 'people'} on your team`}
      </div>

      {loading && <ListRowSkeleton count={3} />}
      {!loading && employees.length === 0 && (
        <EmptyState icon="users" title="No team members yet" subtitle="Invite your first employee above." />
      )}
      {!loading && employees.map((emp) => (
        <div className="list-row" key={emp.id}>
          <div>
            <div className="title">{emp.name}</div>
            <div className="sub">{emp.email}</div>
          </div>
          <span className={`stamp ${emp.status === 'INVITED' ? 'progress' : 'done'}`}>
            {emp.status === 'INVITED' ? 'invited' : 'active'}
          </span>
        </div>
      ))}
    </Layout>
  )
}