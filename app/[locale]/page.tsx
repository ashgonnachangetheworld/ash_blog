import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getContent, getPosts, isLocale } from "@/lib/content";
import { PostCard } from "@/components/PostCard";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const site = getContent().site;
  return { title: site.name, description: site.bio[locale], alternates: { canonical: `/${locale}` } };
}

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { site } = getContent();
  const posts = getPosts(locale);
  const featured = posts.filter((post) => post.featured);
  const copy = locale === "ko" ? { eyebrow: "프로젝트 · 공부 · 생각", boards: "게시판", featured: "추천 글", latest: "새로운 글", all: "모든 글 보기" } : { eyebrow: "Projects · Learning · Ideas", boards: "Categories", featured: "Featured", latest: "Latest posts", all: "Explore all" };
  return <>
    <section className="shell hero"><div className="eyebrow">{copy.eyebrow}</div><h1>{site.tagline[locale]}</h1><p className="hero-copy">{site.bio[locale]}</p></section>
    <section className="shell"><div className="section-head"><h2>{copy.boards}</h2></div><div className="board-grid">{site.categories.map((category) => <Link className="board-card" key={category.path} href={`/${locale}/categories/${category.path}`}><span>{category.label[locale]}</span><b>→</b></Link>)}</div></section>
    {featured.length > 0 && <section className="shell featured"><div className="section-head"><h2>{copy.featured}</h2></div><div className="grid">{featured.map((post) => <PostCard key={post.postId} post={post} locale={locale} />)}</div></section>}
    <section className="shell"><div className="section-head"><h2>{copy.latest}</h2><Link className="text-link" href={`/${locale}/search`}>{copy.all} →</Link></div>
      {posts.length ? <div className="grid">{posts.map((post) => <PostCard key={post.postId} post={post} locale={locale} />)}</div> : <p className="empty">No posts yet.</p>}
    </section>
  </>;
}
