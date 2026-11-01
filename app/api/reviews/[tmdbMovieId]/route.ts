import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { db } from '@/lib/db/client';
import { watchedMovies } from '@/lib/db/schema';
import { and, eq } from 'drizzle-orm';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ tmdbMovieId: string }> }
) {
  const { tmdbMovieId: rawId } = await params;
  const tmdbMovieId = Number(rawId);

  if (!Number.isInteger(tmdbMovieId)) {
    return NextResponse.json({ error: 'Invalid movie id' }, { status: 400 });
  }

  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) {
    return NextResponse.json({ review: null });
  }

  const review = await db.query.watchedMovies.findFirst({
    where: and(eq(watchedMovies.userId, userId), eq(watchedMovies.tmdbMovieId, tmdbMovieId)),
    columns: { rating: true, reviewNotes: true },
  });

  return NextResponse.json({ review: review ?? null });
}
