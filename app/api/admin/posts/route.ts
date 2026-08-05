import { NextRequest, NextResponse } from "next/server";
import { readSession } from "@/lib/admin-auth";
import { getContent } from "@/lib/content";
import { getFile, putFile } from "@/lib/github-content";
import { validatePost } from "@/lib/post-validation.mjs";
import site from "@/content/site.json";

function authorized(request: NextRequest) { return readSession(request.cookies.get("admin_session")?.value); }

export async function GET(request: NextRequest) {
  if (!authorized(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const posts = getContent().posts.map((post) => ({ postId: post.postId, slug: post.slug, categoryPath: post.categoryPath, publishedAt: post.publishedAt, titles: { ko: post.locales.ko?.title, en: post.locales.en?.title } }));
  return NextResponse.json(posts);
}

export async function POST(request: NextRequest) {
  const session = authorized(request);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const raw = await request.text();
    if (raw.length > 2_000_000) throw new Error("Post JSON exceeds 2 MB");
    const post = JSON.parse(raw) as Record<string, unknown>;
    validatePost(post, "post", site.categories.map((category) => category.path));
    const path = `content/posts/${post.postId}/post.json`;
    const current = await getFile(path);
    const result = await putFile(path, JSON.stringify(post, null, 2) + "\n", `${current ? "Update" : "Publish"} ${post.postId} via Ash Blog admin (${session.login})`, current?.sha);
    return NextResponse.json({ ok: true, url: result.content?.html_url });
  } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Invalid request" }, { status: 400 }); }
}
