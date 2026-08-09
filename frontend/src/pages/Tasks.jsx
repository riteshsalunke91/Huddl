import React, { useEffect, useRef, useState } from 'react'
import Layout from '../components/Layout.jsx'
import { ListRowSkeleton } from '../components/Skeleton.jsx'
import EmptyState from '../components/EmptyState.jsx'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../context/ToastContext.jsx'

const stampClass = { TODO: 'todo', IN_PROGRESS: 'progress', DONE: 'done' }
const nextStatus = { TODO: 'IN_PROGRESS', IN_PROGRESS: 'DONE', DONE: 'DONE' }
const MAX_IMAGE_BYTES = 800 * 1024

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

export default function Tasks() {
  const { user } = useAuth()
  const toast = useToast()
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({ title: '', assigneeEmail: '', deadline: '' })
  const [photo, setPhoto] = useState(null)
  const [lightboxImage, setLightboxImage] = useState(null)
  const fileInputRef = useRef(null)

  function loadTasks() {
    setLoading(true)
    api.get('/tasks')
      .then((res) => setTasks(res.data))
      .catch(() => toast.error('Could not load tasks'))
      .finally(() => setLoading(false))
  }

  useEffect(loadTasks, [])

  async function handlePhotoSelect(e) {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > MAX_IMAGE_BYTES) {
      toast.error('Image too large — please use one under 800KB for this demo')
      return
    }
    setPhoto(await fileToDataUrl(file))
  }

  async function handleCreate(e) {
    e.preventDefault()
    if (!form.title || !form.assigneeEmail) return
    setSubmitting(true)
    try {
      await api.post('/tasks', { ...form, photoDataUrl: photo })
      setForm({ title: '', assigneeEmail: '', deadline: '' })
      setPhoto(null)
      if (fileInputRef.current) fileInputRef.current.value = ''
      toast.success('Task assigned')
      loadTasks()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not assign task')
    } finally {
      setSubmitting(false)
    }
  }

  async function advanceStatus(task) {
    const updated = nextStatus[task.status]
    try {
      await api.patch(`/tasks/${task.id}`, { status: updated })
      toast.success(`Marked "${task.title}" as ${updated.replace('_', ' ').toLowerCase()}`)
      loadTasks()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update task')
    }
  }

  return (
    <Layout>
      <div className="page-header">
        <div>
          <span className="eyebrow">Workload</span>
          <h1>Tasks</h1>
        </div>
      </div>

      {user?.role === 'MANAGER' && (
        <div className="card tab" style={{ marginBottom: '1.75rem' }}>
          <div className="section-title" style={{ marginTop: 0 }}>Assign a new task</div>
          <form onSubmit={handleCreate}>
            <div className="field">
              <label htmlFor="title">Task title</label>
              <input
                id="title"
                placeholder="Fix login redirect bug"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>
            <div className="field">
              <label htmlFor="assignee">Assignee email</label>
              <input
                id="assignee"
                placeholder="name@company.com"
                value={form.assigneeEmail}
                onChange={(e) => setForm({ ...form, assigneeEmail: e.target.value })}
              />
            </div>
            <div className="field">
              <label htmlFor="deadline">Deadline (optional)</label>
              <input
                id="deadline"
                type="date"
                value={form.deadline}
                onChange={(e) => setForm({ ...form, deadline: e.target.value })}
              />
            </div>
            <div className="field">
              <label htmlFor="photo">Reference photo (optional)</label>
              <input id="photo" ref={fileInputRef} type="file" accept="image/*" onChange={handlePhotoSelect} />
              {photo && (
                <div className="task-photo-preview">
                  <img src={photo} alt="attachment preview" />
                  <button type="button" className="btn" onClick={() => { setPhoto(null); if (fileInputRef.current) fileInputRef.current.value = '' }}>
                    Remove
                  </button>
                </div>
              )}
            </div>
            <button type="submit" className="btn primary" disabled={submitting}>
              {submitting ? 'Assigning…' : 'Assign task'}
            </button>
          </form>
        </div>
      )}

      {loading && <ListRowSkeleton count={3} />}

      {!loading && tasks.length === 0 && (
        <EmptyState icon="inbox" title="No tasks yet" subtitle="Assigned tasks will show up here." />
      )}

      {!loading && tasks.map((t) => (
        <div className="list-row" key={t.id}>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            {t.photoDataUrl && (
              <img
                src={t.photoDataUrl}
                alt="task attachment"
                className="task-thumb"
                onClick={() => setLightboxImage(t.photoDataUrl)}
              />
            )}
            <div>
              <div className="title">{t.title}</div>
              <div className="sub">Assigned to {t.assigneeName}{t.deadline ? ` · due ${t.deadline}` : ''}</div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <span className={`stamp ${stampClass[t.status] || 'todo'}`}>
              {t.status.replace('_', ' ').toLowerCase()}
            </span>
            {t.status !== 'DONE' && (
              <button className="btn" onClick={() => advanceStatus(t)}>
                Move to {nextStatus[t.status].replace('_', ' ').toLowerCase()}
              </button>
            )}
          </div>
        </div>
      ))}

      {lightboxImage && (
        <div className="lightbox-overlay" onClick={() => setLightboxImage(null)}>
          <img src={lightboxImage} alt="full size attachment" />
        </div>
      )}
    </Layout>
  )
}