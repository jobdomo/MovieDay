import { Redis } from '@upstash/redis';

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
});

export default redis;

/**
 * Cache helper - get or set value with TTL
 */
export async function getCachedOrFetch<T>(
  key: string,
  fetchFn: () => Promise<T>,
  ttlSeconds: number = 3600 // 1 hour default
): Promise<T> {
  try {
    // Try to get from cache
    const cached = await redis.get(key);
    if (cached) {
      return JSON.parse(cached as string);
    }

    // Fetch fresh data
    const data = await fetchFn();

    // Cache the result
    await redis.setex(key, ttlSeconds, JSON.stringify(data));

    return data;
  } catch (error) {
    console.error(`Error with cache key "${key}":`, error);
    // If cache fails, still try to fetch the data
    return fetchFn();
  }
}

/**
 * Invalidate a cache key
 */
export async function invalidateCache(key: string): Promise<void> {
  try {
    await redis.del(key);
  } catch (error) {
    console.error(`Error invalidating cache for key "${key}":`, error);
  }
}

/**
 * Get all cache keys matching a pattern
 */
export async function getCacheKeys(pattern: string): Promise<string[]> {
  try {
    // Note: KEYS command should be used carefully in production
    // For better performance, consider using SCAN
    const keys = await redis.keys(pattern);
    return keys || [];
  } catch (error) {
    console.error(`Error getting cache keys for pattern "${pattern}":`, error);
    return [];
  }
}

/**
 * Clear all cache keys matching a pattern
 */
export async function clearCachePattern(pattern: string): Promise<number> {
  try {
    const keys = await getCacheKeys(pattern);
    if (keys.length === 0) return 0;

    for (const key of keys) {
      await redis.del(key);
    }

    return keys.length;
  } catch (error) {
    console.error(`Error clearing cache pattern "${pattern}":`, error);
    return 0;
  }
}
