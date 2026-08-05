import { NextRequest, NextResponse } from "next/server";
import { readSession } from "@/lib/admin-auth";
import { deleteFile, getFile, listDir, type GitHubEntry } from "@/lib/github-content";
import { POST_ID_PATTERN } from "@/lib/post-validation.mjs";

function guard(request: NextRequest, postId: string) {
  if (!readSession(request.cookies.get("admin_session")?.value)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!POST_ID_PATTERN.test(postId)) return NextResponse.json({ error: "Invalid postId" }, { status: 400 });
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ postId: string }> }) {
  const { postId } = await params;
  const rejected = guard(request, postId); if (rejected) return rejected;
  try {
    const file = await getFile(`content/posts/${postId}/post.json`);
    if (!file?.content) return NextResponse.json({ error: "Post not found" }, { status: 404 });
    return NextResponse.json(JSON.parse(Buffer.from(file.content.replace(/\n/g, ""), "base64").toString("utf8")));
  } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "GitHub read failed" }, { status: 400 }); }
}

async function collectFiles(path: string): Promise<GitHubEntry[]> {
  const entries = await listDir(path);
  const nested = await Promise.all(entries.map((entry) => entry.type === "dir" ? collectFiles(entry.path) : [entry]));
  return nested.flat();
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ postId: string }> }) {
  const { postId } = await params;
  const session = readSession(request.cookies.get("admin_session")?.value);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!POST_ID_PATTERN.test(postId)) return NextResponse.json({ error: "Invalid postId" }, { status: 400 });
  try {
    const files = await collectFiles(`content/posts/${postId}`);
    for (const file of files) await deleteFile(file.path, file.sha, `Delete ${postId} via Ash Blog admin (${session.login})`);
    return NextResponse.json({ ok: true, deleted: files.length });
  } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "GitHub delete failed" }, { status: 400 }); }
}
