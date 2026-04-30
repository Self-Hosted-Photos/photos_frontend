import MockAdapter from 'axios-mock-adapter'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterAll, beforeEach, describe, expect, it } from 'vitest'
import { RegisterForm } from '../RegisterForm'
import { apiClient } from '@/lib/apiClient'

// ── Setup ─────────────────────────────────────────────────────────────────────

const mock = new MockAdapter(apiClient)

function renderForm() {
  return render(
    <MemoryRouter>
      <RegisterForm />
    </MemoryRouter>,
  )
}

/** Fill every field of the form with valid data */
async function fillValidForm() {
  await userEvent.type(screen.getByLabelText('Full name'), 'Alice Smith')
  await userEvent.type(screen.getByLabelText('Email'), 'alice@example.com')
  await userEvent.type(screen.getByLabelText('Confirm email'), 'alice@example.com')
  await userEvent.type(screen.getByLabelText('Password'), 'securepass1')
  await userEvent.type(screen.getByLabelText('Confirm password'), 'securepass1')
}

beforeEach(() => mock.reset())
afterAll(() => mock.restore())

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('RegisterForm — rendering', () => {
  it('renders all five fields and a submit button', () => {
    renderForm()
    expect(screen.getByLabelText('Full name')).toBeInTheDocument()
    expect(screen.getByLabelText('Email')).toBeInTheDocument()
    expect(screen.getByLabelText('Confirm email')).toBeInTheDocument()
    expect(screen.getByLabelText('Password')).toBeInTheDocument()
    expect(screen.getByLabelText('Confirm password')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Create account' })).toBeInTheDocument()
  })
})

describe('RegisterForm — client-side validation', () => {
  it('shows required-field errors when the form is submitted empty', async () => {
    renderForm()
    await userEvent.click(screen.getByRole('button', { name: 'Create account' }))

    expect(await screen.findByText('Full name is required')).toBeInTheDocument()
    expect(screen.getByText('Email is required')).toBeInTheDocument()
    expect(screen.getByText('Please confirm your email')).toBeInTheDocument()
    expect(screen.getByText('Password is required')).toBeInTheDocument()
    expect(screen.getByText('Please confirm your password')).toBeInTheDocument()
  })

  it('shows "Enter a valid email address" for a malformed email', async () => {
    renderForm()
    await userEvent.type(screen.getByLabelText('Email'), 'not-an-email')
    await userEvent.click(screen.getByRole('button', { name: 'Create account' }))
    expect(await screen.findByText('Enter a valid email address')).toBeInTheDocument()
  })

  it('shows "Email addresses do not match" when emails differ', async () => {
    renderForm()
    await userEvent.type(screen.getByLabelText('Email'), 'alice@example.com')
    await userEvent.type(screen.getByLabelText('Confirm email'), 'different@example.com')
    await userEvent.click(screen.getByRole('button', { name: 'Create account' }))
    expect(await screen.findByText('Email addresses do not match')).toBeInTheDocument()
  })

  it('shows "Password must be at least 8 characters" for a short password', async () => {
    renderForm()
    await userEvent.type(screen.getByLabelText('Password'), 'short')
    await userEvent.click(screen.getByRole('button', { name: 'Create account' }))
    expect(await screen.findByText('Password must be at least 8 characters')).toBeInTheDocument()
  })

  it('shows "Passwords do not match" when confirmation differs', async () => {
    renderForm()
    await userEvent.type(screen.getByLabelText('Password'), 'securepass1')
    await userEvent.type(screen.getByLabelText('Confirm password'), 'differentpass')
    await userEvent.click(screen.getByRole('button', { name: 'Create account' }))
    expect(await screen.findByText('Passwords do not match')).toBeInTheDocument()
  })
})

describe('RegisterForm — successful registration', () => {
  it('shows the email confirmation message after a 201 response', async () => {
    mock.onPost('/auth/register').replyOnce(201)

    renderForm()
    await fillValidForm()
    await userEvent.click(screen.getByRole('button', { name: 'Create account' }))

    await waitFor(() =>
      expect(screen.getByTestId('register-success')).toBeInTheDocument(),
    )
    expect(screen.getByText('Check your email')).toBeInTheDocument()
  })
})

describe('RegisterForm — server errors', () => {
  it('shows "An account with this email already exists" on a 409 CONFLICT', async () => {
    mock
      .onPost('/auth/register')
      .replyOnce(409, { error: { code: 'CONFLICT', message: 'Already exists' } })

    renderForm()
    await fillValidForm()
    await userEvent.click(screen.getByRole('button', { name: 'Create account' }))

    expect(
      await screen.findByText('An account with this email already exists'),
    ).toBeInTheDocument()
  })

  it('shows a generic error message for unexpected server errors', async () => {
    mock.onPost('/auth/register').replyOnce(500)

    renderForm()
    await fillValidForm()
    await userEvent.click(screen.getByRole('button', { name: 'Create account' }))

    expect(
      await screen.findByText('Something went wrong. Please try again.'),
    ).toBeInTheDocument()
  })
})

describe('RegisterForm — loading state', () => {
  it('disables the submit button while the request is in flight', async () => {
    mock
      .onPost('/auth/register')
      .reply(() => new Promise((resolve) => setTimeout(() => resolve([201, {}]), 100)))

    renderForm()
    await fillValidForm()

    const btn = screen.getByRole('button', { name: 'Create account' })
    await userEvent.click(btn)

    expect(btn).toBeDisabled()
    await waitFor(() => expect(screen.getByTestId('register-success')).toBeInTheDocument())
  })
})
