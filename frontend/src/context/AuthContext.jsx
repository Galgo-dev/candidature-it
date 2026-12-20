import { useEffect, useState } from 'react'
import * as api from '../api/auth.js'
import { AuthContext } from '../hooks/useAuth.js'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  // Avec un token stocké, on attend /auth/me avant de décider si l'utilisateur est connecté.
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem('token')))

  useEffect(() => {
    const onLogout = () => setUser(null)
    window.addEventListener('auth:logout', onLogout)
    const controller = new AbortController()
    if (localStorage.getItem('token')) {
      api
        .getMe(controller.signal)
        .then(setUser)
        .catch(() => {})
        // Requête annulée (double effet de StrictMode) : la suivante décidera, sinon RequireAuth redirige trop tôt.
        .finally(() => controller.signal.aborted || setLoading(false))
    }
    return () => {
      window.removeEventListener('auth:logout', onLogout)
      controller.abort()
    }
  }, [])

  const open = ({ token, user }) => {
    localStorage.setItem('token', token)
    setUser(user)
  }
  const login = (credentials) => api.login(credentials).then(open)
  const register = (body) => api.register(body).then(open)
  const logout = () => {
    localStorage.removeItem('token')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
