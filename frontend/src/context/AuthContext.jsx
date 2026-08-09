import React, { createContext, useContext, useEffect, useState } from 'react'
import api from '../api/axios'


const AuthContext = createContext(null)

function decodeToken(token) {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]))
    return payload
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('deskhive_token')
    if (token) {
      const payload = decodeToken(token)
      if (payload) {
        setUser({ name: payload.name, role: payload.role, email: payload.sub })
      }
    }
    setLoading(false)
  }, [])

  async function login(email, password) {
    const res = await api.post('/auth/login', { email, password })
    const { token } = res.data
    localStorage.setItem('deskhive_token', token)
    const payload = decodeToken(token)
    setUser({ name: payload.name, role: payload.role, email: payload.sub })
    return payload.role
  }

  function logout() {
    localStorage.removeItem('deskhive_token')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}