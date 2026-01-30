import type { Timestamp } from 'firebase/firestore'

// --- Question types ---

export interface OnboardingOption {
  value: string
  label: string
  emoji: string | null
}

export interface ConditionalField {
  triggerOptionValue: string
  field: {
    type: 'text' | 'textarea'
    label: string
    placeholder: string
  }
}

export type QuestionType = 'text' | 'textarea' | 'single-select' | 'multi-select'

export type MapsToTarget = 'project' | 'coreProfile' | 'onboardingMeta'

export interface FieldMapping {
  target: MapsToTarget
  field: string
}

export interface OnboardingQuestion {
  id: string
  order: number
  title: string
  subtitle: string
  type: QuestionType
  options: OnboardingOption[]
  sparkTip: string | null
  required: boolean
  conditionalField: ConditionalField | null
  mapsTo: FieldMapping
}

// --- Wizard state ---

export type WizardPhase = 'welcome' | 'questions' | 'story' | 'complete'

export interface OnboardingDraft {
  answers: Record<string, string | string[]>
  conditionalAnswers: Record<string, Record<string, string>>
  currentStepIndex: number
  storyAnswer: string
  storySkipped: boolean
  updatedAt: Timestamp | null
  /** ID of a partially created project (Save & Quit) */
  projectId?: string | null
}

// --- Firestore document shape ---

export interface OnboardingQuestionsConfig {
  questions: OnboardingQuestion[]
  updatedAt: Timestamp
}
