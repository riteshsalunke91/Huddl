// Drop-in replacement for the real axios instance. Every page imports this
// as `api` and calls api.get/post/patch exactly as it would against the
// real Spring Boot backend — the shape of responses matches on purpose.
// import { getDb, setDb } from './mockDb'

// const LATENCY_MS = 350 // small delay so loading states are visible, like a real network call
// const TOKEN_TTL_MS = 1000 * 60 * 60 * 24 // 24h validity for invite/reset links

// function delay(value) {
//   return new Promise((resolve) => setTimeout(() => resolve(value), LATENCY_MS))
// }

// function apiError(status, message) {
//   const err = new Error(message)
//   err.response = { status, data: { message } }
//   return err
// }

// // --- fake JWT so AuthContext's atob(token.split('.')[1]) decoding works unchanged ---
// function encodeToken(payload) {
//   const header = btoa(JSON.stringify({ alg: 'none', typ: 'JWT' }))
//   const body = btoa(JSON.stringify(payload))
//   return `${header}.${body}.mocksignature`
// }

// function randomToken() {
//   return Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2)
// }

// function currentUser() {
//   const token = localStorage.getItem('deskhive_token')
//   if (!token) return null
//   try {
//     const payload = JSON.parse(atob(token.split('.')[1]))
//     const db = getDb()
//     return db.employees.find((e) => e.email === payload.sub) || null
//   } catch {
//     return null
//   }
// }

// // Each manager only ever sees their own direct reports — this is what makes
// // the app support multiple independent managers/teams rather than one flat org.
// function teamIdsFor(manager, db) {
//   return db.employees.filter((e) => e.managerId === manager.id).map((e) => e.id)
// }

// function scopeIdsFor(user, db) {
//   if (user.role === 'EMPLOYEE') return [user.id]
//   return [user.id, ...teamIdsFor(user, db)]
// }

// function taskResponse(t, db) {
//   const assignee = db.employees.find((e) => e.id === t.assigneeId)
//   return {
//     id: t.id,
//     title: t.title,
//     assigneeName: assignee?.name || 'Unknown',
//     status: t.status,
//     createdAt: t.createdAt,
//     deadline: t.deadline || null,
//     photoDataUrl: t.photoDataUrl || null
//   }
// }

// function leaveResponse(l, db) {
//   const employee = db.employees.find((e) => e.id === l.employeeId)
//   return { id: l.id, employeeName: employee?.name || 'Unknown', startDate: l.startDate, endDate: l.endDate, reason: l.reason, status: l.status }
// }

// function employeeResponse(e, db) {
//   const manager = db.employees.find((m) => m.id === e.managerId)
//   return {
//     id: e.id,
//     name: e.name,
//     email: e.email,
//     role: e.role,
//     managerName: manager?.name || null,
//     leaveBalance: e.leaveBalance,
//     status: e.status // 'ACTIVE' | 'INVITED'
//   }
// }

// function notificationResponse(n) {
//   return { id: n.id, message: n.message, type: n.type, read: n.read, createdAt: n.createdAt }
// }

// function messageResponse(m) {
//   return { id: m.id, senderId: m.senderId, recipientId: m.recipientId, text: m.text, imageDataUrl: m.imageDataUrl || null, read: m.read, createdAt: m.createdAt }
// }

// // A manager can chat with each of their employees; an employee can chat with their manager.
// function contactsFor(user, db) {
//   if (user.role === 'MANAGER') return db.employees.filter((e) => e.managerId === user.id)
//   const manager = db.employees.find((e) => e.id === user.managerId)
//   return manager ? [manager] : []
// }

// function leaveDays(l) {
//   const start = new Date(l.startDate)
//   const end = new Date(l.endDate)
//   return Math.round((end - start) / (1000 * 60 * 60 * 24)) + 1
// }

// function pushNotification(db, userId, message, type) {
//   const notification = {
//     id: db.nextIds.notification++,
//     userId,
//     message,
//     type,
//     read: false,
//     createdAt: new Date().toISOString()
//   }
//   db.notifications.push(notification)
// }

// function issueToken(db, employeeId, type) {
//   // one active token per employee/type at a time
//   db.authTokens = db.authTokens.filter((t) => !(t.employeeId === employeeId && t.type === type))
//   const token = randomToken()
//   db.authTokens.push({ token, employeeId, type, expiresAt: Date.now() + TOKEN_TTL_MS })
//   return token
// }

// function consumeToken(db, token) {
//   const record = db.authTokens.find((t) => t.token === token)
//   if (!record) throw apiError(400, 'This link is invalid or has already been used')
//   if (record.expiresAt < Date.now()) throw apiError(400, 'This link has expired')
//   db.authTokens = db.authTokens.filter((t) => t.token !== token)
//   return record
// }

// async function handleGet(url) {
//   const db = getDb()
//   const user = currentUser()

//   if (url === '/dashboard/summary') {
//     if (!user) throw apiError(401, 'Not authenticated')
//     const scopeIds = scopeIdsFor(user, db)
//     const teamSize = user.role === 'EMPLOYEE' ? 1 : scopeIds.length - 1
//     const tasksOpen = db.tasks.filter((t) => scopeIds.includes(t.assigneeId) && t.status !== 'DONE').length
//     const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000
//     const tasksDoneThisWeek = db.tasks.filter(
//       (t) => scopeIds.includes(t.assigneeId) && t.status === 'DONE' && t.completedAt && new Date(t.completedAt).getTime() > weekAgo
//     ).length
//     const leavePending = db.leaveRequests.filter((l) => scopeIds.includes(l.employeeId) && l.status === 'PENDING').length
//     const recentTasks = db.tasks
//       .filter((t) => scopeIds.includes(t.assigneeId))
//       .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
//       .slice(0, 5)
//       .map((t) => taskResponse(t, db))

//     return delay({ data: { teamSize, tasksOpen, tasksDoneThisWeek, leavePending, recentTasks } })
//   }

//   if (url === '/tasks') {
//     if (!user) throw apiError(401, 'Not authenticated')
//     const scopeIds = scopeIdsFor(user, db)
//     const tasks = db.tasks.filter((t) => scopeIds.includes(t.assigneeId)).map((t) => taskResponse(t, db))
//     return delay({ data: tasks })
//   }

//   if (url === '/leave') {
//     if (!user) throw apiError(401, 'Not authenticated')
//     const scopeIds = scopeIdsFor(user, db)
//     const requests = db.leaveRequests.filter((l) => scopeIds.includes(l.employeeId)).map((l) => leaveResponse(l, db))
//     return delay({ data: requests })
//   }

//   if (url === '/leave/balance') {
//     if (!user) throw apiError(401, 'Not authenticated')
//     const taken = 18 - user.leaveBalance
//     return delay({ data: { taken: Math.max(taken, 0), remaining: user.leaveBalance } })
//   }

//   if (url === '/employees') {
//     if (!user) throw apiError(401, 'Not authenticated')
//     if (user.role !== 'MANAGER') throw apiError(403, 'Manager access required')
//     // Only this manager's own team — not the whole company
//     const team = db.employees.filter((e) => e.managerId === user.id)
//     return delay({ data: team.map((e) => employeeResponse(e, db)) })
//   }

//   if (url === '/notifications') {
//     if (!user) throw apiError(401, 'Not authenticated')
//     const items = db.notifications
//       .filter((n) => n.userId === user.id)
//       .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
//       .map(notificationResponse)
//     return delay({ data: items })
//   }

//   if (url === '/profile') {
//     if (!user) throw apiError(401, 'Not authenticated')
//     const manager = db.employees.find((m) => m.id === user.managerId)
//     return delay({
//       data: {
//         id: user.id,
//         name: user.name,
//         email: user.email,
//         role: user.role,
//         managerName: manager?.name || null,
//         leaveBalance: user.leaveBalance
//       }
//     })
//   }

//   if (url === '/analytics/summary') {
//     if (!user) throw apiError(401, 'Not authenticated')
//     if (user.role !== 'MANAGER') throw apiError(403, 'Manager access required')

//     const scopeIds = scopeIdsFor(user, db)
//     const teamTasks = db.tasks.filter((t) => scopeIds.includes(t.assigneeId))

//     const statusCounts = { TODO: 0, IN_PROGRESS: 0, DONE: 0 }
//     teamTasks.forEach((t) => { statusCounts[t.status] = (statusCounts[t.status] || 0) + 1 })
//     const tasksByStatus = [
//       { name: 'To do', value: statusCounts.TODO },
//       { name: 'In progress', value: statusCounts.IN_PROGRESS },
//       { name: 'Done', value: statusCounts.DONE }
//     ]

//     const completedPerWeek = []
//     for (let w = 5; w >= 0; w--) {
//       const weekStart = Date.now() - (w + 1) * 7 * 24 * 60 * 60 * 1000
//       const weekEnd = Date.now() - w * 7 * 24 * 60 * 60 * 1000
//       const count = teamTasks.filter((t) => {
//         if (t.status !== 'DONE' || !t.completedAt) return false
//         const completed = new Date(t.completedAt).getTime()
//         return completed >= weekStart && completed < weekEnd
//       }).length
//       completedPerWeek.push({ week: w === 0 ? 'This week' : `${w}w ago`, completed: count })
//     }

//     const tasksByEmployee = db.employees
//       .filter((e) => e.managerId === user.id)
//       .map((e) => ({
//         name: e.name,
//         open: db.tasks.filter((t) => t.assigneeId === e.id && t.status !== 'DONE').length,
//         done: db.tasks.filter((t) => t.assigneeId === e.id && t.status === 'DONE').length
//       }))

//     const leaveByReason = {}
//     db.leaveRequests
//       .filter((l) => scopeIds.includes(l.employeeId) && l.status === 'APPROVED')
//       .forEach((l) => { leaveByReason[l.reason] = (leaveByReason[l.reason] || 0) + leaveDays(l) })
//     const leaveBreakdown = Object.entries(leaveByReason).map(([name, value]) => ({ name, value }))

//     return delay({ data: { tasksByStatus, completedPerWeek, tasksByEmployee, leaveBreakdown } })
//   }

//   if (url.startsWith('/calendar/events')) {
//     if (!user) throw apiError(401, 'Not authenticated')
//     const scopeIds = scopeIdsFor(user, db)

//     const monthMatch = url.match(/month=(\d{4}-\d{2})/)
//     const monthKey = monthMatch ? monthMatch[1] : new Date().toISOString().slice(0, 7)

//     const leaveEvents = db.leaveRequests
//       .filter((l) => scopeIds.includes(l.employeeId) && l.status !== 'REJECTED')
//       .filter((l) => l.startDate.startsWith(monthKey) || l.endDate.startsWith(monthKey))
//       .map((l) => {
//         const employee = db.employees.find((e) => e.id === l.employeeId)
//         return { type: 'leave', title: `${employee?.name || 'Someone'} — ${l.reason}`, date: l.startDate, endDate: l.endDate, status: l.status }
//       })

//     const deadlineEvents = db.tasks
//       .filter((t) => scopeIds.includes(t.assigneeId) && t.deadline && t.deadline.startsWith(monthKey))
//       .map((t) => {
//         const assignee = db.employees.find((e) => e.id === t.assigneeId)
//         return { type: 'deadline', title: `${t.title} (${assignee?.name || 'Unknown'})`, date: t.deadline, status: t.status }
//       })

//     return delay({ data: [...leaveEvents, ...deadlineEvents] })
//   }

//   if (url === '/messages/threads') {
//     if (!user) throw apiError(401, 'Not authenticated')
//     const contacts = contactsFor(user, db)
//     const threads = contacts.map((c) => {
//       const thread = db.messages
//         .filter((m) => (m.senderId === user.id && m.recipientId === c.id) || (m.senderId === c.id && m.recipientId === user.id))
//         .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
//       const last = thread[0]
//       const unreadCount = thread.filter((m) => m.recipientId === user.id && !m.read).length
//       return {
//         contactId: c.id,
//         contactName: c.name,
//         lastMessage: last ? last.text : null,
//         lastMessageAt: last ? last.createdAt : null,
//         unreadCount
//       }
//     })
//     return delay({ data: threads })
//   }

//   const threadMatch = url.match(/^\/messages\/(\d+)$/)
//   if (threadMatch) {
//     if (!user) throw apiError(401, 'Not authenticated')
//     const otherId = Number(threadMatch[1])
//     const thread = db.messages
//       .filter((m) => (m.senderId === user.id && m.recipientId === otherId) || (m.senderId === otherId && m.recipientId === user.id))
//       .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
//     return delay({ data: thread.map(messageResponse) })
//   }

//   throw apiError(404, `Unknown mock endpoint: ${url}`)
// }

// async function handlePost(url, body) {
//   const db = getDb()

//   if (url === '/auth/signup') {
//     if (!body.name || !body.email || !body.password) throw apiError(400, 'Name, email, and password are required')
//     if (body.password.length < 6) throw apiError(400, 'Password must be at least 6 characters')
//     if (db.employees.some((e) => e.email === body.email)) {
//       throw apiError(409, 'An account with this email already exists')
//     }

//     const employee = {
//       id: db.nextIds.employee++,
//       name: body.name,
//       email: body.email,
//       password: body.password,
//       role: 'MANAGER',
//       managerId: null,
//       leaveBalance: 18,
//       status: 'ACTIVE'
//     }
//     db.employees.push(employee)
//     setDb(db)

//     const token = encodeToken({ sub: employee.email, name: employee.name, role: employee.role, id: employee.id })
//     return delay({ data: { token } })
//   }

//   if (url === '/auth/login') {
//     const user = db.employees.find((e) => e.email === body.email)
//     if (!user) throw apiError(401, 'Invalid email or password')
//     if (user.status === 'INVITED') {
//       throw apiError(403, 'This account hasn\u2019t been activated yet — use your invite link to set a password')
//     }
//     if (user.password !== body.password) throw apiError(401, 'Invalid email or password')

//     const token = encodeToken({ sub: user.email, name: user.name, role: user.role, id: user.id })
//     return delay({ data: { token } })
//   }

//   if (url === '/auth/forgot-password') {
//     const user = db.employees.find((e) => e.email === body.email)
//     // Always respond success even if not found — don't leak which emails exist
//     if (!user || user.status === 'INVITED') {
//       return delay({ data: { message: 'If that email exists, a reset link has been sent.' } })
//     }
//     const token = issueToken(db, user.id, 'reset')
//     setDb(db)
//     // In a real app this link is emailed. Returned here only because this is a mock with no email server.
//     return delay({ data: { message: 'Reset link generated.', devResetLink: `/set-password?token=${token}&mode=reset` } })
//   }

//   if (url === '/auth/set-password') {
//     const record = consumeToken(db, body.token)
//     const employee = db.employees.find((e) => e.id === record.employeeId)
//     if (!employee) throw apiError(404, 'Account not found')
//     if (!body.password || body.password.length < 6) throw apiError(400, 'Password must be at least 6 characters')

//     employee.password = body.password
//     employee.status = 'ACTIVE'
//     setDb(db)
//     return delay({ data: { message: 'Password set. You can now sign in.' } })
//   }

//   const user = currentUser()
//   if (!user) throw apiError(401, 'Not authenticated')

//   if (url === '/tasks') {
//     if (user.role === 'EMPLOYEE') throw apiError(403, 'Only managers can assign tasks')
//     const assignee = db.employees.find((e) => e.email === body.assigneeEmail)
//     if (!assignee) throw apiError(400, 'No employee found with that email')
//     if (assignee.managerId !== user.id) throw apiError(403, 'You can only assign tasks to your own team')

//     const task = {
//       id: db.nextIds.task++,
//       title: body.title,
//       assigneeId: assignee.id,
//       assignedById: user.id,
//       status: 'TODO',
//       createdAt: new Date().toISOString(),
//       completedAt: null,
//       deadline: body.deadline || null,
//       photoDataUrl: body.photoDataUrl || null
//     }
//     db.tasks.push(task)
//     pushNotification(db, assignee.id, `You were assigned "${task.title}"`, 'task')
//     setDb(db)
//     return delay({ data: taskResponse(task, db) })
//   }

//   if (url === '/leave') {
//     if (new Date(body.endDate) < new Date(body.startDate)) {
//       throw apiError(400, 'End date cannot be before start date')
//     }
//     const leave = {
//       id: db.nextIds.leave++,
//       employeeId: user.id,
//       startDate: body.startDate,
//       endDate: body.endDate,
//       reason: body.reason,
//       status: 'PENDING'
//     }
//     db.leaveRequests.push(leave)

//     const manager = db.employees.find((e) => e.id === user.managerId)
//     if (manager) pushNotification(db, manager.id, `${user.name} applied for leave (${body.reason})`, 'leave')

//     setDb(db)
//     return delay({ data: leaveResponse(leave, db) })
//   }

//   if (url === '/employees') {
//     if (user.role !== 'MANAGER') throw apiError(403, 'Manager access required')
//     if (db.employees.some((e) => e.email === body.email)) {
//       throw apiError(409, 'An employee with this email already exists')
//     }

//     const employee = {
//       id: db.nextIds.employee++,
//       name: body.name,
//       email: body.email,
//       password: null,
//       role: 'EMPLOYEE',
//       managerId: user.id,
//       leaveBalance: 18,
//       status: 'INVITED'
//     }
//     db.employees.push(employee)

//     const token = issueToken(db, employee.id, 'invite')
//     setDb(db)

//     // In a real app this link is emailed to the new employee. Returned here for the mock UI to display/copy.
//     return delay({
//       data: {
//         ...employeeResponse(employee, db),
//         inviteLink: `/set-password?token=${token}&mode=invite`
//       }
//     })
//   }

//   if (url === '/notifications/read-all') {
//     db.notifications.forEach((n) => { if (n.userId === user.id) n.read = true })
//     setDb(db)
//     return delay({ data: { success: true } })
//   }

//   const sendMessageMatch = url.match(/^\/messages\/(\d+)$/)
//   if (sendMessageMatch) {
//     const recipientId = Number(sendMessageMatch[1])
//     const recipient = db.employees.find((e) => e.id === recipientId)
//     if (!recipient) throw apiError(404, 'Recipient not found')

//     const isAllowed = contactsFor(user, db).some((c) => c.id === recipientId)
//     if (!isAllowed) throw apiError(403, 'You can only message your manager or your own team')

//     if (!body.text?.trim() && !body.imageDataUrl) throw apiError(400, 'Message cannot be empty')

//     const message = {
//       id: db.nextIds.message++,
//       senderId: user.id,
//       recipientId,
//       text: body.text || '',
//       imageDataUrl: body.imageDataUrl || null,
//       read: false,
//       createdAt: new Date().toISOString()
//     }
//     db.messages.push(message)
//     pushNotification(db, recipientId, `New message from ${user.name}`, 'message')
//     setDb(db)
//     return delay({ data: messageResponse(message) })
//   }

//   throw apiError(404, `Unknown mock endpoint: ${url}`)
// }

// async function handlePatch(url, body) {
//   const db = getDb()
//   const user = currentUser()
//   if (!user) throw apiError(401, 'Not authenticated')

//   const taskMatch = url.match(/^\/tasks\/(\d+)$/)
//   if (taskMatch) {
//     const task = db.tasks.find((t) => t.id === Number(taskMatch[1]))
//     if (!task) throw apiError(404, 'Task not found')

//     const isOwner = task.assigneeId === user.id
//     const isManagerOfAssignee = user.role === 'MANAGER' && db.employees.find((e) => e.id === task.assigneeId)?.managerId === user.id
//     if (!isOwner && !isManagerOfAssignee) throw apiError(403, 'You can only update your own tasks')

//     task.status = body.status
//     task.completedAt = body.status === 'DONE' ? new Date().toISOString() : null
//     setDb(db)
//     return delay({ data: taskResponse(task, db) })
//   }

//   const leaveMatch = url.match(/^\/leave\/(\d+)$/)
//   if (leaveMatch) {
//     if (user.role === 'EMPLOYEE') throw apiError(403, 'Only managers can approve leave')
//     const leave = db.leaveRequests.find((l) => l.id === Number(leaveMatch[1]))
//     if (!leave) throw apiError(404, 'Leave request not found')
//     const employee = db.employees.find((e) => e.id === leave.employeeId)
//     if (!employee || employee.managerId !== user.id) throw apiError(403, 'You can only decide leave for your own team')

//     leave.status = body.status
//     if (body.status === 'APPROVED') {
//       employee.leaveBalance = Math.max(employee.leaveBalance - leaveDays(leave), 0)
//     }

//     const verb = body.status === 'APPROVED' ? 'approved' : 'rejected'
//     pushNotification(db, employee.id, `Your leave request (${leave.reason}) was ${verb}`, 'leave')

//     setDb(db)
//     return delay({ data: leaveResponse(leave, db) })
//   }

//   const notificationMatch = url.match(/^\/notifications\/(\d+)$/)
//   if (notificationMatch) {
//     const notification = db.notifications.find((n) => n.id === Number(notificationMatch[1]))
//     if (!notification || notification.userId !== user.id) throw apiError(404, 'Notification not found')
//     notification.read = body.read
//     setDb(db)
//     return delay({ data: notificationResponse(notification) })
//   }

//   if (url === '/profile') {
//     const employee = db.employees.find((e) => e.id === user.id)
//     if (body.name) employee.name = body.name
//     if (body.newPassword) {
//       if (body.currentPassword !== employee.password) throw apiError(400, 'Current password is incorrect')
//       employee.password = body.newPassword
//     }
//     setDb(db)
//     return delay({ data: employeeResponse(employee, db) })
//   }

//   const threadReadMatch = url.match(/^\/messages\/(\d+)\/read$/)
//   if (threadReadMatch) {
//     const otherId = Number(threadReadMatch[1])
//     db.messages.forEach((m) => {
//       if (m.senderId === otherId && m.recipientId === user.id) m.read = true
//     })
//     setDb(db)
//     return delay({ data: { success: true } })
//   }

//   throw apiError(404, `Unknown mock endpoint: ${url}`)
// }

// const api = {
//   get: (url) => handleGet(url),
//   post: (url, body) => handlePost(url, body),
//   patch: (url, body) => handlePatch(url, body)
// }

// export default api

import axios from "axios";

const api = axios.create({
    baseURL: "http://localhost:8080/api",
    headers: {
        "Content-Type": "application/json"
    }
});

api.interceptors.request.use(
    (config) => {

        const token = localStorage.getItem("deskhive_token");

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export default api;