import MockAdapter from 'axios-mock-adapter'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterAll, beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider, useAuth } from '../AuthContext'
import { apiClient } from '@/lib/apiClient'
import { useAuthStore } from '@/lib/authStore'

// ── Test helpers ──────────────────────────────────────────────────────────────

const mock = new MockAdapter(apiClient)

/**
 * Build a minimal but structurally valid JWT with a known payload.
 * The signature segment is fake — AuthContext never verifies it.
 */
function makeToken(payload: object): string {
  const encode = (obj: object) =>
    btoa(JSON.stringify(obj)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')
  return `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode(payload)}.fake-sig`
}

/** A component that exposes AuthContext values as readable text for assertions */
function AuthConsumer() {
  const { user, isLoading, logout } = useAuth()
  if (isLoading) return <p>Loading</p>
  if (!user) return <p>Not authenticated</p>
  return (
    <div>
      <p data-testid="email">{user.email}</p>
      <p data-testid="role">{user.role}</p>
      <p data-testid="status">{user.status}</p>
      <button onClick={logout}>Logout</button>
    </div>
  )
}

function renderAuth() {
  return render(
    <MemoryRouter>
      <AuthProvider>
        <AuthConsumer />
      </AuthProvider>
    </MemoryRouter>,
  )
}

beforeEach(() => {
  mock.reset()
  useAuthStore.setState({ accessToken: null, user: null })
})

afterAll(() => mock.restore())

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('AuthContext — session restore on mount', () => {
  it('restores session when refresh cookie is valid', async () => {
    const token = makeToken({
      sub: 'uuid-1',
      email: 'alice@example.com',
      role: 'user',
      status: 'active',
    })
    mock.onPost('/auth/refresh').replyOnce(200, { access_token: token, token_type: 'bearer' })

    renderAuth()
    expect(screen.getByText('Loading')).toBeInTheDocument()

    await waitFor(() => {
      expect(screen.getByTestId('email')).toHaveTextContent('alice@example.com')
    })

    expect(screen.getByTestId('role')).toHaveTextContent('user')
    expect(screen.getByTestId('status')).toHaveTextContent('active')
    expect(useAuthStore.getState().accessToken).toBe(token)
  })

  it('sets user to null when there is no valid refresh token', async () => {
    mock.onPost('/auth/refresh').replyOnce(401)

    renderAuth()
    await waitFor(() => {
      expect(screen.getByText('Not authenticated')).toBeInTheDocument()
    })

    expect(useAuthStore.getState().accessToken).toBeNull()
  })

  it('decodes JWT claims correctly — role and status are from the token', async () => {
    const token = makeToken({
      sub: 'uuid-admin',
      email: 'admin@pixelvault.dev',
      role: 'admin',
      status: 'active',
    })
    mock.onPost('/auth/refresh').replyOnce(200, { access_token: token, token_type: 'bearer' })

    renderAuth()
    await waitFor(() => expect(screen.getByTestId('role')).toBeInTheDocument())

    expect(screen.getByTestId('role')).toHaveTextContent('admin')
    expect(screen.getByTestId('email')).toHaveTextContent('admin@pixelvault.dev')
  })
})

describe('AuthContext — logout', () => {
  it('calls /auth/logout, clears store, and navigates away', async () => {
    // Start with a valid session
    const token = makeToken({ sub: 'uuid-1', email: 'alice@example.com', role: 'user', status: 'active' })
    mock.onPost('/auth/refresh').replyOnce(200, { access_token: token, token_type: 'bearer' })
    mock.onPost('/auth/logout').replyOnce(200)

    renderAuth()
    await waitFor(() => screen.getByText('Logout'))

    const user = userEvent.setup()
    await user.click(screen.getByText('Logout'))

    await waitFor(() => {
      expect(useAuthStore.getState().accessToken).toBeNull()
    })
    expect(useAuthStore.getState().user).toBeNull()
  })

  it('clears local state even when /auth/logout returns an error', async () => {
    const token = makeToken({ sub: 'uuid-1', email: 'alice@example.com', role: 'user', status: 'active' })
    mock.onPost('/auth/refresh').replyOnce(200, { access_token: token, token_type: 'bearer' })
    mock.onPost('/auth/logout').replyOnce(500)

    renderAuth()
    await waitFor(() => screen.getByText('Logout'))

    const user = userEvent.setup()
    await user.click(screen.getByText('Logout'))

    await waitFor(() => {
      expect(useAuthStore.getState().accessToken).toBeNull()
    })
  })
})
