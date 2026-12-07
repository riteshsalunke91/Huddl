import React, { useEffect, useRef, useState } from 'react'
import Layout from '../components/Layout.jsx'
import { ListRowSkeleton } from '../components/Skeleton.jsx'
import EmptyState from '../components/EmptyState.jsx'
import { taskService, employeeService } from '../api/services'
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
  const [teamMembers, setTeamMembers] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [filterTab, setFilterTab] = useState('ALL')
  const [searchQuery, setSearchQuery] = useState('')
  const [showAssignForm, setShowAssignForm] = useState(false)

  const [form, setForm] = useState({ title: '', description: '', assigneeEmail: '', deadline: '' })
  const [photo, setPhoto] = useState(null)
  const [lightboxImage, setLightboxImage] = useState(null)
  const fileInputRef = useRef(null)

  const isManager = user?.role === 'MANAGER'

  function loadTasks() {
    setLoading(true)
    taskService.list()
      .then((res) => setTasks(res.data))
      .catch(() => toast.error('Could not load tasks'))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadTasks()
    if (isManager) {
      employeeService.listMyTeam()
        .then((res) => setTeamMembers(res.data))
        .catch(() => {})
    }
  }, [isManager])

  async function handlePhotoSelect(e) {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > MAX_IMAGE_BYTES) {
      toast.error('Image exceeds 800KB. Please select a smaller photo.')
      return
    }
    setPhoto(await fileToDataUrl(file))
  }

  async function handleCreate(e) {
    e.preventDefault()
    if (!form.title.trim() || !form.assigneeEmail.trim()) return
    setSubmitting(true)
    try {
      await taskService.create({
        title: form.title.trim(),
        description: form.description ? form.description.trim() : null,
        assigneeEmail: form.assigneeEmail.trim(),
        deadline: form.deadline ? form.deadline : null,
        photoDataUrl: photo,
        photoUrl: photo
      })
      setForm({ title: '', description: '', assigneeEmail: '', deadline: '' })
      setPhoto(null)
      setShowAssignForm(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
      toast.success('Task assigned successfully')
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
      await taskService.updateStatus(task.id, { status: updated })
      toast.success(`Marked "${task.title}" as ${updated.replace('_', ' ').toLowerCase()}`)
      loadTasks()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update task')
    }
  }

  // Filter tasks based on status tab and search query
  const filteredTasks = tasks.filter((t) => {
    const matchesTab = filterTab === 'ALL' || t.status === filterTab
    const q = searchQuery.toLowerCase().trim()
    const matchesSearch =
      !q ||
      t.title?.toLowerCase().includes(q) ||
      t.assigneeName?.toLowerCase().includes(q) ||
      t.assigneeEmail?.toLowerCase().includes(q)
    return matchesTab && matchesSearch
  })

  const counts = {
    ALL: tasks.length,
    TODO: tasks.filter((t) => t.status === 'TODO').length,
    IN_PROGRESS: tasks.filter((t) => t.status === 'IN_PROGRESS').length,
    DONE: tasks.filter((t) => t.status === 'DONE').length
  }

  return (
    <Layout>
      <div className="page-header">
        <div>
          <span className="eyebrow">Workload &amp; Pipeline</span>
          <h1>Task Management</h1>
        </div>
        {isManager && (
          <button
            className="btn primary"
            onClick={() => setShowAssignForm(!showAssignForm)}
          >
            {showAssignForm ? '✕ Close Form' : '+ Assign New Task'}
          </button>
        )}
      </div>

      {/* Assign Task Form Card (Collapsible) */}
      {isManager && showAssignForm && (
        <div className="card tab" style={{ marginBottom: '1.75rem', animation: 'fadeIn 0.2s ease' }}>
          <div className="section-title" style={{ marginTop: 0 }}>Assign Task to Team Member</div>
          <form onSubmit={handleCreate}>
            <div className="field">
              <label htmlFor="title">Task title *</label>
              <input
                id="title"
                placeholder="e.g. Implement user profile avatar upload"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="description">Details / Acceptance Criteria (optional)</label>
              <textarea
                id="description"
                rows="2"
                placeholder="Key requirements or background context..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
              <div className="field">
                <label htmlFor="assignee">Assign to *</label>
                {teamMembers.length > 0 ? (
                  <select
                    id="assignee"
                    value={form.assigneeEmail}
                    onChange={(e) => setForm({ ...form, assigneeEmail: e.target.value })}
                    required
                  >
                    <option value="">Select team member…</option>
                    {teamMembers.map((m) => (
                      <option key={m.id} value={m.email}>
                        {m.name} ({m.email})
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    id="assignee"
                    type="email"
                    placeholder="colleague@company.com"
                    value={form.assigneeEmail}
                    onChange={(e) => setForm({ ...form, assigneeEmail: e.target.value })}
                    required
                  />
                )}
              </div>

              <div className="field">
                <label htmlFor="deadline">Target completion date</label>
                <input
                  id="deadline"
                  type="date"
                  value={form.deadline}
                  onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="photo">Reference photo or mock (optional)</label>
              <input id="photo" ref={fileInputRef} type="file" accept="image/*" onChange={handlePhotoSelect} />
              {photo && (
                <div className="task-photo-preview">
                  <img src={photo} alt="attachment preview" />
                  <button type="button" className="btn" onClick={() => { setPhoto(null); if (fileInputRef.current) fileInputRef.current.value = '' }}>
                    Remove photo
                  </button>
                </div>
              )}
            </div>

            <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
              <button type="submit" className="btn primary" disabled={submitting}>
                {submitting ? 'Assigning task…' : 'Assign Task'}
              </button>
              <button type="button" className="btn" onClick={() => setShowAssignForm(false)}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="task-toolbar">
        <div className="filter-pill-group">
          <button
            className={`filter-pill ${filterTab === 'ALL' ? 'active' : ''}`}
            onClick={() => setFilterTab('ALL')}
          >
            All <span className="pill-count">{counts.ALL}</span>
          </button>
          <button
            className={`filter-pill ${filterTab === 'TODO' ? 'active' : ''}`}
            onClick={() => setFilterTab('TODO')}
          >
            To do <span className="pill-count">{counts.TODO}</span>
          </button>
          <button
            className={`filter-pill ${filterTab === 'IN_PROGRESS' ? 'active' : ''}`}
            onClick={() => setFilterTab('IN_PROGRESS')}
          >
            In progress <span className="pill-count">{counts.IN_PROGRESS}</span>
          </button>
          <button
            className={`filter-pill ${filterTab === 'DONE' ? 'active' : ''}`}
            onClick={() => setFilterTab('DONE')}
          >
            Done <span className="pill-count">{counts.DONE}</span>
          </button>
        </div>

        <div className="search-input-wrap">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>
          </svg>
          <input
            type="text"
            placeholder="Search tasks…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button className="clear-search" onClick={() => setSearchQuery('')}>✕</button>
          )}
        </div>
      </div>

      {/* Loading Skeleton */}
      {loading && <ListRowSkeleton count={4} />}

      {/* Empty State */}
      {!loading && filteredTasks.length === 0 && (
        <EmptyState
          icon="inbox"
          title={searchQuery ? 'No matching tasks' : 'No tasks in this view'}
          subtitle={
            searchQuery
              ? 'Try modifying your search keywords.'
              : isManager
              ? 'Click "+ Assign New Task" to delegate work to your team.'
              : 'You have no assigned tasks in this state.'
          }
        />
      )}

      {/* Tasks List */}
      {!loading && filteredTasks.map((t) => {
        const image = t.photoDataUrl || t.photoUrl
        const isOverdue = t.deadline && new Date(t.deadline).getTime() < Date.now() && t.status !== 'DONE'

        return (
          <div className="list-row task-card-item" key={t.id}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center', minWidth: 0 }}>
              {image && (
                <img
                  src={image}
                  alt="task attachment"
                  className="task-thumb"
                  onClick={() => setLightboxImage(image)}
                  title="Click to view reference image"
                />
              )}
              <div style={{ minWidth: 0 }}>
                <div className="title" style={{ wordBreak: 'break-word' }}>{t.title}</div>
                {t.description && (
                  <div style={{ fontSize: 13, color: 'var(--ink-soft)', marginTop: 2, wordBreak: 'break-word' }}>
                    {t.description}
                  </div>
                )}
                <div className="sub" style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                  <span>Assigned to <strong>{t.assigneeName}</strong></span>
                  {t.deadline && (
                    <span className={`deadline-chip ${isOverdue ? 'overdue' : ''}`}>
                      Due {t.deadline} {isOverdue && '(Overdue)'}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexShrink: 0 }}>
              <span className={`stamp ${stampClass[t.status] || 'todo'}`}>
                {t.status.replace('_', ' ').toLowerCase()}
              </span>

              {t.status !== 'DONE' && (
                <button
                  className="btn status-advance-btn"
                  onClick={() => advanceStatus(t)}
                  title={`Move to ${nextStatus[t.status].replace('_', ' ').toLowerCase()}`}
                >
                  {t.status === 'TODO' ? 'Start →' : 'Done ✓'}
                </button>
              )}
            </div>
          </div>
        )
      })}

      {/* Lightbox for Reference Images */}
      {lightboxImage && (
        <div className="lightbox-overlay" onClick={() => setLightboxImage(null)}>
          <div className="lightbox-content" onClick={(e) => e.stopPropagation()}>
            <img src={lightboxImage} alt="task reference expanded" />
            <button className="btn" onClick={() => setLightboxImage(null)} style={{ marginTop: 10 }}>
              Close Preview
            </button>
          </div>
        </div>
      )}
    </Layout>
  )
}
