import axios from 'axios'
import { useState } from 'react'
import { apiClient } from '@/lib/apiClient'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'

interface FormErrors {
  fullName?: string
  email?: string
  confirmEmail?: string
  password?: string
  confirmPassword?: string
  form?: string
}

function validate(
  fullName: string,
  email: string,
  confirmEmail: string,
  password: string,
  confirmPassword: string,
): FormErrors {
  const errors: FormErrors = {}

  if (!fullName.trim()) {
    errors.fullName = 'Full name is required'
  }

  if (!email.trim()) {
    errors.email = 'Email is required'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Enter a valid email address'
  }

  if (!confirmEmail.trim()) {
    errors.confirmEmail = 'Please confirm your email'
  } else if (email.toLowerCase() !== confirmEmail.toLowerCase()) {
    errors.confirmEmail = 'Email addresses do not match'
  }

  if (!password) {
    errors.password = 'Password is required'
  } else if (password.length < 8) {
    errors.password = 'Password must be at least 8 characters'
  }

  if (!confirmPassword) {
    errors.confirmPassword = 'Please confirm your password'
  } else if (password !== confirmPassword) {
    errors.confirmPassword = 'Passwords do not match'
  }

  return errors
}

export function RegisterForm() {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [confirmEmail, setConfirmEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [errors, setErrors] = useState<FormErrors>({})
  const [isLoading, setIsLoading] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()

    const fieldErrors = validate(fullName, email, confirmEmail, password, confirmPassword)
    if (Object.keys(fieldErrors).length > 0) {
      setErrors(fieldErrors)
      return
    }

    setErrors({})
    setIsLoading(true)

    try {
      await apiClient.post('/auth/register', {
        full_name: fullName.trim(),
        email: email.trim().toLowerCase(),
        password,
      })
      setIsSuccess(true)
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.data?.error) {
        const code = (err.response.data.error as { code: string }).code
        if (code === 'CONFLICT') {
          setErrors({ form: 'An account with this email already exists' })
          return
        }
      }
      setErrors({ form: 'Something went wrong. Please try again.' })
    } finally {
      setIsLoading(false)
    }
  }

  if (isSuccess) {
    return (
      <div
        data-testid="register-success"
        style={{ textAlign: 'center', padding: 'var(--space-4) 0' }}
      >
        <p style={{ fontSize: 'var(--text-lg)', marginBottom: 'var(--space-3)' }}>
          Check your email
        </p>
        <p className="text-secondary" style={{ fontSize: 'var(--text-sm)' }}>
          We sent a verification link to <strong>{email}</strong>. Click it to activate your
          account.
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      {errors.form && (
        <div className="alert alert-error" role="alert" style={{ marginBottom: 'var(--space-4)' }}>
          {errors.form}
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
        <Input
          id="register-full-name"
          label="Full name"
          type="text"
          autoComplete="name"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          error={errors.fullName}
          disabled={isLoading}
        />

        <Input
          id="register-email"
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
          disabled={isLoading}
        />

        <Input
          id="register-confirm-email"
          label="Confirm email"
          type="email"
          autoComplete="email"
          value={confirmEmail}
          onChange={(e) => setConfirmEmail(e.target.value)}
          error={errors.confirmEmail}
          disabled={isLoading}
        />

        <Input
          id="register-password"
          label="Password"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
          disabled={isLoading}
        />

        <Input
          id="register-confirm-password"
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          error={errors.confirmPassword}
          disabled={isLoading}
        />
      </div>

      <Button
        type="submit"
        isLoading={isLoading}
        fullWidth
        style={{ marginTop: 'var(--space-6)' }}
      >
        Create account
      </Button>
    </form>
  )
}
