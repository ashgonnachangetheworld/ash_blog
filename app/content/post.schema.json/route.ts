import fs from "node:fs";
import path from "node:path";

export async function GET() {
  const schema = fs.readFileSync(path.join(process.cwd(), "content", "post.schema.json"), "utf8");
  return new Response(schema, { headers: { "Content-Type": "application/schema+json", "Cache-Control": "public, max-age=3600" } });
}
