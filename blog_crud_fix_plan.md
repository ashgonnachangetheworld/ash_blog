# Ash Blog — CRUD & functional cleanup plan

> Implementation plan for a follow-up agent. Read this top to bottom before editing.
> The codebase is small; every file referenced here is real and current as of this plan.

## Context

Ash Blog is a Next.js 16 / React 19, bilingual (ko/en) blog with a **git-backed content
model**: each post is `content/posts/<postId>/post.json`, committed to GitHub via the Contents
API from an authenticated admin page; a Vercel rebuild recompiles everything into
`.generated/content/index.json` (via `scripts/compile-content.mjs`), which the site reads at
request time (`lib/content.ts`). There is intentionally **no database** — keep it that way.

The blog only works on a narrow path. The owner can upload posts after GitHub OAuth but
**cannot edit or delete** them. Root causes, confirmed by reading the code:

- `app/api/admin/posts/route.ts` has **only a `POST`** handler (an upsert). There is **no
  `DELETE`**, and no endpoint to fetch an existing post.
- `components/AdminEditor.tsx` is a raw-JSON textarea that **cannot list or load** existing
  posts — so editing is impractical and deleting is impossible.
- **Orphaned/dead features:** tag pages (`app/[locale]/tags/[tag]/page.tsx`) exist but nothing
  links to them; the `featured` flag is set on the sample post but never read; `cover` images
  are in the schema/types but rendered nowhere.
- **Validation is duplicated** in three places that can drift: `app/api/admin/posts/route.ts`
  (`validate`), `scripts/compile-content.mjs` (`validatePost`), and `content/post.schema.json`.

**Goal:** a blog that functions normally — a real form-based post editor (plus the existing
"upload a JSON file" path), full create/edit/delete backed by git commits, the broken features
wired up, and one source of truth for validation.

## Decisions (already confirmed with the owner — do not re-litigate)

- **Full functional cleanup**, not just CRUD.
- Editor = **form-based editor AND keep the raw-JSON upload path** — both converge on the same
  `POST /api/admin/posts`.
- **Keep the git-backed publish model**; no DB, no instant publishing. Edits/deletes commit to
  GitHub and go live after the ~1-minute Vercel rebuild.

## Architecture facts the implementer must respect

- Runtime reads **only** `.generated/content/index.json` via `getContent()` in `lib/content.ts`.
  Source of truth for a post's editable JSON is the file in the **GitHub repo**, not the
  compiled index (the index has asset `src` paths rewritten to hashed
  `/generated-assets/<postId>-<hash>.<ext>` URLs — never round-trip those back into source).
- Post shape is defined in `lib/types.ts` (`Post`, `Section`, `LocalizedPost`, `SiteConfig`).
- Auth: `lib/admin-auth.ts` — `readSession(cookie)` returns `{login,name,avatarUrl,exp}` or
  null. Every protected surface calls it directly; there is no middleware. The admin API must
  keep re-checking `readSession` server-side (never trust the client).
- Publishing env: `GITHUB_CONTENT_TOKEN`, `GITHUB_REPO` (default
  `ashgonnachangetheworld/ash_blog`). GitHub Contents API base:
  `https://api.github.com/repos/${repo}/contents/${path}`, headers
  `{ Authorization: Bearer <token>, Accept: application/vnd.github+json,
  "X-GitHub-Api-Version": "2022-11-28" }`.
- `segment` regex used for kebab-case ids: `^[a-z0-9]+(?:-[a-z0-9]+)*$`.

---

## Work items

### 1. Admin API: add read + delete (the core fix)

**`app/api/admin/posts/route.ts`** — add a `GET` handler, auth-gated via `readSession`
(same guard as the existing `POST`), returning a lightweight list for the admin sidebar:
`{ postId, slug, categoryPath, publishedAt, titles: { ko?, en? } }[]`, sourced from
`getContent().posts`. Keep the existing `POST` upsert behavior unchanged (it already creates or
updates by fetching the current `sha`).

**New `app/api/admin/posts/[postId]/route.ts`** (dynamic segment). Both handlers auth-gated:
- `GET` — validate `postId` against the `segment` regex, then fetch the **raw**
  `content/posts/<postId>/post.json` from GitHub, base64-decode `content`, `JSON.parse`, and
  return the object (for loading into the editor).
- `DELETE` — remove the post from GitHub. **Delete the whole post directory's files**, not just
  `post.json`: `GET content/posts/<postId>` (directory listing), then `DELETE` each returned file
  with its own `sha` (`DELETE .../contents/<path>` with body `{ message, sha, branch: "main" }`).
  For the common text-only post this is just `post.json`; removing it empties the directory so
  git drops it. Commit message mirrors the POST style and includes `session.login`.

Rationale for full-directory delete: `scripts/compile-content.mjs` throws
`"<dir>: missing post.json"` for any `content/posts/*` directory lacking a `post.json`, so a
leftover `assets/` subfolder would break the next build.

**New `lib/github-content.ts`** — factor the shared Contents API setup (resolve `token`/`repo`,
build `headers`, small `getFile`/`putFile`/`deleteFile`/`listDir` helpers) so `route.ts` and
`[postId]/route.ts` don't duplicate the fetch boilerplate. Refactor the existing `POST` in
`route.ts` to use it.

### 2. Editor UI: form editor + JSON upload + list/edit/delete

Rewrite **`components/AdminEditor.tsx`** (client component) into a two-pane admin. Reuse the
`Post`/`Section` types from `lib/types.ts` for a typed form model.

- **Post list (sidebar):** on mount, `GET /api/admin/posts`; render each post with **Edit** and
  **Delete**. Delete confirms, calls `DELETE /api/admin/posts/<postId>`, then refreshes the list.
  Edit calls `GET /api/admin/posts/<postId>` and loads the post into the editor.
- **Editor with two input modes** (simple tab/toggle):
  - **Form mode** (the "normal blog" experience): fields for `postId`, `slug`, `category`
    (dropdown from the passed-in `site.categories`), `publishedAt` (date), `author`, `tags`
    (add/remove chips), `featured` (checkbox), optional `cover` (`src` + ko/en `alt`); then
    per-locale (ko/en, each optional) `title`, `summary`, `seoDescription`, and a **section
    builder** for the 12 typed section types (`lead, paragraph, heading, image, gallery,
    accordion, tabs, comparison, callout, quote, divider, cta`) with add / remove / reorder. The
    form serializes to the exact `Post` shape.
  - **JSON mode** (kept from today): the existing file-picker + textarea to paste/upload a
    complete `post.json`. Preserves the owner's "upload via JSON without editing" workflow.
- **Publish:** both modes build a `Post` and `POST /api/admin/posts` (upsert by `postId`). On
  success show the live path (`/{locale}/{categoryPath}/{slug}`) plus the existing "Vercel is
  rebuilding" note, then refresh the list.

**`app/[locale]/admin/page.tsx`** — pass `getContent().site.categories` and `locale` into
`<AdminEditor>` as props (server component → client props; no new endpoint needed).

New admin styles go in the single stylesheet **`app/globals.css`** (keep the existing
Apple-restraint aesthetic; there is no CSS module system here).

### 3. Wire up the orphaned features

- **Tag links** — `components/PostCard.tsx`: render tag chips as
  `<Link href={`/${locale}/tags/${tag}`}>` instead of plain `<span>`. PostCard needs a `locale`
  prop — thread it from every card renderer: `app/[locale]/page.tsx`,
  `app/[locale]/categories/[category]/page.tsx`, `app/[locale]/search/page.tsx`,
  `app/[locale]/tags/[tag]/page.tsx`. Also link the tag chips in the post header at
  `app/[locale]/[categoryPath]/[slug]/page.tsx`.
- **Featured** — `app/[locale]/page.tsx`: surface `post.featured` (a "Featured" section above
  latest posts, or a badge on featured cards). Filter the result of `getPosts(locale)`.
- **Cover images** — render `post.cover` where it belongs: a thumbnail in `PostCard.tsx`, a hero
  image in the post detail header (`app/[locale]/[categoryPath]/[slug]/page.tsx`), and add it to
  that page's OpenGraph `images` metadata. `cover.alt` is `{ ko, en }` — pick by locale.
  Compile cleanup: in `scripts/compile-content.mjs` the `key === "cover" && typeof child ===
  "string"` branch is dead (cover is an object; its nested `src` is already handled by the
  generic `src` rewrite). Remove that dead branch — asset rewriting is unaffected.

### 4. Single source of truth for validation

Create **`lib/post-validation.mjs`** (plain JS so Node can import it directly) with the **union**
of today's checks: required string fields (`postId, slug, publishedAt, author, categoryPath`),
kebab-case `postId`/`slug`/`categoryPath`, `schemaVersion === 1`, `tags` is an array,
`publishedAt` matches `YYYY-MM-DD`, at least one of `locales.ko`/`locales.en`, each present
locale has `title`+`summary`+`sections[]`, only allowed section types, safe `cta.href`
(`^(https?:\/\/|mailto:|tel:|\/(?!\/))`), and category existence (accept the allowed category
paths as an argument so the pure validator has no import cycle). Then:

- `scripts/compile-content.mjs` imports it in place of the inline `validatePost`.
- `app/api/admin/posts/route.ts` imports it in place of the inline `validate` (Next bundles
  `.mjs` fine). Pass in the category paths from `content/site.json`.
- Keep `content/post.schema.json` as the human-facing schema served by
  `app/content/post.schema.json/route.ts`. Add a note in `content/README.md` that
  `lib/post-validation.mjs` is the **enforced** source of truth and the schema must be kept in
  sync by hand.

### 5. Smaller polish

- `lib/content.ts`: remove the unused `getPost` (superseded by `getPostByPath`).
- Publish feedback: covered by item 2 (show the live path on success).
- Leave the OAuth callback's hardcoded `/ko/admin` redirect
  (`app/api/auth/callback/route.ts`) as-is — low value.
- **Placeholder content** (`content/site.json`, `content/posts/welcome/post.json`, footer
  strings in `components/SiteChrome.tsx`) is joke text. **Out of scope** — do not rewrite copy;
  the owner will replace it. Flag it, don't touch it.

---

## Files to change (summary)

| File | Change |
|---|---|
| `app/api/admin/posts/route.ts` | add `GET` list; use shared validator + github helper |
| `app/api/admin/posts/[postId]/route.ts` | **new** — `GET` (raw post) + `DELETE` |
| `lib/github-content.ts` | **new** — shared GitHub Contents API helper |
| `lib/post-validation.mjs` | **new** — single validator, imported by route + compile script |
| `components/AdminEditor.tsx` | rewrite — list + form editor + JSON upload + delete |
| `app/[locale]/admin/page.tsx` | pass `categories` + `locale` to the editor |
| `components/PostCard.tsx` | tag links + cover thumbnail; accept `locale` prop |
| `app/[locale]/page.tsx` | featured section; pass `locale` to cards |
| `app/[locale]/[categoryPath]/[slug]/page.tsx` | cover hero + OG image + tag links |
| `app/[locale]/categories/[category]/page.tsx` | pass `locale` to cards |
| `app/[locale]/search/page.tsx` | pass `locale` to cards |
| `app/[locale]/tags/[tag]/page.tsx` | pass `locale` to cards |
| `scripts/compile-content.mjs` | import shared validator; drop dead `cover` branch |
| `lib/content.ts` | remove unused `getPost` |
| `app/globals.css` | admin two-pane + form styles |
| `content/README.md` | note the validator source of truth |
| `tests/content.test.mjs` | point at the shared validator; add edit/delete-shape cases |

## Verification

1. **Static gates:** `npm install`; `npm run content:build`; `npm test` (node:test — keep the 4
   existing cases green and extend them to cover `lib/post-validation.mjs`); `npm run typecheck`;
   `npm run lint`; `npm run build`.
2. **Local end-to-end** (`npm run dev`): create `.env.local` with `AUTH_SECRET`,
   `GITHUB_OAUTH_CLIENT_ID/SECRET`, `ADMIN_GITHUB_LOGINS`, `GITHUB_CONTENT_TOKEN`, `GITHUB_REPO`.
   At `/ko/admin`:
   - Sign in with an allow-listed GitHub account; confirm the post list shows `welcome`.
   - **Create** via the **form**, and separately via **JSON upload** — both commit
     `content/posts/<id>/post.json` and report the live path.
   - **Edit**: click Edit, confirm the form/JSON populate from GitHub, change a field, publish,
     confirm the commit updates (not duplicates).
   - **Delete**: confirm the file(s) are removed from the repo and the post leaves the list.
   - ⚠️ These hit the **real GitHub repo**. Test with a throwaway `postId` (e.g. `test-crud`) so
     production content isn't disturbed; delete it when done.
3. **Feature wiring:** tag chips link to `/{locale}/tags/{tag}` and those pages list the right
   posts; a `featured` post appears in the home featured area; a post with `cover` shows the
   image on its card, detail hero, and OG tags.
