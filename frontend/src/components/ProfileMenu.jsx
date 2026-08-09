import React, { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export default function ProfileMenu() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  const initials = user?.name
    ? user.name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase()
    : '?'

  useEffect(() => {
    function handleClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  function handleLogout() {
    setOpen(false)
    logout()
    navigate('/login')
  }

  return (
    <div className="profile-menu-wrap" ref={ref}>
      <button className="topbar-avatar" onClick={() => setOpen((o) => !o)} aria-label="Account menu">
        {initials}
      </button>

      {open && (
        <div className="profile-dropdown">
          <div className="profile-dropdown-header">
            <div className="topbar-avatar" style={{ width: 38, height: 38 }}>{initials}</div>
            <div>
              <div className="profile-dropdown-name">{user?.name}</div>
              <div className="profile-dropdown-role">{user?.role}</div>
            </div>
          </div>

          <div className="profile-dropdown-divider" />

          <Link to="/profile" className="profile-dropdown-item" onClick={() => setOpen(false)}>
            Profile &amp; settings
          </Link>
          <Link to="/chat" className="profile-dropdown-item" onClick={() => setOpen(false)}>
            Messages
          </Link>

          <div className="profile-dropdown-divider" />

          <button className="profile-dropdown-item profile-dropdown-logout" onClick={handleLogout}>
            Log out
          </button>
        </div>
      )}
    </div>
  )
}
