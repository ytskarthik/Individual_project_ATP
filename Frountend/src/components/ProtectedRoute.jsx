import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth()

  if (loading) {
    return (
      <section className="mx-auto max-w-xl rounded-[28px] border border-white/10 bg-slate-900/75 p-6 text-slate-100 shadow-[0_22px_60px_rgba(0,0,0,0.16)] backdrop-blur-xl sm:p-8">
        <p className="m-0 text-sm text-slate-200/75">Checking session...</p>
      </section>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return children
}