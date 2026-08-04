import Link from "next/link";
export default function NotFound() { return <main className="shell hero"><div className="eyebrow">404</div><h1>Page not found</h1><p className="hero-copy">요청한 페이지나 번역을 찾을 수 없습니다.</p><Link className="cta" href="/ko">홈으로</Link></main>; }

