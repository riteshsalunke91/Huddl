import React, { useEffect, useState } from 'react'
import Layout from '../components/Layout.jsx'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../context/ToastContext.jsx'

export default function Profile() {
  const { user } = useAuth()
  const toast = useToast()
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [name, setName] = useState('')
  const [savingName, setSavingName] = useState(false)

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [savingPassword, setSavingPassword] = useState(false)

  const [emailAlerts, setEmailAlerts] = useState(() => localStorage.getItem('deskhive_pref_email_alerts') !== 'false')

  useEffect(() => {
    api.get('/profile')
      .then((res) => {
        setProfile(res.data)
        setName(res.data.name)
      })
      .catch(() => toast.error('Could not load profile'))
      .finally(() => setLoading(false))
  }, [])

  async function handleNameSave(e) {
    e.preventDefault()
    if (!name.trim()) return
    setSavingName(true)
    try {
      const res = await api.patch('/profile', { name: name.trim() })
      setProfile((prev) => ({ ...prev, name: res.data.name }))
      toast.success('Name updated')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update name')
    } finally {
      setSavingName(false)
    }
  }

  async function handlePasswordSave(e) {
    e.preventDefault()
    if (!currentPassword || !newPassword) return
    if (newPassword.length < 6) {
      toast.error('New password must be at least 6 characters')
      return
    }
    setSavingPassword(true)
    try {
      await api.patch('/profile/password', { currentPassword, newPassword })
      toast.success('Password changed')
      setCurrentPassword('')
      setNewPassword('')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not change password')
    } finally {
      setSavingPassword(false)
    }
  }

  function toggleEmailAlerts() {
    const next = !emailAlerts
    setEmailAlerts(next)
    localStorage.setItem('deskhive_pref_email_alerts', String(next))
    toast.success(next ? 'Email alerts turned on' : 'Email alerts turned off')
  }

  const initials = profile?.name
    ? profile.name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase()
    : '?'

  return (
    <Layout>
      <div className="page-header">
        <div>
          <span className="eyebrow">Account</span>
          <h1>Profile &amp; settings</h1>
        </div>
      </div>

      {loading && <p style={{ color: 'var(--slate)' }}>Loading…</p>}

      {!loading && profile && (
        <>
          <div className="card tab" style={{ marginBottom: '1.5rem' }}>
            <div className="profile-avatar-lg">{initials}</div>
            <div style={{ fontSize: 16, fontWeight: 500 }}>{profile.name}</div>
            <div style={{ fontSize: 13, color: 'var(--slate)', marginBottom: 4 }}>{profile.email}</div>
            <span className="stamp progress">{profile.role}</span>
            {profile.managerName && (
              <div style={{ fontSize: 12, color: 'var(--slate)', marginTop: 8 }}>Reports to {profile.managerName}</div>
            )}
            {profile.role === 'EMPLOYEE' && (
              <div style={{ fontSize: 12, color: 'var(--slate)', marginTop: 4 }}>{profile.leaveBalance} leave days remaining</div>
            )}
          </div>

          <div className="card tab" style={{ marginBottom: '1.5rem' }}>
            <div className="section-title" style={{ marginTop: 0 }}>Update name</div>
            <form onSubmit={handleNameSave}>
              <div className="field">
                <label htmlFor="name">Full name</label>
                <input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
              <button type="submit" className="btn primary" disabled={savingName || !name.trim()}>
                {savingName ? 'Saving…' : 'Save name'}
              </button>
            </form>
          </div>

          <div className="card tab" style={{ marginBottom: '1.5rem' }}>
            <div className="section-title" style={{ marginTop: 0 }}>Change password</div>
            <form onSubmit={handlePasswordSave}>
              <div className="field">
                <label htmlFor="current">Current password</label>
                <input
                  id="current"
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="new">New password</label>
                <input
                  id="new"
                  type="password"
                  placeholder="At least 6 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />
              </div>
              <button
                type="submit"
                className="btn primary"
                disabled={savingPassword || !currentPassword || !newPassword}
              >
                {savingPassword ? 'Updating…' : 'Update password'}
              </button>
            </form>
          </div>

          <div className="card tab">
            <div className="section-title" style={{ marginTop: 0 }}>Preferences</div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontWeight: 500, fontSize: 14 }}>Email notifications</div>
                <div style={{ fontSize: 12, color: 'var(--slate)' }}>Receive digests and urgent task alerts by email.</div>
              </div>
              <button
                type="button"
                className={`btn ${emailAlerts ? 'primary' : ''}`}
                onClick={toggleEmailAlerts}
              >
                {emailAlerts ? 'Enabled' : 'Disabled'}
              </button>
            </div>
          </div>
        </>
      )}
    </Layout>
  )
}
