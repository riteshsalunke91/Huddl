import React from "react";
import SearchBar from "./SearchBar.jsx";
import EmptyState from "./EmptyState.jsx";

export default function MessageList({
  threads,
  loading,
  activeContactId,
  onSelectContact,
  searchQuery,
  onSearchChange,
  emptySubtitle
}) {
  return (
    <div className="slack-list-pane">
      <div className="slack-list-header">
        <div style={{ fontSize: 13, fontWeight: 700, color: "var(--text-primary)", marginBottom: 10 }}>
          Direct Messages
        </div>
        <SearchBar
          value={searchQuery}
          onChange={onSearchChange}
          placeholder="Search conversations…"
          style={{ minWidth: 0, width: "100%" }}
        />
      </div>

      <div className="slack-thread-scroll">
        {loading && (
          <div style={{ padding: 14, display: "flex", flexDirection: "column", gap: 10 }}>
            {[1, 2, 3].map((i) => (
              <div key={i} className="skeleton-bar" style={{ height: 48, borderRadius: 8 }} />
            ))}
          </div>
        )}

        {!loading && threads.length === 0 && (
          <EmptyState
            icon="users"
            title="No conversations"
            subtitle={emptySubtitle || "No matching contacts found."}
          />
        )}

        {!loading &&
          threads.map((t) => {
            const unread = t.unreadCount ?? t.unread ?? 0;
            const initials = t.contactName
              ? t.contactName
                  .split(" ")
                  .map((p) => p[0])
                  .slice(0, 2)
                  .join("")
                  .toUpperCase()
              : "?";
            const isActive = activeContactId === t.contactId;

            return (
              <button
                key={t.contactId}
                type="button"
                className={`slack-thread-item ${isActive ? "active" : ""}`}
                onClick={() => onSelectContact(t.contactId)}
              >
                <div className="avatar-circle" style={{ width: 36, height: 36, fontSize: 12 }}>
                  {initials}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
                    <span
                      style={{
                        fontSize: 13.5,
                        fontWeight: unread > 0 || isActive ? 600 : 500,
                        color: "var(--text-primary)",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap"
                      }}
                    >
                      {t.contactName}
                    </span>
                    {unread > 0 && (
                      <span
                        style={{
                          minWidth: 18,
                          height: 18,
                          padding: "0 5px",
                          borderRadius: 9999,
                          background: "var(--brand-primary)",
                          color: "#ffffff",
                          fontSize: 11,
                          fontWeight: 600,
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center"
                        }}
                      >
                        {unread}
                      </span>
                    )}
                  </div>
                  <div
                    style={{
                      fontSize: 12,
                      color: "var(--text-muted)",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                      marginTop: 2
                    }}
                  >
                    {t.lastMessage || "No messages yet"}
                  </div>
                </div>
              </button>
            );
          })}
      </div>
    </div>
  );
}
