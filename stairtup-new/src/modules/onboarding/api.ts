import {
  getDocument,
  setDocument,
  updateDocument,
} from '@/core/firebase/firestore'
import { serverTimestamp } from 'firebase/firestore'
import { createProject } from '@/modules/project/api'
import { analyze } from '@/core/ai-engine/engine'
import type {
  OnboardingQuestion,
  OnboardingQuestionsConfig,
  OnboardingDraft,
} from './types'
import type { ProjectStage } from '@/modules/project/types'

// ─── Helpers ───

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return Promise.race([
    promise,
    new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('timeout')), ms),
    ),
  ])
}

// ─── Default questions (seeded on first load) ───

const DEFAULT_QUESTIONS: OnboardingQuestion[] = [
  {
    id: 'stage',
    order: 0,
    title: 'Where are you in your journey?',
    subtitle: 'This helps us personalize your experience.',
    type: 'single-select',
    options: [
      { value: 'idea', label: 'Just an idea', emoji: '💡' },
      { value: 'validation', label: 'Validating', emoji: '🔍' },
      { value: 'building', label: 'Building MVP', emoji: '🛠️' },
      { value: 'growth', label: 'Have users', emoji: '📈' },
      { value: 'fundraising', label: 'Looking for investment', emoji: '💰' },
    ],
    sparkTip: null,
    required: true,
    conditionalField: null,
    mapsTo: { target: 'project', field: 'stage' },
  },
  {
    id: 'name',
    order: 1,
    title: "What's your startup called?",
    subtitle: "Don't worry, you can always change it later.",
    type: 'text',
    options: [],
    sparkTip: null,
    required: true,
    conditionalField: null,
    mapsTo: { target: 'project', field: 'name' },
  },
  {
    id: 'problem',
    order: 2,
    title: 'What problem are you solving?',
    subtitle: 'Describe the pain point your target customers face.',
    type: 'textarea',
    options: [],
    sparkTip: 'Great startups start with a real problem. Be specific — who hurts and why?',
    required: true,
    conditionalField: null,
    mapsTo: { target: 'coreProfile', field: 'problem' },
  },
  {
    id: 'audience',
    order: 3,
    title: 'Who has this problem the most?',
    subtitle: 'Describe your ideal first customer.',
    type: 'textarea',
    options: [],
    sparkTip: "The more specific, the better. Think about one person, not 'everyone'.",
    required: true,
    conditionalField: null,
    mapsTo: { target: 'coreProfile', field: 'targetAudience' },
  },
  {
    id: 'solution',
    order: 4,
    title: 'How do you solve it?',
    subtitle: 'Explain your solution in plain language.',
    type: 'textarea',
    options: [],
    sparkTip: 'Focus on what makes your approach different from what exists today.',
    required: true,
    conditionalField: null,
    mapsTo: { target: 'coreProfile', field: 'solution' },
  },
  {
    id: 'valueProp',
    order: 5,
    title: 'Why will YOU win?',
    subtitle: "What's your unfair advantage or unique value?",
    type: 'textarea',
    options: [],
    sparkTip: null,
    required: true,
    conditionalField: null,
    mapsTo: { target: 'coreProfile', field: 'valueProp' },
  },
  {
    id: 'businessModel',
    order: 6,
    title: 'How will you make money?',
    subtitle: 'Choose the model closest to your plan.',
    type: 'single-select',
    options: [
      { value: 'subscription', label: 'Subscription / SaaS', emoji: '🔄' },
      { value: 'marketplace', label: 'Marketplace / Commission', emoji: '🏪' },
      { value: 'transactional', label: 'Transactional / Per-use', emoji: '💳' },
      { value: 'advertising', label: 'Advertising', emoji: '📢' },
      { value: 'freemium', label: 'Freemium', emoji: '🆓' },
      { value: 'other', label: 'Other / Not sure yet', emoji: '🤷' },
    ],
    sparkTip: null,
    required: true,
    conditionalField: {
      triggerOptionValue: 'other',
      field: { type: 'text', label: 'Tell us more', placeholder: 'Describe your revenue model...' },
    },
    mapsTo: { target: 'onboardingMeta', field: 'businessModel' },
  },
  {
    id: 'traction',
    order: 7,
    title: 'What have you done so far?',
    subtitle: 'Select everything that applies.',
    type: 'multi-select',
    options: [
      { value: 'research', label: 'Customer research', emoji: '🔬' },
      { value: 'prototype', label: 'Built a prototype', emoji: '🧪' },
      { value: 'landing', label: 'Landing page', emoji: '🌐' },
      { value: 'users', label: 'Have early users', emoji: '👥' },
      { value: 'revenue', label: 'Generating revenue', emoji: '💵' },
      { value: 'nothing', label: 'Just getting started', emoji: '🚀' },
    ],
    sparkTip: null,
    required: true,
    conditionalField: null,
    mapsTo: { target: 'onboardingMeta', field: 'traction' },
  },
  {
    id: 'goal',
    order: 8,
    title: "What's your #1 goal right now?",
    subtitle: 'We\'ll focus your roadmap on this.',
    type: 'single-select',
    options: [
      { value: 'validate', label: 'Validate my idea', emoji: '✅' },
      { value: 'build', label: 'Build my product', emoji: '🔨' },
      { value: 'users', label: 'Get first users', emoji: '🎯' },
      { value: 'fundraise', label: 'Raise funding', emoji: '🏦' },
      { value: 'grow', label: 'Grow revenue', emoji: '📊' },
    ],
    sparkTip: null,
    required: true,
    conditionalField: null,
    mapsTo: { target: 'onboardingMeta', field: 'goal' },
  },
  {
    id: 'commitment',
    order: 9,
    title: 'When do you want to achieve this?',
    subtitle: 'Pick a realistic timeline.',
    type: 'single-select',
    options: [
      { value: '1month', label: 'Within 1 month', emoji: '⚡' },
      { value: '3months', label: 'Within 3 months', emoji: '📅' },
      { value: '6months', label: 'Within 6 months', emoji: '🗓️' },
      { value: '1year', label: 'Within a year', emoji: '🎯' },
      { value: 'noRush', label: "No rush — I'm exploring", emoji: '🌱' },
    ],
    sparkTip: null,
    required: true,
    conditionalField: null,
    mapsTo: { target: 'onboardingMeta', field: 'commitment' },
  },
]

// ─── Load questions from Firestore (seed if missing) ───

export async function loadOnboardingQuestions(): Promise<OnboardingQuestion[]> {
  try {
    const config = await withTimeout(
      getDocument<OnboardingQuestionsConfig>('config', 'onboarding-questions'),
      5000,
    )
    if (config?.questions?.length) {
      return [...config.questions].sort((a, b) => a.order - b.order)
    }
    // Seed defaults
    await withTimeout(
      setDocument('config', 'onboarding-questions', {
        questions: DEFAULT_QUESTIONS,
        updatedAt: serverTimestamp(),
      }),
      5000,
    )
  } catch {
    // Firestore unavailable or timed out — use hardcoded defaults
    console.warn('[onboarding] Firestore unreachable, using default questions')
  }
  return DEFAULT_QUESTIONS
}

// ─── Draft persistence ───

export async function saveDraft(uid: string, draft: Omit<OnboardingDraft, 'updatedAt'>): Promise<void> {
  try {
    await withTimeout(
      setDocument(`users/${uid}/drafts`, 'onboarding', {
        ...draft,
        updatedAt: serverTimestamp(),
      }),
      5000,
    )
  } catch {
    console.warn('[onboarding] Could not save draft to Firestore')
  }
}

export async function loadDraft(uid: string): Promise<OnboardingDraft | null> {
  return withTimeout(
    getDocument<OnboardingDraft>(`users/${uid}/drafts`, 'onboarding'),
    5000,
  )
}

// ─── Complete onboarding → create project + write data ───

export interface CompleteOnboardingParams {
  uid: string
  answers: Record<string, string | string[]>
  conditionalAnswers: Record<string, Record<string, string>>
  storyAnswer: string
  storySkipped: boolean
  questions: OnboardingQuestion[]
  /** If true, project is created but onboarding is NOT marked as complete */
  partial?: boolean
  /** If set, update this existing project instead of creating a new one */
  existingProjectId?: string | null
}

export async function completeOnboarding(params: CompleteOnboardingParams): Promise<string> {
  const { uid, answers, conditionalAnswers, storyAnswer, storySkipped, questions, partial, existingProjectId } = params

  // 1. Extract mapped values
  const projectFields: Record<string, string | string[]> = {}
  const coreProfileFields: Record<string, string | string[]> = {}
  const metaFields: Record<string, string | string[]> = {}

  for (const q of questions) {
    const answer = answers[q.id]
    if (answer === undefined) continue

    switch (q.mapsTo.target) {
      case 'project':
        projectFields[q.mapsTo.field] = answer
        break
      case 'coreProfile':
        coreProfileFields[q.mapsTo.field] = answer
        break
      case 'onboardingMeta':
        metaFields[q.mapsTo.field] = answer
        break
    }

    // Include conditional answer if any
    if (q.conditionalField && conditionalAnswers[q.id]) {
      const condValue = conditionalAnswers[q.id][q.conditionalField.triggerOptionValue]
      if (condValue) {
        metaFields[`${q.mapsTo.field}_detail`] = condValue
      }
    }
  }

  const stage = (projectFields.stage as string) || 'idea'
  const name = (projectFields.name as string) || 'My Startup'
  let projectId: string

  // 2. Create new project OR update existing partial project
  if (existingProjectId) {
    // Resuming a partial project — update instead of create
    projectId = existingProjectId
    await updateDocument('projects', projectId, {
      name,
      description: (coreProfileFields.problem as string) || '',
      stage,
      category: inferCategory(coreProfileFields),
      updatedAt: serverTimestamp(),
    })
  } else {
    // Brand new project
    projectId = await createProject(uid, {
      name,
      description: (coreProfileFields.problem as string) || '',
      stage: stage as ProjectStage,
      category: inferCategory(coreProfileFields),
    })
  }

  // 3. Write core profile to idea-forge module
  await setDocument(`projects/${projectId}/modules`, 'idea-forge', {
    coreProfile: {
      problem: coreProfileFields.problem || '',
      solution: coreProfileFields.solution || '',
      targetAudience: coreProfileFields.targetAudience || '',
      valueProp: coreProfileFields.valueProp || '',
      category: inferCategory(coreProfileFields),
      status: 'in-progress',
    },
    updatedAt: serverTimestamp(),
  })

  // 4. Write onboarding meta
  const onboardingMeta: Record<string, unknown> = {
    ...metaFields,
    storyAnswer: storySkipped ? '' : storyAnswer,
    storySkipped,
    savedAt: serverTimestamp(),
  }
  // Only mark as completed if not partial (Save & Quit = partial)
  if (!partial) {
    onboardingMeta.completedAt = serverTimestamp()
  }
  await setDocument(`projects/${projectId}/meta`, 'onboarding', onboardingMeta)

  // 5. Update overall progress
  await updateDocument('projects', projectId, {
    'progress.overall': partial ? 0 : 1,
  })

  // 6. Set active project on user
  await updateDocument('users', uid, { activeProjectId: projectId })

  return projectId
}

// ─── Helpers ───

export function inferCategory(coreProfile: Record<string, string | string[]>): string {
  const combined = [
    coreProfile.problem,
    coreProfile.solution,
    coreProfile.targetAudience,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()

  if (combined.includes('ai') || combined.includes('machine learning')) return 'AI/ML'
  if (combined.includes('fintech') || combined.includes('payment') || combined.includes('banking')) return 'Fintech'
  if (combined.includes('health') || combined.includes('medical') || combined.includes('patient')) return 'Healthtech'
  if (combined.includes('education') || combined.includes('student') || combined.includes('learn')) return 'Edtech'
  if (combined.includes('marketplace') || combined.includes('ecommerce') || combined.includes('shop')) return 'E-commerce'
  if (combined.includes('developer') || combined.includes('api') || combined.includes('devtool')) return 'Developer Tools'
  if (combined.includes('social') || combined.includes('community')) return 'Social'
  if (combined.includes('saas') || combined.includes('subscription') || combined.includes('software')) return 'SaaS'
  return 'Other'
}

// ─── Admin: save question config ───

export async function saveOnboardingQuestions(questions: OnboardingQuestion[]): Promise<void> {
  await setDocument('config', 'onboarding-questions', {
    questions,
    updatedAt: serverTimestamp(),
  })
}

// ─── Fast Insight (AI Analysis) ───

export interface FastInsight {
  score: number
  observations: string[]
  analyzedAt: Date
}

export async function runFastInsight(
  projectId: string,
  coreProfileData: {
    problem: string
    solution: string
    targetAudience: string
    valueProp: string
    category: string
  },
): Promise<FastInsight> {
  const prompt = `You are a YCombinator startup advisor. Analyze this startup idea and provide a quick assessment.

**Startup Idea:**
- Problem: ${coreProfileData.problem}
- Solution: ${coreProfileData.solution}
- Target Audience: ${coreProfileData.targetAudience}
- Value Proposition: ${coreProfileData.valueProp}
- Category: ${coreProfileData.category}

**Task:** Return ONLY a JSON object (no markdown, no explanation) with this exact structure:
{
  "score": <number from 0-100>,
  "observations": ["observation 1", "observation 2", "observation 3"]
}

**Guidelines:**
- Score: 0-30 = weak, 31-60 = promising, 61-100 = strong
- Observations: 2-3 actionable insights (max 15 words each)
- Be honest but constructive`

  try {
    const response = await analyze(projectId, 'fast-insight', prompt, {
      responseFormat: 'json',
      maxTokens: 300,
    })

    const parsed = JSON.parse(response.content)
    const insight: FastInsight = {
      score: typeof parsed.score === 'number' ? Math.min(100, Math.max(0, parsed.score)) : 50,
      observations: Array.isArray(parsed.observations) ? parsed.observations.slice(0, 3) : ['Analysis in progress...'],
      analyzedAt: new Date(),
    }

    // Save to Firestore
    await setDocument(`projects/${projectId}/modules`, 'idea-forge', {
      fastInsight: insight,
    }, { merge: true })

    return insight
  } catch (error) {
    console.error('[onboarding] Fast insight failed:', error)
    // Return fallback insight
    const fallback: FastInsight = {
      score: 50,
      observations: ['AI analysis failed', 'Try running Deep Analysis in Idea Forge'],
      analyzedAt: new Date(),
    }

    // Still save fallback to Firestore
    await setDocument(`projects/${projectId}/modules`, 'idea-forge', {
      fastInsight: fallback,
    }, { merge: true }).catch(() => {})

    return fallback
  }
}
