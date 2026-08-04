import { notFound } from "next/navigation";
import { getPosts, isLocale } from "@/lib/content";
import { PostCard } from "@/components/PostCard";

export default async function CategoryPage({ params }: { params: Promise<{ locale: string; category: string }> }) {
  const { locale, category } = await params; if (!isLocale(locale)) notFound();
  const posts = getPosts(locale).filter((post) => post.category === category); if (!posts.length) notFound();
  return <section className="shell hero"><div className="eyebrow">Category</div><h1>{category}</h1><div className="grid">{posts.map((post) => <PostCard key={post.postId} post={post} locale={locale} />)}</div></section>;
}

