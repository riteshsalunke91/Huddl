import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Layout from '../components/Layout.jsx'
import { ListRowSkeleton } from '../components/Skeleton.jsx'
import EmptyState from '../components/EmptyState.jsx'
import { employeeService } from '../api/services'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../context/ToastContext.jsx'

export default function Employees() {
  const { user } = useAuth()
  const toast = useToast()
  const [employees, setEmployees] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [lastInvite, setLastInvite] = useState(null)
  const [copiedLink, setCopiedLink] = useState(false)
  const [copiedMessage, setCopiedMessage] = useState(false)
  const [copiedPassword, setCopiedPassword] = useState(false)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [showInviteForm, setShowInviteForm] = useState(false)

  function loadEmployees() {
    setLoading(true)
    employeeService.listMyTeam()
      .then((res) => setEmployees(res.data))
      .catch(() => toast.error('Could not load team members'))
      .finally(() => setLoading(false))
  }

  useEffect(loadEmployees, [])

  async function handleAdd(e) {
    e.preventDefault()
    if (!form.name.trim() || !form.email.trim()) return
    if (form.password && form.password.trim().length < 6) {
      toast.error('Initial password must be at least 6 characters')
      return
    }
    setSubmitting(true)
    try {
      const res = await employeeService.invite({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password ? form.password.trim() : null
      })
      toast.success(`Invitation ready for ${form.name}`)
      setLastInvite(res.data)
      setForm({ name: '', email: '', password: '' })
      loadEmployees()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not add team member')
    } finally {
      setSubmitting(false)
    }
  }

  function getFullInviteUrl(inviteLink) {
    if (!inviteLink) return ''
    return `${window.location.origin}${inviteLink}`
  }

  function handleCopyInviteLink() {
    if (!lastInvite?.inviteLink) return
    const fullUrl = getFullInviteUrl(lastInvite.inviteLink)
    navigator.clipboard.writeText(fullUrl)
      .then(() => {
        setCopiedLink(true)
        toast.success('Activation link copied!')
        setTimeout(() => setCopiedLink(false), 2500)
      })
      .catch(() => toast.info(fullUrl))
  }

  function handleCopyPassword() {
    if (!lastInvite?.temporaryPassword) return
    navigator.clipboard.writeText(lastInvite.temporaryPassword)
      .then(() => {
        setCopiedPassword(true)
        toast.success('Temporary password copied!')
        setTimeout(() => setCopiedPassword(false), 2500)
      })
      .catch(() => {})
  }

  function handleCopyShareMessage() {
    if (!lastInvite) return
    const managerName = user?.name || 'Your Manager'
    const fullUrl = getFullInviteUrl(lastInvite.inviteLink)
    const loginUrl = `${window.location.origin}/login`

    let messageText = ''
    if (lastInvite.temporaryPassword) {
      messageText = `Hi ${lastInvite.name},\n\nYou have been added by ${managerName} to our workspace on Huddl!\n\nYou can log in immediately:\n• Web App: ${loginUrl}\n• Email: ${lastInvite.email}\n• Password: ${lastInvite.temporaryPassword}\n\n(Alternatively, choose your own password here: ${fullUrl})`
    } else {
      messageText = `Hi ${lastInvite.name},\n\nYou have been invited by ${managerName} to join our team on Huddl!\n\nPlease activate your account and set your password here:\n${fullUrl}`
    }

    navigator.clipboard.writeText(messageText)
      .then(() => {
        setCopiedMessage(true)
        toast.success('Ready-to-share message copied to clipboard!')
        setTimeout(() => setCopiedMessage(false), 2500)
      })
      .catch(() => toast.info(messageText))
  }

  const filteredEmployees = employees.filter((emp) => {
    const matchesStatus = statusFilter === 'ALL' || emp.status === statusFilter
    const q = search.toLowerCase().trim()
    const matchesSearch =
      !q ||
      emp.name?.toLowerCase().includes(q) ||
      emp.email?.toLowerCase().includes(q)
    return matchesStatus && matchesSearch
  })

  const activeCount = employees.filter((e) => e.status === 'ACTIVE').length
  const invitedCount = employees.filter((e) => e.status === 'INVITED').length

  return (
    <Layout>
      <div className="page-header">
        <div>
          <span className="eyebrow">Organization Directory</span>
          <h1>Team Members</h1>
        </div>
        <button
          className="btn primary"
          onClick={() => setShowInviteForm(!showInviteForm)}
        >
          {showInviteForm ? '✕ Close Form' : '+ Invite Team Member'}
        </button>
      </div>

      {/* Invite Member Drawer/Card */}
      {showInviteForm && (
        <div className="card tab" style={{ marginBottom: '1.75rem', animation: 'fadeIn 0.2s ease' }}>
          <div className="section-title" style={{ marginTop: 0 }}>Add Employee to Your Team</div>
          <p style={{ fontSize: 13, color: 'var(--slate)', marginTop: -4, marginBottom: 14 }}>
            Enter their working email. You can assign an initial password so they can log in right away, or leave it blank to let them set their own password via the invite link.
          </p>
          <form onSubmit={handleAdd}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
              <div className="field">
                <label htmlFor="name">Full name *</label>
                <input
                  id="name"
                  placeholder="e.g. Marcus Vance"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="email">Working email *</label>
                <input
                  id="email"
                  type="email"
                  placeholder="marcus@company.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="password">
                  Initial password <span style={{ color: 'var(--slate)', fontWeight: 400 }}>(optional)</span>
                </label>
                <input
                  id="password"
                  type="text"
                  placeholder="Leave empty for invite link"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
              <button type="submit" className="btn primary" disabled={submitting}>
                {submitting ? 'Creating invitation…' : 'Generate Invitation &amp; Add Employee'}
              </button>
              <button type="button" className="btn" onClick={() => setShowInviteForm(false)}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Generated Invitation & Login Credentials Banner */}
      {lastInvite && (
        <div className="alert-card-success" style={{ marginBottom: '1.75rem', border: '1px solid #86efac' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 14 }}>
            <div style={{ flex: 1, minWidth: 260 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                <span className="eyebrow" style={{ color: 'var(--green)', margin: 0 }}>
                  ✓ Invitation Generated for {lastInvite.name}
                </span>
                <span className={`stamp ${lastInvite.status === 'ACTIVE' ? 'done' : 'progress'}`} style={{ fontSize: 10 }}>
                  {lastInvite.status === 'ACTIVE' ? 'Active / Credentials Set' : 'Invited / Pending Link'}
                </span>
              </div>

              <div style={{ fontSize: 13, color: 'var(--ink)', lineHeight: 1.6, marginTop: 6 }}>
                <div><strong>Email:</strong> <code>{lastInvite.email}</code></div>
                {lastInvite.temporaryPassword && (
                  <div>
                    <strong>Temporary Password:</strong> <code style={{ color: '#0f766e', fontWeight: 600 }}>{lastInvite.temporaryPassword}</code>
                  </div>
                )}
                <div><strong>Manager:</strong> {lastInvite.managerName || user?.name}</div>
              </div>

              <div style={{ marginTop: 8 }}>
                <div style={{ fontSize: 12, color: 'var(--slate)', marginBottom: 4 }}>Activation URL:</div>
                <div className="invite-link-box">
                  <code>{getFullInviteUrl(lastInvite.inviteLink)}</code>
                </div>
              </div>
            </div>

            {/* Quick Share Buttons */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignSelf: 'center' }}>
              <button className="btn primary" onClick={handleCopyShareMessage} style={{ fontSize: 12 }}>
                {copiedMessage ? '✓ Message Copied!' : '📋 Copy Invitation Message'}
              </button>

              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn" onClick={handleCopyInviteLink} style={{ fontSize: 12, flex: 1 }}>
                  {copiedLink ? '✓ Copied' : 'Copy Link'}
                </button>
                {lastInvite.temporaryPassword && (
                  <button className="btn" onClick={handleCopyPassword} style={{ fontSize: 12, flex: 1 }}>
                    {copiedPassword ? '✓ Copied' : 'Copy Password'}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Directory Toolbar: Filters and Search */}
      <div className="task-toolbar">
        <div className="filter-pill-group">
          <button
            className={`filter-pill ${statusFilter === 'ALL' ? 'active' : ''}`}
            onClick={() => setStatusFilter('ALL')}
          >
            All <span className="pill-count">{employees.length}</span>
          </button>
          <button
            className={`filter-pill ${statusFilter === 'ACTIVE' ? 'active' : ''}`}
            onClick={() => setStatusFilter('ACTIVE')}
          >
            Active <span className="pill-count">{activeCount}</span>
          </button>
          <button
            className={`filter-pill ${statusFilter === 'INVITED' ? 'active' : ''}`}
            onClick={() => setStatusFilter('INVITED')}
          >
            Invited <span className="pill-count">{invitedCount}</span>
          </button>
        </div>

        <div className="search-input-wrap">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>
          </svg>
          <input
            type="text"
            placeholder="Search by name or email…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && <button className="clear-search" onClick={() => setSearch('')}>✕</button>}
        </div>
      </div>

      {loading && <ListRowSkeleton count={4} />}

      {!loading && filteredEmployees.length === 0 && (
        <EmptyState
          icon="users"
          title={search ? 'No matching team members' : 'No team members yet'}
          subtitle={search ? 'Try adjusting your search keywords.' : 'Click "+ Invite Team Member" to invite your first employee.'}
        />
      )}

      {!loading && (
        <div className="employee-grid">
          {filteredEmployees.map((emp) => {
            const initials = emp.name
              ? emp.name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase()
              : '?'

            return (
              <div className="employee-card" key={emp.id}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div className="employee-avatar">{initials}</div>
                  <span className={`stamp ${emp.status === 'ACTIVE' ? 'done' : 'progress'}`}>
                    {emp.status.toLowerCase()}
                  </span>
                </div>

                <div style={{ marginTop: 12 }}>
                  <div className="employee-name">{emp.name}</div>
                  <div className="employee-email">{emp.email}</div>
                </div>

                <div className="employee-card-footer">
                  <div className="employee-balance-label">
                    <span>Leave balance:</span>
                    <strong>{emp.leaveBalance} days</strong>
                  </div>
                  <Link
                    to={`/chat?with=${emp.id}`}
                    className="btn ghost-brass"
                    style={{ fontSize: 12, padding: '4px 10px', textDecoration: 'none' }}
                  >
                    Chat 💬
                  </Link>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </Layout>
  )
}
