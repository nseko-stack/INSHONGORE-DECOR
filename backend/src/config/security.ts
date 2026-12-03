const DEVELOPMENT_JWT_SECRET = "dev-local-jwt-secret";

export const JWT_ISSUER = "inshongore-decor-api";
export const JWT_AUDIENCE = "inshongore-decor-admin";
export const ADMIN_SESSION_TTL_SECONDS = 8 * 60 * 60;

export function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;

  if (process.env.NODE_ENV === "production") {
    if (!secret || secret.length < 32) {
      throw new Error("JWT_SECRET must be set to at least 32 characters in production");
    }
    return secret;
  }

  return secret || DEVELOPMENT_JWT_SECRET;
}

export function getTrustedOrigins(): Set<string> {
  const configured = [process.env.CORS_ORIGIN, process.env.FRONTEND_URL]
    .filter(Boolean)
    .flatMap((origins) => origins!.split(","))
    .map((origin) => {
      try {
        return new URL(origin.trim()).origin;
      } catch {
        return "";
      }
    })
    .filter(Boolean);

  if (process.env.NODE_ENV !== "production") {
    configured.push("http://localhost:3000", "http://127.0.0.1:3000");
  }

  return new Set(configured);
}
