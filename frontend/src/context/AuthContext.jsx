import React, { createContext, useContext, useEffect, useState } from "react";
import api, { clearStoredToken, getStoredToken, storeToken } from "../api/axios";

const AuthContext = createContext(null);

function decodeToken(token) {
  try {
    const base64Url = token.split(".")[1];
    if (!base64Url) return null;
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    const payload = JSON.parse(jsonPayload);
    if (payload.exp && payload.exp * 1000 < Date.now()) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export function getHomeRouteForRole(role) {
  return role === "MANAGER" ? "/hr/dashboard" : "/employee/dashboard";
}

function userFromPayload(payload) {
  return {
    id: payload.id,
    name: payload.name,
    role: payload.role,
    email: payload.sub
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = getStoredToken();
    if (token) {
      const payload = decodeToken(token);
      if (payload) {
        setUser(userFromPayload(payload));
      } else {
        clearStoredToken();
      }
    }
    setLoading(false);
  }, []);

  async function login(email, password, rememberMe = true) {
    const res = await api.post("/auth/login", { email, password });
    const { token } = res.data;
    const payload = decodeToken(token);
    if (!payload || !payload.role) {
      throw new Error("Invalid authentication token received from server.");
    }
    storeToken(token, rememberMe);
    const userData = userFromPayload(payload);
    setUser(userData);
    return userData;
  }

  async function signup(name, email, password, role = "MANAGER", managerEmail = null) {
    const payloadBody = { name, email, password, role };
    if (managerEmail && managerEmail.trim()) {
      payloadBody.managerEmail = managerEmail.trim();
    }
    const res = await api.post("/auth/signup", payloadBody);
    const { token } = res.data;
    const payload = decodeToken(token);
    if (!payload || !payload.role) {
      throw new Error("Invalid authentication token received from server.");
    }
    storeToken(token, true);
    const userData = userFromPayload(payload);
    setUser(userData);
    return userData;
  }

  function updateUserName(name) {
    setUser((prev) => (prev ? { ...prev, name } : prev));
  }

  function logout() {
    clearStoredToken();
    setUser(null);
  }

  const isHR = user?.role === "MANAGER";
  const isEmployee = user?.role === "EMPLOYEE";

  return (
    <AuthContext.Provider
      value={{
        user,
        isHR,
        isEmployee,
        login,
        signup,
        updateUserName,
        logout,
        loading
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
