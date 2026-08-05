import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCategory, getContent, getPostByPath, isLocale, locales, postPath } from "@/lib/content";
import { PostRenderer } from "@/components/PostRenderer";
import { PrintButton } from "@/components/PrintButton";

export function generateStaticParams() {
  return getContent().posts.flatMap((post) => locales.filter((locale) => post.locales[locale]).map((locale) => ({ locale, categoryPath: post.categoryPath, slug: post.slug })));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; categoryPath: string; slug: string }> }): Promise<Metadata> {
  const { locale, categoryPath, slug } = await params;
  if (!isLocale(locale)) return {};
  const post = getPostByPath(locale, categoryPath, slug); if (!post) return {};
  const item = post.locales[locale]!;
  const languages: Record<string, string> = {};
  for (const other of locales) if (post.locales[other]) languages[other] = postPath(other, post);
  return { title: item.title, description: item.seoDescription ?? item.summary, alternates: { canonical: postPath(locale, post), languages }, openGraph: { type: "article", title: item.title, description: item.summary, publishedTime: post.publishedAt, ...(post.cover ? { images: [{ url: post.cover.src, alt: post.cover.alt[locale] }] } : {}) } };
}

export default async function PostPage({ params }: { params: Promise<{ locale: string; categoryPath: string; slug: string }> }) {
  const { locale, categoryPath, slug } = await params;
  if (!isLocale(locale)) notFound();
  const post = getPostByPath(locale, categoryPath, slug); if (!post) notFound();
  const item = post.locales[locale]!;
  const category = getCategory(categoryPath);
  const other = locale === "ko" ? "en" : "ko";
  const printLabel = locale === "ko" ? "인쇄 / PDF 저장" : "Print / Save PDF";
  const jsonLd = { "@context": "https://schema.org", "@type": "Article", headline: item.title, description: item.summary, datePublished: post.publishedAt, articleSection: category?.label[locale], author: { "@type": "Person", name: post.author } };
  return <article className="article">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    <header className="article-header"><Link className="eyebrow" href={`/${locale}/categories/${categoryPath}`}>{category?.label[locale] ?? categoryPath}</Link><h1>{item.title}</h1><p className="article-summary">{item.summary}</p>{post.cover && <img className="article-cover" src={post.cover.src} alt={post.cover.alt[locale]} />}<p className="post-meta">{post.author} · <time dateTime={post.publishedAt}>{post.publishedAt}</time></p>
      {post.tags.length > 0 && <div className="chips article-tags">{post.tags.map((tag) => <Link className="chip" href={`/${locale}/tags/${encodeURIComponent(tag)}`} key={tag}>#{tag}</Link>)}</div>}
      <div className="toolbar"><PrintButton label={printLabel} />{post.locales[other] && <Link className="secondary-button" href={postPath(other, post)}>{other === "ko" ? "한국어" : "English"}</Link>}</div>
    </header>
    <PostRenderer sections={item.sections} />
  </article>;
}
