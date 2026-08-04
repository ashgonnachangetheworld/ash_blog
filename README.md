# Ash Blog

A category-based JSON blog with GitHub-authenticated authoring, bilingual posts, interactive sections, contact email delivery, search, SEO, RSS, and print-ready pages.

## Start locally

```powershell
npm install
Copy-Item .env.example .env.local
npm run dev
```

Set `NEXT_PUBLIC_SITE_URL` to a custom production origin when available. Without it, deployments automatically use Vercel's assigned project host.

## Content workflow

1. Create an expanded package in `content/posts/<post-id>/`, add a ZIP to `content/packages/`, or sign in at `/ko/admin` and upload JSON.
2. Run `npm run content:validate`.
3. Preview with `npm run dev`.
4. Commit and push. Vercel runs the production build and publishes the post.
5. Revert the commit to roll back or unpublish it.

Each post sets `categoryPath`, which must match a category path in `content/site.json`. The canonical post schema is [`content/post.schema.json`](content/post.schema.json). The compiler rejects unknown categories, duplicate IDs/routes, invalid section types, unsafe URLs and paths, missing or unsupported assets, packages over 50 MB, and assets over 15 MB.

## Admin and contact setup

Copy `.env.example` and configure GitHub OAuth, an allowlist of GitHub author usernames, a fine-grained GitHub token with Contents write access to this repository, and Resend. Never commit real values.

- GitHub OAuth callback: `<production-origin>/api/auth/callback`
- Author allowlist: `ADMIN_GITHUB_LOGINS=user-one,user-two`
- Contact recipient: `CONTACT_TO_EMAIL`
- Canonical origin: `NEXT_PUBLIC_SITE_URL`

## Quality checks

```powershell
npm run content:validate
npm test
npm run typecheck
npm run lint
npm run build
```

## Deployment

Import the repository into Vercel, use the default Next.js settings, set `NEXT_PUBLIC_SITE_URL`, and attach the custom domain. No database or other service is required. Vercel Web Analytics begins reporting after deployment.

## Historical plans

- `blog_build_plan.md` — Version 1, preserved unchanged.
- `blog_build_plan_feedback1.md` — feedback that led to the lightweight architecture.
- `blog_build_plan_v2.md` — implemented Version 2.
