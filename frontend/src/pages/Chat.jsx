import React, { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Layout from '../components/Layout.jsx'
import EmptyState from '../components/EmptyState.jsx'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../context/ToastContext.jsx'

const MAX_IMAGE_BYTES = 800 * 1024 // keep localStorage happy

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

  const [messages, setMessages] = useState([])
  const [loadingMessages, setLoadingMessages] = useState(false)
  const [text, setText] = useState('')
  const [pendingImage, setPendingImage] = useState(null)
  const [sending, setSending] = useState(false)

  const bottomRef = useRef(null)
  const fileInputRef = useRef(null)

  function loadThreads() {
    setLoadingThreads(true)
    api.get('/messages/threads')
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
    api.get(`/messages/${contactId}`)
      .then((res) => setMessages(res.data))
      .catch(() => toast.error('Could not load messages'))
      .finally(() => setLoadingMessages(false))

    api.patch(`/messages/${contactId}/read`).catch(() => {})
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
      toast.error('Image too large — please use one under 800KB for this demo')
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
      await api.post(`/messages/${activeContactId}`, { text: text.trim(), imageDataUrl: pendingImage })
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

  return (
    <Layout>
      <div className="page-header">
        <div>
          <span className="eyebrow">Messages</span>
          <h1>Chat</h1>
        </div>
      </div>

      <div className="chat-shell">
        <div className="chat-contacts">
          {loadingThreads && <p style={{ padding: 14, fontSize: 13, color: 'var(--slate)' }}>Loading…</p>}
          {!loadingThreads && threads.length === 0 && (
            <div style={{ padding: 14 }}>
              <EmptyState icon="users" title="No conversations" subtitle={user?.role === 'MANAGER' ? 'Invite a team member to start chatting.' : 'Your manager will appear here.'} />
            </div>
          )}
          {!loadingThreads && threads.map((t) => (
            <button
              key={t.contactId}
              className={`chat-contact ${activeContactId === t.contactId ? 'chat-contact-active' : ''}`}
              onClick={() => setActiveContactId(t.contactId)}
            >
              <div className="chat-contact-name">
                {t.contactName}
                {t.unreadCount > 0 && <span className="notif-badge" style={{ position: 'static', marginLeft: 8 }}>{t.unreadCount}</span>}
              </div>
              {t.lastMessage && <div className="chat-contact-preview">{t.lastMessage}</div>}
            </button>
          ))}
        </div>

        <div className="chat-conversation">
          {!activeContact && (
            <div style={{ padding: 24 }}>
              <EmptyState icon="inbox" title="Select a conversation" />
            </div>
          )}

          {activeContact && (
            <>
              <div className="chat-conversation-header">{activeContact.contactName}</div>

              <div className="chat-messages">
                {loadingMessages && <p style={{ fontSize: 13, color: 'var(--slate)' }}>Loading…</p>}
                {!loadingMessages && messages.map((m) => (
                  <div key={m.id} className={`chat-bubble-row ${m.senderId === user.id ? 'chat-bubble-row-mine' : ''}`}>
                    <div className={`chat-bubble ${m.senderId === user.id ? 'chat-bubble-mine' : ''}`}>
                      {m.imageDataUrl && (
                        <img src={m.imageDataUrl} alt="attachment" className="chat-bubble-image" />
                      )}
                      {m.text && <p style={{ margin: 0 }}>{m.text}</p>}
                      <span className="chat-bubble-time">{new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                  </div>
                ))}
                <div ref={bottomRef} />
              </div>

              {pendingImage && (
                <div className="chat-pending-image">
                  <img src={pendingImage} alt="pending attachment" />
                  <button type="button" className="btn" onClick={() => { setPendingImage(null); if (fileInputRef.current) fileInputRef.current.value = '' }}>
                    Remove
                  </button>
                </div>
              )}

              <form className="chat-input-row" onSubmit={handleSend}>
                <label className="chat-attach-btn" title="Attach a photo">
                  <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageSelect} hidden />
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="3" width="18" height="18" rx="2" />
                    <circle cx="8.5" cy="8.5" r="1.5" />
                    <path d="M21 15l-5-5L5 21" />
                  </svg>
                </label>
                <input
                  className="chat-text-input"
                  placeholder="Type a message…"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                />
                <button type="submit" className="btn primary" disabled={sending}>
                  {sending ? 'Sending…' : 'Send'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </Layout>
  )
}
