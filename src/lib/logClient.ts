import { useAuthStore } from './authStore'

interface LogPayload {
  level: 'debug' | 'info' | 'warn' | 'error'
  message: string
  path: string
  component: string
  error_stack?: string
  metadata?: Record<string, unknown>
}

/**
 * Fire-and-forget structured log to the backend.
 * Silently drops the entry when no access token is present (pre-login).
 * Never throws — the logger must not cause the app to break.
 */
export function sendLog(
  level: LogPayload['level'],
  message: string,
  component: string,
  errorStack?: string,
  metadata?: Record<string, unknown>,
): void {
  const token = useAuthStore.getState().accessToken
  if (!token) return

  const payload: LogPayload = {
    level,
    message: message.slice(0, 500),
    path: window.location.pathname.slice(0, 200),
    component: component.slice(0, 100),
    ...(errorStack ? { error_stack: errorStack.slice(0, 2000) } : {}),
    ...(metadata ? { metadata } : {}),
  }

  const body = JSON.stringify(payload)
  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  }

  // sendBeacon survives page unload; fall back to fetch for unsupported browsers.
  if (navigator.sendBeacon) {
    const blob = new Blob([body], { type: 'application/json' })
    // sendBeacon cannot set custom headers — fall back to fetch when auth is required.
    // (sendBeacon is kept only for unload scenarios where fetch may be cancelled.)
    fetch('/api/v1/client-logs', { method: 'POST', headers, body, keepalive: true }).catch(
      () => {},
    )
  } else {
    fetch('/api/v1/client-logs', { method: 'POST', headers, body }).catch(() => {})
  }
}
