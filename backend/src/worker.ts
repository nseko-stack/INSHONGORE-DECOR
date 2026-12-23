import { Client } from "pg";
import { handleAsNodeRequest } from "cloudflare:node";
import app from "./app";
import { withDatabaseClient } from "./config/database";
import {
  EmailRuntimeEnvironment,
  withEmailRuntimeEnvironment,
} from "./config/email-runtime";

interface Env extends EmailRuntimeEnvironment {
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
    const emailEnvironment: EmailRuntimeEnvironment = {
      RESEND_API_KEY: env.RESEND_API_KEY,
      RESEND_FROM_EMAIL: env.RESEND_FROM_EMAIL,
      ADMIN_NOTIFICATION_EMAIL: env.ADMIN_NOTIFICATION_EMAIL,
    };
    const handleRequest = () =>
      withEmailRuntimeEnvironment(emailEnvironment, () =>
        handleAsNodeRequest(port, request),
      );

    if (pathname === "/" || pathname === "/health" || request.method === "OPTIONS") {
      return handleRequest();
    }

    const client = new Client({
      connectionString: env.HYPERDRIVE.connectionString,
    });
    await client.connect();

    try {
      return await withEmailRuntimeEnvironment(emailEnvironment, () =>
        withDatabaseClient(client, () =>
          handleAsNodeRequest(port, request),
        ),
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
