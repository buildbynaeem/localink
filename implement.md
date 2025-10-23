# Implementation Report Guide

This document captures the exact local production build/start commands and fixes applied to resolve build/start issues, plus a quick runtime verification checklist.

## Production Build Fixes Applied
- Patched `src/app/api/__create/ssr-test/route.js` to avoid importing `src/app/routes.ts` at module load in production.
  - Removed the top-level `import routes from '../../../routes'`.
  - Added a dev-only dynamic import inside the `GET` handler: `const { default: routes } = await import('../../../routes');`.
  - Short-circuit in production: return JSON `{ ok: true, message: 'SSR test endpoint disabled in production' }`.
- Confirmed build succeeds after the patch: `npm run build`.

## Local Environment
- Ensure Node.js `>=18` (we tested with Node `v24.5.0`).
- `.env` minimal (already created):
  - `NODE_ENV=production`
  - `HOST=127.0.0.1`
  - `PORT=4000`
  - `AUTH_URL=http://127.0.0.1:4000`
  - `AUTH_SECRET=local_dev_secret_change_me`
  - `DATABASE_URL=` set appropriately for Neon/Postgres (or leave empty for local-only APIs).

## Clean Build Commands
- Install deps exactly: `npm ci`
- Typegen + typecheck (optional): `npm run typecheck`
- Build server bundle: `npm run build`

## Start Options

### Option A: React Router CLI (preferred)
- Command: `npm run start`
- Notes if you see "React Router Vite plugin not found":
  - Verify `vite.config.ts` includes `reactRouter()` from `@react-router/dev/vite` in `plugins`.
  - Ensure the CLI reads the config (no syntax errors) and run again.

### Option B: Serve built bundle programmatically
- Build first: `npm run build`
- Start via Node using Hono server:
  - Script created: `scripts/start-built.mjs`
  - Run: `HOST=127.0.0.1 PORT=4000 node scripts/start-built.mjs`
  - This imports the compiled server and serves it via `@hono/node-server`.

## Quick Verification
- Once running, open `http://localhost:4000/`.
- Expect HTTP 200/OK and UI render.
- Basic health: `curl -i http://localhost:4000/` → status `200`.

## Troubleshooting
- ERR_MODULE_NOT_FOUND for `src/app/routes` during build:
  - Ensure the SSR test route patch is applied (see above) and rebuild.
- ENOENT scanning `build/server/src/app/api`:
  - Route discovery now falls back to `src/app/api` if build path missing.
- React Router CLI start error:
  - Re-run `npm run build` then `npm run start`.
  - Confirm `reactRouter()` is present in `vite.config.ts` and no config errors.

## Deployment Notes (AWS, later)
- Use the same commands under a Node 18+ runtime.
- Prefer `npm ci && npm run build` in CI/CD.
- Start with Option A; fall back to Option B if CLI not available.