import React, { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  AlertCircle,
  Calendar,
  Info,
  Kanban,
  List,
  Paperclip,
  Plus,
  X
} from "lucide-react";
import Layout from "../../components/Layout.jsx";
import DataTable from "../../components/DataTable.jsx";
import SearchBar from "../../components/SearchBar.jsx";
import StatusBadge from "../../components/StatusBadge.jsx";
import TaskCard, { isTaskOverdue } from "../../components/TaskCard.jsx";
import TaskDetailsDrawer from "../../components/TaskDetailsDrawer.jsx";
import Modal from "../../components/Modal.jsx";
import FormInput from "../../components/FormInput.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import { CardGridSkeleton } from "../../components/LoadingSkeleton.jsx";
import { employeeService, extractErrorMessage, taskService } from "../../api/services";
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

const KANBAN_COLUMNS = [
  { key: "TODO", title: "To Do", dotColor: "#64748b" },
  { key: "IN_PROGRESS", title: "In Progress", dotColor: "#2563eb" },
  { key: "DONE", title: "Completed", dotColor: "#059669" }
];

export default function TaskWorkspace() {
  const { isHR } = useAuth();
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [tasks, setTasks] = useState([]);
  const [team, setTeam] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState("kanban");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [assigneeFilter, setAssigneeFilter] = useState("ALL");
  const [search, setSearch] = useState("");

  // Create Task Modal (HR only)
  const [createOpen, setCreateOpen] = useState(isHR && searchParams.get("create") === "1");
  const [form, setForm] = useState({
    title: "",
    description: "",
    assigneeEmail: "",
    deadline: ""
  });
  const [photo, setPhoto] = useState(null);
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef(null);

  // Task Details Drawer & Lightbox
  const [drawerTask, setDrawerTask] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const [lightboxImage, setLightboxImage] = useState(null);

  function loadTasks() {
    setLoading(true);
    taskService
      .list()
      .then((res) => setTasks(res.data || []))
      .catch((err) => toast?.error(extractErrorMessage(err, "Could not load tasks")))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    loadTasks();
    if (isHR) {
      employeeService
        .listMyTeam()
        .then((res) => setTeam(res.data || []))
        .catch(() => {});
    }
  }, [isHR]);

  async function handlePhotoSelect(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_IMAGE_BYTES) {
      toast?.error("Image exceeds 800KB limit.");
      return;
    }
    setPhoto(await fileToDataUrl(file));
  }

  async function handleCreateTask(e) {
    e.preventDefault();
    setFormError("");
    if (!form.title.trim() || !form.assigneeEmail.trim()) {
      setFormError("Task title and assignee are required.");
      return;
    }

    setSubmitting(true);
    try {
      await taskService.create({
        title: form.title.trim(),
        description: form.description.trim() || null,
        assigneeEmail: form.assigneeEmail.trim(),
        deadline: form.deadline || null,
        photoDataUrl: photo,
        photoUrl: photo
      });
      setForm({ title: "", description: "", assigneeEmail: "", deadline: "" });
      setPhoto(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      setCreateOpen(false);
      if (searchParams.get("create")) setSearchParams({});
      toast?.success("Task created and assigned successfully");
      loadTasks();
    } catch (err) {
      setFormError(extractErrorMessage(err, "Could not create task."));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleStatusChange(task, newStatus) {
    setUpdatingId(task.id);
    try {
      const res = await taskService.updateStatus(task.id, { status: newStatus });
      setTasks((prev) => prev.map((t) => (t.id === task.id ? res.data : t)));
      if (drawerTask?.id === task.id) setDrawerTask(res.data);
      toast?.success(`Task updated to ${newStatus.replace("_", " ").toLowerCase()}`);
    } catch (err) {
      toast?.error(extractErrorMessage(err, "Could not update task status"));
    } finally {
      setUpdatingId(null);
    }
  }

  const filteredTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tasks.filter((t) => {
      const matchesStatus =
        statusFilter === "ALL"
          ? true
          : statusFilter === "OVERDUE"
          ? isTaskOverdue(t)
          : t.status === statusFilter;
      const matchesAssignee =
        !isHR ||
        assigneeFilter === "ALL" ||
        t.assigneeEmail === assigneeFilter;
      const matchesSearch =
        !q ||
        t.title?.toLowerCase().includes(q) ||
        t.description?.toLowerCase().includes(q) ||
        t.assigneeName?.toLowerCase().includes(q);
      return matchesStatus && matchesAssignee && matchesSearch;
    });
  }, [tasks, statusFilter, assigneeFilter, search, isHR]);

  const counts = useMemo(
    () => ({
      ALL: tasks.length,
      TODO: tasks.filter((t) => t.status === "TODO").length,
      IN_PROGRESS: tasks.filter((t) => t.status === "IN_PROGRESS").length,
      DONE: tasks.filter((t) => t.status === "DONE").length,
      OVERDUE: tasks.filter((t) => isTaskOverdue(t)).length
    }),
    [tasks]
  );

  const tableColumns = [
    {
      key: "title",
      header: "Task",
      render: (t) => (
        <div>
          <div style={{ fontWeight: 600, color: "var(--text-primary)" }}>{t.title}</div>
          {t.description && (
            <div style={{ fontSize: 12, color: "var(--text-muted)", maxWidth: 360, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {t.description}
            </div>
          )}
        </div>
      )
    },
    {
      key: "assigneeName",
      header: "Assignee",
      render: (t) => t.assigneeName || "Unassigned"
    },
    {
      key: "deadline",
      header: "Deadline",
      render: (t) => {
        const overdue = isTaskOverdue(t);
        return t.deadline ? (
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6, color: overdue ? "var(--danger)" : "var(--text-secondary)", fontWeight: overdue ? 600 : 400 }}>
            <Calendar size={13} />
            {t.deadline}
            {overdue && <StatusBadge status="OVERDUE" label="Overdue" />}
          </span>
        ) : (
          <span style={{ color: "var(--text-muted)" }}>No deadline</span>
        );
      }
    },
    {
      key: "status",
      header: "Status",
      render: (t) => <StatusBadge status={t.status} />
    },
    {
      key: "attachment",
      header: "Attachment",
      render: (t) => {
        const img = t.photoDataUrl || t.photoUrl;
        return img ? (
          <button
            type="button"
            className="btn sm"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxImage(img);
            }}
          >
            <Paperclip size={13} /> View
          </button>
        ) : (
          <span style={{ color: "var(--text-faint)", fontSize: 12 }}>—</span>
        );
      }
    },
    {
      key: "actions",
      header: "Quick Move",
      render: (t) => (
        <div onClick={(e) => e.stopPropagation()}>
          <select
            className="form-select"
            value={t.status}
            disabled={updatingId === t.id}
            onChange={(e) => handleStatusChange(t, e.target.value)}
            style={{ padding: "5px 8px", fontSize: 12.5, width: 135 }}
          >
            <option value="TODO">To Do</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="DONE">Completed</option>
          </select>
        </div>
      )
    }
  ];

  return (
    <Layout>
      <div className="page-header">
        <div>
          <span className="page-eyebrow">{isHR ? "Task Operations" : "My Work Queue"}</span>
          <h1 className="page-title">{isHR ? "Task Management" : "My Assigned Tasks"}</h1>
          <p className="page-subtitle">
            {isHR
              ? "Assign work across your team, track completion stages, and inspect deadline health."
              : "Review your assigned deliverables, inspect reference files, and update progress."}
          </p>
        </div>

        {isHR && (
          <div className="page-actions">
            <button type="button" className="btn primary" onClick={() => setCreateOpen(true)}>
              <Plus size={15} />
              Create Task
            </button>
          </div>
        )}
      </div>

      {/* Filter & View Switcher Toolbar */}
      <div className="toolbar-row">
        <div className="segmented-control">
          {[
            { key: "ALL", label: "All", count: counts.ALL },
            { key: "TODO", label: "To Do", count: counts.TODO },
            { key: "IN_PROGRESS", label: "In Progress", count: counts.IN_PROGRESS },
            { key: "DONE", label: "Completed", count: counts.DONE },
            { key: "OVERDUE", label: "Overdue", count: counts.OVERDUE }
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              className={`segmented-btn ${statusFilter === tab.key ? "active" : ""}`}
              onClick={() => setStatusFilter(tab.key)}
            >
              {tab.label}
              <span className="segmented-count">{tab.count}</span>
            </button>
          ))}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          {isHR && team.length > 0 && (
            <select
              className="form-select"
              value={assigneeFilter}
              onChange={(e) => setAssigneeFilter(e.target.value)}
              style={{ width: 185, height: 36, padding: "0 10px", fontSize: 13 }}
            >
              <option value="ALL">All Employees</option>
              {team.map((m) => (
                <option key={m.id} value={m.email}>
                  {m.name}
                </option>
              ))}
            </select>
          )}

          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search tasks…"
          />

          <div className="segmented-control">
            <button
              type="button"
              className={`segmented-btn ${viewMode === "kanban" ? "active" : ""}`}
              onClick={() => setViewMode("kanban")}
              title="Kanban Board View"
            >
              <Kanban size={14} /> Board
            </button>
            <button
              type="button"
              className={`segmented-btn ${viewMode === "list" ? "active" : ""}`}
              onClick={() => setViewMode("list")}
              title="List Table View"
            >
              <List size={14} /> List
            </button>
          </div>
        </div>
      </div>

      {/* Main Content: Kanban Board or List Table */}
      {viewMode === "list" ? (
        <DataTable
          columns={tableColumns}
          data={filteredTasks}
          loading={loading}
          onRowClick={(task) => setDrawerTask(task)}
          emptyTitle="No tasks match your filters"
          emptySubtitle={
            isHR
              ? 'Click "Create Task" to assign work to an employee.'
              : "No tasks currently match this view."
          }
        />
      ) : loading ? (
        <CardGridSkeleton count={3} />
      ) : (
        <>
          <div className="kanban-board">
            {KANBAN_COLUMNS.map((col) => {
              const colTasks = filteredTasks.filter((t) => t.status === col.key);
              return (
                <div className="kanban-column" key={col.key}>
                  <div className="kanban-col-header">
                    <div className="kanban-col-title">
                      <span
                        style={{
                          width: 9,
                          height: 9,
                          borderRadius: "50%",
                          background: col.dotColor
                        }}
                      />
                      {col.title}
                    </div>
                    <span className="segmented-count">{colTasks.length}</span>
                  </div>

                  <div className="kanban-col-list">
                    {colTasks.length === 0 ? (
                      <div
                        style={{
                          padding: "24px 12px",
                          textAlign: "center",
                          fontSize: 12.5,
                          color: "var(--text-muted)",
                          border: "1px dashed var(--border-default)",
                          borderRadius: "var(--radius-md)"
                        }}
                      >
                        No tasks in {col.title}
                      </div>
                    ) : (
                      colTasks.map((task) => (
                        <TaskCard
                          key={task.id}
                          task={task}
                          updating={updatingId === task.id}
                          onOpenDetails={(t) => setDrawerTask(t)}
                          onStatusChange={handleStatusChange}
                        />
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="alert-banner info" style={{ marginTop: 18, fontSize: 12.5 }}>
            <Info size={16} style={{ flexShrink: 0, marginTop: 1 }} />
            <span>
              <strong>Backend Task Workflow Scope:</strong> Transitions shown match Spring Boot's{" "}
              <code>TaskStatus</code> enum (<code>TODO</code>, <code>IN_PROGRESS</code>, <code>DONE</code>). Adding{" "}
              <code>UNDER_REVIEW</code>, task <code>priority</code>, or employee progress comments requires backend entity/API extensions.
            </span>
          </div>
        </>
      )}

      {/* Create Task Modal (HR Only) */}
      <Modal
        open={createOpen}
        onClose={() => {
          setCreateOpen(false);
          setFormError("");
          if (searchParams.get("create")) setSearchParams({});
        }}
        title="Assign New Task"
        subtitle="Create a deliverable and assign it to an active employee."
      >
        <form onSubmit={handleCreateTask} noValidate>
          {formError && (
            <div className="alert-banner error" style={{ marginBottom: 14 }}>
              <AlertCircle size={16} />
              <span>{formError}</span>
            </div>
          )}

          <FormInput
            id="task-title"
            label="Task title *"
            placeholder="Prepare Q4 onboarding audit checklist"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
          />

          <FormInput
            id="task-desc"
            label="Description"
            as="textarea"
            rows={3}
            placeholder="Outline requirements, deliverables, or context…"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            {team.length > 0 ? (
              <FormInput
                id="task-assignee"
                label="Assign to employee *"
                as="select"
                value={form.assigneeEmail}
                onChange={(e) => setForm({ ...form, assigneeEmail: e.target.value })}
                required
              >
                <option value="">Select team member…</option>
                {team.map((m) => (
                  <option key={m.id} value={m.email}>
                    {m.name} ({m.email})
                  </option>
                ))}
              </FormInput>
            ) : (
              <FormInput
                id="task-assignee"
                label="Assignee email *"
                type="email"
                placeholder="employee@company.com"
                value={form.assigneeEmail}
                onChange={(e) => setForm({ ...form, assigneeEmail: e.target.value })}
                required
              />
            )}

            <FormInput
              id="task-deadline"
              label="Deadline"
              type="date"
              value={form.deadline}
              onChange={(e) => setForm({ ...form, deadline: e.target.value })}
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="task-photo">
              Reference attachment (image up to 800KB)
            </label>
            <input
              id="task-photo"
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="form-input"
              onChange={handlePhotoSelect}
            />
            {photo && (
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 10 }}>
                <img
                  src={photo}
                  alt="Preview"
                  style={{ height: 56, borderRadius: 6, border: "1px solid var(--border-subtle)" }}
                />
                <button
                  type="button"
                  className="btn sm"
                  onClick={() => {
                    setPhoto(null);
                    if (fileInputRef.current) fileInputRef.current.value = "";
                  }}
                >
                  <X size={13} /> Remove
                </button>
              </div>
            )}
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 8 }}>
            <button type="button" className="btn" onClick={() => setCreateOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn primary" disabled={submitting}>
              {submitting ? "Assigning…" : "Assign Task"}
            </button>
          </div>
        </form>
      </Modal>

      <TaskDetailsDrawer
        task={drawerTask}
        onClose={() => setDrawerTask(null)}
        onStatusChange={handleStatusChange}
        updating={Boolean(updatingId)}
        onPreviewImage={(img) => setLightboxImage(img)}
      />

      {lightboxImage && (
        <div className="lightbox-overlay" onClick={() => setLightboxImage(null)}>
          <div className="lightbox-box" onClick={(e) => e.stopPropagation()}>
            <img src={lightboxImage} alt="Task reference expanded" />
            <button type="button" className="btn" onClick={() => setLightboxImage(null)}>
              Close Preview
            </button>
          </div>
        </div>
      )}
    </Layout>
  );
}
