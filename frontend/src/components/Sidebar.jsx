import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  BarChart3,
  Building2,
  CalendarDays,
  CheckSquare,
  LayoutDashboard,
  LogOut,
  Megaphone,
  MessageSquare,
  Settings,
  UserCheck,
  Users,
  X
} from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import Logo from "./Logo.jsx";

const HR_NAV_ITEMS = [
  { to: "/hr/dashboard", label: "Overview", icon: LayoutDashboard },
  { to: "/hr/employees", label: "Employees", icon: Users },
  { to: "/hr/departments", label: "Departments", icon: Building2 },
  { to: "/hr/tasks", label: "Tasks", icon: CheckSquare },
  { to: "/hr/messages", label: "Messages", icon: MessageSquare },
  { to: "/hr/announcements", label: "Announcements", icon: Megaphone },
  { to: "/hr/leave", label: "Leave Requests", icon: CalendarDays },
  { to: "/hr/reports", label: "Reports", icon: BarChart3 },
  { to: "/hr/settings", label: "Settings", icon: Settings }
];

const EMPLOYEE_NAV_ITEMS = [
  { to: "/employee/dashboard", label: "My Dashboard", icon: LayoutDashboard },
  { to: "/employee/tasks", label: "My Tasks", icon: CheckSquare },
  { to: "/employee/messages", label: "Messages", icon: MessageSquare },
  { to: "/employee/announcements", label: "Announcements", icon: Megaphone },
  { to: "/employee/profile", label: "My Profile", icon: UserCheck },
  { to: "/employee/leave", label: "Leave Requests", icon: CalendarDays },
  { to: "/employee/settings", label: "Settings", icon: Settings }
];

export default function Sidebar({ mobileOpen, onCloseMobile }) {
  const { user, isHR, logout } = useAuth();
  const navigate = useNavigate();

  const navItems = isHR ? HR_NAV_ITEMS : EMPLOYEE_NAV_ITEMS;
  const initials = user?.name
    ? user.name
        .split(" ")
        .map((p) => p[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "U";

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <>
      {mobileOpen && <div className="sidebar-overlay" onClick={onCloseMobile} />}

      <aside className={`sidebar ${mobileOpen ? "open" : ""}`}>
        <div className="sidebar-brand-row">
          <div className="sidebar-brand">
            <Logo size={26} light />
            <span>Huddl</span>
            <span className={`sidebar-role-badge ${isHR ? "hr" : "employee"}`}>
              {isHR ? "HR" : "EMP"}
            </span>
          </div>

          {mobileOpen && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation"
              style={{
                background: "transparent",
                border: "none",
                color: "#94a3b8",
                cursor: "pointer",
                padding: 4
              }}
            >
              <X size={18} />
            </button>
          )}
        </div>

        <div className="sidebar-section-label">
          {isHR ? "HR Administration" : "Employee Workspace"}
        </div>

        <nav className="sidebar-nav" aria-label="Primary Navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onCloseMobile}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? "active" : ""}`
                }
              >
                <Icon size={17} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="sidebar-avatar">{initials}</div>
            <div className="sidebar-user-meta">
              <div className="sidebar-user-name">{user?.name || "Workspace User"}</div>
              <div className="sidebar-user-sub">
                {isHR ? "HR / Team Manager" : "Team Member"}
              </div>
            </div>
          </div>
          <button
            type="button"
            className="sidebar-logout-btn"
            onClick={handleLogout}
          >
            <LogOut size={14} />
            <span>Sign out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
