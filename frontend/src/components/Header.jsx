import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Menu, Search, X } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { taskService, employeeService } from "../api/services";
import NotificationDropdown from "./NotificationDropdown.jsx";
import ProfileDropdown from "./ProfileDropdown.jsx";

export default function Header({ onOpenMobileNav, titleOverride }) {
  const { user, isHR } = useAuth();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  const [cachedData, setCachedData] = useState({ loaded: false, tasks: [], employees: [] });
  const searchRef = useRef(null);

  const firstName = user?.name ? user.name.split(" ")[0] : "there";
  const todayFormatted = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    month: "short",
    day: "numeric"
  });

  const navQuickLinks = useMemo(() => {
    if (isHR) {
      return [
        { label: "HR Overview", type: "Page", to: "/hr/dashboard" },
        { label: "Employees Directory", type: "Page", to: "/hr/employees" },
        { label: "Departments", type: "Page", to: "/hr/departments" },
        { label: "Task Management", type: "Page", to: "/hr/tasks" },
        { label: "Messages", type: "Page", to: "/hr/messages" },
        { label: "Announcements", type: "Page", to: "/hr/announcements" },
        { label: "Leave Requests", type: "Page", to: "/hr/leave" },
        { label: "Reports & Analytics", type: "Page", to: "/hr/reports" },
        { label: "Team Calendar", type: "Page", to: "/hr/calendar" },
        { label: "Settings", type: "Page", to: "/hr/settings" }
      ];
    }
    return [
      { label: "My Dashboard", type: "Page", to: "/employee/dashboard" },
      { label: "My Tasks", type: "Page", to: "/employee/tasks" },
      { label: "Messages", type: "Page", to: "/employee/messages" },
      { label: "Announcements", type: "Page", to: "/employee/announcements" },
      { label: "My Profile", type: "Page", to: "/employee/profile" },
      { label: "Leave Requests", type: "Page", to: "/employee/leave" },
      { label: "Schedule & Events", type: "Page", to: "/employee/calendar" },
      { label: "Settings", type: "Page", to: "/employee/settings" }
    ];
  }, [isHR]);

  useEffect(() => {
    function handleOutside(e) {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setFocused(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  function ensureSearchIndex() {
    if (cachedData.loaded) return;
    const reqs = [taskService.list().catch(() => ({ data: [] }))];
    if (isHR) {
      reqs.push(employeeService.listMyTeam().catch(() => ({ data: [] })));
    }
    Promise.all(reqs).then(([taskRes, empRes]) => {
      setCachedData({
        loaded: true,
        tasks: taskRes?.data || [],
        employees: empRes?.data || []
      });
    });
  }

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const prefix = isHR ? "/hr" : "/employee";

    const pageMatches = navQuickLinks
      .filter((item) => item.label.toLowerCase().includes(q))
      .map((item) => ({ ...item, id: `nav-${item.to}` }));

    const taskMatches = cachedData.tasks
      .filter(
        (t) =>
          t.title?.toLowerCase().includes(q) ||
          t.assigneeName?.toLowerCase().includes(q)
      )
      .slice(0, 4)
      .map((t) => ({
        id: `task-${t.id}`,
        label: t.title,
        sub: t.assigneeName ? `Assigned to ${t.assigneeName}` : t.status,
        type: "Task",
        to: `${prefix}/tasks`
      }));

    const empMatches = cachedData.employees
      .filter(
        (e) =>
          e.name?.toLowerCase().includes(q) ||
          e.email?.toLowerCase().includes(q)
      )
      .slice(0, 4)
      .map((e) => ({
        id: `emp-${e.id}`,
        label: e.name,
        sub: e.email,
        type: "Employee",
        to: "/hr/employees"
      }));

    return [...pageMatches, ...empMatches, ...taskMatches].slice(0, 8);
  }, [query, navQuickLinks, cachedData, isHR]);

  function handleSelectResult(item) {
    setQuery("");
    setFocused(false);
    navigate(item.to);
  }

  return (
    <header className="top-header">
      <div className="top-header-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onOpenMobileNav}
          aria-label="Open navigation menu"
        >
          <Menu size={18} />
        </button>

        <div className="header-greeting">
          <div className="header-greeting-title">
            {titleOverride || (isHR ? "Good morning, HR Team" : `Good morning, ${firstName}`)}
          </div>
          <div className="header-greeting-sub">{todayFormatted}</div>
        </div>
      </div>

      <div className="top-header-right">
        <div className="global-search-wrap" ref={searchRef}>
          <Search size={15} className="global-search-icon" />
          <input
            type="text"
            className="global-search-input"
            placeholder={isHR ? "Search employees, tasks, pages…" : "Search my tasks, pages…"}
            value={query}
            onFocus={() => {
              setFocused(true);
              ensureSearchIndex();
            }}
            onChange={(e) => {
              setQuery(e.target.value);
              setFocused(true);
            }}
          />
          {query && (
            <button
              type="button"
              className="search-bar-clear"
              onClick={() => setQuery("")}
              aria-label="Clear search"
            >
              <X size={13} />
            </button>
          )}

          {focused && query.trim() && (
            <div className="global-search-results">
              {results.length === 0 ? (
                <div style={{ padding: "12px 10px", fontSize: 12.5, color: "var(--text-muted)" }}>
                  No results for "{query}"
                </div>
              ) : (
                results.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className="global-search-item"
                    onClick={() => handleSelectResult(item)}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 500, color: "var(--text-primary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {item.label}
                      </div>
                      {item.sub && (
                        <div style={{ fontSize: 11.5, color: "var(--text-muted)" }}>
                          {item.sub}
                        </div>
                      )}
                    </div>
                    <span className="status-badge neutral" style={{ fontSize: 10 }}>
                      {item.type}
                      <ArrowRight size={10} />
                    </span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        <NotificationDropdown />
        <ProfileDropdown />
      </div>
    </header>
  );
}
