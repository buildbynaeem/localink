# Deploy to GitHub (Repository and optional GitHub Pages)

Follow these steps to publish your local project to GitHub and optionally enable GitHub Pages for static hosting.

## 1) Create a GitHub repository
- Go to https://github.com/new
- Name the repo (e.g., `localink`), choose Public or Private
- Do NOT initialize with a README/License (you already have a commit locally)
- Create repository

## 2) Add the remote and push
Run these commands in your project directory:

```bash
# Replace <YOUR_GITHUB_USERNAME> and <REPO_NAME>
# HTTPS remote (recommended)
git remote add origin https://github.com/<YOUR_GITHUB_USERNAME>/<REPO_NAME>.git

git push -u origin main
```

If you prefer SSH remotes, first set up SSH keys with GitHub, then:

```bash
git remote add origin git@github.com:<YOUR_GITHUB_USERNAME>/<REPO_NAME>.git

git push -u origin main
```

## 3) Optional: Deploy to GitHub Pages (Static Sites)
If this app can be served as static pages (no server-side runtime), you can deploy via GitHub Pages:

- In your repo, create `.github/workflows/pages.yml` with this content:

```yaml
name: Deploy to GitHub Pages
on:
  push:
    branches: ["main"]
  workflow_dispatch:
permissions:
  contents: read
  pages: write
  id-token: write
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v4
      - name: Setup Node
        uses: actions/setup-node@v4
        with:
          node-version: 20
      - name: Install dependencies
        run: npm ci
      - name: Build
        run: npm run build
      - name: Upload artifact
        uses: actions/upload-pages-artifact@v3
        with:
          path: dist
  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - name: Deploy to GitHub Pages
        id: deployment
        uses: actions/deploy-pages@v4
```

- In GitHub repo Settings → Pages:
  - "Source" should be "GitHub Actions"
  - Push to `main`; Actions will build and publish from `dist`

Note: If your app requires server-side APIs or a database, GitHub Pages isn’t suitable. Consider deploying to Vercel/Netlify/Render/Fly.io/AWS instead. Check `DEPLOY_AWS.md` in this project for AWS guidance.

## 4) Troubleshooting
- If `git push` asks for credentials, use your GitHub account or a Personal Access Token.
- If `npm ci` fails in Actions, ensure `package-lock.json` is present and consistent.
- For Vite projects, ensure `vite.config.ts` uses correct `base` if deploying under `/REPO_NAME/` (GitHub Pages user/organization site may require setting `base: '/REPO_NAME/'`).