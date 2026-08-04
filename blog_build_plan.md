 # Bilingual JSON-Powered Promotional Blog

  ## Summary

  Build a new Korean/English personal blog using TypeScript, Next.js App Router, Tailwind CSS, Vercel, and Supabase.
  The public site will render validated JSON packages into polished interactive articles, while a Google-protected
  admin dashboard handles importing, previewing, publishing, revisions, media, and site settings.

  The design will use an Apple-inspired visual language: restrained color, generous spacing, premium typography,
  subtle motion, responsive layouts, and accessible interactions.

  ## Key Changes

  ### Public experience

  - Create localized routes for the homepage, posts, categories, tags, and search under /ko/... and /en/...; Korean is
    the default language.

  - Pair both translations under one post identity and preserve the selected post when switching languages.
  - Render server-generated article HTML for performance and SEO, with client-side interactivity only for accordions,
    tabs, galleries, comparison tables, callouts, and CTA controls.

  - Add featured/recent content, category and tag archives, and locale-specific title/summary/tag search.
  - Provide print-specific styling and a “Print / Save as PDF” action; do not generate or store PDF copies on the
    server.

  - Generate canonical URLs, hreflang, Open Graph metadata, structured article data, robots rules, and a dynamic
    sitemap using Next.js metadata facilities. Next.js metadata documentation
    (https://nextjs.org/docs/app/api-reference/file-conventions/metadata)

  - Integrate cookie-free Vercel Web Analytics for anonymous page views and referrers. Vercel Web Analytics
    documentation (https://vercel.com/docs/analytics)

  ### Import package and rendering interface

  - Accept one ZIP per post, with post.json at its root and assets under assets/.
  - Define a versioned schema containing:
      - schemaVersion, stable postId, slug, category, tags, author, cover asset, and publication settings.
      - ko and en objects containing title, summary, SEO fields, and ordered content sections.
      - Typed sections for rich text, headings, images, galleries, accordions, tabs, comparisons, callouts, quotes,
        dividers, and configurable CTA links.

  - Permit only schema-defined content—never arbitrary HTML, JavaScript, or executable embeds.
  - Allow JPEG, PNG, WebP, GIF, and downloadable PDF assets. Reject unsupported MIME types, path traversal, duplicate
    paths, missing references, oversized files, malformed JSON, and unknown schema versions.

  - Set import limits at 50 MB per ZIP and 15 MB per asset; return field-level validation errors in the admin
    interface.

  - Sanitize rich text, optimize public images, preserve original downloads, and render accessible alt text, headings,
    controls, and keyboard behavior.

  ### Admin, persistence, and security

  - Add /admin with Supabase Google OAuth; allow access only to configured Google email addresses. Supabase Google
    login documentation (https://supabase.com/docs/guides/auth/social-login/auth-google)

  - Implement upload → validation → draft → private preview → publish/unpublish.
  - Store posts, localized content, categories/tags, site settings, asset metadata, and immutable revisions in
    Supabase Postgres; store package assets in Supabase Storage.

  - Updating a stable postId creates a new revision while preserving its public slug. Allow rollback by promoting an
    earlier revision.

  - Enforce Supabase row-level security: anonymous visitors can read only published revisions and public assets;
    allowlisted administrators control drafts, settings, and revisions.

  - Make site name, biography, logo, accent color, social/CTA links, and default SEO image editable in admin settings.
  - Revalidate affected public routes after publishing, unpublishing, rollback, or settings updates.
  - Deploy the application to Vercel with Supabase database migrations, environment-variable documentation, Google
    OAuth callback setup, storage policies, and custom-domain instructions.

  ## Test Plan

  - Unit-test ZIP extraction safeguards, schema validation, sanitization, asset resolution, locale fallback
    prevention, revision creation, and renderer output for every section type.

  - Integration-test Google allowlisting, row-level security, draft previews, publish/unpublish, rollback, settings
    updates, search, and route revalidation.


  - Verify malformed, oversized, incomplete, malicious, and duplicate packages produce actionable errors without
    partial imports.

  - Check mobile/desktop layouts, keyboard navigation, screen-reader semantics, reduced-motion behavior, print layout,
    metadata, sitemap, and published-versus-draft access.

  - Require successful type checking, linting, automated tests, and production build before deployment.

  ## Assumptions

  - The workspace currently contains only the project brief, so implementation starts as a new application.
  - Version 1 has one or a small number of allowlisted administrators.
  - Both Korean and English are required in every publishable package; incomplete translations remain drafts.
  - Reader accounts, comments, public uploads, inquiry forms, AI translation, quizzes, calculators, and server-
    generated PDFs are excluded from version 1.

  - Videos use safe external links or supported provider embeds rather than being bundled into the ZIP.
  - Managed Vercel and Supabase plans are acceptable; provider usage charges and the custom domain are supplied by the
    owner.
