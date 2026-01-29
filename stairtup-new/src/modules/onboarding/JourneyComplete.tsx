import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/shared/ui'
import { useAuthStore } from '@/core/store/authStore'
import { useProjectStore } from '@/core/store/projectStore'
import { useOnboardingStore } from './store'
import { completeOnboarding, runFastInsight, inferCategory } from './api'
import { getUserProjects } from '@/modules/project/api'
import { awardOnboardingXP } from '@/modules/progress/progressTracker'
import { toast } from '@/shared/ui'
import type { Project } from '@/modules/project/types'

const JOURNEY_STEPS = [
  { key: 'idea', label: 'Idea', emoji: '💡' },
  { key: 'validate', label: 'Validate', emoji: '🔍' },
  { key: 'build', label: 'Build', emoji: '🛠️' },
  { key: 'grow', label: 'Grow', emoji: '📈' },
  { key: 'fund', label: 'Fund', emoji: '💰' },
]

const STAGE_TO_STEP: Record<string, number> = {
  idea: 0,
  validation: 1,
  building: 2,
  growth: 3,
  fundraising: 4,
}

export default function JourneyComplete() {
  const navigate = useNavigate()
  const firebaseUser = useAuthStore((s) => s.firebaseUser)
  const { setProjects, setActiveProject } = useProjectStore()
  const { answers, conditionalAnswers, storyAnswer, storySkipped, questions, setIsLoading, setProjectId, reset } =
    useOnboardingStore()
  const [submitting, setSubmitting] = useState(false)

  const stageValue = (answers.stage as string) || 'idea'
  const activeStepIndex = STAGE_TO_STEP[stageValue] ?? 0

  function buildLocalProject(): Project & { id: string } {
    const stage = (answers.stage as string) || 'idea'
    const name = (answers.name as string) || 'My Startup'
    const now = new Date().toISOString()
    return {
      id: crypto.randomUUID(),
      userId: firebaseUser?.uid ?? '',
      members: [],
      name,
      description: (answers.problem as string) || '',
      stage: stage as Project['stage'],
      category: 'Other',
      logoURL: null,
      createdAt: { toDate: () => new Date(), seconds: Date.now() / 1000, nanoseconds: 0 } as unknown as Project['createdAt'],
      updatedAt: { toDate: () => new Date(), seconds: Date.now() / 1000, nanoseconds: 0 } as unknown as Project['updatedAt'],
      progress: { overall: 0, modules: {} },
      rewards: {
        totalXP: 0,
        level: 0,
        levelName: 'Dreamer',
        badges: [],
        currentStreak: 0,
        longestStreak: 0,
        lastActiveDate: now,
      },
      activeModules: ['dashboard', 'idea-forge', 'mentor'],
      settings: { currency: 'USD', industry: 'Other', targetRegion: '' },
    }
  }

  async function triggerFastInsight(projectId: string) {
    console.log('[JourneyComplete] triggerFastInsight called for project:', projectId)
    const coreProfileData = {
      problem: answers.problem as string,
      solution: answers.solution as string,
      targetAudience: answers.audience as string,
      valueProp: answers.valueProp as string,
      category: inferCategory({
        problem: answers.problem as string,
        solution: answers.solution as string,
        targetAudience: answers.audience as string,
      }),
    }
    console.log('[JourneyComplete] Core profile data prepared:', coreProfileData)

    try {
      console.log('[JourneyComplete] Calling runFastInsight...')
      await runFastInsight(projectId, coreProfileData)
      console.log('[JourneyComplete] runFastInsight completed successfully')
      // Success toast handled by overview widget via real-time listener
    } catch (error) {
      console.error('[JourneyComplete] Fast insight error:', error)
      console.error('[JourneyComplete] Error details:', {
        message: error instanceof Error ? error.message : String(error),
        type: typeof error,
        fullError: error,
      })
      // Silent failure - user can run deep analysis later
    }
  }

  async function handleStart() {
    if (!firebaseUser) return
    setSubmitting(true)
    setIsLoading(true)

    // Build local project from answers immediately — this is our guaranteed fallback
    const local = buildLocalProject()

    try {
      // Try to persist to Firestore (may succeed via offline cache, may throw, may hang)
      const projectId = await Promise.race([
        completeOnboarding({
          uid: firebaseUser.uid,
          answers,
          conditionalAnswers,
          storyAnswer,
          storySkipped,
          questions,
        }),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('timeout')), 8000),
        ),
      ])
      local.id = projectId
      setProjectId(projectId)

      // Trigger fast insight (non-blocking)
      triggerFastInsight(projectId)

      // Award onboarding XP (non-blocking)
      console.log('[JourneyComplete] Triggering XP award for project:', projectId)
      awardOnboardingXP(projectId, firebaseUser.uid).catch((err) =>
        console.warn('[onboarding] XP award failed:', err)
      )

      // Try to fetch the created project from Firestore
      try {
        const projects = await Promise.race([
          getUserProjects(firebaseUser.uid),
          new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error('timeout')), 3000),
          ),
        ])
        const created = projects.find((p) => p.id === projectId)
        if (created) {
          // Firestore had the project — use real data
          setProjects(projects)
          setActiveProject(created)
        } else {
          // Query returned but project not found — use local
          setProjects([local])
          setActiveProject(local)
        }
      } catch {
        // Query failed — use local
        setProjects([local])
        setActiveProject(local)
      }
    } catch (error) {
      // completeOnboarding failed or timed out — use local project
      console.warn('[onboarding] Firestore unavailable, using local project. Error:', error)
      setProjectId(local.id)
      setProjects([local])
      setActiveProject(local)

      // ✅ Still trigger AI analysis even if Firestore failed
      triggerFastInsight(local.id)

      // ✅ Still award XP even if Firestore failed
      console.log('[JourneyComplete] Triggering XP award for local project:', local.id)
      awardOnboardingXP(local.id, firebaseUser.uid).catch((err) =>
        console.warn('[onboarding] XP award failed:', err)
      )
    }

    // Navigate to overview first, then clean up
    toast.success('Your startup journey begins!')
    toast.info('AI is analyzing your idea...')
    setSubmitting(false)
    setIsLoading(false)
    navigate('/dashboard', { replace: true })
    // Defer reset so navigation completes before wizard re-renders to welcome phase
    setTimeout(() => reset(), 100)
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] w-full max-w-2xl mx-auto px-4">
      {/* Celebration */}
      <div className="text-5xl mb-6 animate-bounce">🚀</div>

      <h2 className="text-3xl sm:text-4xl font-bold text-white mb-2 text-center">
        Your Journey Begins!
      </h2>
      <p className="text-gray-400 text-center mb-10 max-w-md">
        Here's your path from idea to funding. We'll guide you every step of the way.
      </p>

      {/* Journey roadmap */}
      <div className="w-full mb-12">
        <div className="flex items-center justify-between relative">
          {/* Connecting line */}
          <div className="absolute top-6 left-8 right-8 h-0.5 bg-gray-800" />
          <div
            className="absolute top-6 left-8 h-0.5 bg-gradient-coral transition-all duration-500"
            style={{ width: `calc(${(activeStepIndex / (JOURNEY_STEPS.length - 1)) * 100}% - 64px)` }}
          />

          {JOURNEY_STEPS.map((step, i) => {
            const isActive = i === activeStepIndex
            const isPast = i < activeStepIndex
            return (
              <div key={step.key} className="flex flex-col items-center relative z-10">
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center text-xl transition-all ${
                    isActive
                      ? 'bg-gradient-coral shadow-lg shadow-primary/30 ring-4 ring-primary/20'
                      : isPast
                        ? 'bg-primary/20 ring-2 ring-primary/40'
                        : 'bg-gray-800 border-2 border-gray-800'
                  }`}
                >
                  {step.emoji}
                </div>
                <span
                  className={`mt-2 text-xs font-medium ${
                    isActive ? 'text-primary' : isPast ? 'text-gray-400' : 'text-gray-600'
                  }`}
                >
                  {step.label}
                </span>
                {isActive && (
                  <span className="mt-1 text-[10px] text-primary font-semibold uppercase tracking-wider">
                    You are here
                  </span>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* CTA */}
      <Button onClick={handleStart} loading={submitting} size="lg" className="px-12">
        Let's Start!
      </Button>
    </div>
  )
}
