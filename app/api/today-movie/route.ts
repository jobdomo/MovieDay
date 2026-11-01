// app/api/today-movie/route.ts
import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { db } from '@/lib/db/client';
import { users, watchedMovies } from '@/lib/db/schema';
import { getMovieDetails } from '@/lib/api/tmdb';
import { getTopComments } from '@/lib/comments';
import { getOrCreateTodayDrop } from '@/lib/dailyDrop';
import { getRecentActivity } from '@/lib/activity';
import { getMonthlyStats } from '@/lib/stats';
import { eq, and } from 'drizzle-orm';

export async function GET() {
  try {
    const drop = await getOrCreateTodayDrop();
    const tmdbId = drop.tmdbMovieId;
    const session = await auth();
    const userId = session?.user?.id;

    const [watched, user, comments, recentActivity, monthlyStats] = await Promise.all([
      userId
        ? db.query.watchedMovies.findFirst({
            where: and(
              eq(watchedMovies.userId, userId),
              eq(watchedMovies.tmdbMovieId, tmdbId)
            ),
          })
        : null,
      userId
        ? db.query.users.findFirst({
            where: eq(users.id, userId),
            columns: { currentStreak: true },
          })
        : null,
      getTopComments(tmdbId, userId),
      getRecentActivity(),
      userId ? getMonthlyStats(userId) : null,
    ]);

    const movieData = await getMovieDetails(tmdbId);

    return NextResponse.json({
      id: movieData.id,
      title: movieData.title,
      backdropPath: movieData.backdropUrl,
      overview: movieData.overview,
      providers: movieData.providers,
      watched: Boolean(watched),
      userRating: watched?.rating ?? null,
      currentStreak: user?.currentStreak ?? 0,
      comments,
      recentActivity,
      moviesThisMonth: monthlyStats?.thisMonth ?? 0,
      moviesLastMonth: monthlyStats?.lastMonth ?? 0,
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch today movie' }, { status: 500 });
  }
}