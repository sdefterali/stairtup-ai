import { useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuthStore } from '@/core/store/authStore'
import { useProjectStore } from '@/core/store/projectStore'
import { getUserProjects } from './api'
import { updateDocument, getDocument } from '@/core/firebase/firestore'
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

    // Check if onboarding is complete
    try {
      const onboardingMeta = await getDocument(`projects/${project.id}/meta`, 'onboarding')
      if (!onboardingMeta?.completedAt) {
        // Onboarding not complete, redirect to onboarding
        navigate('/onboarding')
        return
      }
    } catch {
      // If document doesn't exist, assume onboarding not complete
      navigate('/onboarding')
      return
    }

    // Onboarding complete, go to dashboard
    navigate('/dashboard/overview')
  }

  const handleDelete = async (projectId: string, e: React.MouseEvent) => {
    e.stopPropagation()
    if (!confirm('Are you sure you want to delete this project? This action cannot be undone.')) return

    // TODO: Implement delete project API
    console.log('Delete project:', projectId)
  }

  const handleArchive = async (projectId: string, e: React.MouseEvent) => {
    e.stopPropagation()

    // TODO: Implement archive project API
    console.log('Archive project:', projectId)
  }

  const handleSettings = (projectId: string, e: React.MouseEvent) => {
    e.stopPropagation()
    navigate(`/settings`)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Spinner size="lg" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
            Your Projects
          </h1>
          <p className="text-base text-gray-600 dark:text-gray-400 mt-2">
            Manage all your startup projects in one place
          </p>
        </div>

        <Link to="/onboarding">
          <Button variant="primary" className="flex items-center gap-2">
            <i className="fas fa-plus"></i>
            New Project
          </Button>
        </Link>
      </div>

      {/* Projects Grid */}
      {projects.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => (
            <div
              key={project.id}
              onClick={() => handleSelect(project)}
              className={`bg-white dark:bg-[#0f1117] rounded-2xl p-6 border transition-all cursor-pointer hover:shadow-lg group ${
                activeProject?.id === project.id
                  ? 'border-coral-400 dark:border-coral-500 shadow-md'
                  : 'border-gray-200 dark:border-gray-800'
              }`}
            >
              {/* Header with actions */}
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-coral flex items-center justify-center">
                  <i className="fas fa-rocket text-white text-xl"></i>
                </div>

                {/* Action buttons */}
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={(e) => handleSettings(project.id, e)}
                    className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                    title="Settings"
                  >
                    <i className="fas fa-cog text-gray-500 dark:text-gray-400 text-sm"></i>
                  </button>
                  <button
                    onClick={(e) => handleArchive(project.id, e)}
                    className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                    title="Archive"
                  >
                    <i className="fas fa-archive text-gray-500 dark:text-gray-400 text-sm"></i>
                  </button>
                  <button
                    onClick={(e) => handleDelete(project.id, e)}
                    className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                    title="Delete"
                  >
                    <i className="fas fa-trash text-red-500 dark:text-red-400 text-sm"></i>
                  </button>
                </div>
              </div>

              {/* Project info */}
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
                {project.name}
              </h3>

              {project.description && (
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4 line-clamp-2">
                  {project.description}
                </p>
              )}

              {/* Meta */}
              <div className="flex items-center gap-3 text-xs">
                <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-gray-100 dark:bg-gray-800">
                  <i className="fas fa-rocket text-coral-500"></i>
                  <span className="text-gray-700 dark:text-gray-300 font-medium">
                    {project.stage.charAt(0).toUpperCase() + project.stage.slice(1)}
                  </span>
                </div>

                {activeProject?.id === project.id && (
                  <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-emerald-100 dark:bg-emerald-900/30">
                    <i className="fas fa-check text-emerald-600 dark:text-emerald-400"></i>
                    <span className="text-emerald-700 dark:text-emerald-300 font-medium">
                      Active
                    </span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20">
          <div className="w-20 h-20 rounded-full bg-gradient-coral flex items-center justify-center mx-auto mb-6">
            <i className="fas fa-rocket text-white text-3xl"></i>
          </div>
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-3">
            No projects yet
          </h2>
          <p className="text-gray-500 dark:text-gray-400 mb-6 max-w-md mx-auto">
            Start your first startup journey! Create a project and let Spark AI guide you through validation, building, and growth.
          </p>
          <Link to="/onboarding">
            <Button variant="primary" size="lg" className="px-8">
              <i className="fas fa-plus mr-2"></i>
              Create Your First Project
            </Button>
          </Link>
        </div>
      )}
    </div>
  )
}
