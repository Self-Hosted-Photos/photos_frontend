import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ProtectedRoute } from '../ProtectedRoute'
import { useAuth } from '@/contexts/AuthContext'
import type { AuthUser } from '@/lib/authStore'

// Mock the entire AuthContext module so ProtectedRoute can be tested in
// isolation without rendering AuthProvider (which calls /auth/refresh on mount).
vi.mock('@/contexts/AuthContext', () => ({
  useAuth: vi.fn(),
}))

const mockUseAuth = vi.mocked(useAuth)

const activeUser: AuthUser = {
  sub: 'user-uuid-1',
  email: 'alice@example.com',
  role: 'user',
  status: 'active',
}

const pendingUser: AuthUser = {
  sub: 'user-uuid-2',
  email: 'bob@example.com',
  role: 'user',
  status: 'pending',
}

/** Render a minimal route tree with ProtectedRoute wrapping /library */
function renderRoutes(initialPath: string) {
  render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Routes>
        <Route path="/login" element={<div>Login page</div>} />
        <Route path="/pending-approval" element={<div>Pending approval page</div>} />
        <Route element={<ProtectedRoute />}>
          <Route path="/library" element={<div>Library page</div>} />
          <Route path="/albums" element={<div>Albums page</div>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  )
}

beforeEach(() => {
  vi.resetAllMocks()
})

describe('ProtectedRoute', () => {
  it('renders a loading spinner while auth state is being determined', () => {
    mockUseAuth.mockReturnValue({ user: null, isLoading: true, login: vi.fn(), logout: vi.fn() })
    renderRoutes('/library')
    expect(screen.getByLabelText('Loading')).toBeInTheDocument()
  })

  it('redirects to /login when the user is not authenticated', () => {
    mockUseAuth.mockReturnValue({ user: null, isLoading: false, login: vi.fn(), logout: vi.fn() })
    renderRoutes('/library')
    expect(screen.getByText('Login page')).toBeInTheDocument()
  })

  it('redirects to /pending-approval when user status is pending', () => {
    mockUseAuth.mockReturnValue({
      user: pendingUser,
      isLoading: false,
      login: vi.fn(),
      logout: vi.fn(),
    })
    renderRoutes('/library')
    expect(screen.getByText('Pending approval page')).toBeInTheDocument()
  })

  it('renders the protected content when the user is active', () => {
    mockUseAuth.mockReturnValue({
      user: activeUser,
      isLoading: false,
      login: vi.fn(),
      logout: vi.fn(),
    })
    renderRoutes('/library')
    expect(screen.getByText('Library page')).toBeInTheDocument()
  })

  it('protects all nested routes — /albums also requires auth', () => {
    mockUseAuth.mockReturnValue({ user: null, isLoading: false, login: vi.fn(), logout: vi.fn() })
    renderRoutes('/albums')
    expect(screen.getByText('Login page')).toBeInTheDocument()
  })
})
