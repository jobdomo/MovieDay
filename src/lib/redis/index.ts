import { Redis } from "@upstash/redis";

// Initialize Redis client
const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL || "",
  token: process.env.UPSTASH_REDIS_REST_TOKEN || "",
});

// ============ CACHING UTILITIES ============

/**
 * Get a cached value
 * @param key Cache key
 * @returns Cached value or null
 */
export async function getCachedData<T>(key: string): Promise<T | null> {
  try {
    const data = await redis.get<T>(key);
    return data || null;
  } catch (error) {
    console.error(`Error retrieving cache for key ${key}:`, error);
    return null;
  }
}

/**
 * Set a cached value with optional expiration
 * @param key Cache key
 * @param value Value to cache
 * @param expirationSeconds Time in seconds before cache expires (default: 1 hour)
 */
export async function setCachedData<T>(
  key: string,
  value: T,
  expirationSeconds: number = 3600
): Promise<boolean> {
  try {
    if (expirationSeconds > 0) {
      await redis.setex(key, expirationSeconds, JSON.stringify(value));
    } else {
      await redis.set(key, JSON.stringify(value));
    }
    return true;
  } catch (error) {
    console.error(`Error setting cache for key ${key}:`, error);
    return false;
  }
}

/**
 * Delete a cached value
 */
export async function deleteCachedData(key: string): Promise<boolean> {
  try {
    await redis.del(key);
    return true;
  } catch (error) {
    console.error(`Error deleting cache for key ${key}:`, error);
    return false;
  }
}

/**
 * Cache key generators for common use cases
 */
export const cacheKeys = {
  movie: (id: number) => `movie:${id}`,
  movieSearch: (query: string) => `search:${query.toLowerCase().trim()}`,
  movieTrending: (timeWindow: string) => `trending:${timeWindow}`,
  streamingProviders: (movieId: number) => `providers:${movieId}`,
};

// ============ SESSION MANAGEMENT ============

interface SessionData {
  userId?: string;
  email?: string;
  [key: string]: any;
}

/**
 * Create a new session
 * @param sessionId Session identifier
 * @param data Session data
 * @param expirationSeconds Session duration (default: 24 hours)
 */
export async function createSession(
  sessionId: string,
  data: SessionData,
  expirationSeconds: number = 86400
): Promise<boolean> {
  try {
    const key = `session:${sessionId}`;
    await redis.setex(key, expirationSeconds, JSON.stringify(data));
    return true;
  } catch (error) {
    console.error(`Error creating session ${sessionId}:`, error);
    return false;
  }
}

/**
 * Get session data
 */
export async function getSession(sessionId: string): Promise<SessionData | null> {
  try {
    const key = `session:${sessionId}`;
    const data = await redis.get<SessionData>(key);
    return data || null;
  } catch (error) {
    console.error(`Error retrieving session ${sessionId}:`, error);
    return null;
  }
}

/**
 * Update session data
 */
export async function updateSession(
  sessionId: string,
  data: Partial<SessionData>,
  expirationSeconds: number = 86400
): Promise<boolean> {
  try {
    const key = `session:${sessionId}`;
    const existing = await redis.get<SessionData>(key);
    const updated = { ...existing, ...data };
    await redis.setex(key, expirationSeconds, JSON.stringify(updated));
    return true;
  } catch (error) {
    console.error(`Error updating session ${sessionId}:`, error);
    return false;
  }
}

/**
 * Invalidate/delete a session
 */
export async function invalidateSession(sessionId: string): Promise<boolean> {
  try {
    const key = `session:${sessionId}`;
    await redis.del(key);
    return true;
  } catch (error) {
    console.error(`Error invalidating session ${sessionId}:`, error);
    return false;
  }
}

/**
 * Check if session is valid
 */
export async function isSessionValid(sessionId: string): Promise<boolean> {
  try {
    const session = await getSession(sessionId);
    return session !== null;
  } catch (error) {
    console.error(`Error checking session validity ${sessionId}:`, error);
    return false;
  }
}

// ============ RATE LIMITING ============

interface RateLimitConfig {
  maxRequests: number;
  windowSeconds: number;
}

/**
 * Check if request should be rate limited
 * @param identifier Unique identifier (e.g., IP, user ID, API key)
 * @param config Rate limit configuration
 * @returns { allowed: boolean, remaining: number, resetAt: number }
 */
export async function checkRateLimit(
  identifier: string,
  config: RateLimitConfig = { maxRequests: 100, windowSeconds: 60 }
): Promise<{
  allowed: boolean;
  remaining: number;
  resetAt: number;
}> {
  try {
    const key = `ratelimit:${identifier}`;
    const current = await redis.get<number>(key);
    const count = (current || 0) + 1;
    const resetAt = Math.floor(Date.now() / 1000) + config.windowSeconds;

    if (count === 1) {
      // First request in this window
      await redis.setex(key, config.windowSeconds, count);
    } else if (count <= config.maxRequests) {
      // Within limit
      await redis.incr(key);
    }

    return {
      allowed: count <= config.maxRequests,
      remaining: Math.max(0, config.maxRequests - count),
      resetAt,
    };
  } catch (error) {
    console.error(`Error checking rate limit for ${identifier}:`, error);
    // Fail open - allow request on error
    return {
      allowed: true,
      remaining: config.maxRequests - 1,
      resetAt: Math.floor(Date.now() / 1000) + config.windowSeconds,
    };
  }
}

/**
 * Reset rate limit for identifier
 */
export async function resetRateLimit(identifier: string): Promise<boolean> {
  try {
    const key = `ratelimit:${identifier}`;
    await redis.del(key);
    return true;
  } catch (error) {
    console.error(`Error resetting rate limit for ${identifier}:`, error);
    return false;
  }
}

/**
 * Get current rate limit status
 */
export async function getRateLimitStatus(
  identifier: string,
  config: RateLimitConfig = { maxRequests: 100, windowSeconds: 60 }
): Promise<{
  current: number;
  limit: number;
}> {
  try {
    const key = `ratelimit:${identifier}`;
    const current = (await redis.get<number>(key)) || 0;
    return {
      current,
      limit: config.maxRequests,
    };
  } catch (error) {
    console.error(`Error getting rate limit status for ${identifier}:`, error);
    return { current: 0, limit: config.maxRequests };
  }
}

// Common rate limit presets
export const rateLimitPresets = {
  strict: { maxRequests: 10, windowSeconds: 60 }, // 10 req/min
  normal: { maxRequests: 100, windowSeconds: 60 }, // 100 req/min
  generous: { maxRequests: 1000, windowSeconds: 60 }, // 1000 req/min
  apiEndpoint: { maxRequests: 50, windowSeconds: 60 }, // 50 req/min for API calls
};

export default redis;
