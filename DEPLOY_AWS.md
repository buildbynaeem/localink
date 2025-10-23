# Deploying Localink to AWS Elastic Beanstalk (Node.js)

This guide walks you through deploying the React Router + Hono server to AWS Elastic Beanstalk (EB).

## Prerequisites
- AWS account with access to Elastic Beanstalk.
- AWS CLI and EB CLI installed: `pip install awsebcli`.
- Node.js `>=18` locally and configured on EB via `engines` in `package.json`.
- Ensure tests pass locally and dev server starts.

## Prepare the App
- `package.json` has production scripts:
  - `build`: `react-router build`
  - `start`: `react-router start`
- `Procfile` exists with `web: npm run start`.
- Copy `.env.production.example` to `.env.production` and fill values.

## Decide on Storage
- For simple, single-instance deployments, SQLite (`SQLITE_DB_PATH=./database.sqlite`) can work but data is on ephemeral disk.
- For persistence and scaling, use Neon Postgres or AWS RDS Postgres and set `DATABASE_URL`.

## Create EB Application
1. Initialize EB in the project root:
   ```bash
   eb init
   # Choose: Region (e.g., us-east-1), Platform: Node.js, CodeCommit (optional)
   ```
2. Create an environment (web server):
   ```bash
   eb create localink-prod --single
   # --single for single-instance; omit for load-balanced
   ```

## Configure Environment Variables
Set the following on EB (Console > Elastic Beanstalk > Configuration > Software):
- `PORT=8080` (EB proxies to 8080 by default)
- `NODE_ENV=production`
- `AUTH_SECRET`
- `DATABASE_URL` (for Neon/RDS) or `SQLITE_DB_PATH` (for local file)
- Optional: `VITE_*` keys, Stripe, Clerk, Google Maps
- `VITE_CLERK_PUBLISHABLE_KEY` — required for Clerk auth. If omitted, the app will render without Clerk and authentication features will be disabled to avoid SSR 500.

## Build and Deploy
- EB installs dependencies and runs start using the `Procfile`.
- To deploy:
  ```bash
  eb deploy
  ```
- Check logs:
  ```bash
  eb logs
  ```

## Verifying
- After deployment, open the environment URL from EB console.
- If using SQLite, the app will create `database.sqlite` in the working directory.
- For Postgres (Neon/RDS), confirm connection URL and SSL requirements (`sslmode=require`).

## Troubleshooting
- Error: `Cannot find module 'next/server'` — ensure API routes use Hono/server-compatible imports and not Next.js.
- Port mismatch — EB expects the app to listen on `PORT` env (default `8080`). React Router `start` respects this.
- Build failures — check Node version and `engines` field.
- Database errors — verify network access to Neon/RDS and credentials.

## Alternatives
- AWS Amplify Hosting for SPA with static hosting; not suitable if you rely on server-side routes.
- AWS ECS/Fargate for containerized deployment; define `Dockerfile` and service.

---
Maintained by: Localink Ops