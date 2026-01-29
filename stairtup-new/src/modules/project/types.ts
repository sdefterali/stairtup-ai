import type { Timestamp } from 'firebase/firestore'

export type ProjectStage = 'idea' | 'validation' | 'building' | 'growth' | 'fundraising'

export interface ProjectMember {
  userId: string
  role: 'owner' | 'editor' | 'viewer'
  joinedAt: Timestamp
}

export interface Badge {
  id: string
  name: string
  description: string
  icon: string
  earnedAt: Timestamp
}

export interface Project {
  userId: string
  members: ProjectMember[]
  name: string
  description: string
  stage: ProjectStage
  category: string
  logoURL: string | null
  createdAt: Timestamp
  updatedAt: Timestamp
  progress: {
    overall: number
    modules: Record<string, number>
  }
  rewards: {
    totalXP: number
    level: number
    levelName: string
    badges: Badge[]
    currentStreak: number
    longestStreak: number
    lastActiveDate: string
  }
  activeModules: string[]
  settings: {
    currency: string
    industry: string
    targetRegion: string
  }
}

export interface ProjectFormData {
  name: string
  description: string
  stage: ProjectStage
  category: string
}

export const STAGES: { value: ProjectStage; label: string }[] = [
  { value: 'idea', label: 'Idea' },
  { value: 'validation', label: 'Validation' },
  { value: 'building', label: 'Building' },
  { value: 'growth', label: 'Growth' },
  { value: 'fundraising', label: 'Fundraising' },
]

export const CATEGORIES = [
  'SaaS',
  'Marketplace',
  'AI/ML',
  'Fintech',
  'Healthtech',
  'Edtech',
  'E-commerce',
  'Social',
  'Developer Tools',
  'Other',
]
