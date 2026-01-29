import { create } from 'zustand'
import type { BadgeDefinition } from '@/modules/progress/types'

interface EarnedBadge {
  id: string
  earnedAt: string
}

interface ProgressState {
  totalXP: number
  level: number
  levelName: string
  badges: EarnedBadge[]
  currentStreak: number
  longestStreak: number
  lastActiveDate: string
  overallProgress: number
  moduleProgress: Record<string, number>
  isAnimatingLevelUp: boolean
  animationProgress: number

  setProgress: (data: Partial<ProgressState>) => void
  addXP: (amount: number) => void
  addBadge: (badge: BadgeDefinition) => void
  startLevelUpAnimation: () => void
  updateAnimationProgress: (progress: number) => void
  endLevelUpAnimation: () => void
  reset: () => void
}

export const useProgressStore = create<ProgressState>((set) => ({
  totalXP: 0,
  level: 0,
  levelName: 'Dreamer',
  badges: [],
  currentStreak: 0,
  longestStreak: 0,
  lastActiveDate: '',
  overallProgress: 0,
  moduleProgress: {},
  isAnimatingLevelUp: false,
  animationProgress: 0,

  setProgress: (data) => set((s) => ({ ...s, ...data })),
  addXP: (amount) =>
    set((s) => ({ totalXP: s.totalXP + amount })),
  addBadge: (badge) =>
    set((s) => ({
      badges: [...s.badges, { id: badge.id, earnedAt: new Date().toISOString() }],
      totalXP: s.totalXP + badge.xpBonus,
    })),
  startLevelUpAnimation: () =>
    set({ isAnimatingLevelUp: true, animationProgress: 0 }),
  updateAnimationProgress: (progress) =>
    set({ animationProgress: progress }),
  endLevelUpAnimation: () =>
    set({ isAnimatingLevelUp: false, animationProgress: 0 }),
  reset: () =>
    set({
      totalXP: 0,
      level: 0,
      levelName: 'Dreamer',
      badges: [],
      currentStreak: 0,
      longestStreak: 0,
      lastActiveDate: '',
      overallProgress: 0,
      moduleProgress: {},
      isAnimatingLevelUp: false,
      animationProgress: 0,
    }),
}))
