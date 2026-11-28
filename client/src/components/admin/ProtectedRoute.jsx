// Gatekeeper for /admin/*. Asks the API "who am I?" (GET /api/auth/me) before rendering.
//   checking → spinner | not logged in → /admin/login (remembers where you were going) | ok → page
// NOTE: this only hides UI. The REAL protection is `protect` on the server — a user who
// bypasses this in the browser still gets 401 from every admin API.
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useMe } from '../../hooks/useAuth'
import { ErrorState } from '../ui/QueryState'

export const FullPageSpinner = ({ label = 'Loading…' }) => (
  <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center gap-3 text-slate-400">
    <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
    <p className="text-sm">{label}</p>
  </div>
)

const ProtectedRoute = () => {
  const location = useLocation()
  const { data: admin, isPending, isError, error, refetch } = useMe()

  if (isPending) return <FullPageSpinner label="Checking your session…" />

  if (isError) {
    // Server unreachable (not a 401 — that returns null). Don't bounce to login; offer retry.
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6">
        <div className="max-w-md w-full">
          <ErrorState error={error} onRetry={refetch} />
        </div>
      </div>
    )
  }

  if (!admin) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname + location.search }} />
  }

  return <Outlet />
}

export default ProtectedRoute
