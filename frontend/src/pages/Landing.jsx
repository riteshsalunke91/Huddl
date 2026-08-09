import React from 'react'
import { Link } from 'react-router-dom'
import Logo from '../components/Logo.jsx'

const FEATURES = [
  {
    title: 'Task tracking',
    desc: 'Managers assign work with photos attached, employees move it across To do, In progress, and Done.',
    icon: 'M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11',
    accent: 'brass'
  },
  {
    title: 'Leave management',
    desc: 'Apply for time off, track balances, and get approvals without a spreadsheet.',
    icon: 'M8 2v4M16 2v4M3 9h18M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z',
    accent: 'green'
  },
  {
    title: 'Team chat',
    desc: 'Direct messages between managers and their team, with photo sharing built in.',
    icon: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z',
    accent: 'brick'
  },
  {
    title: 'Analytics & calendar',
    desc: 'See workload, completion trends, and leave — plus a shared calendar of deadlines.',
    icon: 'M3 3v18h18M7 16l4-6 4 3 5-8',
    accent: 'brass'
  }
]

export default function Landing() {
  return (
    <div className="landing">
      <header className="landing-nav">
        <div className="landing-brand"><Logo size={24} /> Huddl</div>
        <Link to="/login" className="btn primary">Sign in</Link>
      </header>

      <section className="landing-hero">
        <span className="eyebrow">Team &amp; project management</span>
        <h1>Run your team's day-to-day <span className="landing-accent">in one place</span></h1>
        <p className="landing-sub">
          Task assignments, leave approvals, team chat, and shared visibility —
          without another spreadsheet or a dozen sticky notes.
        </p>
        <div className="landing-cta">
          <Link to="/signup" className="btn primary" style={{ padding: '10px 22px', fontSize: 14 }}>
            Get started — create a manager account
          </Link>
          <span className="landing-cta-hint">
            Already have an account? <Link to="/login">Sign in</Link>
          </span>
        </div>
      </section>

      <section className="landing-features">
        {FEATURES.map((f) => (
          <div className="feature-card" key={f.title}>
            <div className={`feature-icon feature-icon-${f.accent}`}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d={f.icon} />
              </svg>
            </div>
            <h3 style={{ fontSize: 15, margin: '14px 0 6px' }}>{f.title}</h3>
            <p style={{ fontSize: 13, color: 'var(--slate)', margin: 0, lineHeight: 1.55 }}>{f.desc}</p>
          </div>
        ))}
      </section>

      <footer className="landing-footer">
        <span><Logo size={14} /> Huddl &middot; built with React &amp; Spring Boot</span>
      </footer>
    </div>
  )
}