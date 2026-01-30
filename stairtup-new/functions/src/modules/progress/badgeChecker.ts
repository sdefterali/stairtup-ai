/**
 * TASK-026: Badge Unlock Detection
 *
 * Checks badge conditions and returns newly unlocked badges
 */

import { BADGE_DEFINITIONS, type BadgeDefinition, type RewardsData } from './types'

/**
 * Check if a badge condition is met
 */
function checkBadgeCondition(
  badge: BadgeDefinition,
  metadata: Record<string, any>,
  currentStreak: number,
  totalXP: number,
): boolean {
  const { condition } = badge

  switch (condition.type) {
    case 'field_count':
      return (metadata.fieldCount || 0) >= condition.target

    case 'module_complete':
      return metadata.moduleCompleted === condition.module

    case 'streak':
      return currentStreak >= condition.target

    case 'score':
      if (!condition.field) return false
      return (metadata[condition.field] || 0) >= condition.target

    case 'action_count':
      if (!condition.field) return false
      return (metadata[condition.field] || 0) >= condition.target

    default:
      return false
  }
}

/**
 * Check for newly unlocked badges
 */
export function checkNewBadges(
  currentRewards: RewardsData,
  metadata: Record<string, any>,
  newStreak: number,
  newTotalXP: number,
): BadgeDefinition[] {
  const earnedBadgeIds = currentRewards.badges.map((b) => b.id)
  const newlyUnlocked: BadgeDefinition[] = []

  for (const badgeDef of BADGE_DEFINITIONS) {
    // Skip if already earned
    if (earnedBadgeIds.includes(badgeDef.id)) continue

    // Check if condition is met
    if (checkBadgeCondition(badgeDef, metadata, newStreak, newTotalXP)) {
      newlyUnlocked.push(badgeDef)
    }
  }

  return newlyUnlocked
}

/**
 * Calculate total XP bonus from badges
 */
export function calculateBadgeXP(badges: BadgeDefinition[]): number {
  return badges.reduce((sum, badge) => sum + badge.xpBonus, 0)
}
