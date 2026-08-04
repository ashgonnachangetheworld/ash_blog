"use client";
import { useState } from "react";

export function ContactForm({ locale }: { locale: "ko" | "en" }) {
  const [status, setStatus] = useState("");
  const copy = locale === "ko" ? { name: "이름", email: "이메일", phone: "연락처", subject: "문의 종류", message: "문의 내용", privacy: "문의 답변을 위해 입력한 개인정보를 이메일로 전송하는 데 동의합니다.", send: "문의 보내기", success: "문의가 전송되었습니다." } : { name: "Name", email: "Email", phone: "Phone / contact", subject: "Topic", message: "Message", privacy: "I consent to sending the entered personal information by email for a response.", send: "Send inquiry", success: "Your inquiry has been sent." };
  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setStatus("");
    const form = event.currentTarget;
    const body = Object.fromEntries(new FormData(form));
    const response = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...body, locale }) });
    const result = await response.json();
    if (response.ok) { form.reset(); setStatus(copy.success); } else setStatus(result.error ?? "Failed to send");
  };
  return <form className="contact-form" onSubmit={submit}><div className="form-row"><label>{copy.name}<input name="name" required maxLength={80} /></label><label>{copy.email}<input name="email" type="email" required maxLength={160} /></label></div><div className="form-row"><label>{copy.phone}<input name="phone" maxLength={80} /></label><label>{copy.subject}<input name="subject" required maxLength={120} /></label></div><label>{copy.message}<textarea name="message" required minLength={10} maxLength={5000} /></label><input className="honeypot" name="website" tabIndex={-1} autoComplete="off" /><label className="privacy-check"><input name="privacy" type="checkbox" value="yes" required />{copy.privacy}</label><button className="cta" type="submit">{copy.send}</button>{status && <p className="form-status" role="status">{status}</p>}</form>;
}
