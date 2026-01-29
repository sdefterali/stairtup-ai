import { Navigate } from 'react-router-dom'
import { useAuthStore } from '@/core/store/authStore'
import { Spinner } from '@/shared/ui'

export default function AdminGuard({ children }: { children: React.ReactNode }) {
  const { userProfile, loading, initialized } = useAuthStore()

  if (!initialized || loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner size="lg" />
      </div>
    )
  }

  if (userProfile?.role !== 'superadmin') {
    return <Navigate to="/dashboard" replace />
  }

  return <>{children}</>
}
