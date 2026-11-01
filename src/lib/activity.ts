import { db } from '@/lib/db/client';
import { users, watchedMovies } from '@/lib/db/schema';
import { desc, eq } from 'drizzle-orm';

export interface ActivityItem {
  id: string;
  username: string;
  movieTitle: string;
  posterPath: string | null;
  rating: number | null;
  watchedAt: Date;
}

// Site-wide feed of recently logged movies, across all users - Letterboxd-style activity feed.
export async function getRecentActivity(limit = 10): Promise<ActivityItem[]> {
  const rows = await db
    .select({
      id: watchedMovies.id,
      username: users.username,
      movieTitle: watchedMovies.movieTitle,
      posterPath: watchedMovies.posterPath,
      rating: watchedMovies.rating,
      watchedAt: watchedMovies.watchedAt,
    })
    .from(watchedMovies)
    .innerJoin(users, eq(watchedMovies.userId, users.id))
    .orderBy(desc(watchedMovies.watchedAt))
    .limit(limit);

  return rows.map((r) => ({ ...r, username: r.username ?? 'Anonymous' }));
}
