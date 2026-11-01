'use server';

import { auth } from '@/auth';
import { db } from '@/lib/db/client';
import { watchedMovies } from '@/lib/db/schema';
import { and, eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

const setFavoriteSchema = z.object({
  watchedMovieId: z.string().uuid(),
  slot: z.number().int().min(1).max(4),
});

export async function setFavorite(watchedMovieId: string, slot: number) {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: 'UNAUTHENTICATED' };
  }

  const parsed = setFavoriteSchema.safeParse({ watchedMovieId, slot });
  if (!parsed.success) {
    return { error: 'Invalid favorite selection.' };
  }

  const userId = session.user.id;

  try {
    const [movie] = await db
      .select({ id: watchedMovies.id, userId: watchedMovies.userId })
      .from(watchedMovies)
      .where(eq(watchedMovies.id, parsed.data.watchedMovieId))
      .limit(1);

    if (!movie || movie.userId !== userId) {
      return { error: 'Movie not found in your collection.' };
    }

    // Whatever movie currently occupies this slot loses it
    await db
      .update(watchedMovies)
      .set({ favoriteSlot: null })
      .where(
        and(eq(watchedMovies.userId, userId), eq(watchedMovies.favoriteSlot, parsed.data.slot))
      );

    await db
      .update(watchedMovies)
      .set({ favoriteSlot: parsed.data.slot })
      .where(eq(watchedMovies.id, parsed.data.watchedMovieId));

    if (session.user.username) {
      revalidatePath(`/u/${session.user.username}`);
    }

    return { success: true };
  } catch (error) {
    console.error('Error setting favorite:', error);
    return { error: 'Failed to update favorite. Please try again.' };
  }
}

export async function clearFavorite(watchedMovieId: string) {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: 'UNAUTHENTICATED' };
  }

  const parsed = z.string().uuid().safeParse(watchedMovieId);
  if (!parsed.success) {
    return { error: 'Invalid movie.' };
  }

  const userId = session.user.id;

  try {
    await db
      .update(watchedMovies)
      .set({ favoriteSlot: null })
      .where(and(eq(watchedMovies.id, parsed.data), eq(watchedMovies.userId, userId)));

    if (session.user.username) {
      revalidatePath(`/u/${session.user.username}`);
    }

    return { success: true };
  } catch (error) {
    console.error('Error clearing favorite:', error);
    return { error: 'Failed to update favorite. Please try again.' };
  }
}
