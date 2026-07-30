// app/api/today-movie/route.ts
import { NextResponse } from 'next/server';
import { getMovieDetails } from '@/lib/api/tmdb';

export async function GET() {
  try {
    // TODO: Query DB for today's scheduled movie ID
    // const todayDrop = await db.movieDrop.findUnique({ where: { date: today } });
    const tmdbId = 569094; // Spider-Man: Across the Spider-Verse

    const movieData = await getMovieDetails(tmdbId);

    return NextResponse.json({
      id: movieData.id,
      title: movieData.title,
      backdropPath: movieData.backdropUrl,
      overview: movieData.overview,
      providers: movieData.providers,
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch today movie' }, { status: 500 });
  }
}