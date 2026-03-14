import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../features/auth/auth.hooks'

function resolveFallbackRoute(role) {
  if (role === 'admin' || role === 'teacher') {
    return '/admin'
  }

  return '/student'
}

function RoleGuard({ allow = [], children }) {
  const location = useLocation()
  const { profile, loading, session } = useAuth()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0a0c10] text-white">
        <div className="rounded-3xl border border-slate-800 bg-[#11141b] px-8 py-6">
          <p className="text-slate-300">Verificando permisos...</p>
        </div>
      </div>
    )
  }

  if (!session) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  const currentRole = profile?.rol || 'student'
  const normalizedAllow = Array.isArray(allow) ? allow : []
  const isAllowed = normalizedAllow.includes(currentRole)

  if (!isAllowed) {
    return <Navigate to={resolveFallbackRoute(currentRole)} replace />
  }

  return children
}

export default RoleGuard