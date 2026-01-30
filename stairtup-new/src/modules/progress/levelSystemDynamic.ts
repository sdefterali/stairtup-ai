import { getDocument } from '@/core/firebase/firestore'
import { LEVELS as DEFAULT_LEVELS } from './constants'
import type { LevelDefinition } from './types'

let cachedLevels: LevelDefinition[] | null = null

/**
 * Load levels from Firestore (cached)
 * Falls back to default levels if Firestore is unavailable
 */
export async function loadLevels(): Promise<LevelDefinition[]> {
  if (cachedLevels) {
    return cachedLevels
  }

  try {
    const levelsDoc = await getDocument('config', 'level-system')
    if (levelsDoc && 'levels' in levelsDoc && Array.isArray(levelsDoc.levels)) {
      cachedLevels = levelsDoc.levels as LevelDefinition[]
      return cachedLevels
    }
  } catch (error) {
    console.warn('[LevelSystem] Failed to load levels from Firestore, using defaults:', error)
  }

  // Fallback to default levels
  cachedLevels = DEFAULT_LEVELS
  return cachedLevels
}

/**
 * Clear the levels cache (call after admin updates levels)
 */
export function clearLevelsCache() {
  cachedLevels = null
}

/**
 * Get the current level based on total XP (async version)
 */
export async function getLevelForXPAsync(totalXP: number): Promise<LevelDefinition> {
  const levels = await loadLevels()
  let current = levels[0]
  for (const level of levels) {
    if (totalXP >= level.xpRequired) {
      current = level
    } else {
      break
    }
  }
  return current
}

/**
 * Get the next level (async version)
 */
export async function getNextLevelAsync(currentLevel: number): Promise<LevelDefinition | null> {
  const levels = await loadLevels()
  const next = levels.find((l) => l.level === currentLevel + 1)
  return next || null
}

/**
 * Get XP progress to next level (async version)
 */
export async function getXPToNextLevelAsync(totalXP: number): Promise<{ current: number; needed: number }> {
  const currentLevel = await getLevelForXPAsync(totalXP)
  const nextLevel = await getNextLevelAsync(currentLevel.level)

  if (!nextLevel) {
    return { current: totalXP - currentLevel.xpRequired, needed: 0 }
  }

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
 * Get formatted XP display for current level (async version)
 */
export async function getXPDisplayAsync(totalXP: number): Promise<{
  currentXP: number
  neededXP: number
  percentage: number
  currentLevel: LevelDefinition
  nextLevel: LevelDefinition | null
}> {
  const { current, needed } = await getXPToNextLevelAsync(totalXP)
  const currentLevel = await getLevelForXPAsync(totalXP)
  const nextLevel = await getNextLevelAsync(currentLevel.level)
  const percentage = getXPProgressPercentage(current, needed)

  return {
    currentXP: current,
    neededXP: needed,
    percentage,
    currentLevel,
    nextLevel,
  }
}
