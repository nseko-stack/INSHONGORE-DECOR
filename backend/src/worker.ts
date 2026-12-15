import { Client } from "pg";
import { handleAsNodeRequest } from "cloudflare:node";
import app from "./app";
import { withDatabaseClient } from "./config/database";

interface Env {
  HYPERDRIVE: Hyperdrive;
}

const port = 3000;
app.listen(port);

export default {
  async fetch(
    request: Request,
    env: Env,
    context: ExecutionContext,
  ): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (pathname === "/" || pathname === "/health" || request.method === "OPTIONS") {
      return handleAsNodeRequest(port, request);
    }

    const client = new Client({
      connectionString: env.HYPERDRIVE.connectionString,
    });
    await client.connect();

    try {
      return await withDatabaseClient(client, () =>
        handleAsNodeRequest(port, request),
      );
    } finally {
      context.waitUntil(
        client.end().catch((error: unknown) => {
          console.error("Failed to close Hyperdrive database client", error);
        }),
      );
    }
  },
};
