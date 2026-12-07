import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import { getHomeRouteForRole, useAuth } from "./context/AuthContext.jsx";

// Public & Auth Pages
import Landing from "./pages/Landing.jsx";
import Login from "./pages/Login.jsx";
import Signup from "./pages/Signup.jsx";
import ForgotPassword from "./pages/ForgotPassword.jsx";
import SetPassword from "./pages/SetPassword.jsx";
import NotFound from "./pages/NotFound.jsx";

// HR Portal Pages (Role: MANAGER)
import HrDashboard from "./pages/hr/HrDashboard.jsx";
import HrEmployees from "./pages/hr/HrEmployees.jsx";
import HrDepartments from "./pages/hr/HrDepartments.jsx";
import HrLeave from "./pages/hr/HrLeave.jsx";
import HrReports from "./pages/hr/HrReports.jsx";

// Employee Portal Pages (Role: EMPLOYEE)
import EmployeeDashboard from "./pages/employee/EmployeeDashboard.jsx";
import EmployeeProfile from "./pages/employee/EmployeeProfile.jsx";
import EmployeeLeave from "./pages/employee/EmployeeLeave.jsx";

// Shared Role-Aware Pages
import TaskWorkspace from "./pages/shared/TaskWorkspace.jsx";
import Messages from "./pages/shared/Messages.jsx";
import Announcements from "./pages/shared/Announcements.jsx";
import CalendarView from "./pages/shared/CalendarView.jsx";
import Settings from "./pages/shared/Settings.jsx";

function RoleRedirect({ hrPath, employeePath }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  const dest = user.role === "MANAGER" ? hrPath : employeePath;
  return <Navigate to={dest} replace />;
}

function DashboardRedirect() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={getHomeRouteForRole(user.role)} replace />;
}

export default function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/set-password" element={<SetPassword />} />

      {/* HR / Manager Protected Routes */}
      <Route
        path="/hr/dashboard"
        element={
          <ProtectedRoute roles={["MANAGER"]}>
            <HrDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/hr/employees"
        element={
          <ProtectedRoute roles={["MANAGER"]}>
            <HrEmployees />
          </ProtectedRoute>
        }
      />
      <Route
        path="/hr/departments"
        element={
          <ProtectedRoute roles={["MANAGER"]}>
            <HrDepartments />
          </ProtectedRoute>
        }
      />
      <Route
        path="/hr/tasks"
        element={
          <ProtectedRoute roles={["MANAGER"]}>
            <TaskWorkspace />
          </ProtectedRoute>
        }
      />
      <Route
        path="/hr/messages"
        element={
          <ProtectedRoute roles={["MANAGER"]}>
            <Messages />
          </ProtectedRoute>
        }
      />
      <Route
        path="/hr/announcements"
        element={
          <ProtectedRoute roles={["MANAGER"]}>
            <Announcements />
          </ProtectedRoute>
        }
      />
      <Route
        path="/hr/leave"
        element={
          <ProtectedRoute roles={["MANAGER"]}>
            <HrLeave />
          </ProtectedRoute>
        }
      />
      <Route
        path="/hr/reports"
        element={
          <ProtectedRoute roles={["MANAGER"]}>
            <HrReports />
          </ProtectedRoute>
        }
      />
      <Route
        path="/hr/calendar"
        element={
          <ProtectedRoute roles={["MANAGER"]}>
            <CalendarView />
          </ProtectedRoute>
        }
      />
      <Route
        path="/hr/settings"
        element={
          <ProtectedRoute roles={["MANAGER"]}>
            <Settings />
          </ProtectedRoute>
        }
      />

      {/* Employee Protected Routes */}
      <Route
        path="/employee/dashboard"
        element={
          <ProtectedRoute roles={["EMPLOYEE"]}>
            <EmployeeDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/employee/tasks"
        element={
          <ProtectedRoute roles={["EMPLOYEE"]}>
            <TaskWorkspace />
          </ProtectedRoute>
        }
      />
      <Route
        path="/employee/messages"
        element={
          <ProtectedRoute roles={["EMPLOYEE"]}>
            <Messages />
          </ProtectedRoute>
        }
      />
      <Route
        path="/employee/announcements"
        element={
          <ProtectedRoute roles={["EMPLOYEE"]}>
            <Announcements />
          </ProtectedRoute>
        }
      />
      <Route
        path="/employee/profile"
        element={
          <ProtectedRoute roles={["EMPLOYEE"]}>
            <EmployeeProfile />
          </ProtectedRoute>
        }
      />
      <Route
        path="/employee/leave"
        element={
          <ProtectedRoute roles={["EMPLOYEE"]}>
            <EmployeeLeave />
          </ProtectedRoute>
        }
      />
      <Route
        path="/employee/calendar"
        element={
          <ProtectedRoute roles={["EMPLOYEE"]}>
            <CalendarView />
          </ProtectedRoute>
        }
      />
      <Route
        path="/employee/settings"
        element={
          <ProtectedRoute roles={["EMPLOYEE"]}>
            <Settings />
          </ProtectedRoute>
        }
      />

      {/* Backward-Compatible Role-Aware Redirects */}
      <Route path="/dashboard" element={<DashboardRedirect />} />
      <Route
        path="/tasks"
        element={<RoleRedirect hrPath="/hr/tasks" employeePath="/employee/tasks" />}
      />
      <Route
        path="/leave"
        element={<RoleRedirect hrPath="/hr/leave" employeePath="/employee/leave" />}
      />
      <Route
        path="/chat"
        element={<RoleRedirect hrPath="/hr/messages" employeePath="/employee/messages" />}
      />
      <Route
        path="/calendar"
        element={<RoleRedirect hrPath="/hr/calendar" employeePath="/employee/calendar" />}
      />
      <Route
        path="/profile"
        element={<RoleRedirect hrPath="/hr/settings" employeePath="/employee/profile" />}
      />
      <Route
        path="/employees"
        element={
          <ProtectedRoute roles={["MANAGER"]}>
            <Navigate to="/hr/employees" replace />
          </ProtectedRoute>
        }
      />
      <Route
        path="/analytics"
        element={
          <ProtectedRoute roles={["MANAGER"]}>
            <Navigate to="/hr/reports" replace />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
