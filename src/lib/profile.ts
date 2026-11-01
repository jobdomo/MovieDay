import { db } from '@/lib/db/client';
import { users, watchedMovies } from '@/lib/db/schema';
import { desc, eq } from 'drizzle-orm';

export interface ProfileMovie {
  id: string;
  tmdbMovieId: number;
  movieTitle: string;
  posterPath: string | null;
  rating: number | null;
  reviewNotes: string | null;
  watchedAt: Date;
  favoriteSlot: number | null;
}

export interface ProfileData {
  username: string;
  image: string | null;
  collection: ProfileMovie[];
  // Always length 4; null means that slot has no favorite picked yet
  favorites: (ProfileMovie | null)[];
}

export async function getProfileByUsername(username: string): Promise<ProfileData | null> {
  const user = await db.query.users.findFirst({
    where: eq(users.username, username),
    columns: { id: true, username: true, image: true },
  });

  if (!user || !user.username) return null;

  const collection = await db
    .select({
      id: watchedMovies.id,
      tmdbMovieId: watchedMovies.tmdbMovieId,
      movieTitle: watchedMovies.movieTitle,
      posterPath: watchedMovies.posterPath,
      rating: watchedMovies.rating,
      reviewNotes: watchedMovies.reviewNotes,
      watchedAt: watchedMovies.watchedAt,
      favoriteSlot: watchedMovies.favoriteSlot,
    })
    .from(watchedMovies)
    .where(eq(watchedMovies.userId, user.id))
    .orderBy(desc(watchedMovies.watchedAt));

  const favorites: (ProfileMovie | null)[] = [null, null, null, null];
  for (const movie of collection) {
    if (movie.favoriteSlot && movie.favoriteSlot >= 1 && movie.favoriteSlot <= 4) {
      favorites[movie.favoriteSlot - 1] = movie;
    }
  }

  return { username: user.username, image: user.image, collection, favorites };
}
