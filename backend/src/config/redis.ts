import { createClient, RedisClientType } from "redis";

let redisClient: RedisClientType | undefined;

export function getRedisClient(): RedisClientType | undefined {
  return redisClient;
}

export async function connectRedis(): Promise<void> {
  if (!redisClient) {
    redisClient = createClient({
      url: process.env.REDIS_URL || "redis://localhost:6379",
      socket: {
        reconnectStrategy: false,
      },
    });

    redisClient.on("error", (err) => {
      console.warn(`Redis unavailable: ${err.message}`);
    });
  }

  if (!redisClient.isOpen) {
    await redisClient.connect();
    console.log("Connected to Redis successfully");
  }
}
