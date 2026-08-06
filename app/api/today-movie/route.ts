// app/api/today-movie/route.ts
import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { db } from '@/lib/db/client';
import { watchedMovies } from '@/lib/db/schema';
import { getMovieDetails } from '@/lib/api/tmdb';
import { eq, and } from 'drizzle-orm';

export async function GET() {
  try {
    // TODO: Query DB for today's scheduled movie ID
    // const todayDrop = await db.movieDrop.findUnique({ where: { date: today } });
    const tmdbId = 569094; // Spider-Man: Across the Spider-Verse
    const session = await auth();
    const watched = session?.user?.id
      ? await db.query.watchedMovies.findFirst({
          where: and(
            eq(watchedMovies.userId, session.user.id),
            eq(watchedMovies.tmdbMovieId, tmdbId)
          ),
        })
      : null;

    const movieData = await getMovieDetails(tmdbId);

    return NextResponse.json({
      id: movieData.id,
      title: movieData.title,
      backdropPath: movieData.backdropUrl,
      overview: movieData.overview,
      providers: movieData.providers,
      watched: Boolean(watched),
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch today movie' }, { status: 500 });
  }
}