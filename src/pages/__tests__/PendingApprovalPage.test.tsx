import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { PendingApprovalPage } from '../PendingApprovalPage'

// ── Mocks ─────────────────────────────────────────────────────────────────────

const mockLogout = vi.fn()

vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({ logout: mockLogout, login: vi.fn(), user: null, isLoading: false }),
}))

function renderPage() {
  return render(
    <MemoryRouter>
      <PendingApprovalPage />
    </MemoryRouter>,
  )
}

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('PendingApprovalPage — rendering', () => {
  it('renders the pending approval heading and explanation', () => {
    renderPage()
    expect(screen.getByTestId('pending-heading')).toBeInTheDocument()
    expect(screen.getByText('Account pending approval')).toBeInTheDocument()
    expect(
      screen.getByText(/An admin will review and activate your account/),
    ).toBeInTheDocument()
  })

  it('renders a Sign out button', () => {
    renderPage()
    expect(screen.getByTestId('signout-button')).toBeInTheDocument()
  })
})

describe('PendingApprovalPage — sign out', () => {
  it('calls logout() when the Sign out button is clicked', async () => {
    renderPage()
    await userEvent.click(screen.getByTestId('signout-button'))
    expect(mockLogout).toHaveBeenCalledOnce()
  })
})
