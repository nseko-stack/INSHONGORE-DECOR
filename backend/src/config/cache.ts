import { getRedisClient } from "./redis";

const DEFAULT_TTL_SECONDS = 300;

export async function getCachedJson<T>(key: string): Promise<T | null> {
  try {
    const redisClient = getRedisClient();
    if (!redisClient) return null;
    if (!redisClient.isOpen) return null;
    const value = await redisClient.get(key);
    return value ? (JSON.parse(value) as T) : null;
  } catch (error) {
    console.warn(`Redis cache read failed for ${key}`, error);
    return null;
  }
}

export async function setCachedJson(
  key: string,
  value: unknown,
  ttlSeconds = DEFAULT_TTL_SECONDS
): Promise<void> {
  try {
    const redisClient = getRedisClient();
    if (!redisClient) return;
    if (!redisClient.isOpen) return;
    await redisClient.set(key, JSON.stringify(value), { EX: ttlSeconds });
  } catch (error) {
    console.warn(`Redis cache write failed for ${key}`, error);
  }
}

export async function deleteCachedKeys(...keys: string[]): Promise<void> {
  try {
    const redisClient = getRedisClient();
    if (!redisClient) return;
    if (!redisClient.isOpen || keys.length === 0) return;
    await redisClient.del(keys);
  } catch (error) {
    console.warn("Redis cache invalidation failed", error);
  }
}
