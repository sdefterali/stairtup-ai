function getToday(): string {
  return new Date().toISOString().split('T')[0]
}

function getYesterday(): string {
  const d = new Date()
  d.setDate(d.getDate() - 1)
  return d.toISOString().split('T')[0]
}

export function calculateStreak(
  lastActiveDate: string,
  currentStreak: number,
): { newStreak: number; streakBroken: boolean } {
  const today = getToday()

  if (lastActiveDate === today) {
    return { newStreak: currentStreak, streakBroken: false }
  }

  if (lastActiveDate === getYesterday()) {
    return { newStreak: currentStreak + 1, streakBroken: false }
  }

  return { newStreak: 1, streakBroken: currentStreak > 0 }
}
