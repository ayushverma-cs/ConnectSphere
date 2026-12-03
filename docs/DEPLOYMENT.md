# Deployment: Vercel + Render

This repository is configured for a Vite static site on Vercel and the Express/Socket.IO API on Render. Vercel's SPA rewrite sends deep links to `index.html`, as required for React Router. The Render Blueprint builds the shared/database workspaces before the API, sets `/health` as its health check and requests a generated JWT secret. See [Vercel's Vite SPA guide](https://vercel.com/docs/frameworks/frontend/vite) and [Render's Blueprint reference](https://render.com/docs/blueprint-spec).

## Prerequisites

- Push this repository to GitHub and connect that repository in both providers.
- Use MongoDB Atlas for the deployed database; a local `localhost` URI is unreachable from Render.
- Have the final Vercel production origin available when configuring Render.

## Render API

1. In Render, create a Blueprint from this repository and select `render.yaml`.
2. Supply `MONGODB_URI` with the Atlas connection string and `CLIENT_URL` with the exact Vercel production origin, such as `https://your-project.vercel.app` (no trailing slash).
3. Keep the generated `JWT_ACCESS_SECRET`; do not use the local development secret. The Blueprint enables `COOKIE_SECURE=true` and `COOKIE_SAME_SITE=none` so credentialed API and Socket.IO requests can use the HttpOnly cookies across the Vercel and Render origins.
4. Deploy and wait for `/health` to pass. Render assigns `PORT`; the server binds to it.

The included Blueprint uses Render's free instance to avoid creating a paid resource. Render's free web services sleep after inactivity and have ephemeral filesystems; profile avatar files may disappear after a restart/deploy. Choose an always-on plan and add persistent storage before relying on this for production traffic or persistent avatars. [Render free-plan limitations](https://render.com/docs/free).

## Vercel frontend

1. Import the same GitHub repository as a separate Vercel project. Keep the project root at the repository root; `vercel.json` sets the build command and `client/dist` output.
2. Set these Vercel environment variables for Production (and Preview if desired):

   - `VITE_API_URL=https://<render-service>.onrender.com/api/v1`
   - `VITE_SOCKET_URL=https://<render-service>.onrender.com`
   - `VITE_SERVER_URL=https://<render-service>.onrender.com`

3. Deploy. Copy the production Vercel origin into Render's `CLIENT_URL`, then redeploy the API. Re-deploy the frontend after changing its `VITE_*` values because Vite embeds them at build time.

## Cookie and browser notes

Vercel and `onrender.com` are different sites, so the production cookies use `SameSite=None; Secure` and both Axios and Socket.IO send credentials. Some browser privacy settings block third-party cookies. For reliable sessions in those browsers, use custom frontend/API hostnames under the same registrable domain (for example `app.example.com` and `api.example.com`) and set `CLIENT_URL` and the three Vite variables to those hostnames. Do not put the JWT secret or MongoDB URI in Vercel variables; only the API needs those secrets.

## Deploy updates

After pushing a commit to the connected branch, Vercel and Render can build their respective projects automatically. Check both deployment logs and verify:

- `https://<render-service>.onrender.com/health` returns 200.
- The Vercel site loads `/register` directly and refreshes routes through the SPA rewrite.
- Sign-up sets HttpOnly cookies, and sign-in remains available after a page reload.
- Two browser sessions can exchange messages and see receipts and typing events.
