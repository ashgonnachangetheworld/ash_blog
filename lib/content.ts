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

export function getPostByPath(locale: Locale, categoryPath: string, slug: string): Post | undefined {
  return getPosts(locale).find((post) => post.categoryPath === categoryPath && post.slug === slug);
}

export function getCategory(pathname: string) {
  return getContent().site.categories.find((category) => category.path === pathname);
}

export function postPath(locale: Locale, post: Post) {
  return `/${locale}/${post.categoryPath}/${post.slug}`;
}

export function localizedPath(locale: Locale, suffix = "") {
  return `/${locale}${suffix}`;
}
