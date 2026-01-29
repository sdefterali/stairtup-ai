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
