/**
 * TASK-026: Client-Side Progress API
 *
 * Wrapper for server-side updateProgress Cloud Function
 */

import { httpsCallable } from 'firebase/functions'
import { functions } from '@/core/firebase/config'
import type { XPAction } from './types'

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

interface UpdateProgressResponse {
  xpEarned: number
  totalXP: number
  level: number
  levelName: string
  leveledUp: boolean
  newlyUnlockedBadges: Array<{
    id: string
    name: string
    icon: string
    xpBonus: number
  }>
  streakDays: number
  streakMultiplier: number
  streakBroken: boolean
}

/**
 * Update progress (awards XP, checks level-up, badges, streaks)
 *
 * @example
 * ```typescript
 * const result = await updateProgress({
 *   projectId: activeProject.id,
 *   action: 'complete_field',
 *   metadata: { fieldName: 'problem' }
 * })
 *
 * toast.success(`+${result.xpEarned} XP`)
 * if (result.leveledUp) {
 *   toast.success(`Level Up! You're now ${result.levelName}!`)
 * }
 * ```
 */
export async function updateProgress(
  request: UpdateProgressRequest,
): Promise<UpdateProgressResponse> {
  const updateProgressFn = httpsCallable<UpdateProgressRequest, UpdateProgressResponse>(
    functions,
    'updateProgress',
  )

  const result = await updateProgressFn(request)
  return result.data
}
