import { useAuth } from '@/contexts/AuthContext'

/**
 * Shown when a user has verified their email but their account has not yet
 * been approved by an admin. ProtectedRoute redirects here when
 * user.status === 'pending'.
 *
 * Fleshed out further in S1-006.
 */
export function PendingApprovalPage() {
  const { logout } = useAuth()

  return (
    <div className="flex-center flex-col gap-4" style={{ minHeight: '100dvh', padding: '2rem' }}>
      <h1 style={{ fontSize: 'var(--text-2xl)' }}>Awaiting Approval</h1>
      <p className="text-secondary" style={{ maxWidth: '400px', textAlign: 'center' }}>
        Your account is pending admin approval. You will receive an email once your account is
        activated.
      </p>
      <button className="btn btn-ghost" onClick={logout}>
        Sign out
      </button>
    </div>
  )
}
