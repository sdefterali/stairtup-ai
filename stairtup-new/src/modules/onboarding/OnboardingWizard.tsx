import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/core/store/authStore'
import { useOnboardingStore } from './store'
import { loadOnboardingQuestions, loadDraft, saveDraft } from './api'
import { Spinner } from '@/shared/ui'
import WelcomeScreen from './WelcomeScreen'
import QuestionStep from './QuestionStep'
import StoryStep from './StoryStep'
import JourneyComplete from './JourneyComplete'

export default function OnboardingWizard() {
  const navigate = useNavigate()
  const firebaseUser = useAuthStore((s) => s.firebaseUser)
  const {
    questions,
    phase,
    currentStepIndex,
    isLoading,
    answers,
    conditionalAnswers,
    storyAnswer,
    storySkipped,
    setQuestions,
    setIsLoading,
    restoreDraft,
    setHasDraft,
  } = useOnboardingStore()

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

  // Save & Finish Later
  async function handleSaveAndExit() {
    if (!firebaseUser) return
    await saveDraft(firebaseUser.uid, {
      answers,
      conditionalAnswers,
      currentStepIndex,
      storyAnswer,
      storySkipped,
    })
    navigate('/dashboard/overview')
  }

  // Cancel and go back
  function handleCancel() {
    navigate('/dashboard/overview')
  }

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
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-coral flex items-center justify-center">
              <i className="fas fa-rocket text-white text-lg"></i>
            </div>
            <span className="text-xl font-bold gradient-text">Stairtup</span>
          </div>

          {/* Cancel button */}
          <button
            onClick={handleCancel}
            className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 transition-colors"
          >
            Cancel
          </button>
        </div>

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
        {phase === 'welcome' && <WelcomeScreen />}
        {phase === 'questions' && currentQuestion && (
          <QuestionStep question={currentQuestion} />
        )}
        {phase === 'story' && <StoryStep />}
        {phase === 'complete' && <JourneyComplete />}
      </main>
    </div>
  )
}
