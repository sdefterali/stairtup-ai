import { useEffect, useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/core/store/authStore'
import { useAuth } from '@/core/auth/useAuth'
import { useOnboardingStore } from './store'
import { useProjectStore } from '@/core/store/projectStore'
import { loadOnboardingQuestions, loadDraft, saveDraft, completeOnboarding } from './api'
import { getUserProjects } from '@/modules/project/api'
import { Spinner } from '@/shared/ui'
import SparkChatDrawer from '@/shared/layout/SparkChatDrawer'
import QuestionStep from './QuestionStep'
import StoryStep from './StoryStep'
import JourneyComplete from './JourneyComplete'

export default function OnboardingWizard() {
  const navigate = useNavigate()
  const firebaseUser = useAuthStore((s) => s.firebaseUser)
  const { profile, signOut, isSuperAdmin } = useAuth()
  const {
    questions,
    phase,
    currentStepIndex,
    isLoading,
    answers,
    conditionalAnswers,
    storyAnswer,
    storySkipped,
    projectId: storeProjectId,
    setQuestions,
    setIsLoading,
    restoreDraft,
    setHasDraft,
  } = useOnboardingStore()
  const [isSaving, setIsSaving] = useState(false)
  const [isDark, setIsDark] = useState(false)
  const [showProfileMenu, setShowProfileMenu] = useState(false)
  const [showSparkDrawer, setShowSparkDrawer] = useState(false)
  const profileMenuRef = useRef<HTMLDivElement>(null)

  // Initialize theme on mount
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme')
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches

    if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
      document.documentElement.classList.add('dark')
      setIsDark(true)
    } else {
      document.documentElement.classList.remove('dark')
      setIsDark(false)
    }
  }, [])

  // Dark mode toggle
  const toggleTheme = () => {
    const html = document.documentElement
    const currentlyDark = html.classList.contains('dark')

    if (currentlyDark) {
      html.classList.remove('dark')
      localStorage.setItem('theme', 'light')
      setIsDark(false)
    } else {
      html.classList.add('dark')
      localStorage.setItem('theme', 'dark')
      setIsDark(true)
    }
  }

  // Close profile menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
        setShowProfileMenu(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleLogout = async () => {
    setShowProfileMenu(false)
    await signOut()
  }

  // Load questions + draft on mount
  useEffect(() => {
    let cancelled = false

    async function init() {
      setIsLoading(true)
      try {
        const qs = await loadOnboardingQuestions()
        if (cancelled) return
        setQuestions(qs)

        if (firebaseUser) {
          try {
            const draft = await loadDraft(firebaseUser.uid)
            if (cancelled) return
            if (draft) {
              setHasDraft(true)
              restoreDraft({
                answers: draft.answers,
                conditionalAnswers: draft.conditionalAnswers,
                currentStepIndex: draft.currentStepIndex,
                storyAnswer: draft.storyAnswer,
                storySkipped: draft.storySkipped,
                projectId: draft.projectId,
              })
            }
          } catch {
            // Draft load failed — continue without draft
          }
        }
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }
    init()

    return () => { cancelled = true }
  }, [firebaseUser, setQuestions, setIsLoading, setHasDraft, restoreDraft])

  // Auto-save draft on every answer change
  useEffect(() => {
    if (!firebaseUser || Object.keys(answers).length === 0) return

    const saveTimer = setTimeout(() => {
      saveDraft(firebaseUser.uid, {
        answers,
        conditionalAnswers,
        currentStepIndex,
        storyAnswer,
        storySkipped,
        projectId: storeProjectId,
      })
    }, 1000) // Debounce 1 second

    return () => clearTimeout(saveTimer)
  }, [answers, conditionalAnswers, currentStepIndex, storyAnswer, storySkipped, storeProjectId, firebaseUser])

  // Save & Quit — create/update project but do NOT mark onboarding as complete
  async function handleQuit() {
    if (!firebaseUser) {
      navigate('/dashboard/overview')
      return
    }

    const projectName = answers.name as string | undefined
    const existingProjectId = storeProjectId

    if (projectName && projectName.trim()) {
      // Create or update project with partial flag (no completedAt)
      setIsSaving(true)
      try {
        const projectId = await completeOnboarding({
          uid: firebaseUser.uid,
          answers,
          conditionalAnswers,
          storyAnswer,
          storySkipped,
          questions,
          partial: true,
          existingProjectId,
        })

        // Save draft WITH projectId so we can resume later
        await saveDraft(firebaseUser.uid, {
          answers,
          conditionalAnswers,
          currentStepIndex,
          storyAnswer,
          storySkipped,
          projectId,
        }).catch(() => {})

        // Refresh projects in store
        try {
          const projects = await getUserProjects(firebaseUser.uid)
          const { setProjects, setActiveProject } = useProjectStore.getState()
          setProjects(projects)
          const created = projects.find((p) => p.id === projectId)
          if (created) setActiveProject(created)
        } catch {
          // Store update failed — not critical
        }

        navigate('/dashboard/overview')
      } catch (error) {
        console.error('[Onboarding] Failed to save project:', error)
        // Fallback: just save draft and exit
        await saveDraft(firebaseUser.uid, {
          answers,
          conditionalAnswers,
          currentStepIndex,
          storyAnswer,
          storySkipped,
          projectId: existingProjectId,
        }).catch(() => {})
        navigate('/dashboard/overview')
      } finally {
        setIsSaving(false)
      }
    } else {
      // No project name — just save draft and quit
      await saveDraft(firebaseUser.uid, {
        answers,
        conditionalAnswers,
        currentStepIndex,
        storyAnswer,
        storySkipped,
        projectId: existingProjectId,
      }).catch(() => {})

      const { projects } = useProjectStore.getState()
      if (projects.length > 0) {
        navigate('/dashboard/overview')
      } else {
        navigate('/projects')
      }
    }
  }

  const hasProjectName = !!(answers.name as string)?.trim()
  const quitButtonText = hasProjectName ? 'Save & Quit' : 'Quit'

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--color-dark-bg)]">
        <Spinner size="lg" />
      </div>
    )
  }

  const currentQuestion = questions[currentStepIndex]
  const totalSteps = questions.length

  return (
    <div className="min-h-screen bg-[var(--color-light-bg)] dark:bg-[var(--color-dark-bg)] flex flex-col">
      {/* Header - Always visible */}
      <header className="bg-white dark:bg-[#0f1117] border-b border-gray-200 dark:border-gray-800 px-4 sm:px-6 py-4 sticky top-0 z-10">
        <div className="flex items-center justify-between">
          {/* Left side - Logo & Quit button */}
          <div className="flex items-center gap-4 sm:gap-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-coral flex items-center justify-center">
                <i className="fas fa-rocket text-white text-lg"></i>
              </div>
              <span className="text-xl font-bold gradient-text">Stairtup</span>
            </div>

            {/* Quit / Save & Quit button */}
            <button
              onClick={handleQuit}
              disabled={isSaving}
              className="text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSaving ? 'Saving...' : quitButtonText}
            </button>
          </div>

          {/* Right side actions */}
          <div className="flex items-center gap-3">

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-gray-100 dark:hover:bg-[#1a1d2e] transition-colors"
              title="Toggle theme"
            >
              {isDark ? (
                <i className="fas fa-sun text-gray-400"></i>
              ) : (
                <i className="fas fa-moon text-gray-600"></i>
              )}
            </button>

            {/* Notifications */}
            <button className="relative w-10 h-10 flex items-center justify-center rounded-lg hover:bg-gray-100 dark:hover:bg-[#1a1d2e] transition-colors">
              <i className="fas fa-bell text-gray-600 dark:text-gray-400"></i>
              <span className="absolute top-2 right-2 w-2 h-2 bg-coral-500 rounded-full"></span>
            </button>

            {/* Profile */}
            <div className="relative" ref={profileMenuRef}>
              <button
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="hidden sm:flex items-center gap-2 pl-2 pr-3 py-1.5 hover:bg-gray-100 dark:hover:bg-[#1a1d2e] rounded-lg transition-colors"
              >
                <img
                  src={profile?.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(profile?.displayName || 'User')}&background=ff6b9d&color=fff`}
                  className="w-8 h-8 rounded-full"
                  alt="Profile"
                />
                <span className="text-sm font-medium text-gray-900 dark:text-gray-100">{profile?.displayName || 'User'}</span>
                <i className={`fas fa-chevron-down text-xs text-gray-500 transition-transform duration-200 ${showProfileMenu ? 'rotate-180' : ''}`}></i>
              </button>

              {/* Profile Dropdown Menu */}
              {showProfileMenu && (
                <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-[#1a1d2e] rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 py-2 z-50">
                  {isSuperAdmin && (
                    <>
                      <button
                        onClick={() => {
                          setShowProfileMenu(false)
                          navigate('/admin')
                        }}
                        className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#0f1117] transition-colors"
                      >
                        <i className="fas fa-crown w-4 text-yellow-500"></i>
                        <span>Super Admin</span>
                      </button>
                      <div className="border-t border-gray-200 dark:border-gray-700 my-2"></div>
                    </>
                  )}
                  <button
                    onClick={() => {
                      setShowProfileMenu(false)
                      navigate('/settings')
                    }}
                    className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#0f1117] transition-colors"
                  >
                    <i className="fas fa-user-cog w-4"></i>
                    <span>Profil Ayarları</span>
                  </button>
                  <button
                    onClick={() => {
                      setShowProfileMenu(false)
                      navigate('/help')
                    }}
                    className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#0f1117] transition-colors"
                  >
                    <i className="fas fa-question-circle w-4"></i>
                    <span>Yardım</span>
                  </button>
                  <div className="border-t border-gray-200 dark:border-gray-700 my-2"></div>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                  >
                    <i className="fas fa-sign-out-alt w-4"></i>
                    <span>Çıkış Yap</span>
                  </button>
                </div>
              )}
            </div>

            {/* Spark AI */}
            <button
              onClick={() => setShowSparkDrawer(true)}
              className="relative w-10 h-10 flex items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 transition-all duration-200 shadow-lg hover:shadow-xl"
              title="Spark AI"
            >
              <i className="fas fa-brain text-white"></i>
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full border-2 border-white dark:border-[#0f1117] animate-pulse"></span>
            </button>
          </div>
        </div>

        {/* Spark Chat Drawer */}
        <SparkChatDrawer isOpen={showSparkDrawer} onClose={() => setShowSparkDrawer(false)} />

        {/* Progress bar - Only show during questions */}
        {phase === 'questions' && (
          <div className="flex items-center gap-3 mt-4">
            <span className="text-xs text-gray-500 dark:text-gray-400 font-medium shrink-0">
              {currentStepIndex + 1} / {totalSteps}
            </span>
            <div className="flex-1 h-1.5 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-coral rounded-full transition-all duration-300"
                style={{ width: `${((currentStepIndex + 1) / totalSteps) * 100}%` }}
              />
            </div>
          </div>
        )}
      </header>

      {/* Content */}
      <main className="flex-1 flex items-center justify-center">
        {phase === 'questions' && currentQuestion && (
          <QuestionStep question={currentQuestion} />
        )}
        {phase === 'story' && <StoryStep />}
        {phase === 'complete' && <JourneyComplete />}
      </main>
    </div>
  )
}
