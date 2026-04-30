import MockAdapter from 'axios-mock-adapter'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { apiClient, authCallbacks } from '../apiClient'
import { useAuthStore } from '../authStore'

// Single mock adapter shared across all tests — reset between each test
const mock = new MockAdapter(apiClient)

const testUser = {
  sub: 'user-uuid-123',
  email: 'test@example.com',
  role: 'user' as const,
  status: 'active' as const,
}

beforeEach(() => {
  mock.reset()
  useAuthStore.setState({ accessToken: null, user: null })
  // Stub the auth-failure callback so tests don't attempt window.location changes
  authCallbacks.onUnauthenticated = vi.fn()
})

afterEach(() => {
  vi.restoreAllMocks()
})

// ── Request interceptor ───────────────────────────────────────────────────────

describe('request interceptor', () => {
  it('attaches Bearer token when a token is in the store', async () => {
    useAuthStore.getState().setAuth('my-access-token', testUser)
    mock.onGet('/test').reply(200, { ok: true })

    await apiClient.get('/test')

    expect(mock.history.get[0].headers?.Authorization).toBe('Bearer my-access-token')
  })

  it('sends no Authorization header when no token is stored', async () => {
    mock.onGet('/test').reply(200, { ok: true })

    await apiClient.get('/test')

    expect(mock.history.get[0].headers?.Authorization).toBeUndefined()
  })

  it('does not attach a Bearer token to the /auth/refresh request', async () => {
    useAuthStore.getState().setAuth('some-token', testUser)
    mock.onPost('/auth/refresh').reply(200, { access_token: 'fresh', token_type: 'bearer' })

    await apiClient.post('/auth/refresh', null)

    expect(mock.history.post[0].headers?.Authorization).toBeUndefined()
  })
})

// ── 401 response interceptor ──────────────────────────────────────────────────

describe('401 response interceptor', () => {
  it('calls /auth/refresh, stores the new token, and retries the original request', async () => {
    useAuthStore.getState().setAuth('expired-token', testUser)

    // First call → 401; after refresh → 200
    mock.onGet('/protected').replyOnce(401).onGet('/protected').replyOnce(200, { data: 'ok' })
    mock.onPost('/auth/refresh').replyOnce(200, { access_token: 'new-token', token_type: 'bearer' })

    const response = await apiClient.get('/protected')

    // Original request succeeded after retry
    expect(response.data).toEqual({ data: 'ok' })
    // New token stored in the auth store
    expect(useAuthStore.getState().accessToken).toBe('new-token')
    // Retried request used the new token
    expect(mock.history.get[1].headers?.Authorization).toBe('Bearer new-token')
    // Refresh endpoint was called exactly once
    expect(mock.history.post).toHaveLength(1)
    expect(mock.history.post[0].url).toBe('/auth/refresh')
  })

  it('clears auth state and calls onUnauthenticated when refresh fails', async () => {
    useAuthStore.getState().setAuth('expired-token', testUser)

    mock.onGet('/protected').replyOnce(401)
    mock.onPost('/auth/refresh').replyOnce(401)

    await expect(apiClient.get('/protected')).rejects.toThrow()

    expect(useAuthStore.getState().accessToken).toBeNull()
    expect(useAuthStore.getState().user).toBeNull()
    expect(authCallbacks.onUnauthenticated).toHaveBeenCalledOnce()
  })

  it('does not enter an infinite retry loop when /auth/refresh itself returns 401', async () => {
    // Must have a stored token so the interceptor attempts a refresh
    useAuthStore.getState().setAuth('expired-token', testUser)
    mock.onPost('/auth/refresh').reply(401)
    mock.onGet('/protected').reply(401)

    await expect(apiClient.get('/protected')).rejects.toThrow()

    // The refresh endpoint should only be hit once — no recursive refresh
    expect(mock.history.post.filter((r) => r.url === '/auth/refresh')).toHaveLength(1)
  })

  it('queues concurrent 401 requests and resolves all of them with the new token', async () => {
    useAuthStore.getState().setAuth('expired-token', testUser)

    mock.onGet('/a').replyOnce(401).onGet('/a').reply(200, { resource: 'a' })
    mock.onGet('/b').replyOnce(401).onGet('/b').reply(200, { resource: 'b' })
    mock.onPost('/auth/refresh').replyOnce(200, { access_token: 'shared-new-token', token_type: 'bearer' })

    const [resA, resB] = await Promise.all([apiClient.get('/a'), apiClient.get('/b')])

    expect(resA.data).toEqual({ resource: 'a' })
    expect(resB.data).toEqual({ resource: 'b' })
    // Refresh was only called once despite two concurrent failures
    expect(mock.history.post.filter((r) => r.url === '/auth/refresh')).toHaveLength(1)
    expect(useAuthStore.getState().accessToken).toBe('shared-new-token')
  })
})
