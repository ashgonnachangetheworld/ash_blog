import Link from "next/link";
import type { Locale, Post } from "@/lib/types";

export function PostCard({ post, locale }: { post: Post; locale: Locale }) {
  const item = post.locales[locale]!;
  return <Link className="card" href={`/${locale}/posts/${post.slug}`}>
    <span className="card-meta">{post.category} · <time dateTime={post.publishedAt}>{post.publishedAt}</time></span>
    <h3>{item.title}</h3><p>{item.summary}</p>
    <span className="chips">{post.tags.map((tag) => <span className="chip" key={tag}>{tag}</span>)}</span>
  </Link>;
}

