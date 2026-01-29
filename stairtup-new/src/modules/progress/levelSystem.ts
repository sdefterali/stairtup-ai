import { LEVELS } from './constants'
import type { LevelDefinition } from './types'

export function getLevelForXP(totalXP: number): LevelDefinition {
  let current = LEVELS[0]
  for (const level of LEVELS) {
    if (totalXP >= level.xpRequired) {
      current = level
    } else {
      break
    }
  }
  return current
}

export function getNextLevel(currentLevel: number): LevelDefinition | null {
  const next = LEVELS.find((l) => l.level === currentLevel + 1)
  return next || null
}

export function getXPToNextLevel(totalXP: number): { current: number; needed: number } {
  const currentLevel = getLevelForXP(totalXP)
  const nextLevel = getNextLevel(currentLevel.level)
  if (!nextLevel) return { current: totalXP - currentLevel.xpRequired, needed: 0 }

  return {
    current: totalXP - currentLevel.xpRequired,
    needed: nextLevel.xpRequired - currentLevel.xpRequired,
  }
}

/**
 * Calculate XP bar progress percentage with minimum visibility
 * Ensures bar is never completely empty (minimum 5% for visual feedback)
 */
export function getXPProgressPercentage(current: number, needed: number): number {
  if (needed === 0) return 100 // Max level reached

  const actualProgress = (current / needed) * 100
  const minProgress = 5 // Minimum 5% to show progress is happening

  // If progress is 0, show minimum. Otherwise show actual progress.
  return actualProgress === 0 ? minProgress : Math.round(actualProgress)
}

/**
 * Get formatted XP display for current level
 */
export function getXPDisplay(totalXP: number): {
  currentXP: number
  neededXP: number
  percentage: number
  currentLevel: LevelDefinition
  nextLevel: LevelDefinition | null
} {
  const { current, needed } = getXPToNextLevel(totalXP)
  const currentLevel = getLevelForXP(totalXP)
  const nextLevel = getNextLevel(currentLevel.level)
  const percentage = getXPProgressPercentage(current, needed)

  return {
    currentXP: current,
    neededXP: needed,
    percentage,
    currentLevel,
    nextLevel,
  }
}
