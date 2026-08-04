# Blog Build Plan — Feedback #1

Feedback on `blog_build_plan.md`, dated 2026-08-04. History-preserving; the original plan is left untouched.

---

## Verdict

The plan is **technically excellent and well-structured** — solid stack (Next.js App Router + Tailwind + Vercel + Supabase), thoughtful security (schema-only content, no arbitrary HTML/JS, ZIP validation, RLS), good SEO/accessibility coverage, clear test plan. For a small product team, it's close to ideal.

Measured against the brief (`# Blog site Project.txt`), it has two real problems: **it invents a major requirement never asked for, and it's over-engineered for one teacher's promotional blog.**

---

## Where it matches the brief well

- **JSON-as-source-of-truth** → site is a "renderer/player." Correct. Sensibly upgrades "JSON file" to "ZIP (post.json + assets/)" so images travel with the post.
- **Independent site** (not Naver). Yes.
- **Apple-inspired design** — restraint, spacing, typography, subtle motion. Directly addressed.
- **Interactive** — accordions, tabs, galleries, comparison tables, callouts. This covers the "click and info pops up" ask.
- **PDF** — handled as print / "Save as PDF" rather than server-generated files. Sensible.

---

## Where it drifts from the brief

**1. Bilingual KO/EN is assumed, and made mandatory — never mentioned in the brief.**
The plan requires *both* Korean and English in every post, or it stays a draft (original plan line 94). A big invented constraint. Plausible for an English teacher in Korea, but forcing dual translation on every promo post fights the "I hate typing" goal.

**2. Too heavy for a one-person promotional blog.**
Full admin dashboard + Google OAuth + Postgres + row-level security + immutable revisions + rollback + media pipeline + settings CMS = a content-management *product*. The brief is "I upload a JSON and it renders."

**3. The brief explicitly said "ask anything you need to know" — the plan asked nothing.**
Every open question was resolved by assumption instead of a question.

Everything else (validation, security, SEO, a11y) is strong and worth keeping.

---

## Decisions made (2026-08-04)

- **Language:** KO + EN, but **optional per post** (not both-required).
- **Backend:** **Lightweight** — no CMS, no database, no auth.

---

## Revised shape (based on those decisions)

### Bilingual: KO + EN, optional per post
- Keep the `ko` / `en` objects in the schema, but a post publishes with whichever languages it has.
- Language toggle shows only when both exist.
- **Drop** the "incomplete translations stay drafts" rule entirely.

### Backend: lightweight — no CMS
- **Cut:** Supabase Postgres, row-level security, Google OAuth, admin dashboard, immutable revisions, rollback, settings CMS, media-metadata tables.
- **Keep:** JSON/ZIP packages live in a **git repo** (e.g. `/content/posts/*`). Commit a package → Vercel rebuilds → post goes live. Git *is* the revision history and rollback (`git revert`). Assets served from the repo or a plain storage bucket.
- **Result:** zero database, zero auth, zero running backend. A static-ish Next.js site rendering JSON. Near-zero cost and maintenance.

### Keep from the original plan
- Typed, versioned JSON schema (rich text, headings, images, galleries, accordions, tabs, comparisons, callouts, quotes, CTAs) — this is the interactivity.
- Schema-only rendering, no arbitrary HTML/JS.
- Apple-inspired design system.
- SEO (canonical, OG, structured data, sitemap), print / Save-as-PDF, Vercel Analytics.
- Validation logic (reject bad MIME, path traversal, missing refs, malformed JSON) — but it now runs at **build time**, not in an admin uploader. A bad package fails the build with a clear error instead of failing an upload form.

### Publishing workflow
Write the JSON (or generate it from rough notes) → drop it in the repo folder → `git push`. No login, no dashboard.

---

## Open item (not blocking)

**Authoring the JSON.** Since typing is the pain point, the real win is a small generator: paste rough notes → emit schema-valid `post.json`. Plan it as a companion tool, separate from the site build.

---

## Bottom line

The original plan is a well-built product for the wrong scale. With the two decisions above (KO/EN optional + lightweight, no-CMS git-driven backend), it becomes right-sized for a single teacher's promotional blog.
