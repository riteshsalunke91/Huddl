import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronDown, LogOut, MessageSquare, Settings, User } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

export default function ProfileDropdown() {
  const { user, isHR, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((p) => p[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "?";

  useEffect(() => {
    function handleClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function handleLogout() {
    setOpen(false);
    logout();
    navigate("/login");
  }

  const prefix = isHR ? "/hr" : "/employee";

  return (
    <div className="dropdown-wrap" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Account menu"
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          height: 36,
          padding: "0 10px 0 4px",
          borderRadius: 9999,
          border: "1px solid var(--border-subtle)",
          background: "var(--bg-surface)",
          cursor: "pointer"
        }}
      >
        <div className="avatar-circle" style={{ width: 28, height: 28, fontSize: 11 }}>
          {initials}
        </div>
        <span
          style={{
            fontSize: 13,
            fontWeight: 600,
            color: "var(--text-primary)",
            maxWidth: 120,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap"
          }}
        >
          {user?.name || "Account"}
        </span>
        <ChevronDown size={14} color="var(--text-muted)" />
      </button>

      {open && (
        <div className="dropdown-menu narrow">
          <div style={{ padding: "12px 14px", borderBottom: "1px solid var(--border-subtle)" }}>
            <div style={{ fontSize: 13.5, fontWeight: 600, color: "var(--text-primary)" }}>
              {user?.name}
            </div>
            <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 1 }}>
              {user?.email}
            </div>
            <div
              style={{
                display: "inline-block",
                marginTop: 6,
                fontSize: 10,
                fontWeight: 600,
                fontFamily: "var(--font-mono)",
                textTransform: "uppercase",
                padding: "2px 7px",
                borderRadius: 4,
                background: "var(--brand-primary-soft)",
                color: "var(--brand-primary)"
              }}
            >
              {isHR ? "HR Admin / Manager" : "Employee"}
            </div>
          </div>

          <div style={{ padding: "4px 0" }}>
            {!isHR && (
              <Link
                to="/employee/profile"
                className="dropdown-item"
                onClick={() => setOpen(false)}
              >
                <User size={15} />
                My Profile
              </Link>
            )}
            <Link
              to={`${prefix}/messages`}
              className="dropdown-item"
              onClick={() => setOpen(false)}
            >
              <MessageSquare size={15} />
              Messages
            </Link>
            <Link
              to={`${prefix}/settings`}
              className="dropdown-item"
              onClick={() => setOpen(false)}
            >
              <Settings size={15} />
              Settings
            </Link>
          </div>

          <div style={{ borderTop: "1px solid var(--border-subtle)", padding: "4px 0" }}>
            <button
              type="button"
              className="dropdown-item danger"
              onClick={handleLogout}
            >
              <LogOut size={15} />
              Sign out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
