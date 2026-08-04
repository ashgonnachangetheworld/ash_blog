import fs from "node:fs";
import path from "node:path";
import type { Locale, Post, SiteConfig } from "./types";

interface ContentIndex { site: SiteConfig; posts: Post[] }

let cached: ContentIndex | undefined;

export function getContent(): ContentIndex {
  if (!cached) {
    const indexPath = path.join(process.cwd(), ".generated", "content", "index.json");
    cached = JSON.parse(fs.readFileSync(indexPath, "utf8")) as ContentIndex;
  }
  return cached;
}

export const locales: Locale[] = ["ko", "en"];
export const isLocale = (value: string): value is Locale => locales.includes(value as Locale);

export function getPosts(locale: Locale): Post[] {
  return getContent().posts.filter((post) => post.locales[locale]).sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

export function getPost(locale: Locale, slug: string): Post | undefined {
  return getPosts(locale).find((post) => post.slug === slug);
}

export function localizedPath(locale: Locale, suffix = "") {
  return `/${locale}${suffix}`;
}

