import MockAdapter from 'axios-mock-adapter'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterAll, beforeEach, describe, expect, it } from 'vitest'
import { VerifyEmailPage } from '../VerifyEmailPage'
import { apiClient } from '@/lib/apiClient'

const mock = new MockAdapter(apiClient)

function renderPage(search = '?token=abc123') {
  return render(
    <MemoryRouter initialEntries={[`/verify-email${search}`]}>
      <Routes>
        <Route path="/verify-email" element={<VerifyEmailPage />} />
        <Route path="/login" element={<div>Login page</div>} />
      </Routes>
    </MemoryRouter>,
  )
}

beforeEach(() => mock.reset())
afterAll(() => mock.restore())

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('VerifyEmailPage — loading state', () => {
  it('shows a loading spinner on initial render', () => {
    // Never resolve — freeze in loading state
    mock.onGet(/\/auth\/verify-email/).reply(() => new Promise(() => {}))

    renderPage()
    expect(screen.getByTestId('verify-loading')).toBeInTheDocument()
  })
})

describe('VerifyEmailPage — valid token', () => {
  it('shows email-verified success message after a 200 response', async () => {
    mock.onGet(/\/auth\/verify-email/).replyOnce(200)

    renderPage()
    await waitFor(() => expect(screen.getByTestId('verify-success')).toBeInTheDocument())
    expect(screen.getByText('Email verified!')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to sign in' })).toBeInTheDocument()
  })
})

describe('VerifyEmailPage — invalid / expired token', () => {
  it('shows the invalid-link error when the API returns 400', async () => {
    mock.onGet(/\/auth\/verify-email/).replyOnce(400, { error: { code: 'INVALID_TOKEN' } })

    renderPage()
    await waitFor(() => expect(screen.getByTestId('verify-error')).toBeInTheDocument())
    expect(screen.getByText('Verification link is invalid or expired')).toBeInTheDocument()
    expect(screen.getByTestId('resend-button')).toBeInTheDocument()
  })

  it('shows the invalid-link error when no token is present in the URL', async () => {
    renderPage('') // no query string
    await waitFor(() => expect(screen.getByTestId('verify-error')).toBeInTheDocument())
    expect(screen.getByTestId('resend-button')).toBeInTheDocument()
  })
})

describe('VerifyEmailPage — resend verification email', () => {
  it('shows confirmation after a successful resend', async () => {
    mock.onGet(/\/auth\/verify-email/).replyOnce(400)
    mock.onPost('/auth/resend-verification').replyOnce(200)

    renderPage()
    await waitFor(() => expect(screen.getByTestId('resend-button')).toBeInTheDocument())
    await userEvent.click(screen.getByTestId('resend-button'))

    await waitFor(() => expect(screen.getByTestId('resend-success')).toBeInTheDocument())
    expect(
      screen.getByText('A new verification email has been sent. Please check your inbox.'),
    ).toBeInTheDocument()
  })

  it('shows an error message when resend fails', async () => {
    mock.onGet(/\/auth\/verify-email/).replyOnce(400)
    mock.onPost('/auth/resend-verification').replyOnce(500)

    renderPage()
    await waitFor(() => expect(screen.getByTestId('resend-button')).toBeInTheDocument())
    await userEvent.click(screen.getByTestId('resend-button'))

    await waitFor(() => expect(screen.getByTestId('resend-error')).toBeInTheDocument())
    expect(screen.getByText('Something went wrong. Please try again.')).toBeInTheDocument()
    // Resend button still visible so user can retry
    expect(screen.getByTestId('resend-button')).toBeInTheDocument()
  })

  it('disables the resend button while the request is in flight', async () => {
    mock.onGet(/\/auth\/verify-email/).replyOnce(400)
    mock.onPost('/auth/resend-verification').reply(
      () => new Promise((resolve) => setTimeout(() => resolve([200, {}]), 100)),
    )

    renderPage()
    await waitFor(() => expect(screen.getByTestId('resend-button')).toBeInTheDocument())

    const btn = screen.getByTestId('resend-button')
    await userEvent.click(btn)

    expect(btn).toBeDisabled()
    await waitFor(() => expect(screen.getByTestId('resend-success')).toBeInTheDocument())
  })
})
