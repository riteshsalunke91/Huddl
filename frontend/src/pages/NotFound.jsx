import React from 'react'
import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="login-shell">
      <div className="login-card" style={{ textAlign: 'center', width: 360 }}>
        <div className="brand" style={{ marginBottom: 8 }}>404</div>
        <p style={{ color: 'var(--slate)', marginBottom: 20 }}>
          This page doesn't exist, or you don't have access to it.
        </p>
        <Link to="/" className="btn primary" style={{ display: 'inline-block', textDecoration: 'none' }}>
          Back to home
        </Link>
      </div>
    </div>
  )
}