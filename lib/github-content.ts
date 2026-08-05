const DEFAULT_REPO = "ashgonnachangetheworld/ash_blog";

export interface GitHubEntry {
  type: "file" | "dir";
  path: string;
  sha: string;
  content?: string;
  html_url?: string;
}

function config() {
  const token = process.env.GITHUB_CONTENT_TOKEN;
  if (!token) throw new Error("GITHUB_CONTENT_TOKEN is not configured");
  return {
    base: `https://api.github.com/repos/${process.env.GITHUB_REPO ?? DEFAULT_REPO}/contents`,
    headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" },
  };
}

async function github(path: string, init?: RequestInit) {
  const { base, headers } = config();
  return fetch(`${base}/${path}`, { cache: "no-store", ...init, headers: { ...headers, ...init?.headers } });
}

export async function getFile(path: string): Promise<GitHubEntry | null> {
  const response = await github(`${path}?ref=main`);
  if (response.status === 404) return null;
  const result = await response.json() as GitHubEntry & { message?: string };
  if (!response.ok) throw new Error(result.message ?? "GitHub read failed");
  return result;
}

export async function listDir(path: string): Promise<GitHubEntry[]> {
  const response = await github(`${path}?ref=main`);
  const result = await response.json() as GitHubEntry[] | { message?: string };
  if (!response.ok) throw new Error(!Array.isArray(result) && result.message ? result.message : "GitHub directory read failed");
  if (!Array.isArray(result)) throw new Error("GitHub path is not a directory");
  return result;
}

export async function putFile(path: string, content: string, message: string, sha?: string) {
  const response = await github(path, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message, content: Buffer.from(content).toString("base64"), branch: "main", ...(sha ? { sha } : {}) }) });
  const result = await response.json() as { content?: { html_url?: string }; message?: string };
  if (!response.ok) throw new Error(result.message ?? "GitHub publish failed");
  return result;
}

export async function deleteFile(path: string, sha: string, message: string) {
  const response = await github(path, { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message, sha, branch: "main" }) });
  const result = await response.json() as { message?: string };
  if (!response.ok) throw new Error(result.message ?? "GitHub delete failed");
}
