import { db } from '@/lib/db/client';
import { commentLikes, users, watchedMovies } from '@/lib/db/schema';
import { and, desc, eq, inArray, isNotNull } from 'drizzle-orm';

export interface CommentWithLikes {
  id: string;
  username: string;
  rating: number | null;
  text: string;
  likes: number;
  userHasLiked: boolean;
}

// A "comment" is any watchedMovies row with review text; this loads them with like counts.
export async function getTopComments(
  tmdbMovieId: number,
  currentUserId?: string
): Promise<CommentWithLikes[]> {
  const reviews = await db
    .select({
      id: watchedMovies.id,
      username: users.username,
      rating: watchedMovies.rating,
      text: watchedMovies.reviewNotes,
    })
    .from(watchedMovies)
    .innerJoin(users, eq(watchedMovies.userId, users.id))
    .where(
      and(eq(watchedMovies.tmdbMovieId, tmdbMovieId), isNotNull(watchedMovies.reviewNotes))
    )
    .orderBy(desc(watchedMovies.watchedAt))
    .limit(20);

  if (reviews.length === 0) return [];

  const reviewIds = reviews.map((r) => r.id);
  const likeRows = await db
    .select({ watchedMovieId: commentLikes.watchedMovieId, userId: commentLikes.userId })
    .from(commentLikes)
    .where(inArray(commentLikes.watchedMovieId, reviewIds));

  const likeCountByReview = new Map<string, number>();
  const likedByCurrentUser = new Set<string>();
  for (const like of likeRows) {
    likeCountByReview.set(like.watchedMovieId, (likeCountByReview.get(like.watchedMovieId) ?? 0) + 1);
    if (currentUserId && like.userId === currentUserId) {
      likedByCurrentUser.add(like.watchedMovieId);
    }
  }

  return reviews
    .map((r) => ({
      id: r.id,
      username: r.username ?? 'Anonymous',
      rating: r.rating,
      text: r.text ?? '',
      likes: likeCountByReview.get(r.id) ?? 0,
      userHasLiked: likedByCurrentUser.has(r.id),
    }))
    .sort((a, b) => b.likes - a.likes);
}
