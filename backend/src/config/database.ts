import { Pool } from "pg";
import dotenv from "dotenv";
import path from "path";

// Resolve the backend env file from this module so startup works from either
// the repository root or the backend directory (in src and compiled builds).
dotenv.config({ path: path.resolve(__dirname, "../../.env") });

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is missing. Set it in backend/.env or the hosting environment.");
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  connectionTimeoutMillis: 10_000,
  idleTimeoutMillis: 30_000,
  max: 10,
});

pool.on("error", (error) => {
  console.error("Unexpected idle PostgreSQL connection error:", error.message);
});

export default pool;
