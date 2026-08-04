import Link from "next/link";
import { getContent, localizedPath } from "@/lib/content";
import type { Locale } from "@/lib/types";

const labels = {
  ko: { home: "홈", search: "검색", language: "English", footer: "독립적으로 만든 교육 이야기 공간" },
  en: { home: "Home", search: "Search", language: "한국어", footer: "An independent space for education stories" },
};

export function SiteChrome({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  const site = getContent().site;
  const other: Locale = locale === "ko" ? "en" : "ko";
  return <>
    <header className="site-header"><nav className="shell nav" aria-label="Main navigation">
      <Link className="brand" href={localizedPath(locale)}><img src={site.logo} alt="" />{site.name}</Link>
      <div className="nav-links"><Link className="wide" href={localizedPath(locale)}>{labels[locale].home}</Link><Link href={localizedPath(locale,"/search")}>{labels[locale].search}</Link><Link href={localizedPath(other)}>{labels[locale].language}</Link></div>
    </nav></header>
    <main>{children}</main>
    <footer className="site-footer"><div className="shell">© {new Date().getFullYear()} {site.name} · {labels[locale].footer}</div></footer>
  </>;
}

