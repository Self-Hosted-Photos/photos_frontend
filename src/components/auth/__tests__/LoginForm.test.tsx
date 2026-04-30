import MockAdapter from 'axios-mock-adapter'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { LoginForm } from '../LoginForm'
import { apiClient } from '@/lib/apiClient'
import { useAuthStore } from '@/lib/authStore'

// ── Mocks ─────────────────────────────────────────────────────────────────────

vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({ login: mockLogin, logout: vi.fn(), user: null, isLoading: false }),
}))

const mockLogin = vi.fn()
const mock = new MockAdapter(apiClient)

// Minimal JWT with a known payload for login success tests
function makeToken(payload: object) {
  const enc = (o: object) =>
    btoa(JSON.stringify(o)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')
  return `${enc({ alg: 'HS256' })}.${enc(payload)}.sig`
}

const validToken = makeToken({
  sub: 'user-1',
  email: 'alice@example.com',
  role: 'user',
  status: 'active',
})

// ── Setup ─────────────────────────────────────────────────────────────────────

function renderForm() {
  return render(
    <MemoryRouter initialEntries={['/login']}>
      <Routes>
        <Route path="/login" element={<LoginForm />} />
        <Route path="/library" element={<div>Library page</div>} />
        <Route path="/pending-approval" element={<div>Pending page</div>} />
      </Routes>
    </MemoryRouter>,
  )
}

beforeEach(() => {
  mock.reset()
  mockLogin.mockReset()
  useAuthStore.setState({ accessToken: null, user: null })
})

afterAll(() => mock.restore())

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('LoginForm — rendering', () => {
  it('renders email and password fields with a submit button', () => {
    renderForm()
    expect(screen.getByLabelText('Email')).toBeInTheDocument()
    expect(screen.getByLabelText('Password')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeInTheDocument()
  })
})

describe('LoginForm — client-side validation', () => {
  it('shows "Email is required" when the form is submitted empty', async () => {
    renderForm()
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(await screen.findByText('Email is required')).toBeInTheDocument()
  })

  it('shows "Enter a valid email address" for a malformed email', async () => {
    renderForm()
    await userEvent.type(screen.getByLabelText('Email'), 'not-an-email')
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(await screen.findByText('Enter a valid email address')).toBeInTheDocument()
  })

  it('shows "Password is required" when only the email is filled', async () => {
    renderForm()
    await userEvent.type(screen.getByLabelText('Email'), 'alice@example.com')
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(await screen.findByText('Password is required')).toBeInTheDocument()
  })
})

describe('LoginForm — successful login', () => {
  it('calls login() with the decoded token and navigates to /library', async () => {
    mock.onPost('/auth/login').replyOnce(200, { access_token: validToken, token_type: 'bearer' })

    renderForm()
    await userEvent.type(screen.getByLabelText('Email'), 'alice@example.com')
    await userEvent.type(screen.getByLabelText('Password'), 'password123')
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }))

    await waitFor(() => expect(screen.getByText('Library page')).toBeInTheDocument())
    expect(mockLogin).toHaveBeenCalledOnce()
    expect(mockLogin).toHaveBeenCalledWith(
      validToken,
      expect.objectContaining({ email: 'alice@example.com', role: 'user' }),
    )
  })
})

describe('LoginForm — server errors', () => {
  it('shows "Invalid email or password" on a 401 response', async () => {
    mock
      .onPost('/auth/login')
      .replyOnce(401, { error: { code: 'UNAUTHORIZED', message: 'Invalid email or password' } })

    renderForm()
    await userEvent.type(screen.getByLabelText('Email'), 'alice@example.com')
    await userEvent.type(screen.getByLabelText('Password'), 'wrongpassword')
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(await screen.findByText('Invalid email or password')).toBeInTheDocument()
    expect(mockLogin).not.toHaveBeenCalled()
  })

  it('navigates to /pending-approval on a 403 ACCOUNT_PENDING response', async () => {
    mock
      .onPost('/auth/login')
      .replyOnce(403, { error: { code: 'ACCOUNT_PENDING', message: 'Account is awaiting admin approval' } })

    renderForm()
    await userEvent.type(screen.getByLabelText('Email'), 'pending@example.com')
    await userEvent.type(screen.getByLabelText('Password'), 'password123')
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }))

    await waitFor(() => expect(screen.getByText('Pending page')).toBeInTheDocument())
    expect(mockLogin).not.toHaveBeenCalled()
  })
})

describe('LoginForm — loading state', () => {
  it('disables the submit button while the request is in flight', async () => {
    // Delay the response so we can observe the loading state
    mock.onPost('/auth/login').reply(() => new Promise((resolve) => setTimeout(() => resolve([200, { access_token: validToken }]), 100)))

    renderForm()
    await userEvent.type(screen.getByLabelText('Email'), 'alice@example.com')
    await userEvent.type(screen.getByLabelText('Password'), 'password123')

    const btn = screen.getByRole('button', { name: 'Sign in' })
    await userEvent.click(btn)

    // Button should be disabled immediately after click
    expect(btn).toBeDisabled()

    // Wait for completion
    await waitFor(() => screen.getByText('Library page'))
  })
})
