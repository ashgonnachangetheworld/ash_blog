import type { MetadataRoute } from "next";
import { getContent, locales } from "@/lib/content";
import { getSiteUrl } from "@/lib/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = getSiteUrl();
  const content = getContent();
  const staticPages = locales.flatMap((locale) => ["", "/search", "/contact"].map((suffix) => ({ url: `${base}/${locale}${suffix}`, lastModified: new Date() })));
  const categories = locales.flatMap((locale) => content.site.categories.map((category) => ({ url: `${base}/${locale}/categories/${category.path}`, lastModified: new Date() })));
  const posts = content.posts.flatMap((post) => locales.filter((locale) => post.locales[locale]).map((locale) => ({ url: `${base}/${locale}/${post.categoryPath}/${post.slug}`, lastModified: new Date(post.publishedAt) })));
  return [...staticPages, ...categories, ...posts];
}
