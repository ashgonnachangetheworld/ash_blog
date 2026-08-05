export const POST_ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const CTA_PATTERN = /^(https?:\/\/|mailto:|tel:|\/(?!\/))/;
const SECTION_TYPES = new Set([
  "lead", "paragraph", "heading", "image", "gallery", "accordion",
  "tabs", "comparison", "callout", "quote", "divider", "cta",
]);

export function validatePost(post, source = "post", allowedCategoryPaths) {
  const fail = (message) => { throw new Error(`${source}: ${message}`); };
  if (!post || typeof post !== "object" || Array.isArray(post)) fail("post.json must contain an object");
  if (post.schemaVersion !== 1) fail("schemaVersion must be 1");
  for (const key of ["postId", "slug", "publishedAt", "author", "categoryPath"]) {
    if (typeof post[key] !== "string" || !post[key].trim()) fail(`${key} is required`);
  }
  for (const key of ["postId", "slug", "categoryPath"]) {
    if (!POST_ID_PATTERN.test(post[key])) fail(`${key} must be lowercase kebab-case`);
  }
  if (!DATE_PATTERN.test(post.publishedAt)) fail("publishedAt must use YYYY-MM-DD");
  if (!Array.isArray(post.tags)) fail("tags must be an array");
  if (allowedCategoryPaths && !new Set(allowedCategoryPaths).has(post.categoryPath)) fail(`unknown categoryPath ${post.categoryPath}`);
  const present = ["ko", "en"].filter((locale) => post.locales?.[locale]);
  if (!present.length) fail("at least one of locales.ko or locales.en is required");
  for (const locale of present) {
    const item = post.locales[locale];
    if (typeof item !== "object" || typeof item.title !== "string" || !item.title.trim() || typeof item.summary !== "string" || !item.summary.trim() || !Array.isArray(item.sections)) {
      fail(`${locale} requires title, summary, and sections`);
    }
    item.sections.forEach((section, index) => {
      if (!section || typeof section !== "object" || !SECTION_TYPES.has(section.type)) fail(`${locale}.sections[${index}] has unknown type`);
      if (section.type === "cta" && (typeof section.href !== "string" || !CTA_PATTERN.test(section.href))) fail(`${locale}.sections[${index}] has unsafe CTA URL`);
    });
  }
  return post;
}
