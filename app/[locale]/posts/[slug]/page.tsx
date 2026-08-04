import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPost, getContent, isLocale, locales } from "@/lib/content";
import { PostRenderer } from "@/components/PostRenderer";
import { PrintButton } from "@/components/PrintButton";

export function generateStaticParams() {
  return getContent().posts.flatMap((post) => locales.filter((locale) => post.locales[locale]).map((locale) => ({ locale, slug: post.slug })));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const post = getPost(locale, slug); if (!post) return {};
  const item = post.locales[locale]!;
  const languages: Record<string, string> = {};
  for (const other of locales) if (post.locales[other]) languages[other] = `/${other}/posts/${post.slug}`;
  return { title: item.title, description: item.seoDescription ?? item.summary, alternates: { canonical: `/${locale}/posts/${slug}`, languages }, openGraph: { type: "article", title: item.title, description: item.summary, publishedTime: post.publishedAt } };
}

export default async function PostPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const post = getPost(locale, slug); if (!post) notFound();
  const item = post.locales[locale]!;
  const other = locale === "ko" ? "en" : "ko";
  const printLabel = locale === "ko" ? "인쇄 / PDF 저장" : "Print / Save PDF";
  const jsonLd = { "@context": "https://schema.org", "@type": "Article", headline: item.title, description: item.summary, datePublished: post.publishedAt, author: { "@type": "Person", name: post.author } };
  return <article className="article">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    <header className="article-header"><div className="eyebrow">{post.category}</div><h1>{item.title}</h1><p className="article-summary">{item.summary}</p><p className="post-meta">{post.author} · <time dateTime={post.publishedAt}>{post.publishedAt}</time></p>
      <div className="toolbar"><PrintButton label={printLabel} />{post.locales[other] && <Link className="secondary-button" href={`/${other}/posts/${post.slug}`}>{other === "ko" ? "한국어" : "English"}</Link>}</div>
    </header>
    <PostRenderer sections={item.sections} />
  </article>;
}

