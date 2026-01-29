import { Navigate, useLocation } from 'react-router-dom'
import { useAuthStore, type UserRole } from '@/core/store/authStore'
import { Spinner } from '@/shared/ui'

interface AuthGuardProps {
  children: React.ReactNode
  requiredRole?: UserRole
}

export default function AuthGuard({ children, requiredRole }: AuthGuardProps) {
  const { firebaseUser, userProfile, loading, initialized } = useAuthStore()
  const location = useLocation()

  if (!initialized || loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner size="lg" />
      </div>
    )
  }

  if (!firebaseUser) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (requiredRole && userProfile) {
    const roleHierarchy: Record<UserRole, number> = {
      user: 0,
      admin: 1,
      superadmin: 2,
    }

    if (roleHierarchy[userProfile.role] < roleHierarchy[requiredRole]) {
      return <Navigate to="/dashboard" replace />
    }
  }

  return <>{children}</>
}
