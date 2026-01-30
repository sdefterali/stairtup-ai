/**
 * TASK-026: Progress Update Cloud Function
 *
 * Server-side authoritative progress tracking
 * Prevents client-side XP manipulation and ensures data consistency
 */

import { onCall, HttpsError } from 'firebase-functions/v2/https'
import * as admin from 'firebase-admin'
import { Timestamp, FieldValue } from 'firebase-admin/firestore'
import { XP_TABLE, LEVELS, type XPAction, type RewardsData } from './types'
import { updateStreak } from './streakUpdater'
import { checkNewBadges, calculateBadgeXP } from './badgeChecker'

interface BadgeMetadata {
  fieldCount?: number
  moduleCompleted?: string
  [key: string]: number | string | undefined
}

interface UpdateProgressRequest {
  projectId: string
  action: XPAction
  metadata?: BadgeMetadata
}

/**
 * Get level for given XP
 */
function getLevelForXP(xp: number) {
  let currentLevel = LEVELS[0]
  for (const level of LEVELS) {
    if (xp >= level.xpRequired) {
      currentLevel = level
    } else {
      break
    }
  }
  return currentLevel
}

/**
 * Main updateProgress callable function
 */
export const updateProgress = onCall<UpdateProgressRequest>(async (request) => {
    // 1. Authentication check
    if (!request.auth) {
      throw new HttpsError('unauthenticated', 'User must be authenticated')
    }

    const { projectId, action, metadata = {} } = request.data

    // 2. Validate inputs
    if (!projectId || !action) {
      throw new HttpsError('invalid-argument', 'projectId and action are required')
    }

    if (!XP_TABLE[action]) {
      throw new HttpsError('invalid-argument', `Unknown action: ${action}`)
    }

    const db = admin.firestore()
    const projectRef = db.collection('projects').doc(projectId)

    try {
      // 3. Run transaction for atomic updates
      const result = await db.runTransaction(async (transaction) => {
        // 3a. Read current project state
        const projectSnap = await transaction.get(projectRef)

        if (!projectSnap.exists) {
          throw new HttpsError('not-found', 'Project not found')
        }

        const projectData = projectSnap.data()!

        // Verify user owns this project
        if (projectData.userId !== request.auth!.uid) {
          throw new HttpsError('permission-denied', 'User does not own this project')
        }

        // Get current rewards data
        const currentRewards: RewardsData = projectData.rewards || {
          totalXP: 0,
          level: 0,
          levelName: 'Dreamer',
          badges: [],
          currentStreak: 0,
          longestStreak: 0,
          lastActiveDate: null,
        }

        // 3b. Calculate base XP
        const baseXP = XP_TABLE[action]

        // 3c. Update streak and get multiplier
        const streakResult = updateStreak(
          currentRewards.lastActiveDate,
          currentRewards.currentStreak,
          currentRewards.longestStreak,
        )

        // 3d. Calculate XP with streak multiplier
        const multipliedXP = Math.round(baseXP * streakResult.streakMultiplier)
        const totalActionXP = multipliedXP + streakResult.streakBonus

        // 3e. Calculate provisional total XP (before badge bonuses)
        const provisionalTotalXP = currentRewards.totalXP + totalActionXP

        // 3f. Check for newly unlocked badges
        const newBadges = checkNewBadges(
          currentRewards,
          metadata,
          streakResult.newStreak,
          provisionalTotalXP,
        )

        // 3g. Calculate badge XP bonus
        const badgeXP = calculateBadgeXP(newBadges)

        // 3h. Calculate final total XP
        const finalTotalXP = provisionalTotalXP + badgeXP

        // 3i. Calculate level
        const oldLevel = getLevelForXP(currentRewards.totalXP)
        const newLevel = getLevelForXP(finalTotalXP)
        const leveledUp = newLevel.level > oldLevel.level

        // 3j. Prepare badge objects for Firestore
        const newBadgeObjects = newBadges.map((badge) => ({
          id: badge.id,
          earnedAt: Timestamp.now(),
        }))

        // 3k. Atomic update
        transaction.update(projectRef, {
          'rewards.totalXP': finalTotalXP,
          'rewards.level': newLevel.level,
          'rewards.levelName': newLevel.name,
          'rewards.badges': FieldValue.arrayUnion(...newBadgeObjects),
          'rewards.currentStreak': streakResult.newStreak,
          'rewards.longestStreak': streakResult.newLongestStreak,
          'rewards.lastActiveDate': new Date().toISOString().split('T')[0],
          updatedAt: Timestamp.now(),
        })

        // 3l. Return result to client
        return {
          xpEarned: totalActionXP + badgeXP,
          totalXP: finalTotalXP,
          level: newLevel.level,
          levelName: newLevel.name,
          leveledUp,
          newlyUnlockedBadges: newBadges.map((badge) => ({
            id: badge.id,
            name: badge.name,
            icon: badge.icon,
            xpBonus: badge.xpBonus,
          })),
          streakDays: streakResult.newStreak,
          streakMultiplier: streakResult.streakMultiplier,
          streakBroken: streakResult.streakBroken,
        }
      })

      // Progress updated successfully
      return result
    } catch (error) {
      console.error('❌ Failed to update progress:', error)

      if (error instanceof HttpsError) {
        throw error
      }

      throw new HttpsError('internal', 'Failed to update progress', {
        originalError: error instanceof Error ? error.message : String(error),
      })
    }
  },
)
