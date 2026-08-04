import type { MetadataRoute } from "next";
import { getContent, locales } from "@/lib/content";
import { getSiteUrl } from "@/lib/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = getSiteUrl();
  const staticPages = locales.flatMap((locale) => ["", "/search"].map((suffix) => ({ url: `${base}/${locale}${suffix}`, lastModified: new Date() })));
  const posts = getContent().posts.flatMap((post) => locales.filter((locale) => post.locales[locale]).map((locale) => ({ url: `${base}/${locale}/posts/${post.slug}`, lastModified: new Date(post.publishedAt) })));
  return [...staticPages, ...posts];
}
