import axios from 'axios'
import type { AxiosError, InternalAxiosRequestConfig } from 'axios'
import { useAuthStore } from './authStore'
import { sendLog } from './logClient'

// ── Axios instance ────────────────────────────────────────────────────────────
// All app code imports from this file — never use raw axios in components.
export const apiClient = axios.create({
  baseURL: '/api/v1',
  withCredentials: true, // Required: sends httpOnly refresh cookie on every request
  headers: {
    'Content-Type': 'application/json',
  },
})

// ── Request interceptor: attach Bearer token ──────────────────────────────────
apiClient.interceptors.request.use((config) => {
  // The /auth/refresh endpoint authenticates via the httpOnly cookie only.
  // Attaching an expired Bearer token would be confusing, so we skip it.
  if (config.url === '/auth/refresh') return config

  const token = useAuthStore.getState().accessToken
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// ── Auth-failure callback (overridable for testing and router integration) ────
// Wrapped in an object so consumers can reassign .onUnauthenticated without
// hitting the ESM read-only binding restriction on exported `let` variables.
// S1-004 will set this to a React Router `navigate('/login')` call so the
// redirect stays within the SPA rather than doing a full page reload.
export const authCallbacks = {
  onUnauthenticated: () => {
    window.location.href = '/login'
  },
}

// ── Concurrent-refresh queue ──────────────────────────────────────────────────
// If multiple requests fail with 401 simultaneously, only one refresh is made.
// The others queue up and are resolved/rejected once the refresh settles.
let isRefreshing = false
let failedQueue: Array<{
  resolve: (token: string) => void
  reject: (err: unknown) => void
}> = []

function processQueue(error: unknown, token: string | null = null): void {
  failedQueue.forEach((p) => (error ? p.reject(error) : p.resolve(token!)))
  failedQueue = []
}

// ── Response interceptor: 401 → refresh → retry ───────────────────────────────
// Flow:
//   1. Any 401 response triggers a POST /auth/refresh (via the httpOnly cookie).
//   2. On success: store the new token and retry the original request.
//   3. On failure: clear auth state and call onUnauthenticated().
//
// Guards against infinite loops:
//   - originalRequest._retry prevents retrying the same request twice.
//   - The /auth/refresh URL is explicitly excluded so its own 401 is not retried.
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as InternalAxiosRequestConfig & { _retry?: boolean }

    // Log non-401 errors (4xx/5xx) to CloudWatch via the client-log endpoint.
    // 401s are excluded — they trigger the refresh flow below, not an error event.
    const status = error.response?.status
    if (status && status !== 401) {
      sendLog('error', `API ${error.config?.method?.toUpperCase()} ${error.config?.url} failed`, 'apiClient', undefined, {
        status,
        url: error.config?.url,
        method: error.config?.method,
      })
    }

    if (
      error.response?.status !== 401 ||
      original._retry ||
      original.url === '/auth/refresh' ||
      // If there is no stored token the 401 is not an expiry — it is a genuine
      // auth failure (e.g. wrong login credentials). Do not attempt a refresh.
      !useAuthStore.getState().accessToken
    ) {
      return Promise.reject(error)
    }

    // Another refresh is already in-flight — queue this request
    if (isRefreshing) {
      return new Promise<string>((resolve, reject) => {
        failedQueue.push({ resolve, reject })
      }).then((token) => {
        original.headers.Authorization = `Bearer ${token}`
        return apiClient(original)
      })
    }

    original._retry = true
    isRefreshing = true

    try {
      const { data } = await apiClient.post<{ access_token: string }>('/auth/refresh', null)
      const newToken = data.access_token

      useAuthStore.getState().setAccessToken(newToken)
      original.headers.Authorization = `Bearer ${newToken}`
      processQueue(null, newToken)

      return apiClient(original)
    } catch (refreshError) {
      processQueue(refreshError)
      useAuthStore.getState().clearAuth()
      authCallbacks.onUnauthenticated()
      return Promise.reject(refreshError)
    } finally {
      isRefreshing = false
    }
  }
)

export default apiClient
