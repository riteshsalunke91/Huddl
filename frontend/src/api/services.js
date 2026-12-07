import api from "./axios";

export function extractErrorMessage(err, fallback = "Something went wrong. Please try again.") {
  const data = err?.response?.data;
  if (!data) {
    if (err?.code === "ERR_NETWORK") {
      return "Unable to reach the server. Please verify your connection and backend service.";
    }
    return fallback;
  }
  if (typeof data === "string") return data;
  if (data.errors && typeof data.errors === "object") {
    const firstFieldMsg = Object.values(data.errors)[0];
    if (firstFieldMsg) return String(firstFieldMsg);
  }
  return data.message || data.error || fallback;
}

export const authService = {
  login: (credentials) => api.post("/auth/login", credentials),
  signup: (userData) => api.post("/auth/signup", userData),
  forgotPassword: (data) => api.post("/auth/forgot-password", data),
  setPassword: (data) => api.post("/auth/set-password", data)
};

export const dashboardService = {
  getSummary: () => api.get("/dashboard/summary")
};

export const taskService = {
  list: () => api.get("/tasks"),
  create: (taskData) => api.post("/tasks", taskData),
  updateStatus: (id, statusData) => api.patch(`/tasks/${id}`, statusData)
};

export const employeeService = {
  listMyTeam: () => api.get("/employees"),
  invite: (employeeData) => api.post("/employees", employeeData)
};

export const leaveService = {
  list: () => api.get("/leave"),
  getBalance: () => api.get("/leave/balance"),
  apply: (leaveData) => api.post("/leave", leaveData),
  decide: (id, decision) => api.patch(`/leave/${id}`, decision)
};

export const calendarService = {
  getEvents: (monthKey) => api.get(`/calendar/events?month=${monthKey}`)
};

export const analyticsService = {
  getSummary: () => api.get("/analytics/summary")
};

export const messageService = {
  listThreads: () => api.get("/messages/threads"),
  getThread: (contactId) => api.get(`/messages/${contactId}`),
  send: (contactId, messageData) => api.post(`/messages/${contactId}`, messageData),
  markThreadRead: (contactId) => api.patch(`/messages/${contactId}/read`)
};

export const notificationService = {
  list: () => api.get("/notifications"),
  updateRead: (id, readData) => api.patch(`/notifications/${id}`, readData),
  markAllRead: () => api.post("/notifications/read-all")
};

export const profileService = {
  getProfile: () => api.get("/profile"),
  updateProfile: (profileData) => api.patch("/profile", profileData),
  changePassword: (passwordData) => api.patch("/profile/password", passwordData)
};
