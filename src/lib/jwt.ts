import type { AuthUser } from './authStore'

/**
 * Decode the payload segment of a JWT without verifying the signature.
 *
 * Signature verification is the server's responsibility. On the frontend
 * we only read the claims for UI decisions (role guards, display name, etc.).
 * Never use these values to make security decisions — that is the backend's job.
 */
export function decodeJwtPayload(token: string): AuthUser {
  const parts = token.split('.')
  if (parts.length < 2) throw new Error('Malformed JWT: expected 3 segments')

  // JWT uses base64url (RFC 4648 §5) — restore standard base64 before decode
  const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/')
  // atob requires correct padding; re-add stripped '=' characters
  const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4)
  const json = atob(padded)

  return JSON.parse(json) as AuthUser
}
