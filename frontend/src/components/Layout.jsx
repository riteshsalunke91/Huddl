import React from 'react'
import Sidebar from './Sidebar.jsx'
import NotificationBell from './NotificationBell.jsx'
import ProfileMenu from './ProfileMenu.jsx'

export default function Layout({ children }) {
  return (
    <div className="app-shell">
      <Sidebar />
      <div className="content-column">
        <div className="topbar">
          <NotificationBell />
          <ProfileMenu />
        </div>
        <main className="main">{children}</main>
      </div>
    </div>
  )
}
