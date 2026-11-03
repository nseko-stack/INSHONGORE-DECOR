import dotenv from "dotenv";
import { createClient, RedisClientType } from "redis";

dotenv.config();

const redisClient: RedisClientType = createClient({
  url: process.env.REDIS_URL || "redis://localhost:6379",
  socket: {
    reconnectStrategy: false,
  },
});

redisClient.on("error", (err) => {
  console.warn(`Redis unavailable: ${err.message}`);
});

export async function connectRedis(): Promise<void> {
  if (!redisClient.isOpen) {
    await redisClient.connect();
    console.log("Connected to Redis successfully");
  }
}

export default redisClient;
