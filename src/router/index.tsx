import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from '@/contexts/AuthContext'
import { ProtectedRoute } from './ProtectedRoute'
import { AlbumDetailPage } from '@/pages/AlbumDetailPage'
import { AlbumsPage } from '@/pages/AlbumsPage'
import { LibraryPage } from '@/pages/LibraryPage'
import { LoginPage } from '@/pages/LoginPage'
import { PendingApprovalPage } from '@/pages/PendingApprovalPage'
import { PublicSharePage } from '@/pages/PublicSharePage'
import { RegisterPage } from '@/pages/RegisterPage'
import { VerifyEmailPage } from '@/pages/VerifyEmailPage'

/**
 * Application router.
 * AuthProvider must sit inside BrowserRouter so it can call useNavigate().
 *
 * Route breakdown:
 *   Public  — accessible without a valid session
 *   Protected — require an active (non-pending) authenticated session
 */
export function AppRouter() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* ── Public routes ─────────────────────────────────────────────── */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/verify-email" element={<VerifyEmailPage />} />
          {/* Accessible to pending users who have logged in but not been approved */}
          <Route path="/pending-approval" element={<PendingApprovalPage />} />
          {/* Unauthenticated share access */}
          <Route path="/share/:token" element={<PublicSharePage />} />

          {/* ── Protected routes ──────────────────────────────────────────── */}
          <Route element={<ProtectedRoute />}>
            <Route path="/library" element={<LibraryPage />} />
            <Route path="/albums" element={<AlbumsPage />} />
            <Route path="/album/:id" element={<AlbumDetailPage />} />
          </Route>

          {/* ── Fallback ──────────────────────────────────────────────────── */}
          {/* / and any unknown path both go to /library (ProtectedRoute will
              redirect to /login if unauthenticated) */}
          <Route path="/" element={<Navigate to="/library" replace />} />
          <Route path="*" element={<Navigate to="/library" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
