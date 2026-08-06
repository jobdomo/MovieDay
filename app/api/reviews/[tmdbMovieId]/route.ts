import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { db } from '@/lib/db/client';
import { watchedMovies } from '@/lib/db/schema';
import { and, eq } from 'drizzle-orm';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ tmdbMovieId: string }> }
) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ review: null }, { status: 200 });
    }

    const { tmdbMovieId: rawMovieId } = await params;
    const tmdbMovieId = Number(rawMovieId);

    if (Number.isNaN(tmdbMovieId)) {
      return NextResponse.json({ error: 'Invalid movie id' }, { status: 400 });
    }

    const review = await db.query.watchedMovies.findFirst({
      where: and(
        eq(watchedMovies.userId, session.user.id),
        eq(watchedMovies.tmdbMovieId, tmdbMovieId)
      ),
    });

    return NextResponse.json({
      review: review
        ? {
            rating: review.rating,
            reviewNotes: review.reviewNotes,
          }
        : null,
    });
  } catch (error) {
    console.error('Failed to load review:', error);
    return NextResponse.json(
      { error: 'Failed to load review' },
      { status: 500 }
    );
  }
}