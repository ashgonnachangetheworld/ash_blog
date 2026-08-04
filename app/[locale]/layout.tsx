import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/content";
import { SiteChrome } from "@/components/SiteChrome";

export function generateStaticParams() { return locales.map((locale) => ({ locale })); }

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <SiteChrome locale={locale}>{children}</SiteChrome>;
}

