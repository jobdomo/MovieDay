import { db } from '@/lib/db/client';
import { watchedMovies } from '@/lib/db/schema';
import { and, eq, gte } from 'drizzle-orm';

export interface MonthlyStats {
  thisMonth: number;
  lastMonth: number;
}

// Counts movies logged in the current and previous UTC calendar month, for the "Movies watched this month" card.
export async function getMonthlyStats(userId: string): Promise<MonthlyStats> {
  const now = new Date();
  const startOfThisMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const startOfLastMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1));

  const rows = await db
    .select({ watchedAt: watchedMovies.watchedAt })
    .from(watchedMovies)
    .where(and(eq(watchedMovies.userId, userId), gte(watchedMovies.watchedAt, startOfLastMonth)));

  let thisMonth = 0;
  let lastMonth = 0;
  for (const row of rows) {
    if (row.watchedAt >= startOfThisMonth) thisMonth++;
    else lastMonth++;
  }

  return { thisMonth, lastMonth };
}
