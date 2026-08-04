import { notFound } from "next/navigation";
import { getCategory, getPosts, isLocale } from "@/lib/content";
import { PostCard } from "@/components/PostCard";

export default async function CategoryPage({ params }: { params: Promise<{ locale: string; category: string }> }) {
  const { locale, category } = await params; if (!isLocale(locale)) notFound();
  const board = getCategory(category); if (!board) notFound();
  const posts = getPosts(locale).filter((post) => post.categoryPath === category);
  return <section className="shell hero"><div className="eyebrow">{locale === "ko" ? "게시판" : "Category"}</div><h1>{board.label[locale]}</h1>{posts.length ? <div className="grid">{posts.map((post) => <PostCard key={post.postId} post={post} locale={locale} />)}</div> : <p className="empty">{locale === "ko" ? "아직 작성된 글이 없습니다." : "No posts yet."}</p>}</section>;
}
