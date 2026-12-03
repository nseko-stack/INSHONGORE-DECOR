export function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET?.trim();
  if (!secret || secret.length < 32) {
    throw new Error("JWT_SECRET must be set to at least 32 characters");
  }

  return secret;
}

function requiredSetting(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`${name} must be configured`);
  return value;
}

export function getJwtIssuer(): string {
  return requiredSetting("JWT_ISSUER");
}

export function getJwtAudience(): string {
  return requiredSetting("JWT_AUDIENCE");
}

export function getAdminSessionTtlSeconds(): number {
  const value = Number(requiredSetting("ADMIN_SESSION_TTL_SECONDS"));
  if (!Number.isSafeInteger(value) || value < 60) {
    throw new Error("ADMIN_SESSION_TTL_SECONDS must be an integer of at least 60");
  }
  return value;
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
