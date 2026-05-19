import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useAuthStore } from '../authStore'
import { decodeJwtPayload } from '../jwt'

// ── Helpers ───────────────────────────────────────────────────────────────────

function makeJwt(payload: object): string {
  const encode = (obj: object) =>
    btoa(JSON.stringify(obj)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')
  return `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode(payload)}.fake-sig`
}

const TEST_USER = {
  sub: 'test-uuid-123',
  email: 'test@example.com',
  role: 'user' as const,
  status: 'active' as const,
}

// ── Setup ─────────────────────────────────────────────────────────────────────

beforeEach(() => {
  localStorage.clear()
  sessionStorage.clear()
  useAuthStore.setState({ accessToken: null, user: null })
})

// ── authStore: tokens stay in memory ─────────────────────────────────────────

describe('authStore — access token is in-memory only', () => {
  it('initial state has no access token and no localStorage writes', () => {
    expect(useAuthStore.getState().accessToken).toBeNull()
    expect(localStorage.length).toBe(0)
  })

  it('setAuth stores the token in memory but not in localStorage', () => {
    const token = makeJwt(TEST_USER)
    useAuthStore.getState().setAuth(token, TEST_USER)

    expect(useAuthStore.getState().accessToken).toBe(token)

    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)!
      expect(localStorage.getItem(key)).not.toContain(token)
    }
  })

  it('setAuth stores the token in memory but not in sessionStorage', () => {
    const token = makeJwt(TEST_USER)
    useAuthStore.getState().setAuth(token, TEST_USER)

    for (let i = 0; i < sessionStorage.length; i++) {
      const key = sessionStorage.key(i)!
      expect(sessionStorage.getItem(key)).not.toContain(token)
    }
  })

  it('setAccessToken stores the token in memory but not in localStorage', () => {
    const token = makeJwt(TEST_USER)
    useAuthStore.getState().setAccessToken(token)

    expect(useAuthStore.getState().accessToken).toBe(token)

    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)!
      expect(localStorage.getItem(key)).not.toContain(token)
    }
  })

  it('clearAuth sets accessToken to null and leaves non-auth localStorage data intact', () => {
    localStorage.setItem('pv-view-mode', '"grid"')

    const token = makeJwt(TEST_USER)
    useAuthStore.getState().setAuth(token, TEST_USER)
    useAuthStore.getState().clearAuth()

    expect(useAuthStore.getState().accessToken).toBeNull()
    expect(useAuthStore.getState().user).toBeNull()
    // View-mode preference must survive an auth clearance
    expect(localStorage.getItem('pv-view-mode')).toBe('"grid"')
  })

  it('user claims come from the token argument, not from localStorage', () => {
    // Seed localStorage with data that looks like user info to test it is ignored
    localStorage.setItem('user', JSON.stringify({ email: 'attacker@evil.com', role: 'admin' }))

    useAuthStore.getState().setAuth(makeJwt(TEST_USER), TEST_USER)

    expect(useAuthStore.getState().user?.email).toBe('test@example.com')
    expect(useAuthStore.getState().user?.role).toBe('user')
  })
})

// ── decodeJwtPayload ──────────────────────────────────────────────────────────

describe('decodeJwtPayload — safe client-side JWT decode', () => {
  it('decodes the payload correctly', () => {
    const payload = { sub: 'uuid-1', email: 'alice@example.com', role: 'user', status: 'active' }
    const token = makeJwt(payload)
    const decoded = decodeJwtPayload(token)

    expect(decoded.sub).toBe('uuid-1')
    expect(decoded.email).toBe('alice@example.com')
    expect(decoded.role).toBe('user')
  })

  it('does not write anything to localStorage or sessionStorage when decoding', () => {
    const token = makeJwt(TEST_USER)
    decodeJwtPayload(token)

    expect(localStorage.length).toBe(0)
    expect(sessionStorage.length).toBe(0)
  })

  it('throws on a token with fewer than two segments', () => {
    expect(() => decodeJwtPayload('not-a-jwt')).toThrow('Malformed JWT')
  })

  it('throws on an empty string', () => {
    expect(() => decodeJwtPayload('')).toThrow()
  })
})

// ── useLocalStorage: sensitive-key guard ─────────────────────────────────────

describe('useLocalStorage — sensitive key guard (dev mode)', () => {
  it('emits a console.error when called with a key containing "token"', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})

    const { renderHook } = await import('@testing-library/react')
    const { useLocalStorage } = await import('@/hooks/useLocalStorage')

    renderHook(() => useLocalStorage('access_token', null))

    expect(spy).toHaveBeenCalled()
    // The warning message must identify itself and name the offending key
    expect(spy.mock.calls[0][0] as string).toContain('[Security]')
    expect(spy.mock.calls[0][0] as string).toContain('access_token')

    spy.mockRestore()
  })

  it('does NOT emit a console.error for a non-sensitive key like "pv-view-mode"', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})

    const { renderHook } = await import('@testing-library/react')
    const { useLocalStorage } = await import('@/hooks/useLocalStorage')

    renderHook(() => useLocalStorage('pv-view-mode', 'grid'))

    expect(spy).not.toHaveBeenCalled()

    spy.mockRestore()
  })
})
