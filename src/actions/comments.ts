'use server';

import { auth } from '@/auth';
import { db } from '@/lib/db/client';
import { commentLikes, watchedMovies } from '@/lib/db/schema';
import { and, eq, sql } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

const toggleLikeSchema = z.object({
  watchedMovieId: z.string().uuid(),
});

export async function toggleCommentLike(watchedMovieId: string) {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: 'UNAUTHENTICATED' };
  }

  const parsed = toggleLikeSchema.safeParse({ watchedMovieId });
  if (!parsed.success) {
    return { error: 'Invalid comment.' };
  }

  const userId = session.user.id;
  const commentId = parsed.data.watchedMovieId;

  try {
    const [comment] = await db
      .select({ id: watchedMovies.id })
      .from(watchedMovies)
      .where(eq(watchedMovies.id, commentId))
      .limit(1);

    if (!comment) {
      return { error: 'Comment not found.' };
    }

    const [existingLike] = await db
      .select({ id: commentLikes.id })
      .from(commentLikes)
      .where(and(eq(commentLikes.watchedMovieId, commentId), eq(commentLikes.userId, userId)))
      .limit(1);

    if (existingLike) {
      await db.delete(commentLikes).where(eq(commentLikes.id, existingLike.id));
    } else {
      await db.insert(commentLikes).values({ watchedMovieId: commentId, userId });
    }

    const [{ count }] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(commentLikes)
      .where(eq(commentLikes.watchedMovieId, commentId));

    revalidatePath('/');

    return { success: true, liked: !existingLike, likes: count };
  } catch (error) {
    console.error('Error toggling comment like:', error);
    return { error: 'Failed to update like. Please try again.' };
  }
}
