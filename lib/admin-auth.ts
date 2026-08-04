import crypto from "node:crypto";

export interface AdminSession { login: string; name: string; avatarUrl: string; exp: number }

const encode = (value: string) => Buffer.from(value).toString("base64url");

export function createSession(session: Omit<AdminSession, "exp">) {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET is not configured");
  const payload = encode(JSON.stringify({ ...session, exp: Date.now() + 7 * 24 * 60 * 60 * 1000 }));
  const signature = crypto.createHmac("sha256", secret).update(payload).digest("base64url");
  return `${payload}.${signature}`;
}

export function readSession(value?: string): AdminSession | null {
  const secret = process.env.AUTH_SECRET;
  if (!secret || !value) return null;
  const [payload, signature] = value.split(".");
  if (!payload || !signature) return null;
  const expected = crypto.createHmac("sha256", secret).update(payload).digest();
  const actual = Buffer.from(signature, "base64url");
  if (expected.length !== actual.length || !crypto.timingSafeEqual(expected, actual)) return null;
  try {
    const session = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as AdminSession;
    return session.exp > Date.now() ? session : null;
  } catch { return null; }
}

export function isAllowedGitHubLogin(login: string) {
  return (process.env.ADMIN_GITHUB_LOGINS ?? "").split(",").map((item) => item.trim().toLowerCase()).filter(Boolean).includes(login.toLowerCase());
}
