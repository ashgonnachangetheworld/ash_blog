import { notFound } from "next/navigation";
import { getPosts, isLocale } from "@/lib/content";
import { PostCard } from "@/components/PostCard";

export default async function TagPage({ params }: { params: Promise<{ locale: string; tag: string }> }) {
  const { locale, tag } = await params; if (!isLocale(locale)) notFound();
  const decoded = decodeURIComponent(tag); const posts = getPosts(locale).filter((post) => post.tags.includes(decoded)); if (!posts.length) notFound();
  return <section className="shell hero"><div className="eyebrow">Tag</div><h1>#{decoded}</h1><div className="grid">{posts.map((post) => <PostCard key={post.postId} post={post} locale={locale} />)}</div></section>;
}

