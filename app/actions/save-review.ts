'use server';

import { auth } from '@/auth';
import { db } from '@/lib/db/client';
import { watchedMovies } from '@/lib/db/schema';
import { revalidatePath } from 'next/cache';

interface SubmitReviewInput {
  tmdbMovieId: number;
  movieTitle: string;
  posterPath?: string;
  rating?: number;
  reviewNotes?: string;
}

export async function submitMovieReview(data: SubmitReviewInput) {
  const session = await auth();

  // Guard: User must be authenticated
  if (!session?.user?.id) {
    return { error: 'UNAUTHENTICATED' };
  }

  const userId = session.user.id;

  try {
    await db
      .insert(watchedMovies)
      .values({
        userId,
        tmdbMovieId: data.tmdbMovieId,
        movieTitle: data.movieTitle,
        posterPath: data.posterPath,
        rating: data.rating ?? null,
        reviewNotes: data.reviewNotes?.trim() || null,
      })
      .onConflictDoUpdate({
        target: [watchedMovies.userId, watchedMovies.tmdbMovieId],
        set: {
          rating: data.rating ?? null,
          reviewNotes: data.reviewNotes?.trim() || null,
          watchedAt: new Date(),
        },
      });

    // Revalidate paths to update profile and movie pages dynamically
    if (session.user.username) {
      revalidatePath(`/${session.user.username}`);
    }
    revalidatePath(`/movie/${data.tmdbMovieId}`);

    return { success: true };
  } catch (error) {
    console.error('Error saving review:', error);
    return { error: 'Failed to save review. Please try again.' };
  }
}