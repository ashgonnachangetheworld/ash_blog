# TOPLUS JSON Blog

A static-first promotional blog whose source of truth is versioned JSON. It renders Korean and English posts, interactive content sections, search, SEO metadata, RSS, and print-ready pages without a database or CMS.

## Start locally

```powershell
npm install
Copy-Item .env.example .env.local
npm run dev
```

Set `NEXT_PUBLIC_SITE_URL` to a custom production origin when available. Without it, deployments automatically use Vercel's assigned project host.

## Content workflow

1. Create an expanded package in `content/posts/<post-id>/`, or add a ZIP to `content/packages/`.
2. Run `npm run content:validate`.
3. Preview with `npm run dev`.
4. Commit and push. Vercel runs the production build and publishes the post.
5. Revert the commit to roll back or unpublish it.

The compiler rejects missing locales, duplicate IDs/slugs, invalid section types, unsafe URLs and paths, missing or unsupported assets, packages over 50 MB, and assets over 15 MB. Generated content and hashed assets are intentionally ignored by Git.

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
