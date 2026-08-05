import { NextResponse } from "next/server";

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[character]!));

export async function POST(request: Request) {
  try {
    const data = await request.json() as Record<string, string>;
    if (data.website) return NextResponse.json({ ok: true });
    for (const key of ["name", "email", "subject", "message"]) if (!data[key]?.trim()) throw new Error(`${key} is required`);
    if (data.privacy !== "yes") throw new Error("Privacy consent is required");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email) || data.message.length > 5000) throw new Error("Invalid form data");
    const apiKey = process.env.RESEND_API_KEY;
    const to = process.env.CONTACT_TO_EMAIL;
    if (!apiKey || !to) throw new Error("Email delivery is not configured");
    const response = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" }, body: JSON.stringify({ from: process.env.RESEND_FROM_EMAIL?.trim() || "Ash Blog <onboarding@resend.dev>", to: [to], reply_to: data.email, subject: `[Ash Blog] ${data.subject}`, html: `<h2>New Ash Blog inquiry</h2><p><strong>Name:</strong> ${escapeHtml(data.name)}</p><p><strong>Email:</strong> ${escapeHtml(data.email)}</p><p><strong>Contact:</strong> ${escapeHtml(data.phone || "-")}</p><p><strong>Language:</strong> ${escapeHtml(data.locale || "-")}</p><hr><p>${escapeHtml(data.message).replace(/\n/g, "<br>")}</p>` }) });
    if (!response.ok) {
      const detail = await response.json().catch(() => null) as { message?: string; name?: string } | null;
      console.error("Resend rejected the email", response.status, detail);
      throw new Error(detail?.message ?? `Resend rejected the email (HTTP ${response.status})`);
    }
    return NextResponse.json({ ok: true });
  } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Failed to send" }, { status: 400 }); }
}
