import { NextRequest, NextResponse } from "next/server";
import { readSession } from "@/lib/admin-auth";
import site from "@/content/site.json";

const segment = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function validate(post: Record<string, unknown>) {
  for (const key of ["postId", "slug", "publishedAt", "author", "categoryPath"] as const) if (typeof post[key] !== "string" || !post[key]) throw new Error(`${key} is required`);
  if (!segment.test(post.postId as string) || !segment.test(post.slug as string) || !segment.test(post.categoryPath as string)) throw new Error("postId, slug, and categoryPath must be lowercase kebab-case");
  if (post.schemaVersion !== 1 || !Array.isArray(post.tags) || !post.locales || typeof post.locales !== "object") throw new Error("Invalid post schema");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(post.publishedAt as string)) throw new Error("publishedAt must use YYYY-MM-DD");
  if (!site.categories.some((category) => category.path === post.categoryPath)) throw new Error(`Unknown categoryPath: ${post.categoryPath}`);
  const locales = post.locales as Record<string, unknown>;
  const present = ["ko", "en"].filter((locale) => locales[locale]);
  if (!present.length) throw new Error("At least one of locales.ko or locales.en is required");
  const allowedSections = new Set(["lead", "paragraph", "heading", "image", "gallery", "accordion", "tabs", "comparison", "callout", "quote", "divider", "cta"]);
  for (const locale of present) {
    const item = locales[locale] as Record<string, unknown>;
    if (typeof item.title !== "string" || typeof item.summary !== "string" || !Array.isArray(item.sections)) throw new Error(`${locale} requires title, summary, and sections`);
    for (const [index, sectionValue] of item.sections.entries()) {
      const section = sectionValue as Record<string, unknown>;
      if (typeof section.type !== "string" || !allowedSections.has(section.type)) throw new Error(`${locale}.sections[${index}] has an unknown type`);
      if (section.type === "cta" && (typeof section.href !== "string" || !/^(https?:\/\/|mailto:|tel:|\/(?!\/))/.test(section.href))) throw new Error(`${locale}.sections[${index}] has an unsafe CTA URL`);
    }
  }
}

export async function POST(request: NextRequest) {
  const session = readSession(request.cookies.get("admin_session")?.value);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const raw = await request.text();
    if (raw.length > 2_000_000) throw new Error("Post JSON exceeds 2 MB");
    const post = JSON.parse(raw) as Record<string, unknown>;
    validate(post);
    const token = process.env.GITHUB_CONTENT_TOKEN;
    const repo = process.env.GITHUB_REPO ?? "ashgonnachangetheworld/ash_blog";
    if (!token) throw new Error("GITHUB_CONTENT_TOKEN is not configured");
    const path = `content/posts/${post.postId}/post.json`;
    const api = `https://api.github.com/repos/${repo}/contents/${path}`;
    const headers = { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" };
    const current = await fetch(`${api}?ref=main`, { headers, cache: "no-store" });
    const currentData = current.ok ? await current.json() as { sha: string } : null;
    const saved = await fetch(api, { method: "PUT", headers: { ...headers, "Content-Type": "application/json" }, body: JSON.stringify({ message: `${currentData ? "Update" : "Publish"} ${post.postId} via Ash Blog admin (${session.login})`, content: Buffer.from(JSON.stringify(post, null, 2) + "\n").toString("base64"), branch: "main", ...(currentData ? { sha: currentData.sha } : {}) }) });
    const result = await saved.json() as { content?: { html_url?: string }; message?: string };
    if (!saved.ok) throw new Error(result.message ?? "GitHub publish failed");
    return NextResponse.json({ ok: true, url: result.content?.html_url });
  } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Invalid request" }, { status: 400 }); }
}
