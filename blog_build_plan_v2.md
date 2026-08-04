# Version 2 — Lightweight JSON-Powered Promotional Blog

This document supersedes `blog_build_plan.md` for implementation. Version 1 and its feedback file remain unchanged for project history.

## Architecture

- Static-first Next.js App Router site deployed to Vercel.
- Git-managed JSON post packages; no database, CMS, authentication, or runtime backend.
- Korean and English are optional per post. At least one locale is required.
- Build-time validation produces a normalized content index and hashed public assets.
- Git history provides publishing history and rollback.

## Product

- Apple-inspired responsive design with localized home, post, category, tag, and search pages.
- Typed interactive sections: rich text, headings, images, galleries, accordions, tabs, comparisons, callouts, quotes, dividers, and CTA buttons.
- SEO metadata, JSON-LD, sitemap, RSS, robots, print/PDF styling, accessibility, and privacy-friendly analytics.
- A future rough-notes-to-JSON generator remains separate from this site build.

