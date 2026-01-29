import { useEffect } from 'react'
import { useProjectStore } from '@/core/store/projectStore'
import { useIdeaForgeStore } from '../store'
import { getIdeaForgeData, saveCoreProfile, runDeepAnalysis } from '../api'
import { toast } from '@/shared/ui'
import StepLayout from './StepLayout'
import AnalysisView from './AnalysisView'
import type { CoreProfileStep } from '../types'

const STEPS: CoreProfileStep[] = ['problem', 'solution', 'audience', 'valueProp', 'category']

const STEP_CONFIG: Record<
  CoreProfileStep,
  { title: string; description: string; sparkTip: string; placeholder: string; field: string }
> = {
  problem: {
    title: 'What problem are you solving?',
    description: 'Describe the pain point your target users experience.',
    sparkTip:
      'Be specific! "Students struggle to find affordable tutoring" is better than "Education is broken." Focus on who suffers and why.',
    placeholder:
      'e.g., Small business owners spend 10+ hours/week on manual bookkeeping because existing tools are too complex and expensive for their needs...',
    field: 'problem',
  },
  solution: {
    title: 'What is your solution?',
    description: 'How does your product solve this problem?',
    sparkTip:
      'Focus on the "how" — what makes your approach unique? Think about what users can do with your product that they can\'t do today.',
    placeholder:
      'e.g., An AI-powered bookkeeping assistant that automatically categorizes transactions, generates reports, and files taxes — no accounting knowledge needed...',
    field: 'solution',
  },
  audience: {
    title: 'Who is your target audience?',
    description: 'Define your ideal customer as specifically as possible.',
    sparkTip:
      'The narrower your initial audience, the easier it is to validate and grow. "College students in the US aged 18-24 preparing for GRE" > "students".',
    placeholder:
      'e.g., Solo founders and freelancers earning $50K-200K/year who currently use spreadsheets or basic tools for bookkeeping...',
    field: 'targetAudience',
  },
  valueProp: {
    title: 'What is your value proposition?',
    description: 'In one sentence, why should someone choose you?',
    sparkTip:
      'Great value props follow this formula: "We help [audience] achieve [outcome] by [unique mechanism], unlike [alternative]."',
    placeholder:
      'e.g., Effortless bookkeeping that saves 10 hours/week — for the price of a coffee subscription, with zero learning curve...',
    field: 'valueProp',
  },
  category: {
    title: 'What category best fits?',
    description: 'Select the industry or space your startup operates in.',
    sparkTip:
      'Pick the category that best describes your primary market. This helps AI provide more relevant analysis and competitor research.',
    placeholder: '',
    field: 'category',
  },
  analysis: {
    title: '',
    description: '',
    sparkTip: '',
    placeholder: '',
    field: '',
  },
}

const CATEGORIES = [
  'SaaS', 'Marketplace', 'AI/ML', 'Fintech', 'Healthtech',
  'Edtech', 'E-commerce', 'Social', 'Developer Tools', 'Other',
]

export default function CoreProfilePage() {
  const activeProject = useProjectStore((s) => s.activeProject)
  const {
    coreProfile,
    currentStep,
    isAnalyzing,
    setCoreProfileField,
    setCurrentStep,
    setAnalysis,
    setAnalyzing,
    setCoreProfile,
  } = useIdeaForgeStore()

  // Load existing data
  useEffect(() => {
    if (!activeProject) return

    async function load() {
      const data = await getIdeaForgeData(activeProject!.id)
      if (data?.coreProfile) {
        setCoreProfile(data.coreProfile)
        if (data.coreProfile.status === 'completed') {
          setCurrentStep('analysis')
        }
      }
    }

    load()
  }, [activeProject, setCoreProfile, setCurrentStep])

  const stepIndex = STEPS.indexOf(currentStep as CoreProfileStep)

  function goNext() {
    if (currentStep === 'category') {
      runAnalysis()
      return
    }
    const next = STEPS[stepIndex + 1]
    if (next) setCurrentStep(next)
  }

  function goBack() {
    if (stepIndex > 0) {
      setCurrentStep(STEPS[stepIndex - 1])
    }
  }

  async function runAnalysis() {
    if (!activeProject) return

    setCurrentStep('analysis')
    setAnalyzing(true)

    // Save first
    await saveCoreProfile(activeProject.id, coreProfile)

    try {
      const analysis = await runDeepAnalysis(activeProject.id, coreProfile)
      setAnalysis(analysis)
      await saveCoreProfile(activeProject.id, {
        ...coreProfile,
        analysis,
        ideaScore: analysis.overallScore,
        status: 'completed',
      })
      toast.success('Idea analysis complete!')
    } catch {
      toast.error('Analysis failed. Please try again.')
    } finally {
      setAnalyzing(false)
    }
  }

  // Analysis view
  if (currentStep === 'analysis') {
    return (
      <AnalysisView
        analysis={coreProfile.analysis}
        isLoading={isAnalyzing}
        onRerun={runAnalysis}
        onEdit={() => setCurrentStep('problem')}
      />
    )
  }

  const config = STEP_CONFIG[currentStep]
  const fieldValue = coreProfile[config.field as keyof typeof coreProfile] as string

  return (
    <StepLayout
      stepNumber={stepIndex}
      totalSteps={STEPS.length}
      title={config.title}
      description={config.description}
      sparkTip={config.sparkTip}
      onNext={goNext}
      onBack={stepIndex > 0 ? goBack : undefined}
      canProceed={fieldValue.trim().length > 0}
      nextLabel={currentStep === 'category' ? 'Analyze My Idea' : 'Continue'}
    >
      {currentStep === 'category' ? (
        <div className="grid grid-cols-2 gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCoreProfileField('category', cat)}
              className={`p-3 rounded-lg border text-sm font-medium text-left transition-colors ${
                coreProfile.category === cat
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300 hover:border-primary/50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      ) : (
        <textarea
          value={fieldValue}
          onChange={(e) => setCoreProfileField(config.field as keyof typeof coreProfile, e.target.value)}
          placeholder={config.placeholder}
          rows={5}
          className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-3 text-sm text-gray-900 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none"
        />
      )}
    </StepLayout>
  )
}
