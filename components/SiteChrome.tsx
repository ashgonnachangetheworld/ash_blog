import Link from "next/link";
import { getContent, localizedPath } from "@/lib/content";
import type { Locale } from "@/lib/types";

const labels = {
  ko: {
    home: "홈",
    boards: "게시판",
    search: "검색",
    contact: "문의",
    admin: "글쓰기",
    language: "English",
    footer: "Ash의 프로젝트와 생각을 기록하는 독립 공간",
  },
  en: {
    home: "Home",
    boards: "Boards",
    search: "Search",
    contact: "Contact",
    admin: "Write",
    language: "한국어",
    footer: "An independent space for Ash's projects and ideas",
  },
};

export function SiteChrome({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  const site = getContent().site;
  const other: Locale = locale === "ko" ? "en" : "ko";

  return (
    <>
      <header className="site-header">
        <nav className="shell nav" aria-label="Main navigation">
          <Link className="brand" href={localizedPath(locale)}>
            <img src={site.logo} alt="" />
            {site.name}
          </Link>
          <div className="nav-links">
            <Link className="wide" href={localizedPath(locale)}>
              {labels[locale].home}
            </Link>
            <details className="nav-dropdown">
              <summary>{labels[locale].boards}</summary>
              <div className="nav-dropdown-menu">
                {site.categories.map((category) => (
                  <Link
                    key={category.path}
                    href={localizedPath(locale, `/categories/${category.path}`)}
                  >
                    {category.label[locale]}
                  </Link>
                ))}
              </div>
            </details>
            <Link href={localizedPath(locale, "/search")}>{labels[locale].search}</Link>
            <Link href={localizedPath(locale, "/contact")}>{labels[locale].contact}</Link>
            <Link className="wide" href={localizedPath(locale, "/admin")}>
              {labels[locale].admin}
            </Link>
            <Link href={localizedPath(other)}>{labels[locale].language}</Link>
          </div>
        </nav>
      </header>
      <main>{children}</main>
      <footer className="site-footer">
        <div className="shell">
          © {new Date().getFullYear()} {site.name} · {labels[locale].footer}
        </div>
      </footer>
    </>
  );
}
