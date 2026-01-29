import { getDocument, updateDocument, serverTimestamp } from '@/core/firebase/firestore'
import { calculateXP } from './xpCalculator'
import { getLevelForXP } from './levelSystem'
import { BADGE_DEFINITIONS } from './constants'
import type { XPAction, BadgeDefinition } from './types'
import { toast } from 'react-hot-toast'

interface ProgressData {
  totalXP: number
  level: number
  levelName: string
  badges: Array<{ id: string; earnedAt: string }>
  currentStreak: number
  longestStreak: number
  lastActiveDate: string
}

interface TrackActionOptions {
  projectId: string
  action: XPAction
  userId: string
  metadata?: Record<string, any>
  silent?: boolean // Don't show toast notifications
}

/**
 * Track a user action and award XP, check for level-ups, and badges
 */
export async function trackAction(options: TrackActionOptions): Promise<{
  xpEarned: number
  leveledUp: boolean
  newLevel?: number
  badgesEarned: BadgeDefinition[]
}> {
  const { projectId, action, metadata = {}, silent = false } = options

  console.log('[trackAction] Starting for project:', projectId, 'action:', action)

  try {
    // Get current progress from project document
    const projectDoc = await getDocument('projects', projectId)
    console.log('[trackAction] Project doc:', projectDoc)
    const rewardsData = (projectDoc as any)?.rewards
    console.log('[trackAction] Current rewards data:', rewardsData)
    const currentProgress: ProgressData = rewardsData || {
      totalXP: 0,
      level: 0,
      levelName: 'Dreamer',
      badges: [],
      currentStreak: 0,
      longestStreak: 0,
      lastActiveDate: '',
    }

    // Calculate XP earned
    const xpEarned = calculateXP(action, currentProgress.currentStreak)
    const newTotalXP = currentProgress.totalXP + xpEarned

    // Check for level-up
    const oldLevel = getLevelForXP(currentProgress.totalXP)
    const newLevel = getLevelForXP(newTotalXP)
    const leveledUp = newLevel.level > oldLevel.level

    // Update streak
    const today = new Date().toISOString().split('T')[0]
    const lastActive = currentProgress.lastActiveDate
    let newStreak = currentProgress.currentStreak
    let newLongestStreak = currentProgress.longestStreak

    if (lastActive !== today) {
      const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0]
      if (lastActive === yesterday) {
        newStreak += 1
      } else if (!lastActive) {
        newStreak = 1
      } else {
        newStreak = 1 // Streak broken
      }
      newLongestStreak = Math.max(newStreak, newLongestStreak)
    }

    // Check for new badges
    const badgesEarned: BadgeDefinition[] = []
    for (const badgeDef of BADGE_DEFINITIONS) {
      const alreadyEarned = currentProgress.badges.some((b) => b.id === badgeDef.id)
      if (!alreadyEarned && checkBadgeCondition(badgeDef, metadata, newStreak, newTotalXP)) {
        badgesEarned.push(badgeDef)
      }
    }

    // Add badge XP bonus
    const badgeXP = badgesEarned.reduce((sum, badge) => sum + badge.xpBonus, 0)
    const finalTotalXP = newTotalXP + badgeXP

    // Update Firestore
    console.log('[trackAction] Updating Firestore with:', {
      totalXP: finalTotalXP,
      level: newLevel.level,
      levelName: newLevel.name,
      xpEarned: xpEarned + badgeXP,
      leveledUp
    })

    await updateDocument(`projects`, projectId, {
      'rewards.totalXP': finalTotalXP,
      'rewards.level': newLevel.level,
      'rewards.levelName': newLevel.name,
      'rewards.badges': [
        ...currentProgress.badges,
        ...badgesEarned.map((b) => ({ id: b.id, earnedAt: new Date().toISOString() })),
      ],
      'rewards.currentStreak': newStreak,
      'rewards.longestStreak': newLongestStreak,
      'rewards.lastActiveDate': today,
      updatedAt: serverTimestamp(),
    })

    console.log('[trackAction] Firestore update complete!')

    // Show notifications
    if (!silent) {
      toast.success(`+${xpEarned + badgeXP} XP`, {
        icon: '⭐',
        duration: 2000,
      })

      if (leveledUp) {
        toast.success(`Level Up! You're now a ${newLevel.name}!`, {
          icon: '🎉',
          duration: 4000,
        })
      }

      badgesEarned.forEach((badge) => {
        toast.success(`Badge Unlocked: ${badge.name}`, {
          icon: badge.icon,
          duration: 3000,
        })
      })
    }

    return {
      xpEarned: xpEarned + badgeXP,
      leveledUp,
      newLevel: leveledUp ? newLevel.level : undefined,
      badgesEarned,
    }
  } catch (error) {
    console.error('[ProgressTracker] Failed to track action:', error)
    return {
      xpEarned: 0,
      leveledUp: false,
      badgesEarned: [],
    }
  }
}

/**
 * Check if a badge condition is met
 */
function checkBadgeCondition(
  badge: BadgeDefinition,
  metadata: Record<string, any>,
  streak: number,
  _totalXP: number
): boolean {
  const { condition } = badge

  switch (condition.type) {
    case 'field_count':
      return (metadata.fieldCount || 0) >= condition.target

    case 'module_complete':
      return metadata.moduleCompleted === condition.module

    case 'streak':
      return streak >= condition.target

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
 * Award XP for completing onboarding
 */
export async function awardOnboardingXP(projectId: string, userId: string): Promise<number> {
  // Award XP for completing onboarding - 150 XP total
  // This will take them from Level 0 (0 XP) to Level 1 (100 XP) with 50 XP progress toward Level 2
  const result = await trackAction({
    projectId,
    action: 'complete_submodule', // 50 XP
    userId,
    metadata: {
      moduleCompleted: 'onboarding',
      fieldCount: 10
    },
  })

  // Award additional XP for starting their journey
  const bonus1 = await trackAction({
    projectId,
    action: 'complete_submodule', // 50 XP
    userId,
    metadata: {
      moduleCompleted: 'journey-start',
      fieldCount: 10
    },
  })

  // Award extra XP for completing profile
  const bonus2 = await trackAction({
    projectId,
    action: 'complete_submodule', // 50 XP
    userId,
    metadata: {
      moduleCompleted: 'profile-complete',
      fieldCount: 10
    },
  })

  const totalXP = result.xpEarned + bonus1.xpEarned + bonus2.xpEarned
  console.log('[awardOnboardingXP] Awarded', totalXP, 'XP for onboarding completion')
  return totalXP
}
