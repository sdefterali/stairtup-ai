import { useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuthStore } from '@/core/store/authStore'
import { useProjectStore } from '@/core/store/projectStore'
import { getUserProjects } from './api'
import { updateDocument } from '@/core/firebase/firestore'
import { useAuth } from '@/core/auth/useAuth'
import { Button, Spinner, Avatar } from '@/shared/ui'
import ProjectCard from './components/ProjectCard'

export default function ProjectSelectPage() {
  const navigate = useNavigate()
  const firebaseUser = useAuthStore((s) => s.firebaseUser)
  const userProfile = useAuthStore((s) => s.userProfile)
  const { signOut } = useAuth()
  const { projects, activeProject, loading, setProjects, setActiveProject, setLoading } =
    useProjectStore()

  useEffect(() => {
    if (!firebaseUser) return

    const timeout = setTimeout(() => {
      console.warn('[projects] Firestore query timed out')
      setLoading(false)
    }, 8000)

    setLoading(true)
    getUserProjects(firebaseUser.uid)
      .then(async (p) => {
        clearTimeout(timeout)
        setProjects(p)
        if (p.length === 1) {
          setActiveProject(p[0])
          await updateDocument('users', firebaseUser.uid, { activeProjectId: p[0].id }).catch(() => {})
          navigate('/dashboard', { replace: true })
        }
      })
      .catch((err) => {
        clearTimeout(timeout)
        console.warn('[projects] Failed to fetch projects:', err)
        // Don't redirect — show the page so the user can create a new project
      })
      .finally(() => setLoading(false))

    return () => clearTimeout(timeout)
  }, [firebaseUser, navigate, setProjects, setActiveProject, setLoading])

  const handleSelect = async (project: (typeof projects)[0]) => {
    if (!firebaseUser) return
    setActiveProject(project)
    await updateDocument('users', firebaseUser.uid, { activeProjectId: project.id })
    navigate('/dashboard')
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-[var(--color-dark-bg)]">
        <Spinner size="lg" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[var(--color-dark-bg)]">
      {/* Top bar */}
      <header className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-2">
          <span className="text-xl font-bold text-primary">Stairtup</span>
          <span className="text-xs text-gray-400 dark:text-gray-500 font-medium">OS</span>
        </div>

        <div className="flex items-center gap-3">
          <Avatar
            name={userProfile?.displayName || 'User'}
            src={userProfile?.photoURL}
            size="sm"
          />
          <span className="hidden sm:inline text-sm text-gray-700 dark:text-gray-300">
            {userProfile?.displayName || userProfile?.email}
          </span>
          <button
            onClick={signOut}
            className="text-xs text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 ml-1"
          >
            Logout
          </button>
        </div>
      </header>

      {/* Content */}
      <div className="flex items-center justify-center px-4" style={{ minHeight: 'calc(100vh - 64px)' }}>
        <div className="w-full max-w-lg">
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Your Projects</h1>
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              Select a project or create a new one
            </p>
          </div>

          {projects.length > 0 ? (
            <div className="space-y-3 mb-6">
              {projects.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  onClick={() => handleSelect(project)}
                  active={activeProject?.id === project.id}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-10 mb-6">
              <p className="text-4xl mb-3">🚀</p>
              <p className="text-gray-500 dark:text-gray-400">
                No projects yet. Start your first startup journey!
              </p>
            </div>
          )}

          <Link to="/onboarding">
            <Button variant={projects.length === 0 ? 'primary' : 'secondary'} className="w-full">
              {projects.length === 0 ? "Start Your Journey" : "+ New Project"}
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
