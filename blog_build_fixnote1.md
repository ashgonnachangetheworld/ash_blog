# Blog Build — Fix Note #1

Follows the verification of the Version 2 implementation (see `blog_build_plan_v2.md`), dated 2026-08-04.

## Status at verification

The application code is sound and honors the v2 decisions. Gate results:

| Gate | Result |
|------|--------|
| `npm run content:validate` | PASS |
| `npm test` | PASS (4/4) |
| `npm run typecheck` | PASS |
| `npx next build --webpack` | PASS (11 routes generated) |
| `npm run build` (default Turbopack) | FAIL — install artifact |
| `npm run lint` | FAIL — install artifact |

**Neither failure is a code defect.** Both come from an interrupted `npm install` that left a corrupted dependency tree (empty `.bin/`, missing `tailwindcss`, corrupted native binary, incomplete nested deps).

---

## Required changes

### 1. Clean reinstall (fixes both failing gates)

The root cause of both the Turbopack build failure and the lint crash is the broken `node_modules` from the interrupted install. Do a clean reinstall on a stable connection:

```powershell
Remove-Item -Recurse -Force node_modules, package-lock.json -ErrorAction SilentlyContinue
npm install
```

After reinstall, re-run the gates:

```powershell
npm run content:validate
npm test
npm run typecheck
npm run lint
npm run build
```

Expected: all pass. Specifically —
- **Turbopack build** works once `@next/swc-win32-x64-msvc` is re-fetched intact (the current binary reports "not a valid Win32 application").
- **Lint** works once `eslint-config-next`'s nested deps (`string.prototype.trim` → `es-abstract`) are fully installed.

### 2. If the corrupted native binary persists after reinstall

Local Windows can occasionally re-fetch a bad SWC binary. If `npm run build` still fails on Turbopack, fall back to the Webpack builder, which is verified working:

```powershell
npx next build --webpack
```

Optional convenience — add a Webpack build script to `package.json` so it is one command:

```json
"build:webpack": "npm run content:build && next build --webpack"
```

> Note: this is a **local Windows toolchain issue only**. Vercel builds on Linux and pulls the correct `@next/swc-linux-*` binary, so Turbopack builds fine in deployment. No production change is required for this.

### 3. Verify deployment env var

Before deploying, set the production origin (currently the placeholder in `.env.example`):

```
NEXT_PUBLIC_SITE_URL=https://<your-domain>
```

Used for canonical URLs, hreflang, sitemap, and RSS. A wrong value silently produces bad SEO metadata.

---

## Not required (confirmed working, do not touch)

- Content compiler, schema validation, and security guards (magic-byte checks, path-traversal guard, MIME/size limits, CTA-protocol allowlist).
- KO/EN-optional logic (at-least-one-locale rule; language toggle and hreflang only when the other locale exists).
- Apple-inspired design system and interactive section renderers.
- TypeScript types and the four content tests.
