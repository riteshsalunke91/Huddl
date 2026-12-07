import React, { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Layout from '../components/Layout.jsx'
import EmptyState from '../components/EmptyState.jsx'
import { messageService } from '../api/services'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../context/ToastContext.jsx'

const MAX_IMAGE_BYTES = 800 * 1024

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

export default function Chat() {
  const { user } = useAuth()
  const toast = useToast()
  const [searchParams, setSearchParams] = useSearchParams()

  const [threads, setThreads] = useState([])
  const [loadingThreads, setLoadingThreads] = useState(true)
  const [activeContactId, setActiveContactId] = useState(null)
  const [contactSearch, setContactSearch] = useState('')

  const [messages, setMessages] = useState([])
  const [loadingMessages, setLoadingMessages] = useState(false)
  const [text, setText] = useState('')
  const [pendingImage, setPendingImage] = useState(null)
  const [sending, setSending] = useState(false)
  const [lightboxImage, setLightboxImage] = useState(null)

  const bottomRef = useRef(null)
  const fileInputRef = useRef(null)

  function loadThreads() {
    setLoadingThreads(true)
    messageService.listThreads()
      .then((res) => {
        setThreads(res.data)
        const paramId = searchParams.get('with')
        if (paramId) {
          setActiveContactId(Number(paramId))
        } else if (res.data.length > 0 && activeContactId === null) {
          setActiveContactId(res.data[0].contactId)
        }
      })
      .catch(() => toast.error('Could not load conversations'))
      .finally(() => setLoadingThreads(false))
  }

  useEffect(loadThreads, [])

  function loadMessages(contactId) {
    if (!contactId) return
    setLoadingMessages(true)
    messageService.getThread(contactId)
      .then((res) => setMessages(res.data))
      .catch(() => toast.error('Could not load message history'))
      .finally(() => setLoadingMessages(false))

    messageService.markThreadRead(contactId).catch(() => {})
  }

  useEffect(() => {
    if (activeContactId) {
      loadMessages(activeContactId)
      setSearchParams({ with: String(activeContactId) })
    }
  }, [activeContactId])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function handleImageSelect(e) {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > MAX_IMAGE_BYTES) {
      toast.error('Image exceeds 800KB. Please select a smaller photo.')
      return
    }
    const dataUrl = await fileToDataUrl(file)
    setPendingImage(dataUrl)
  }

  async function handleSend(e) {
    e.preventDefault()
    if (!text.trim() && !pendingImage) return
    if (!activeContactId) return

    setSending(true)
    try {
      await messageService.send(activeContactId, {
        text: text.trim(),
        imageDataUrl: pendingImage,
        imageUrl: pendingImage
      })
      setText('')
      setPendingImage(null)
      if (fileInputRef.current) fileInputRef.current.value = ''
      loadMessages(activeContactId)
      loadThreads()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not send message')
    } finally {
      setSending(false)
    }
  }

  const activeContact = threads.find((t) => t.contactId === activeContactId)

  const filteredThreads = threads.filter((t) =>
    !contactSearch.trim() || t.contactName?.toLowerCase().includes(contactSearch.toLowerCase().trim())
  )

  return (
    <Layout>
      <div className="page-header">
        <div>
          <span className="eyebrow">Team Communications</span>
          <h1>Direct Messages</h1>
        </div>
      </div>

      <div className="chat-shell">
        {/* Left Contacts Sidebar */}
        <div className="chat-contacts">
          <div className="chat-contacts-header">
            <input
              type="text"
              placeholder="Search contacts…"
              value={contactSearch}
              onChange={(e) => setContactSearch(e.target.value)}
              className="chat-search-input"
            />
          </div>

          {loadingThreads && <p style={{ padding: 14, fontSize: 13, color: 'var(--slate)' }}>Loading contacts…</p>}

          {!loadingThreads && filteredThreads.length === 0 && (
            <div style={{ padding: 16 }}>
              <EmptyState
                icon="users"
                title="No conversations"
                subtitle={user?.role === 'MANAGER' ? 'Invite a team member to start chatting.' : 'Your manager will appear here.'}
              />
            </div>
          )}

          {!loadingThreads && filteredThreads.map((t) => {
            const unread = t.unreadCount ?? t.unread ?? 0
            const initials = t.contactName
              ? t.contactName.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase()
              : '?'

            return (
              <button
                key={t.contactId}
                className={`chat-contact ${activeContactId === t.contactId ? 'chat-contact-active' : ''}`}
                onClick={() => setActiveContactId(t.contactId)}
              >
                <div className="chat-contact-avatar">{initials}</div>
                <div style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
                  <div className="chat-contact-name">
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {t.contactName}
                    </span>
                    {unread > 0 && <span className="notif-badge" style={{ position: 'static', marginLeft: 6 }}>{unread}</span>}
                  </div>
                  {t.lastMessage && <div className="chat-contact-preview">{t.lastMessage}</div>}
                </div>
              </button>
            )
          })}
        </div>

        {/* Right Message Pane */}
        <div className="chat-conversation">
          {!activeContact && (
            <div style={{ padding: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
              <EmptyState icon="inbox" title="Select a conversation" subtitle="Choose a team member from the left to start messaging." />
            </div>
          )}

          {activeContact && (
            <>
              {/* Header */}
              <div className="chat-conversation-header">
                <div>
                  <strong>{activeContact.contactName}</strong>
                  <div style={{ fontSize: 11, color: 'var(--slate)' }}>
                    {user?.role === 'MANAGER' ? 'Team Member' : 'Manager'} &middot; Active channel
                  </div>
                </div>
              </div>

              {/* Message Stream */}
              <div className="chat-messages">
                {loadingMessages && <p style={{ fontSize: 13, color: 'var(--slate)', textAlign: 'center' }}>Loading message history…</p>}

                {!loadingMessages && messages.length === 0 && (
                  <EmptyState icon="inbox" title="Start the conversation" subtitle={`Say hello to ${activeContact.contactName}!`} />
                )}

                {!loadingMessages && messages.map((m) => {
                  const isMine = m.senderId === user?.id
                  const image = m.imageDataUrl || m.imageUrl

                  return (
                    <div key={m.id} className={`chat-bubble-row ${isMine ? 'chat-bubble-row-mine' : ''}`}>
                      <div className={`chat-bubble ${isMine ? 'chat-bubble-mine' : ''}`}>
                        {image && (
                          <img
                            src={image}
                            alt="attachment"
                            className="chat-bubble-image"
                            onClick={() => setLightboxImage(image)}
                            title="Click to view full image"
                          />
                        )}
                        {m.text && <p style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{m.text}</p>}
                        <span className="chat-bubble-time">
                          {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  )
                })}
                <div ref={bottomRef} />
              </div>

              {/* Pending Photo Upload Bar */}
              {pendingImage && (
                <div className="chat-pending-image">
                  <img src={pendingImage} alt="pending attachment preview" />
                  <button type="button" className="btn" onClick={() => { setPendingImage(null); if (fileInputRef.current) fileInputRef.current.value = '' }}>
                    Remove
                  </button>
                </div>
              )}

              {/* Input Row */}
              <form className="chat-input-row" onSubmit={handleSend}>
                <label className="chat-attach-btn" title="Attach an image">
                  <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageSelect} style={{ display: 'none' }} />
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
                    <circle cx="9" cy="9" r="2" />
                    <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
                  </svg>
                </label>
                <input
                  type="text"
                  placeholder={`Message ${activeContact.contactName}… (Press Enter to send)`}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  style={{ flex: 1 }}
                />
                <button
                  type="submit"
                  className="btn primary"
                  disabled={sending || (!text.trim() && !pendingImage)}
                >
                  {sending ? 'Sending…' : 'Send'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>

      {/* Lightbox Modal for Chat Attachments */}
      {lightboxImage && (
        <div className="lightbox-overlay" onClick={() => setLightboxImage(null)}>
          <div className="lightbox-content" onClick={(e) => e.stopPropagation()}>
            <img src={lightboxImage} alt="expanded attachment" />
            <button className="btn" onClick={() => setLightboxImage(null)} style={{ marginTop: 10 }}>Close</button>
          </div>
        </div>
      )}
    </Layout>
  )
}
