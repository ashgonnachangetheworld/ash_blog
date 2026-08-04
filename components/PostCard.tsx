import Link from "next/link";
import { getCategory, postPath } from "@/lib/content";
import type { Locale, Post } from "@/lib/types";

export function PostCard({ post, locale }: { post: Post; locale: Locale }) {
  const item = post.locales[locale]!;
  const category = getCategory(post.categoryPath);
  return <Link className="card" href={postPath(locale, post)}>
    <span className="card-meta">{category?.label[locale] ?? post.categoryPath} · <time dateTime={post.publishedAt}>{post.publishedAt}</time></span>
    <h3>{item.title}</h3><p>{item.summary}</p>
    <span className="chips">{post.tags.map((tag) => <span className="chip" key={tag}>{tag}</span>)}</span>
  </Link>;
}
