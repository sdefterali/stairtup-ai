import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useProjectStore } from '@/core/store/projectStore'
import { useAuthStore } from '@/core/store/authStore'
import { Spinner } from '@/shared/ui'

export default function RootRedirect() {
  const navigate = useNavigate()
  const firebaseUser = useAuthStore((s) => s.firebaseUser)
  const activeProject = useProjectStore((s) => s.activeProject)

  useEffect(() => {
    if (!firebaseUser) {
      // Not authenticated - redirect to login
      navigate('/login', { replace: true })
      return
    }

    if (activeProject) {
      // Has active project - go to overview
      navigate('/dashboard', { replace: true })
    } else {
      // No active project - go to project selection
      navigate('/projects', { replace: true })
    }
  }, [firebaseUser, activeProject, navigate])

  return (
    <div className="flex min-h-screen items-center justify-center">
      <Spinner size="lg" />
    </div>
  )
}
