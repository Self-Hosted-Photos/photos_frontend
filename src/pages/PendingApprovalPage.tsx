import { useAuth } from '@/contexts/AuthContext'

export function PendingApprovalPage() {
  const { logout } = useAuth()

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

        <p
          style={{ fontSize: 'var(--text-lg)', marginBottom: 'var(--space-2)' }}
          data-testid="pending-heading"
        >
          Account pending approval
        </p>
        <p
          className="text-secondary"
          style={{ marginBottom: 'var(--space-8)', maxWidth: '340px', margin: '0 auto var(--space-8)' }}
        >
          Your email has been verified. An admin will review and activate your account — you will
          receive an email once you are approved.
        </p>

        <button className="btn btn-ghost" onClick={logout} data-testid="signout-button">
          Sign out
        </button>
      </div>
    </div>
  )
}
