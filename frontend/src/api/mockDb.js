
// const STORAGE_KEY = 'deskhive_mock_db_v4'

 

// function seedData() {
//   const employees = [
//     // Manager 1's team
//     { id: 1, name: 'Rohan Verma', email: 'manager@deskhive.com', password: 'manager123', role: 'MANAGER', managerId: null, leaveBalance: 18, status: 'ACTIVE' },
//     { id: 2, name: 'Arjun Mehta', email: 'employee@deskhive.com', password: 'employee123', role: 'EMPLOYEE', managerId: 1, leaveBalance: 15, status: 'ACTIVE' },
//     { id: 3, name: 'Neha Iyer', email: 'neha@deskhive.com', password: 'employee123', role: 'EMPLOYEE', managerId: 1, leaveBalance: 18, status: 'ACTIVE' },

//     // Manager 2's team — demonstrates that each manager only sees their own people
//     { id: 4, name: 'Sara Kapoor', email: 'manager2@deskhive.com', password: 'manager123', role: 'MANAGER', managerId: null, leaveBalance: 18, status: 'ACTIVE' },
//     { id: 5, name: 'Vikram Shah', email: 'vikram@deskhive.com', password: 'employee123', role: 'EMPLOYEE', managerId: 4, leaveBalance: 18, status: 'ACTIVE' }
//   ]

//   const tasks = [
//     { id: 1, title: 'API rate limiting', assigneeId: 2, assignedById: 1, status: 'IN_PROGRESS', createdAt: daysAgo(4), completedAt: null, deadline: futureDate(3) },
//     { id: 2, title: 'Fix login redirect bug', assigneeId: 3, assignedById: 1, status: 'TODO', createdAt: daysAgo(2), completedAt: null, deadline: futureDate(5) },
//     { id: 3, title: 'Dashboard chart polish', assigneeId: 2, assignedById: 1, status: 'DONE', createdAt: daysAgo(6), completedAt: daysAgo(1), deadline: pastDate(1) },
//     { id: 4, title: 'Onboarding flow redesign', assigneeId: 3, assignedById: 1, status: 'DONE', createdAt: daysAgo(20), completedAt: daysAgo(16), deadline: pastDate(16) },
//     { id: 5, title: 'Database index tuning', assigneeId: 2, assignedById: 1, status: 'DONE', createdAt: daysAgo(18), completedAt: daysAgo(12), deadline: pastDate(12) },
//     { id: 6, title: 'Notification service cleanup', assigneeId: 3, assignedById: 1, status: 'DONE', createdAt: daysAgo(14), completedAt: daysAgo(9), deadline: pastDate(9) },
//     { id: 7, title: 'Search relevance tuning', assigneeId: 2, assignedById: 1, status: 'DONE', createdAt: daysAgo(9), completedAt: daysAgo(3), deadline: pastDate(3) },
//     { id: 8, title: 'Mobile nav polish', assigneeId: 3, assignedById: 1, status: 'IN_PROGRESS', createdAt: daysAgo(1), completedAt: null, deadline: futureDate(7) },
//     { id: 9, title: 'Design system audit', assigneeId: 5, assignedById: 4, status: 'TODO', createdAt: daysAgo(3), completedAt: null, deadline: futureDate(10) }
//   ]

//   const leaveRequests = [
//     { id: 1, employeeId: 2, startDate: futureDate(6), endDate: futureDate(8), reason: 'sick leave', status: 'PENDING' },
//     { id: 2, employeeId: 3, startDate: pastDate(20), endDate: pastDate(18), reason: 'vacation', status: 'APPROVED' },
//     { id: 3, employeeId: 2, startDate: pastDate(35), endDate: pastDate(33), reason: 'personal', status: 'APPROVED' },
//     { id: 4, employeeId: 3, startDate: futureDate(14), endDate: futureDate(16), reason: 'vacation', status: 'PENDING' }
//   ]

//   const notifications = [
//     { id: 1, userId: 2, message: 'You were assigned "API rate limiting"', type: 'task', read: true, createdAt: daysAgo(4) },
//     { id: 2, userId: 3, message: 'You were assigned "Fix login redirect bug"', type: 'task', read: false, createdAt: daysAgo(2) },
//     { id: 3, userId: 3, message: 'You were assigned "Mobile nav polish"', type: 'task', read: false, createdAt: daysAgo(1) },
//     { id: 4, userId: 3, message: 'Your leave request (vacation) was approved', type: 'leave', read: true, createdAt: daysAgo(19) },
//     { id: 5, userId: 1, message: 'Arjun Mehta applied for leave (sick leave)', type: 'leave', read: false, createdAt: daysAgo(1) },
//     { id: 6, userId: 1, message: 'Neha Iyer applied for leave (vacation)', type: 'leave', read: false, createdAt: daysAgo(0) }
//   ]

//   // Auth tokens power invite-to-activate and forgot-password flows.
//   // type: 'invite' (new account, no password yet) | 'reset' (existing account)
//   const authTokens = []

//   const messages = [
//     { id: 1, senderId: 1, recipientId: 2, text: 'Hey Arjun, how\u2019s the rate limiting task going?', read: true, createdAt: daysAgo(3) },
//     { id: 2, senderId: 2, recipientId: 1, text: 'Going well, should be done by tomorrow.', read: true, createdAt: daysAgo(3) },
//     { id: 3, senderId: 1, recipientId: 3, text: 'Welcome to the team, Neha!', read: false, createdAt: daysAgo(1) }
//   ]

//   return {
//     employees,
//     tasks,
//     leaveRequests,
//     notifications,
//     authTokens,
//     messages,
//     nextIds: { employee: 6, task: 10, leave: 5, notification: 7, message: 4 }
//   }
// }

// function daysAgo(n) {
//   const d = new Date()
//   d.setDate(d.getDate() - n)
//   return d.toISOString()
// }

// function futureDate(n) {
//   const d = new Date()
//   d.setDate(d.getDate() + n)
//   return d.toISOString().split('T')[0]
// }

// function pastDate(n) {
//   const d = new Date()
//   d.setDate(d.getDate() - n)
//   return d.toISOString().split('T')[0]
// }

// function load() {
//   try {
//     const raw = localStorage.getItem(STORAGE_KEY)
//     if (raw) return JSON.parse(raw)
//   } catch {
//     // fall through to reseed
//   }
//   const fresh = seedData()
//   save(fresh)
//   return fresh
// }

// function save(db) {
//   localStorage.setItem(STORAGE_KEY, JSON.stringify(db))
// }

// export function getDb() {
//   return load()
// }

// export function setDb(db) {
//   save(db)
// }

// export function resetDb() {
//   const fresh = seedData()
//   save(fresh)
//   return fresh
// }
