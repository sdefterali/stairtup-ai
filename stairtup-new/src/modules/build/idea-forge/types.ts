export interface CoreProfileData {
  problem: string
  solution: string
  targetAudience: string
  valueProp: string
  category: string
  ideaScore: number | null
  analysis: IdeaAnalysis | null
  status: 'not-started' | 'in-progress' | 'completed'
}

export interface IdeaAnalysis {
  overallScore: number
  scores: {
    problemClarity: number
    solutionViability: number
    marketPotential: number
    uniqueValue: number
    feasibility: number
  }
  strengths: string[]
  weaknesses: string[]
  suggestions: string[]
}

export interface MarketIntelData {
  tam: number | null
  sam: number | null
  som: number | null
  competitors: Competitor[]
  trends: string[]
  status: 'not-started' | 'in-progress' | 'completed'
}

export interface Competitor {
  name: string
  strength: string
  weakness: string
}

export interface ValidationData {
  interviews: InterviewNote[]
  surveyResponses: number
  validationScore: number
  status: 'not-started' | 'in-progress' | 'completed'
}

export interface InterviewNote {
  id: string
  date: string
  personName: string
  notes: string
  keyInsights: string[]
}

export interface IdeaForgeModuleData {
  coreProfile: CoreProfileData
  marketIntel: MarketIntelData
  validation: ValidationData
  pivotLab: { status: 'locked' | 'not-started' | 'in-progress' | 'completed' }
  fastInsight?: {
    score: number
    observations: string[]
    analyzedAt: Date
  }
}

export type CoreProfileStep = 'problem' | 'solution' | 'audience' | 'valueProp' | 'category' | 'analysis'
