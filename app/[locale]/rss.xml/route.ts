import { getContent, getPosts, isLocale } from "@/lib/content";
import { getSiteUrl } from "@/lib/site-url";

const escape = (value: string) => value.replace(/[&<>"']/g, (char) => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&apos;" }[char]!));
export async function GET(_: Request, { params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params; if (!isLocale(locale)) return new Response("Not found", { status: 404 });
  const base = getSiteUrl(); const site = getContent().site;
  const items = getPosts(locale).map((post) => { const item = post.locales[locale]!; const url = `${base}/${locale}/${post.categoryPath}/${post.slug}`; return `<item><title>${escape(item.title)}</title><link>${url}</link><guid>${url}</guid><pubDate>${new Date(post.publishedAt).toUTCString()}</pubDate><description>${escape(item.summary)}</description></item>`; }).join("");
  return new Response(`<?xml version="1.0"?><rss version="2.0"><channel><title>${escape(site.name)}</title><link>${base}/${locale}</link><description>${escape(site.bio[locale])}</description>${items}</channel></rss>`, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
