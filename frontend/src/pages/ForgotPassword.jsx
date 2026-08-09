import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'
import Logo from '../components/Logo.jsx'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [devLink, setDevLink] = useState(null)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const res = await api.post('/auth/forgot-password', { email })
      setSubmitted(true)
      if (res.data.devResetLink) setDevLink(res.data.devResetLink)
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="login-shell">
      <div className="login-card">
        <div className="brand"><Logo size={24} /> Huddl</div>
        <span className="tag">Reset your password</span>

        {!submitted && (
          <form onSubmit={handleSubmit}>
            <p style={{ fontSize: 13, color: 'var(--ink-soft)', marginBottom: 16 }}>
              Enter your work email and we'll send a link to reset your password.
            </p>
            <div className="field">
              <label htmlFor="email">Work email</label>
              <input
                id="email"
                type="email"
                placeholder="name@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            {error && <p className="error-text">{error}</p>}
            <button type="submit" className="btn primary" style={{ width: '100%' }} disabled={submitting}>
              {submitting ? 'Sending…' : 'Send reset link'}
            </button>
          </form>
        )}

        {submitted && (
          <div>
            <p style={{ fontSize: 13, color: 'var(--ink-soft)', marginBottom: 12 }}>
              If that email exists, a reset link has been sent. Check your inbox.
            </p>
            {devLink && (
              <div className="card" style={{ marginBottom: 16, fontSize: 12 }}>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '0.05em', textTransform: 'uppercase', color: 'var(--brass)', marginBottom: 6 }}>
                  Demo mode — no email server
                </div>
                <p style={{ margin: '0 0 8px', color: 'var(--ink-soft)' }}>
                  In a real deployment this link is emailed. Here it is directly so you can test the flow:
                </p>
                <Link to={devLink} className="btn primary" style={{ display: 'inline-block', textDecoration: 'none', fontSize: 12 }}>
                  Open reset link
                </Link>
              </div>
            )}
          </div>
        )}

        <div style={{ textAlign: 'center', marginTop: 14 }}>
          <Link to="/login" style={{ fontSize: 13, color: 'var(--slate)' }}>Back to sign in</Link>
        </div>
      </div>
    </div>
  )
}
