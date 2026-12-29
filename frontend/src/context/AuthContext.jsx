import { useCallback, useEffect, useMemo, useState } from 'react'
import { AuthContext } from './auth-context'
import {
  clearSession,
  loginUser,
  readSession,
  roleHomePath,
  saveSession,
  TOKEN_KEY,
  USER_KEY,
} from '../services/auth'

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => readSession())

  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key === null || event.key === TOKEN_KEY || event.key === USER_KEY) {
        setSession(readSession())
      }
    }

    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [])

  const login = useCallback(async (email, password) => {
    const result = await loginUser(email, password)
    saveSession(result)
    setSession({
      token: result.token,
      user: result.user,
      role: result.role,
    })
    return result
  }, [])

  const logout = useCallback(() => {
    clearSession()
    setSession(null)
  }, [])

  const value = useMemo(
    () => ({
      token: session?.token || '',
      user: session?.user || null,
      role: session?.role || '',
      isAuthenticated: Boolean(session?.token && session?.user),
      homePath: roleHomePath(session?.role),
      login,
      logout,
    }),
    [session, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
