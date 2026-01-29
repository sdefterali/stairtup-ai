import { create } from 'zustand'
import type { CoreProfileData, CoreProfileStep, IdeaAnalysis } from './types'

const INITIAL_CORE_PROFILE: CoreProfileData = {
  problem: '',
  solution: '',
  targetAudience: '',
  valueProp: '',
  category: '',
  ideaScore: null,
  analysis: null,
  status: 'not-started',
}

interface IdeaForgeState {
  coreProfile: CoreProfileData
  currentStep: CoreProfileStep
  isAnalyzing: boolean

  setCoreProfileField: (field: keyof CoreProfileData, value: string) => void
  setCoreProfile: (data: Partial<CoreProfileData>) => void
  setCurrentStep: (step: CoreProfileStep) => void
  setAnalysis: (analysis: IdeaAnalysis) => void
  setAnalyzing: (analyzing: boolean) => void
  reset: () => void
}

export const useIdeaForgeStore = create<IdeaForgeState>((set) => ({
  coreProfile: INITIAL_CORE_PROFILE,
  currentStep: 'problem',
  isAnalyzing: false,

  setCoreProfileField: (field, value) =>
    set((s) => ({
      coreProfile: { ...s.coreProfile, [field]: value, status: 'in-progress' },
    })),
  setCoreProfile: (data) =>
    set((s) => ({
      coreProfile: { ...s.coreProfile, ...data },
    })),
  setCurrentStep: (currentStep) => set({ currentStep }),
  setAnalysis: (analysis) =>
    set((s) => ({
      coreProfile: {
        ...s.coreProfile,
        analysis,
        ideaScore: analysis.overallScore,
        status: 'completed',
      },
    })),
  setAnalyzing: (isAnalyzing) => set({ isAnalyzing }),
  reset: () => set({ coreProfile: INITIAL_CORE_PROFILE, currentStep: 'problem', isAnalyzing: false }),
}))
