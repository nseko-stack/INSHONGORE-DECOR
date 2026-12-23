# Vercel deployment

Deploy the frontend and API as **two Vercel projects** from this repository:

| Project | Root Directory | Framework |
| --- | --- | --- |
| Frontend | `frontend` | Next.js |
| API | `backend` | Express |

Leave the detected build settings in place. The frontend is configured for static
export; Vercel serves the generated site. The backend exports its Express app from
`backend/src/app.ts`, which Vercel runs as a function. Its health check is
`https://<api-domain>/health`.

## Environment variables

Set these in the Vercel project settings for each project's Production,
Preview, and Development environments as needed:

**Frontend**

- `NEXT_PUBLIC_API_URL`: the API's HTTPS origin, for example
  `https://your-backend-project.vercel.app` (no trailing slash). This is embedded
  at build time, so redeploy after changing it.

**API**

- `DATABASE_URL`: PostgreSQL connection string. Use your provider's pooled
  connection string for serverless deployments when available.
- `JWT_SECRET`: a private random value at least 32 characters long.
- `JWT_ISSUER`: expected JWT issuer, for example `inshongore-decor-api`.
- `JWT_AUDIENCE`: expected JWT audience, for example `inshongore-decor-admin`.
- `ADMIN_SESSION_TTL_SECONDS`: session lifetime in seconds (at least 60).
- `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`: required for gallery image
  uploads. Keep the service role key private; never add it to the frontend.
- `FRONTEND_URL`: the frontend's HTTPS origin, for example
  `https://your-frontend-project.vercel.app`.
- `CORS_ORIGIN`: optional comma-separated additional allowed frontend origins,
  such as custom domains or preview URLs. `FRONTEND_URL` is also allowed.

Vercel sets `NODE_ENV` and provides the server port; do not hardcode a port.
After both projects are created, update the frontend API URL and API CORS
origins with their actual Vercel domains, then redeploy both projects.

## Create the first admin

After the production database schema is initialized, run the backend's
`create-admin` script from a trusted local environment with `DATABASE_URL`,
`ADMIN_EMAIL`, and `ADMIN_PASSWORD` set. `ADMIN_NAME` is optional. Do not put
the admin password in the frontend or commit it to the repository.

## Deploy

Import the same Git repository twice and choose the appropriate root directory
for each project. Alternatively, link each root directory to its Vercel project
and run `npm run vercel:deploy` from that directory. Check that the CLI is linked
to the intended project before using the production deployment command.

The existing `npm run deploy` scripts still deploy to Cloudflare.

## Run the frontend locally with the Render API

1. In `frontend`, copy `.env.example` to `.env.local` and set
   `NEXT_PUBLIC_API_URL` to the exact public URL shown for your Render API
   service, without a trailing slash.
2. Ensure the Render service's `CORS_ORIGIN` includes
   `http://localhost:3000` and `http://127.0.0.1:3000`. If the service is managed
   by `render.yaml`, sync the updated environment settings and redeploy it.
3. From `frontend`, run `npm install` once if needed, then `npm run dev`, and
   open `http://localhost:3000`.

The Render free tier may take a short time to wake up on the first API request.
