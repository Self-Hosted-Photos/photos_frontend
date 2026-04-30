import { Link } from 'react-router-dom'
import { LoginForm } from '@/components/auth/LoginForm'

export function LoginPage() {
  return (
    <div
      className="flex-center"
      style={{ minHeight: '100dvh', padding: 'var(--space-4)' }}
    >
      <div className="card" style={{ width: '100%', maxWidth: '400px' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 'var(--space-8)' }}>
          <h1 style={{ fontSize: 'var(--text-2xl)', marginBottom: 'var(--space-2)' }}>
            Pixel Vault
          </h1>
          <p className="text-secondary">Sign in to your library</p>
        </div>

        <LoginForm />

        {/* Footer link */}
        <p
          className="text-sm text-secondary"
          style={{ textAlign: 'center', marginTop: 'var(--space-6)' }}
        >
          Don&apos;t have an account?{' '}
          <Link to="/register">Create one</Link>
        </p>
      </div>
    </div>
  )
}
