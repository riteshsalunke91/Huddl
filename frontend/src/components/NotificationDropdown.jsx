import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, Calendar, CheckCheck, CheckSquare, MessageSquare } from "lucide-react";
import { notificationService } from "../api/services";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";

const TYPE_ICONS = {
  task: CheckSquare,
  leave: Calendar,
  message: MessageSquare
};

export default function NotificationDropdown() {
  const { isHR } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const ref = useRef(null);

  function load() {
    setLoading(true);
    notificationService
      .list()
      .then((res) => setNotifications(res.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  useEffect(() => {
    function handleClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  async function markAllRead() {
    try {
      await notificationService.markAllRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch {
      toast?.error("Could not update notifications");
    }
  }

  async function handleItemClick(n) {
    if (!n.read) {
      try {
        await notificationService.updateRead(n.id, { read: true });
        setNotifications((prev) =>
          prev.map((x) => (x.id === n.id ? { ...x, read: true } : x))
        );
      } catch {
        // non-critical
      }
    }
    setOpen(false);
    const type = (n.type || "").toLowerCase();
    const prefix = isHR ? "/hr" : "/employee";
    if (type === "leave") navigate(`${prefix}/leave`);
    else if (type === "message") navigate(`${prefix}/messages`);
    else navigate(`${prefix}/tasks`);
  }

  return (
    <div className="dropdown-wrap" ref={ref}>
      <button
        type="button"
        className="icon-circle-btn"
        onClick={() => setOpen((o) => !o)}
        aria-label="Notifications"
      >
        <Bell size={17} />
        {unreadCount > 0 && (
          <span className="notif-count-badge">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="dropdown-menu">
          <div className="dropdown-header">
            <span>Notifications</span>
            {unreadCount > 0 && (
              <button
                type="button"
                className="btn ghost sm"
                onClick={markAllRead}
                style={{ color: "var(--brand-primary)", height: 24 }}
              >
                <CheckCheck size={13} />
                Mark all read
              </button>
            )}
          </div>

          <div style={{ maxHeight: 340, overflowY: "auto" }}>
            {loading && (
              <div style={{ padding: 20, textAlign: "center", fontSize: 13, color: "var(--text-muted)" }}>
                Loading notifications…
              </div>
            )}

            {!loading && notifications.length === 0 && (
              <div style={{ padding: 24, textAlign: "center", fontSize: 13, color: "var(--text-muted)" }}>
                You are all caught up.
              </div>
            )}

            {!loading &&
              notifications.slice(0, 10).map((n) => {
                const type = (n.type || "").toLowerCase();
                const Icon = TYPE_ICONS[type] || CheckSquare;
                return (
                  <div
                    key={n.id}
                    className={`notif-item ${n.read ? "" : "unread"}`}
                    onClick={() => handleItemClick(n)}
                  >
                    <div
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: "50%",
                        background: "var(--bg-surface)",
                        border: "1px solid var(--border-subtle)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "var(--brand-primary)",
                        flexShrink: 0
                      }}
                    >
                      <Icon size={14} />
                    </div>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ fontSize: 13, color: "var(--text-primary)", lineHeight: 1.4 }}>
                        {n.message}
                      </div>
                      <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 3 }}>
                        {n.createdAt ? new Date(n.createdAt).toLocaleString() : ""}
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}
    </div>
  );
}
