import React from "react";
import { Image as ImageIcon, RefreshCw, Send, X } from "lucide-react";
import EmptyState from "./EmptyState.jsx";

export default function ChatWindow({
  activeContact,
  contactRoleLabel,
  messages,
  loadingMessages,
  currentUserId,
  text,
  onTextChange,
  pendingImage,
  onClearImage,
  onImageSelect,
  onSend,
  sending,
  onRefresh,
  onPreviewImage,
  bottomRef,
  fileInputRef
}) {
  if (!activeContact) {
    return (
      <div className="slack-chat-pane" style={{ justifyContent: "center", alignItems: "center" }}>
        <EmptyState
          icon="message"
          title="Select a conversation"
          subtitle="Choose a colleague or HR contact from the list to view message history."
        />
      </div>
    );
  }

  const initials = activeContact.contactName
    ? activeContact.contactName
        .split(" ")
        .map((p) => p[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "?";

  return (
    <div className="slack-chat-pane">
      <div className="slack-chat-header">
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div className="avatar-circle" style={{ width: 34, height: 34, fontSize: 12 }}>
            {initials}
          </div>
          <div>
            <div style={{ fontSize: 14, fontWeight: 600, color: "var(--text-primary)" }}>
              {activeContact.contactName}
            </div>
            <div style={{ fontSize: 11.5, color: "var(--text-muted)" }}>
              {contactRoleLabel}
            </div>
          </div>
        </div>

        <button
          type="button"
          className="btn sm"
          onClick={onRefresh}
          title="Refresh conversation"
        >
          <RefreshCw size={13} />
          Refresh
        </button>
      </div>

      <div className="slack-messages-scroll">
        {loadingMessages && (
          <div style={{ padding: 20, textAlign: "center", fontSize: 13, color: "var(--text-muted)" }}>
            Loading conversation history…
          </div>
        )}

        {!loadingMessages && messages.length === 0 && (
          <div style={{ margin: "auto" }}>
            <EmptyState
              icon="message"
              title="Start the conversation"
              subtitle={`Send a message or image to ${activeContact.contactName}.`}
            />
          </div>
        )}

        {!loadingMessages &&
          messages.map((m) => {
            const isMine = m.senderId === currentUserId;
            const image = m.imageDataUrl || m.imageUrl;

            return (
              <div key={m.id} className={`msg-row ${isMine ? "mine" : ""}`}>
                <div className="msg-bubble">
                  {image && (
                    <img
                      src={image}
                      alt="Attachment"
                      onClick={() => onPreviewImage?.(image)}
                      style={{
                        maxWidth: 240,
                        borderRadius: 8,
                        display: "block",
                        marginBottom: m.text ? 8 : 0,
                        cursor: "zoom-in"
                      }}
                    />
                  )}
                  {m.text && <span style={{ whiteSpace: "pre-wrap" }}>{m.text}</span>}
                </div>
                <span className="msg-time">
                  {m.createdAt
                    ? new Date(m.createdAt).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit"
                      })
                    : ""}
                </span>
              </div>
            );
          })}
        <div ref={bottomRef} />
      </div>

      {pendingImage && (
        <div
          style={{
            padding: "8px 16px",
            borderTop: "1px solid var(--border-subtle)",
            background: "var(--bg-canvas)",
            display: "flex",
            alignItems: "center",
            gap: 10
          }}
        >
          <img
            src={pendingImage}
            alt="Pending attachment"
            style={{ height: 48, borderRadius: 6, border: "1px solid var(--border-subtle)" }}
          />
          <button type="button" className="btn sm" onClick={onClearImage}>
            <X size={13} /> Remove image
          </button>
        </div>
      )}

      <form className="slack-composer" onSubmit={onSend}>
        <label
          className="btn sm"
          title="Attach image (max 800KB)"
          style={{ cursor: "pointer", padding: "0 10px", height: 36 }}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={onImageSelect}
            style={{ display: "none" }}
          />
          <ImageIcon size={16} />
        </label>

        <input
          type="text"
          className="form-input"
          placeholder={`Message ${activeContact.contactName}…`}
          value={text}
          onChange={(e) => onTextChange(e.target.value)}
          style={{ flex: 1, height: 36 }}
        />

        <button
          type="submit"
          className="btn primary"
          disabled={sending || (!text.trim() && !pendingImage)}
        >
          <Send size={14} />
          {sending ? "Sending…" : "Send"}
        </button>
      </form>
    </div>
  );
}
