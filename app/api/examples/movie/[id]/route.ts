/**
 * Example API route demonstrating Drizzle ORM + Redis integration
 * 
 * This route shows:
 * - Rate limiting
 * - Redis caching for API responses
 * - Database operations with Drizzle
 * 
 * Usage: GET /api/examples/movie/[id]
 */

import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit, getCachedData, setCachedData, cacheKeys, rateLimitPresets } from "@/lib/redis";
import { db } from "@/lib/db/client";
import { movieCache, movieFavorites } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const movieId = parseInt(params.id);

    // Get client IP for rate limiting
    const clientIp = req.headers.get("x-forwarded-for") || "unknown";

    // Check rate limit (50 requests per minute)
    const rateLimit = await checkRateLimit(clientIp, rateLimitPresets.apiEndpoint);

    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: "Too many requests. Please try again later." },
        {
          status: 429,
          headers: {
            "Retry-After": rateLimit.resetAt.toString(),
          },
        }
      );
    }

    // Try to get from cache first
    const cacheKey = cacheKeys.movie(movieId);
    const cachedData = await getCachedData(cacheKey);

    if (cachedData) {
      return NextResponse.json(cachedData, {
        headers: { "X-Cache": "HIT" },
      });
    }

    // Check if movie data is in database cache
    const dbCachedMovie = await db.query.movieCache.findFirst({
      where: eq(movieCache.tmdbMovieId, movieId),
    });

    if (dbCachedMovie && new Date(dbCachedMovie.expiresAt) > new Date()) {
      // Use database cache
      const data = dbCachedMovie.data as any;
      
      // Refresh Redis cache for faster access
      await setCachedData(cacheKey, data, 3600);
      
      return NextResponse.json(data, {
        headers: { "X-Cache": "DATABASE" },
      });
    }

    // Fetch from TMDB (simulated here)
    const movieData = await fetchFromTMDB(movieId);

    // Store in both caches
    // 1. Redis for fast access (1 hour)
    await setCachedData(cacheKey, movieData, 3600);

    // 2. Database for persistent cache (24 hours)
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await db
      .insert(movieCache)
      .values({
        tmdbMovieId: movieId,
        data: movieData,
        expiresAt,
      })
      .onConflictDoUpdate({
        target: movieCache.tmdbMovieId,
        set: {
          data: movieData,
          expiresAt,
        },
      });

    return NextResponse.json(movieData, {
      headers: { "X-Cache": "MISS" },
    });
  } catch (error) {
    console.error("Error fetching movie:", error);
    return NextResponse.json(
      { error: "Failed to fetch movie data" },
      { status: 500 }
    );
  }
}

// Simulated TMDB fetch
async function fetchFromTMDB(movieId: number) {
  // Replace with actual TMDB API call
  return {
    id: movieId,
    title: "Example Movie",
    overview: "Movie description",
    posterPath: "/path/to/poster.jpg",
    releaseDate: "2024-01-01",
    rating: 8.5,
  };
}

/**
 * Example: POST endpoint with database write + cache invalidation
 */
export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const movieId = parseInt(params.id);
    const { userId, rating } = await req.json();

    // Save to database
    await db.insert(movieFavorites).values({
      userId,
      tmdbMovieId: movieId,
      title: "Movie Title",
      rating,
      watched: false,
    });

    // Invalidate relevant caches
    await deleteCache(`favorites:user:${userId}`);

    return NextResponse.json(
      { success: true, message: "Movie added to favorites" },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error adding favorite:", error);
    return NextResponse.json(
      { error: "Failed to add favorite" },
      { status: 500 }
    );
  }
}

// Helper to delete cache
async function deleteCache(key: string) {
  try {
    // Delete from Redis
    const { default: redis } = await import("@/lib/redis");
    await redis.del(key);
  } catch (error) {
    console.error(`Error deleting cache key ${key}:`, error);
  }
}
