import { create } from 'zustand'
import type { OnboardingQuestion, WizardPhase } from './types'

interface OnboardingState {
  // Data
  questions: OnboardingQuestion[]
  answers: Record<string, string | string[]>
  conditionalAnswers: Record<string, Record<string, string>>
  storyAnswer: string
  storySkipped: boolean

  // Navigation
  currentStepIndex: number
  phase: WizardPhase

  // Status
  isLoading: boolean
  hasDraft: boolean
  projectId: string | null

  // Actions
  setQuestions: (questions: OnboardingQuestion[]) => void
  setAnswer: (questionId: string, value: string | string[]) => void
  setConditionalAnswer: (questionId: string, triggerValue: string, value: string) => void
  setStoryAnswer: (value: string) => void
  setStorySkipped: (skipped: boolean) => void
  setPhase: (phase: WizardPhase) => void
  setCurrentStepIndex: (index: number) => void
  setIsLoading: (loading: boolean) => void
  setHasDraft: (hasDraft: boolean) => void
  setProjectId: (id: string) => void
  nextStep: () => void
  prevStep: () => void
  restoreDraft: (data: {
    answers: Record<string, string | string[]>
    conditionalAnswers: Record<string, Record<string, string>>
    currentStepIndex: number
    storyAnswer: string
    storySkipped: boolean
    projectId?: string | null
  }) => void
  reset: () => void
}

const initialState = {
  questions: [],
  answers: {},
  conditionalAnswers: {},
  storyAnswer: '',
  storySkipped: false,
  currentStepIndex: 0,
  phase: 'questions' as WizardPhase,
  isLoading: false,
  hasDraft: false,
  projectId: null,
}

export const useOnboardingStore = create<OnboardingState>((set, get) => ({
  ...initialState,

  setQuestions: (questions) => set({ questions }),

  setAnswer: (questionId, value) =>
    set((s) => ({ answers: { ...s.answers, [questionId]: value } })),

  setConditionalAnswer: (questionId, triggerValue, value) =>
    set((s) => ({
      conditionalAnswers: {
        ...s.conditionalAnswers,
        [questionId]: { ...s.conditionalAnswers[questionId], [triggerValue]: value },
      },
    })),

  setStoryAnswer: (value) => set({ storyAnswer: value }),
  setStorySkipped: (skipped) => set({ storySkipped: skipped }),
  setPhase: (phase) => set({ phase }),
  setCurrentStepIndex: (index) => set({ currentStepIndex: index }),
  setIsLoading: (loading) => set({ isLoading: loading }),
  setHasDraft: (hasDraft) => set({ hasDraft }),
  setProjectId: (id) => set({ projectId: id }),

  nextStep: () => {
    const { currentStepIndex, questions } = get()
    if (currentStepIndex < questions.length - 1) {
      set({ currentStepIndex: currentStepIndex + 1 })
    } else {
      // All questions answered → go to story
      set({ phase: 'story' })
    }
  },

  prevStep: () => {
    const { currentStepIndex } = get()
    if (currentStepIndex > 0) {
      set({ currentStepIndex: currentStepIndex - 1 })
    }
    // Stay on first question if already at index 0 (no welcome phase)
  },

  restoreDraft: (data) =>
    set({
      answers: data.answers,
      conditionalAnswers: data.conditionalAnswers,
      currentStepIndex: data.currentStepIndex,
      storyAnswer: data.storyAnswer,
      storySkipped: data.storySkipped,
      projectId: data.projectId || null,
      phase: 'questions',
      hasDraft: true,
    }),

  reset: () => set(initialState),
}))
