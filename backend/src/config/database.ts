import { AsyncLocalStorage } from "node:async_hooks";
import { Client, Pool } from "pg";
import dotenv from "dotenv";
import path from "path";

// Resolve the backend env file from this module so startup works from either
// the repository root or the backend directory (in src and compiled builds).
dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const requestClient = new AsyncLocalStorage<Client>();
const nodePool = process.env.DATABASE_URL
  ? new Pool({
      connectionString: process.env.DATABASE_URL,
      connectionTimeoutMillis: 10_000,
      idleTimeoutMillis: 30_000,
      max: 10,
    })
  : undefined;

nodePool?.on("error", (error) => {
  console.error("Unexpected idle PostgreSQL connection error:", error.message);
});

const pool = {
  query(text: string, values?: any[]) {
    const client = requestClient.getStore();
    if (client) return client.query(text, values);
    if (nodePool) return nodePool.query(text, values);

    throw new Error("Database query attempted without a PostgreSQL connection");
  },
  end() {
    return nodePool?.end() ?? Promise.resolve();
  },
};

export function withDatabaseClient<T>(client: Client, callback: () => T): T {
  return requestClient.run(client, callback);
}

export default pool;
