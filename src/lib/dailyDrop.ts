import { db } from '@/lib/db/client';
import { dailyDrops } from '@/lib/db/schema';
import { getPopularMovies } from '@/lib/api/tmdb';
import { getUtcDateString } from '@/lib/streak';
import { eq, gte } from 'drizzle-orm';

const AVOID_REPEAT_DAYS = 90;

export interface DailyDrop {
  tmdbMovieId: number;
  title: string;
  backdropPath: string | null;
}

// Picks (and persists) today's featured movie, so every visitor sees the same one all day.
export async function getOrCreateTodayDrop(): Promise<DailyDrop> {
  const today = getUtcDateString();

  const existing = await db.query.dailyDrops.findFirst({
    where: eq(dailyDrops.dropDate, today),
  });
  if (existing) {
    return toDailyDrop(existing);
  }

  const cutoff = getUtcDateString(new Date(Date.now() - AVOID_REPEAT_DAYS * 24 * 60 * 60 * 1000));
  const recentDrops = await db
    .select({ tmdbMovieId: dailyDrops.tmdbMovieId })
    .from(dailyDrops)
    .where(gte(dailyDrops.dropDate, cutoff));
  const recentIds = new Set(recentDrops.map((d) => d.tmdbMovieId));

  const candidates = await getPopularMovies();
  const pool = candidates.filter((m) => !recentIds.has(m.id));
  const choices = pool.length > 0 ? pool : candidates;
  const pick = choices[Math.floor(Math.random() * choices.length)];

  if (!pick) {
    throw new Error('No candidate movies available for daily drop');
  }

  const [inserted] = await db
    .insert(dailyDrops)
    .values({
      dropDate: today,
      tmdbMovieId: pick.id,
      title: pick.title,
      backdropPath: pick.backdropPath,
    })
    .onConflictDoNothing({ target: dailyDrops.dropDate })
    .returning();

  if (inserted) {
    return toDailyDrop(inserted);
  }

  // Another concurrent request won the race to insert today's row - read it back.
  const winner = await db.query.dailyDrops.findFirst({ where: eq(dailyDrops.dropDate, today) });
  if (!winner) {
    throw new Error('Failed to resolve daily drop after insert conflict');
  }
  return toDailyDrop(winner);
}

function toDailyDrop(row: { tmdbMovieId: number; title: string; backdropPath: string | null }): DailyDrop {
  return { tmdbMovieId: row.tmdbMovieId, title: row.title, backdropPath: row.backdropPath };
}
