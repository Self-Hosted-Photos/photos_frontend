import { create } from 'zustand'

/**
 * Decoded JWT payload shape.
 * Backend issues tokens with exactly these fields — see auth_service.py
 * _issue_access_token().
 */
export interface AuthUser {
  sub: string // user UUID
  email: string
  role: 'user' | 'admin'
  status: 'pending' | 'active' | 'suspended'
}

interface AuthState {
  /** In-memory access token — never persisted to localStorage. */
  accessToken: string | null
  /** Decoded claims from the current access token. */
  user: AuthUser | null
  /** Called on login or after a successful silent refresh. */
  setAuth: (token: string, user: AuthUser) => void
  /** Called by the refresh interceptor — updates the token only. */
  setAccessToken: (token: string) => void
  /** Called on logout or irrecoverable auth failure. */
  clearAuth: () => void
}

export const useAuthStore = create<AuthState>()((set) => ({
  accessToken: null,
  user: null,
  setAuth: (accessToken, user) => set({ accessToken, user }),
  setAccessToken: (accessToken) => set({ accessToken }),
  clearAuth: () => set({ accessToken: null, user: null }),
}))
