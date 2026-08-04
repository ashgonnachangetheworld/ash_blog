import { NextRequest, NextResponse } from "next/server";
import { createSession, isAllowedGitHubLogin } from "@/lib/admin-auth";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const state = request.nextUrl.searchParams.get("state");
  if (!code || !state || state !== request.cookies.get("oauth_state")?.value) return NextResponse.json({ error: "Invalid OAuth state" }, { status: 400 });
  const tokenResponse = await fetch("https://github.com/login/oauth/access_token", { method: "POST", headers: { Accept: "application/json", "Content-Type": "application/json" }, body: JSON.stringify({ client_id: process.env.GITHUB_OAUTH_CLIENT_ID, client_secret: process.env.GITHUB_OAUTH_CLIENT_SECRET, code }) });
  const tokenData = await tokenResponse.json() as { access_token?: string; error?: string };
  if (!tokenData.access_token) return NextResponse.json({ error: tokenData.error ?? "OAuth exchange failed" }, { status: 401 });
  const userResponse = await fetch("https://api.github.com/user", { headers: { Authorization: `Bearer ${tokenData.access_token}`, Accept: "application/vnd.github+json" }, cache: "no-store" });
  const user = await userResponse.json() as { login?: string; name?: string; avatar_url?: string };
  if (!user.login || !isAllowedGitHubLogin(user.login)) return NextResponse.json({ error: "This GitHub account is not an approved Ash Blog author" }, { status: 403 });
  const session = createSession({ login: user.login, name: user.name || user.login, avatarUrl: user.avatar_url || "" });
  const response = NextResponse.redirect(new URL("/ko/admin", request.url));
  response.cookies.delete("oauth_state");
  response.cookies.set("admin_session", session, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", maxAge: 7 * 24 * 60 * 60, path: "/" });
  return response;
}
