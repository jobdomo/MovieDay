// Streak day boundary is UTC midnight, matching CountdownTimer / today-movie.
export function getUtcDateString(date: Date = new Date()): string {
  return date.toISOString().slice(0, 10); // 'YYYY-MM-DD'
}

function getPreviousUtcDateString(dateStr: string): string {
  const prev = new Date(`${dateStr}T00:00:00.000Z`);
  prev.setUTCDate(prev.getUTCDate() - 1);
  return getUtcDateString(prev);
}

/**
 * Given a user's existing streak state and today's UTC date, returns the streak
 * that should be stored after logging a movie "today".
 *
 * - Same day as last log: streak unchanged.
 * - Last log was exactly yesterday: streak increments by 1.
 * - Any other gap (or no prior log): streak resets to 1.
 */
export function computeNextStreak(
  currentStreak: number,
  lastStreakDate: string | null,
  today: string
): { streak: number; isNewDay: boolean } {
  if (lastStreakDate === today) {
    return { streak: currentStreak, isNewDay: false };
  }

  const wasConsecutive = lastStreakDate === getPreviousUtcDateString(today);
  return { streak: wasConsecutive ? currentStreak + 1 : 1, isNewDay: true };
}
