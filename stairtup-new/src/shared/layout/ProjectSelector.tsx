import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useProjectStore } from '@/core/store/projectStore'
import { useUIStore } from '@/core/store/uiStore'
import { getDocument } from '@/core/firebase/firestore'
import { updateDocument } from '@/core/firebase/firestore'
import { useAuthStore } from '@/core/store/authStore'

export default function ProjectSelector() {
  const navigate = useNavigate()
  const firebaseUser = useAuthStore((s) => s.firebaseUser)
  const { projects, activeProject, setActiveProject } = useProjectStore()
  const setTransitioning = useUIStore((s) => s.setTransitioning)
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Debug
  console.log('[ProjectSelector] Rendering - Projects:', projects.length, 'Active:', activeProject?.name)

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen])

  async function handleProjectSelect(project: typeof activeProject) {
    if (!project || !firebaseUser) return

    // Don't animate if selecting the same project
    if (activeProject?.id === project.id) {
      setIsOpen(false)
      return
    }

    setIsOpen(false)

    // Check if onboarding is complete first
    try {
      const onboardingMeta = await getDocument(`projects/${project.id}/meta`, 'onboarding')
      if (!onboardingMeta?.completedAt) {
        // Onboarding not complete, redirect to onboarding without animation
        setActiveProject(project)
        await updateDocument('users', firebaseUser.uid, { activeProjectId: project.id }).catch(() => {})
        navigate('/onboarding')
        return
      }
    } catch {
      // If document doesn't exist, assume onboarding not complete
      setActiveProject(project)
      await updateDocument('users', firebaseUser.uid, { activeProjectId: project.id }).catch(() => {})
      navigate('/onboarding')
      return
    }

    // Onboarding complete - animate the transition
    console.log('[ProjectSelector] Starting transition animation...')

    // 1. Start transition (fade out current page)
    setTransitioning(true)
    console.log('[ProjectSelector] Transition state set to TRUE')

    // 2. Wait for fade out
    await new Promise((resolve) => setTimeout(resolve, 400))

    // 3. Switch project and navigate
    console.log('[ProjectSelector] Switching project to:', project.name)
    setActiveProject(project)
    await updateDocument('users', firebaseUser.uid, { activeProjectId: project.id }).catch(() => {})
    navigate('/dashboard/overview')

    // 4. Wait a bit then fade in
    await new Promise((resolve) => setTimeout(resolve, 100))

    // 5. End transition (fade in new page)
    console.log('[ProjectSelector] Transition state set to FALSE')
    setTransitioning(false)
  }

  function handleCreateNew() {
    setIsOpen(false)
    navigate('/projects/new')
  }

  function handleManageProjects() {
    setIsOpen(false)
    navigate('/projects')
  }

  if (!activeProject) return null

  const displayProjects = projects.slice(0, 5)
  const showAllProjectsLink = projects.length > 1 // Show "All Projects" if more than 1 project

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Dropdown trigger */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-[#1a1d2e] hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-left flex items-center gap-3"
      >
        <div className="w-8 h-8 rounded-lg bg-gradient-coral flex items-center justify-center flex-shrink-0">
          <i className="fas fa-rocket text-white text-sm"></i>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs text-gray-500 dark:text-gray-400">Current project</p>
          <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate">
            {activeProject.name}
          </p>
        </div>
        <i className={`fas fa-chevron-down text-xs text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}></i>
      </button>

      {/* Dropdown menu */}
      {isOpen && (
        <div className="absolute left-0 right-0 bottom-full mb-2 bg-white dark:bg-[#1a1d2e] border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl z-50">
          {/* Projects list - max 5 */}
          <div className="py-2">
            {displayProjects.length > 0 ? (
              displayProjects.map((project) => (
                <button
                  key={project.id}
                  onClick={() => handleProjectSelect(project)}
                  className={`w-full px-4 py-2.5 text-left hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors ${
                    activeProject?.id === project.id
                      ? 'bg-primary/10'
                      : ''
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-gradient-coral flex items-center justify-center flex-shrink-0">
                      <i className="fas fa-rocket text-white text-xs"></i>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate">
                        {project.name}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                        {project.stage.charAt(0).toUpperCase() + project.stage.slice(1)} stage
                      </p>
                    </div>
                    {activeProject?.id === project.id && (
                      <i className="fas fa-check text-primary flex-shrink-0"></i>
                    )}
                  </div>
                </button>
              ))
            ) : (
              <div className="px-4 py-2 text-sm text-gray-500 dark:text-gray-400">
                No projects yet
              </div>
            )}
          </div>

          {/* All projects link if more than 1 project */}
          {showAllProjectsLink && (
            <>
              <div className="border-t border-gray-200 dark:border-gray-700" />
              <button
                onClick={handleManageProjects}
                className="w-full px-4 py-2.5 text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors flex items-center gap-2"
              >
                <i className="fas fa-folder-open w-4"></i>
                <span>All Projects ({projects.length})</span>
              </button>
            </>
          )}

          {/* Divider */}
          <div className="border-t border-gray-200 dark:border-gray-700" />

          {/* New project button */}
          <button
            onClick={handleCreateNew}
            className="w-full px-4 py-2.5 text-left text-sm font-medium text-primary hover:bg-primary/5 dark:hover:bg-primary/10 transition-colors flex items-center gap-2"
          >
            <i className="fas fa-plus w-4"></i>
            <span>New Project</span>
          </button>
        </div>
      )}
    </div>
  )
}
