import { notFound } from "next/navigation";
import { isLocale } from "@/lib/content";
import { ContactForm } from "@/components/ContactForm";

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params; if (!isLocale(locale)) notFound();
  const copy = locale === "ko" ? { eyebrow: "문의", title: "Ash에게 메시지 보내기", intro: "아래 내용을 작성하면 이메일로 안전하게 전달됩니다." } : { eyebrow: "Contact", title: "Send Ash a message", intro: "Complete the form and your message will be delivered by email." };
  return <section className="shell hero contact-page"><div className="eyebrow">{copy.eyebrow}</div><h1>{copy.title}</h1><p className="hero-copy">{copy.intro}</p><ContactForm locale={locale} /></section>;
}
