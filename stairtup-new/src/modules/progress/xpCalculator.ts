import { XP_TABLE } from './constants'
import type { XPAction } from './types'

export function getStreakMultiplier(streak: number): number {
  if (streak >= 30) return 1.5
  if (streak >= 14) return 1.3
  if (streak >= 7) return 1.2
  if (streak >= 3) return 1.1
  return 1.0
}

export function calculateXP(action: XPAction, streak: number = 0): number {
  const baseXP = XP_TABLE[action]
  const multiplier = getStreakMultiplier(streak)
  return Math.round(baseXP * multiplier)
}
