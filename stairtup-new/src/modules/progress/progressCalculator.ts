import { MODULE_WEIGHTS } from './constants'

export function calculateOverallProgress(moduleProgress: Record<string, number>): number {
  let total = 0
  let weightSum = 0

  for (const [moduleId, weight] of Object.entries(MODULE_WEIGHTS)) {
    const progress = moduleProgress[moduleId] || 0
    total += progress * weight
    weightSum += weight
  }

  if (weightSum === 0) return 0
  return Math.round(total / weightSum)
}

export function calculateModuleProgress(completedFields: string[], totalFields: number): number {
  if (totalFields === 0) return 0
  return Math.round((completedFields.length / totalFields) * 100)
}
