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
    navigate('/projects')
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
    <div className="min-h-screen bg-[var(--color-dark-bg)] flex flex-col">
      {/* Header */}
      {phase === 'questions' && (
        <header className="flex items-center justify-between px-4 sm:px-6 py-4">
          {/* Progress bar */}
          <div className="flex items-center gap-3 flex-1 mr-4">
            <span className="text-xs text-gray-500 font-medium shrink-0">
              {currentStepIndex + 1} / {totalSteps}
            </span>
            <div className="flex-1 h-1.5 bg-gray-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-coral rounded-full transition-all duration-300"
                style={{ width: `${((currentStepIndex + 1) / totalSteps) * 100}%` }}
              />
            </div>
          </div>

          {/* Save & exit */}
          <button
            onClick={handleSaveAndExit}
            className="text-sm text-gray-500 hover:text-gray-300 transition-colors shrink-0"
          >
            Save & finish later
          </button>
        </header>
      )}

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
