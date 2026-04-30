import { Link } from 'react-router-dom'
import { RegisterForm } from '@/components/auth/RegisterForm'

export function RegisterPage() {
  return (
    <div
      className="flex-center"
      style={{ minHeight: '100dvh', padding: 'var(--space-4)' }}
    >
      <div className="card" style={{ width: '100%', maxWidth: '440px' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 'var(--space-8)' }}>
          <h1 style={{ fontSize: 'var(--text-2xl)', marginBottom: 'var(--space-2)' }}>
            Pixel Vault
          </h1>
          <p className="text-secondary">Create your account</p>
        </div>

        <RegisterForm />

        {/* Footer link */}
        <p
          className="text-sm text-secondary"
          style={{ textAlign: 'center', marginTop: 'var(--space-6)' }}
        >
          Already have an account?{' '}
          <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  )
}
