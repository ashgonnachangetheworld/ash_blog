import { notFound } from "next/navigation";
import { getPosts, isLocale } from "@/lib/content";
import { PostCard } from "@/components/PostCard";

export default async function SearchPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ q?: string }> }) {
  const { locale } = await params; if (!isLocale(locale)) notFound();
  const { q = "" } = await searchParams;
  const normalized = q.trim().toLocaleLowerCase(locale);
  const posts = getPosts(locale).filter((post) => { const item = post.locales[locale]!; return !normalized || [item.title,item.summary,post.categoryPath,...post.tags].join(" ").toLocaleLowerCase(locale).includes(normalized); });
  const copy = locale === "ko" ? { title: "글 검색", placeholder: "제목, 요약, 태그 검색", button: "검색", empty: "검색 결과가 없습니다." } : { title: "Search", placeholder: "Search titles, summaries, and tags", button: "Search", empty: "No matching stories." };
  return <section className="shell hero"><h1>{copy.title}</h1><form className="search-form"><input name="q" defaultValue={q} placeholder={copy.placeholder} aria-label={copy.placeholder} /><button className="cta" type="submit">{copy.button}</button></form>{posts.length ? <div className="grid">{posts.map((post) => <PostCard key={post.postId} post={post} locale={locale} />)}</div> : <p className="empty">{copy.empty}</p>}</section>;
}
