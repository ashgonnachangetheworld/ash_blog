import Link from "next/link";
import { getCategory, postPath } from "@/lib/content";
import type { Locale, Post } from "@/lib/types";

export function PostCard({ post, locale }: { post: Post; locale: Locale }) {
  const item = post.locales[locale]!;
  const category = getCategory(post.categoryPath);
  return <article className="card">
    {post.cover && <Link className="card-cover" href={postPath(locale, post)}><img src={post.cover.src} alt={post.cover.alt[locale]} /></Link>}
    <span className="card-meta">{category?.label[locale] ?? post.categoryPath} · <time dateTime={post.publishedAt}>{post.publishedAt}</time></span>
    <h3><Link href={postPath(locale, post)}>{item.title}</Link></h3><p>{item.summary}</p>
    <span className="chips">{post.tags.map((tag) => <Link className="chip" href={`/${locale}/tags/${encodeURIComponent(tag)}`} key={tag}>#{tag}</Link>)}</span>
  </article>;
}
