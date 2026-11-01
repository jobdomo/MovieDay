'use server';

import { auth } from '@/auth';
import { db } from '@/lib/db/client';
import { users, watchedMovies } from '@/lib/db/schema';
import { computeNextStreak, getUtcDateString } from '@/lib/streak';
import { getMovieDetails } from '@/lib/api/tmdb';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

interface SubmitReviewInput {
  tmdbMovieId: number;
  movieTitle: string;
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
    // Always use TMDB's real (vertical) poster - never trust a client-supplied image URL
    const movieDetails = await getMovieDetails(data.tmdbMovieId);

    await db
      .insert(watchedMovies)
      .values({
        userId,
        tmdbMovieId: data.tmdbMovieId,
        movieTitle: data.movieTitle,
        posterPath: movieDetails.posterUrl,
        rating: data.rating ?? null,
        reviewNotes: data.reviewNotes?.trim() || null,
      })
      .onConflictDoUpdate({
        target: [watchedMovies.userId, watchedMovies.tmdbMovieId],
        set: {
          posterPath: movieDetails.posterUrl,
          rating: data.rating ?? null,
          reviewNotes: data.reviewNotes?.trim() || null,
          watchedAt: new Date(),
        },
      });

    const updatedStreak = await updateStreakForUser(userId);

    // Revalidate paths to update profile and movie pages dynamically
    if (session.user.username) {
      revalidatePath(`/${session.user.username}`);
    }
    revalidatePath(`/movie/${data.tmdbMovieId}`);

    return { success: true, currentStreak: updatedStreak };
  } catch (error) {
    console.error('Error saving review:', error);
    return { error: 'Failed to save review. Please try again.' };
  }
}

// Logging a movie counts as the day's activity for streak purposes, regardless of which movie.
async function updateStreakForUser(userId: string): Promise<number> {
  const [user] = await db
    .select({ currentStreak: users.currentStreak, lastStreakDate: users.lastStreakDate })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  if (!user) return 0;

  const today = getUtcDateString();
  const { streak, isNewDay } = computeNextStreak(user.currentStreak, user.lastStreakDate, today);

  if (!isNewDay) return streak;

  await db
    .update(users)
    .set({ currentStreak: streak, lastStreakDate: today })
    .where(eq(users.id, userId));

  return streak;
}
