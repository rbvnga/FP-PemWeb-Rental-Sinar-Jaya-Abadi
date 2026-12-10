import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import type { Role } from '../types'

interface ProtectedRouteProps {
  roles?: Role[]
}

export default function ProtectedRoute({ roles }: ProtectedRouteProps) {
  const { user, loading } = useAuth()

  if (loading) {
    return <p className="p-8 text-center text-slate-500">Memuat...</p>
  }

  if (!user) return <Navigate to="/login" replace />

  if (roles && !roles.includes(user.role)) return <Navigate to="/403" replace />

  return <Outlet />
}