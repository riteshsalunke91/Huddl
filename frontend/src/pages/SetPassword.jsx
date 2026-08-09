import React, { useState } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import api from '../api/axios'
import Logo from '../components/Logo.jsx'

export default function SetPassword() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const token = searchParams.get('token')
  const mode = searchParams.get('mode') || 'reset'

  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }
    if (password !== confirm) {
      setError('Passwords do not match')
      return
    }
    setSubmitting(true)
    try {
      await api.post('/auth/set-password', { token, password })
      setDone(true)
      setTimeout(() => navigate('/login'), 1800)
    } catch (err) {
      setError(err.response?.data?.message || 'Could not set password. The link may be invalid or expired.')
    } finally {
      setSubmitting(false)
    }
  }

  if (!token) {
    return (
      <div className="login-shell">
        <div className="login-card" style={{ textAlign: 'center' }}>
          <div className="brand" style={{ marginBottom: 8 }}>Invalid link</div>
          <p style={{ color: 'var(--slate)', marginBottom: 16 }}>This link is missing a token. Please use the link from your email.</p>
          <Link to="/login" className="btn primary" style={{ display: 'inline-block', textDecoration: 'none' }}>Back to sign in</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="login-shell">
      <div className="login-card">
        <div className="brand"><Logo size={24} /> Huddl</div>
        <span className="tag">{mode === 'invite' ? 'Activate your account' : 'Set a new password'}</span>

        {done ? (
          <p style={{ fontSize: 13, color: 'var(--green)' }}>
            Password set successfully. Redirecting to sign in…
          </p>
        ) : (
          <form onSubmit={handleSubmit}>
            <p style={{ fontSize: 13, color: 'var(--ink-soft)', marginBottom: 16 }}>
              {mode === 'invite'
                ? "Welcome! Choose a password to activate your account."
                : 'Choose a new password for your account.'}
            </p>
            <div className="field">
              <label htmlFor="password">New password</label>
              <input
                id="password"
                type="password"
                placeholder="At least 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="confirm">Confirm password</label>
              <input
                id="confirm"
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                required
              />
            </div>
            {error && <p className="error-text">{error}</p>}
            <button type="submit" className="btn primary" style={{ width: '100%' }} disabled={submitting}>
              {submitting ? 'Saving…' : mode === 'invite' ? 'Activate account' : 'Set password'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}