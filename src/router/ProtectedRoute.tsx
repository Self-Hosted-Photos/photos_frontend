import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'

/**
 * Wraps protected routes. Rendering behaviour:
 *
 *  isLoading = true           → full-screen spinner (silent refresh in progress)
 *  user = null                → redirect to /login
 *  user.status = 'pending'    → redirect to /pending-approval
 *  user.status = 'active'     → render the nested <Outlet />
 *
 * Usage in the router:
 *   <Route element={<ProtectedRoute />}>
 *     <Route path="/library" element={<LibraryPage />} />
 *   </Route>
 */
export function ProtectedRoute() {
  const { user, isLoading } = useAuth()

  if (isLoading) {
    return (
      <div className="flex-center" style={{ minHeight: '100dvh' }}>
        <span className="spinner spinner-lg" aria-label="Loading" />
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (user.status === 'pending') {
    return <Navigate to="/pending-approval" replace />
  }

  return <Outlet />
}
