# Narrated Storybook Maker

An illustrated storybook and dramatized audiobook studio powered by the Gemini
Managed Agent (`gemini-4-neon`), `gemini-3.8-flash` (folio generation),
`gemini-3.1-flash-lite-image` (illustrations), and `gemini-3.8-flash-tts`
(single- and multi-speaker speech synthesis).

## Environment Variables

Copy `.env.example` to `.env` for local runs, or configure the variables below
in your Cloud Run / hosting environment:

| Variable | Required | Description |
| --- | --- | --- |
| `GEMINI_API_KEY` | Yes | Gemini API key used server-side for Managed Agent, folio, illustration, and TTS requests. Never exposed to the browser. |
| `FILE_TOKEN_SECRET` | Yes (production) | Random secret of at least 16 characters (for example, generated with `openssl rand -hex 32`). Used to derive AES-256-GCM and HMAC-SHA256 keys for stateless opaque environment/interaction and file capability tokens. When unset in production (`NODE_ENV=production`, Cloud Run `K_SERVICE`, or `APP_URL` set without `VITE_DEV=true`), token-protected endpoints fail closed with HTTP `500` and log a configuration error. In local development (`npm run dev`), an ephemeral secret is generated automatically. |
| `APP_URL` | Optional | Public origin URL of your deployment (e.g., `https://your-service.example.com`), added to the server's `Origin` allowlist for self-hosted or forked Cloud Run deployments. |
| `PORT` | Optional | HTTP port to listen on (defaults to `3000`; Cloud Run sets `PORT` automatically). |

## Running Locally

```bash
cp .env.example .env
# Populate GEMINI_API_KEY in .env (FILE_TOKEN_SECRET is optional in dev)
npm install
npm run dev
```

## Production Build & Self-Hosting

```bash
export GEMINI_API_KEY="<your-gemini-api-key>"
export FILE_TOKEN_SECRET="$(openssl rand -hex 32)"
# Optional: set APP_URL if hosting on a custom origin
npm run build
npm start
```

For multi-instance Cloud Run deployments, store `FILE_TOKEN_SECRET` in Secret
Manager or as a shared service-level environment variable so all instances can
decrypt and verify opaque tokens across requests.

## Deploying on Netlify (via GitHub Import)

1. Push this repository to GitHub.
2. In Netlify, choose **Add new site → Import an existing project** and select
   your GitHub repository.
3. Netlify reads `netlify.toml` automatically:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
   - **Functions directory:** `netlify/functions` (bundles `/api/*` via
     `serverless-http` with `agent/**` included)
   - **Redirects:** proxies `/api/*` to `/.netlify/functions/api/:splat` and
     serves `/index.html` for all other routes.
4. Add environment variables under **Site configuration → Environment variables**:
   - `GEMINI_API_KEY` — required for server-side TTS playback, `.wav` downloads,
     folio generation, and image engraving.
   - `FILE_TOKEN_SECRET` — random string of 16+ characters (e.g.
     `openssl rand -hex 32`), required for Managed Agent sandbox runs and
     environment file routes.
5. Note: *Her Altered Reality*, all bundled classic editions, chapter
   navigation, dark mode, browser narration, and single-folio TTS `.wav`
   playback/downloads work directly on Netlify. Long-running Managed Agent SSE
   commissions can exceed standard serverless function timeouts, so Cloud Run or
   Node self-hosting is recommended for full multi-stage agent runs.

