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

  setProgress: (data: Partial<ProgressState>) => void
  addXP: (amount: number) => void
  addBadge: (badge: BadgeDefinition) => void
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

  setProgress: (data) => set((s) => ({ ...s, ...data })),
  addXP: (amount) =>
    set((s) => ({ totalXP: s.totalXP + amount })),
  addBadge: (badge) =>
    set((s) => ({
      badges: [...s.badges, { id: badge.id, earnedAt: new Date().toISOString() }],
      totalXP: s.totalXP + badge.xpBonus,
    })),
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
    }),
}))
