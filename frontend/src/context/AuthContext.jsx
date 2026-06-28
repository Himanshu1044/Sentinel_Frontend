import { createContext, useContext, useState, useEffect } from 'react'
import { authAPI } from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('sentinel_user')
    return saved ? JSON.parse(saved) : null
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('sentinel_token')
    if (token) {
      authAPI.me()
        .then((res) => {
          setUser(res.data.user)
          localStorage.setItem('sentinel_user', JSON.stringify(res.data.user))
        })
        .catch(() => {
          localStorage.removeItem('sentinel_token')
          localStorage.removeItem('sentinel_user')
          setUser(null)
        })
        .finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [])

  const login = async (email, password) => {
    const res = await authAPI.login({ email, password })
    const { token } = res.data
    localStorage.setItem('sentinel_token', token)
    const meRes = await authAPI.me()
    const userData = meRes.data.user
    localStorage.setItem('sentinel_user', JSON.stringify(userData))
    setUser(userData)
    return userData
  }

  const register = async (name, email, password) => {
    await authAPI.register({ name, email, password })
  }

  const logout = () => {
    localStorage.removeItem('sentinel_token')
    localStorage.removeItem('sentinel_user')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
