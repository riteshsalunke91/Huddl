import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AlertCircle, CheckSquare, Image as ImageIcon, ShieldCheck, Users } from "lucide-react";
import Layout from "../../components/Layout.jsx";
import MessageList from "../../components/MessageList.jsx";
import ChatWindow from "../../components/ChatWindow.jsx";
import { extractErrorMessage, messageService } from "../../api/services";
import { useAuth } from "../../context/AuthContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";

const MAX_IMAGE_BYTES = 800 * 1024;

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function Messages() {
  const { user, isHR } = useAuth();
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [threads, setThreads] = useState([]);
  const [loadingThreads, setLoadingThreads] = useState(true);
  const [threadsError, setThreadsError] = useState("");
  const [activeContactId, setActiveContactId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  const [messages, setMessages] = useState([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [text, setText] = useState("");
  const [pendingImage, setPendingImage] = useState(null);
  const [sending, setSending] = useState(false);
  const [lightboxImage, setLightboxImage] = useState(null);

  const bottomRef = useRef(null);
  const fileInputRef = useRef(null);

  function loadThreads() {
    setLoadingThreads(true);
    setThreadsError("");
    messageService
      .listThreads()
      .then((res) => {
        const list = res.data || [];
        setThreads(list);
        const paramId = searchParams.get("with");
        if (paramId) {
          setActiveContactId(Number(paramId));
        } else if (list.length > 0 && activeContactId === null) {
          setActiveContactId(list[0].contactId);
        }
      })
      .catch((err) => {
        const msg = extractErrorMessage(err, "Could not load conversation list");
        setThreadsError(msg);
        toast?.error(msg);
      })
      .finally(() => setLoadingThreads(false));
  }

  useEffect(loadThreads, []);

  function loadMessages(contactId) {
    if (!contactId) return;
    setLoadingMessages(true);
    messageService
      .getThread(contactId)
      .then((res) => {
        setMessages(res.data || []);
      })
      .catch((err) => toast?.error(extractErrorMessage(err, "Could not load messages")))
      .finally(() => setLoadingMessages(false));

    messageService
      .markThreadRead(contactId)
      .then(() => {
        setThreads((prev) =>
          prev.map((t) =>
            t.contactId === contactId ? { ...t, unread: 0, unreadCount: 0 } : t
          )
        );
      })
      .catch(() => {});
  }

  useEffect(() => {
    if (activeContactId) {
      loadMessages(activeContactId);
      setSearchParams({ with: String(activeContactId) }, { replace: true });
    }
  }, [activeContactId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function handleImageSelect(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_IMAGE_BYTES) {
      toast?.error("Image exceeds 800KB. Please choose a smaller file.");
      return;
    }
    setPendingImage(await fileToDataUrl(file));
  }

  async function handleSend(e) {
    e.preventDefault();
    if (!text.trim() && !pendingImage) return;
    if (!activeContactId) return;

    setSending(true);
    try {
      await messageService.send(activeContactId, {
        text: text.trim(),
        imageDataUrl: pendingImage,
        imageUrl: pendingImage
      });
      setText("");
      setPendingImage(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      loadMessages(activeContactId);
      loadThreads();
    } catch (err) {
      toast?.error(extractErrorMessage(err, "Failed to send message"));
    } finally {
      setSending(false);
    }
  }

  const filteredThreads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return threads;
    return threads.filter((t) => t.contactName?.toLowerCase().includes(q));
  }, [threads, searchQuery]);

  const activeContact = threads.find((t) => t.contactId === activeContactId) || null;
  const sharedImages = useMemo(
    () => messages.map((m) => m.imageDataUrl || m.imageUrl).filter(Boolean),
    [messages]
  );

  const contactInitials = activeContact?.contactName
    ? activeContact.contactName
        .split(" ")
        .map((p) => p[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "?";

  return (
    <Layout>
      <div className="page-header" style={{ marginBottom: 16 }}>
        <div>
          <span className="page-eyebrow">Team Communication</span>
          <h1 className="page-title">Messages</h1>
          <p className="page-subtitle">
            Direct HR-to-employee messaging channel backed by Spring Boot REST APIs.
          </p>
        </div>
      </div>

      {threadsError && (
        <div className="alert-banner error" style={{ marginBottom: 16 }}>
          <AlertCircle size={16} />
          <span>{threadsError}</span>
        </div>
      )}

      <div className={`slack-shell ${!activeContact ? "no-details" : ""}`}>
        {/* Left Conversation List */}
        <MessageList
          threads={filteredThreads}
          loading={loadingThreads}
          activeContactId={activeContactId}
          onSelectContact={setActiveContactId}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          emptySubtitle={
            isHR
              ? "Add employees to begin direct messaging."
              : "Your HR Manager channel will appear here."
          }
        />

        {/* Center Chat Window */}
        <ChatWindow
          activeContact={activeContact}
          contactRoleLabel={isHR ? "Employee · Direct Channel" : "HR / Reporting Manager"}
          messages={messages}
          loadingMessages={loadingMessages}
          currentUserId={user?.id}
          text={text}
          onTextChange={setText}
          pendingImage={pendingImage}
          onClearImage={() => {
            setPendingImage(null);
            if (fileInputRef.current) fileInputRef.current.value = "";
          }}
          onImageSelect={handleImageSelect}
          onSend={handleSend}
          sending={sending}
          onRefresh={() => loadMessages(activeContactId)}
          onPreviewImage={setLightboxImage}
          bottomRef={bottomRef}
          fileInputRef={fileInputRef}
        />

        {/* Right Details Panel */}
        {activeContact && (
          <div className="slack-details-pane">
            <div style={{ textAlign: "center", paddingBottom: 16, borderBottom: "1px solid var(--border-subtle)" }}>
              <div
                className="avatar-circle"
                style={{ width: 56, height: 56, fontSize: 18, margin: "0 auto 10px" }}
              >
                {contactInitials}
              </div>
              <div style={{ fontSize: 15, fontWeight: 700, color: "var(--text-primary)" }}>
                {activeContact.contactName}
              </div>
              <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>
                {isHR ? "Employee" : "HR Manager"}
              </div>
            </div>

            <div style={{ padding: "14px 0", borderBottom: "1px solid var(--border-subtle)" }}>
              <div style={{ fontSize: 11.5, fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase", marginBottom: 8 }}>
                Channel Details
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12.5, color: "var(--text-secondary)", marginBottom: 6 }}>
                <ShieldCheck size={14} color="var(--brand-primary)" />
                Private 1:1 Thread
              </div>
              {activeContact.lastMessageAt && (
                <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
                  Last message: {new Date(activeContact.lastMessageAt).toLocaleString()}
                </div>
              )}
            </div>

            <div style={{ padding: "14px 0", borderBottom: "1px solid var(--border-subtle)" }}>
              <div style={{ fontSize: 11.5, fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase", marginBottom: 8 }}>
                Quick Links
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <Link
                  to={isHR ? "/hr/tasks" : "/employee/tasks"}
                  className="btn sm"
                  style={{ justifyContent: "flex-start" }}
                >
                  <CheckSquare size={13} /> {isHR ? "Assign / Review Tasks" : "View My Tasks"}
                </Link>
                {isHR && (
                  <Link
                    to="/hr/employees"
                    className="btn sm"
                    style={{ justifyContent: "flex-start" }}
                  >
                    <Users size={13} /> Employee Directory
                  </Link>
                )}
              </div>
            </div>

            <div style={{ paddingTop: 14 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11.5, fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase", marginBottom: 8 }}>
                <ImageIcon size={13} /> Shared Images ({sharedImages.length})
              </div>
              {sharedImages.length === 0 ? (
                <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
                  Images shared in this conversation will appear here.
                </div>
              ) : (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 6 }}>
                  {sharedImages.slice(0, 9).map((img, i) => (
                    <img
                      key={i}
                      src={img}
                      alt="Shared"
                      onClick={() => setLightboxImage(img)}
                      style={{
                        width: "100%",
                        aspectRatio: "1/1",
                        objectFit: "cover",
                        borderRadius: 6,
                        cursor: "zoom-in",
                        border: "1px solid var(--border-subtle)"
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {lightboxImage && (
        <div className="lightbox-overlay" onClick={() => setLightboxImage(null)}>
          <div className="lightbox-box" onClick={(e) => e.stopPropagation()}>
            <img src={lightboxImage} alt="Expanded attachment" />
            <button type="button" className="btn" onClick={() => setLightboxImage(null)}>
              Close Preview
            </button>
          </div>
        </div>
      )}
    </Layout>
  );
}
