import { useEffect, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { apiClient } from '@/lib/apiClient'

type Status = 'loading' | 'success' | 'error'

export function VerifyEmailPage() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') ?? ''

  const [status, setStatus] = useState<Status>('loading')
  const [resendStatus, setResendStatus] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle')

  useEffect(() => {
    if (!token) {
      setStatus('error')
      return
    }

    apiClient
      .get(`/auth/verify-email?token=${encodeURIComponent(token)}`)
      .then(() => setStatus('success'))
      .catch(() => setStatus('error'))
  }, [token])

  async function handleResend() {
    setResendStatus('sending')
    try {
      await apiClient.post('/auth/resend-verification', { token })
      setResendStatus('sent')
    } catch {
      setResendStatus('failed')
    }
  }

  return (
    <div
      className="flex-center"
      style={{ minHeight: '100dvh', padding: 'var(--space-4)' }}
    >
      <div className="card" style={{ width: '100%', maxWidth: '440px', textAlign: 'center' }}>
        {/* Header */}
        <h1 style={{ fontSize: 'var(--text-2xl)', marginBottom: 'var(--space-6)' }}>
          Pixel Vault
        </h1>

        {status === 'loading' && (
          <div data-testid="verify-loading">
            <span className="spinner" aria-label="Verifying…" />
          </div>
        )}

        {status === 'success' && (
          <div data-testid="verify-success">
            <p style={{ fontSize: 'var(--text-lg)', marginBottom: 'var(--space-2)' }}>
              Email verified!
            </p>
            <p className="text-secondary" style={{ marginBottom: 'var(--space-6)' }}>
              Your email has been confirmed. An admin will review and activate your account — you
              will receive an email once you are approved.
            </p>
            <Link to="/login" className="btn btn-primary">
              Back to sign in
            </Link>
          </div>
        )}

        {status === 'error' && (
          <div data-testid="verify-error">
            <p style={{ fontSize: 'var(--text-lg)', marginBottom: 'var(--space-2)' }}>
              Verification link is invalid or expired
            </p>
            <p className="text-secondary" style={{ marginBottom: 'var(--space-6)' }}>
              The link may have already been used or it has expired. Request a new one below.
            </p>

            {resendStatus === 'sent' ? (
              <p data-testid="resend-success" className="text-secondary">
                A new verification email has been sent. Please check your inbox.
              </p>
            ) : (
              <>
                <button
                  className="btn btn-primary btn-block"
                  onClick={handleResend}
                  disabled={resendStatus === 'sending'}
                  data-testid="resend-button"
                >
                  {resendStatus === 'sending' ? 'Sending…' : 'Resend verification email'}
                </button>
                {resendStatus === 'failed' && (
                  <p
                    data-testid="resend-error"
                    className="text-sm"
                    style={{ color: 'var(--color-error)', marginTop: 'var(--space-3)' }}
                  >
                    Something went wrong. Please try again.
                  </p>
                )}
              </>
            )}

            <p className="text-sm text-secondary" style={{ marginTop: 'var(--space-6)' }}>
              <Link to="/login">Back to sign in</Link>
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
