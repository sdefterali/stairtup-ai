/**
 * TASK-026: Streak Update Logic
 *
 * Handles daily streak tracking with multipliers
 */

export interface StreakResult {
  newStreak: number
  newLongestStreak: number
  streakBroken: boolean
  streakBonus: number
  streakMultiplier: number
}

/**
 * Calculate streak multiplier based on current streak
 */
export function getStreakMultiplier(streak: number): number {
  if (streak >= 30) return 1.5
  if (streak >= 14) return 1.3
  if (streak >= 7) return 1.2
  if (streak >= 3) return 1.1
  return 1.0
}

/**
 * Update streak based on last active date
 */
export function updateStreak(
  lastActiveDate: string | null,
  currentStreak: number,
  longestStreak: number,
): StreakResult {
  const today = new Date().toISOString().split('T')[0]
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0]

  let newStreak = currentStreak
  let streakBroken = false
  let streakBonus = 0

  // First time activity
  if (!lastActiveDate) {
    newStreak = 1
  }
  // Already active today - no change
  else if (lastActiveDate === today) {
    // Keep current streak
  }
  // Active yesterday - increment streak
  else if (lastActiveDate === yesterday) {
    newStreak = currentStreak + 1

    // Check for streak milestone bonuses
    if (newStreak === 7) {
      streakBonus = 50 // 7-day streak bonus
    } else if (newStreak === 30) {
      streakBonus = 200 // 30-day streak bonus
    }
  }
  // Streak broken - reset to 1
  else {
    newStreak = 1
    streakBroken = true
  }

  const newLongestStreak = Math.max(newStreak, longestStreak)
  const streakMultiplier = getStreakMultiplier(newStreak)

  return {
    newStreak,
    newLongestStreak,
    streakBroken,
    streakBonus,
    streakMultiplier,
  }
}
