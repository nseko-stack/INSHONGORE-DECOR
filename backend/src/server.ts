import dotenv from "dotenv";
import path from "path";

const envPaths = [
  path.resolve(__dirname, "../.env"),
  path.resolve(process.cwd(), ".env"),
  path.resolve(process.cwd(), "..", ".env"),
];

for (const envPath of envPaths) {
  dotenv.config({ path: envPath });
}

async function startServer() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL must be configured");
  }

  const [
    { default: app },
    { connectRedis },
    {
      getAdminSessionTtlSeconds,
      getJwtAudience,
      getJwtIssuer,
      getJwtSecret,
    },
  ] = await Promise.all([
    import("./app.js"),
    import("./config/redis.js"),
    import("./config/security.js"),
  ]);

  getJwtSecret();
  getJwtIssuer();
  getJwtAudience();
  getAdminSessionTtlSeconds();

  try {
    await connectRedis();
  } catch (error) {
    console.warn("Redis is unavailable; database-backed cache-aside mode is active", error);
  }

  const port = Number(process.env.PORT) || 5000;

  listen(app, port);
}

type ListenableApp = {
  listen(
    port: number,
    host: string,
    callback: () => void,
  ): void;
};

export function listen(app: ListenableApp, port: number): void {
  const host = "0.0.0.0";
  app.listen(port, host, () => {
    console.log(`Server running on http://${host}:${port}`);
  });
}

void startServer();
