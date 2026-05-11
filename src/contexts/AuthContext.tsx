import React, { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiClient, authCallbacks } from '@/lib/apiClient'
import { decodeJwtPayload } from '@/lib/jwt'
import { useAuthStore, type AuthUser } from '@/lib/authStore'

// ── Context shape ─────────────────────────────────────────────────────────────

interface AuthContextValue {
  /** Decoded JWT claims for the signed-in user, or null when unauthenticated. */
  user: AuthUser | null
  /**
   * True while the initial silent refresh is in flight.
   * ProtectedRoute shows a spinner and does not redirect until this is false.
   */
  isLoading: boolean
  /**
   * Store the access token and decoded user after a successful login.
   * Called by LoginPage once the API returns a token.
   */
  login: (token: string, user: AuthUser) => void
  /**
   * Revoke the refresh token on the server, clear local auth state,
   * and navigate to /login.
   */
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

// ── Provider ──────────────────────────────────────────────────────────────────

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { user, setAuth, clearAuth } = useAuthStore()
  const [isLoading, setIsLoading] = useState(true)
  const navigate = useNavigate()

  // Wire the router-aware redirect into the apiClient so 401 failures
  // use React Router instead of a hard window.location reload.
  useEffect(() => {
    authCallbacks.onUnauthenticated = () => navigate('/login', { replace: true })
  }, [navigate])

  // On mount: silently restore the session using the httpOnly refresh cookie.
  // If the cookie is absent or expired the request returns 401 and we leave
  // the user unauthenticated — ProtectedRoute will redirect them to /login.
  //
  // Uses a local `cancelled` flag (not a shared ref) so React Strict Mode's
  // double-invoke in development cannot prevent setIsLoading(false) from firing.
  useEffect(() => {
    let cancelled = false
    async function restoreSession() {
      try {
        const { data } = await apiClient.post<{ access_token: string }>('/auth/refresh', null)
        if (cancelled) return
        const decoded = decodeJwtPayload(data.access_token)
        setAuth(data.access_token, decoded)
      } catch {
        // No valid session — user must log in explicitly.
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }
    restoreSession()
    return () => { cancelled = true }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const login = useCallback(
    (token: string, decoded: AuthUser) => {
      setAuth(token, decoded)
    },
    [setAuth],
  )

  const logout = useCallback(async () => {
    try {
      // Ask the server to revoke the refresh token stored in the httpOnly cookie
      await apiClient.post('/auth/logout')
    } catch {
      // Best-effort — clear local state regardless of network outcome
    } finally {
      clearAuth()
      navigate('/login', { replace: true })
    }
  }, [clearAuth, navigate])

  const value: AuthContextValue = { user, isLoading, login, logout }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// ── Consumer hook ─────────────────────────────────────────────────────────────
// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be called inside <AuthProvider>')
  }
  return ctx
}
