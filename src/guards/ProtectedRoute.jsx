import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../features/auth/auth.hooks'

function ProtectedRoute({ children }) {
  const location = useLocation()
  const { isAuthenticated, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0a0c10] text-white">
        <div className="rounded-3xl border border-slate-800 bg-[#11141b] px-8 py-6">
          <p className="text-slate-300">Cargando sesión...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    )
  }

  return children
}

export default ProtectedRoute