import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import type { AuthUser } from '../types'
import { api } from '../services/api'

interface AuthContextType {
  user: AuthUser | null
  token: string | null
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  loading: boolean
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const t = localStorage.getItem('access_token')
    const u = localStorage.getItem('user')
    if (t && u) {
      setToken(t)
      setUser(JSON.parse(u) as AuthUser)
    }
    setLoading(false)
  }, [])

  async function login(email: string, password: string) {
    const { session, user: u } = await api.auth.login(email, password)
    const authUser: AuthUser = {
      id: u.id,
      email: u.email,
      nombre: u.user_metadata.nombre ?? email,
      rol: u.user_metadata.rol,
    }
    localStorage.setItem('access_token', session.access_token)
    localStorage.setItem('user', JSON.stringify(authUser))
    setToken(session.access_token)
    setUser(authUser)
  }

  function logout() {
    localStorage.removeItem('access_token')
    localStorage.removeItem('user')
    setToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, token, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be inside AuthProvider')
  return ctx
}
