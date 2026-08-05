import { cookies } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { readSession } from "@/lib/admin-auth";
import { getContent, isLocale } from "@/lib/content";
import { AdminEditor } from "@/components/AdminEditor";

export const dynamic = "force-dynamic";

export default async function AdminPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params; if (!isLocale(locale)) notFound();
  const session = readSession((await cookies()).get("admin_session")?.value);
  const copy = locale === "ko" ? { title: "글 관리", intro: "승인된 GitHub 작성자만 JSON 글을 발행할 수 있습니다.", login: "GitHub로 로그인", logout: "로그아웃" } : { title: "Post admin", intro: "Only approved GitHub authors can publish JSON posts.", login: "Sign in with GitHub", logout: "Sign out" };
  return <section className="shell hero admin-page"><div className="eyebrow">Admin</div><h1>{copy.title}</h1><p className="hero-copy">{copy.intro}</p>{session ? <><div className="admin-user">{session.avatarUrl && <img src={session.avatarUrl} alt="" />}<span>{session.name} <small>@{session.login}</small></span><form action="/api/auth/logout" method="post"><button className="secondary-button">{copy.logout}</button></form></div><AdminEditor categories={getContent().site.categories} locale={locale} /></> : <Link className="cta" href="/api/auth/login">{copy.login}</Link>}</section>;
}
