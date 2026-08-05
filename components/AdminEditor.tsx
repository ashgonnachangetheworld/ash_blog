"use client";
import { useEffect, useState } from "react";
import type { CategoryConfig, Locale, LocalizedPost, Post, Section } from "@/lib/types";

type PostSummary = { postId: string; slug: string; categoryPath: string; publishedAt: string; titles: Partial<Record<Locale, string>> };
type Mode = "form" | "json";
const sectionTypes: Section["type"][] = ["lead", "paragraph", "heading", "image", "gallery", "accordion", "tabs", "comparison", "callout", "quote", "divider", "cta"];

function emptyLocalized(): LocalizedPost { return { title: "", summary: "", seoDescription: "", sections: [] }; }
function emptyPost(categoryPath: string): Post {
  return { schemaVersion: 1, postId: "", slug: "", publishedAt: new Date().toISOString().slice(0, 10), author: "", categoryPath, tags: [], locales: { ko: emptyLocalized() } };
}
function newSection(type: Section["type"]): Section {
  if (type === "lead" || type === "paragraph") return { type, text: "" };
  if (type === "heading") return { type, level: 2, text: "" };
  if (type === "image") return { type, src: "", alt: "", caption: "" };
  if (type === "gallery") return { type, images: [{ src: "", alt: "", caption: "" }] };
  if (type === "accordion") return { type, items: [{ title: "", content: "" }] };
  if (type === "tabs") return { type, items: [{ label: "", content: "" }] };
  if (type === "comparison") return { type, columns: [""], rows: [[""]] };
  if (type === "callout") return { type, tone: "neutral", title: "", text: "" };
  if (type === "quote") return { type, text: "", attribution: "" };
  if (type === "cta") return { type, label: "", href: "" };
  return { type: "divider" };
}

function TextField({ label, value, onChange, area = false, required = false, placeholder }: { label: string; value: string; onChange: (value: string) => void; area?: boolean; required?: boolean; placeholder?: string }) {
  return <label className="admin-field"><span>{label}</span>{area ? <textarea value={value} required={required} placeholder={placeholder} onChange={(event) => onChange(event.target.value)} /> : <input value={value} required={required} placeholder={placeholder} onChange={(event) => onChange(event.target.value)} />}</label>;
}

function PairRows({ rows, labels, onChange }: { rows: string[][]; labels: string[]; onChange: (rows: string[][]) => void }) {
  return <div className="admin-repeater">{rows.map((row, index) => <div className="admin-pair" key={index}>{labels.map((label, cell) => <input key={label} aria-label={label} placeholder={label} value={row[cell] ?? ""} onChange={(event) => onChange(rows.map((item, i) => i === index ? item.map((value, j) => j === cell ? event.target.value : value) : item))} />)}<button type="button" className="icon-button danger" onClick={() => onChange(rows.filter((_, i) => i !== index))}>×</button></div>)}<button type="button" className="secondary-button small" onClick={() => onChange([...rows, labels.map(() => "")])}>+ Add item</button></div>;
}

function SectionEditor({ section, onChange }: { section: Section; onChange: (section: Section) => void }) {
  if (section.type === "divider") return <p className="muted">Horizontal divider</p>;
  if (section.type === "lead" || section.type === "paragraph") return <TextField label="Text" area value={section.text} onChange={(text) => onChange({ ...section, text })} />;
  if (section.type === "heading") return <><label className="admin-field"><span>Level</span><select value={section.level} onChange={(event) => onChange({ ...section, level: Number(event.target.value) as 2 | 3 })}><option value="2">H2</option><option value="3">H3</option></select></label><TextField label="Text" value={section.text} onChange={(text) => onChange({ ...section, text })} /></>;
  if (section.type === "image") return <><TextField label="Source" value={section.src} onChange={(src) => onChange({ ...section, src })} placeholder="assets/photo.webp or https://…" /><TextField label="Alt text" value={section.alt} onChange={(alt) => onChange({ ...section, alt })} /><TextField label="Caption (optional)" value={section.caption ?? ""} onChange={(caption) => onChange({ ...section, caption })} /></>;
  if (section.type === "gallery") return <PairRows rows={section.images.map((item) => [item.src, item.alt, item.caption ?? ""])} labels={["Source", "Alt text", "Caption"]} onChange={(rows) => onChange({ ...section, images: rows.map(([src, alt, caption]) => ({ src, alt, ...(caption ? { caption } : {}) })) })} />;
  if (section.type === "accordion") return <PairRows rows={section.items.map((item) => [item.title, item.content])} labels={["Title", "Content"]} onChange={(rows) => onChange({ ...section, items: rows.map(([title, content]) => ({ title, content })) })} />;
  if (section.type === "tabs") return <PairRows rows={section.items.map((item) => [item.label, item.content])} labels={["Label", "Content"]} onChange={(rows) => onChange({ ...section, items: rows.map(([label, content]) => ({ label, content })) })} />;
  if (section.type === "comparison") return <><TextField label="Columns (one per line)" area value={section.columns.join("\n")} onChange={(value) => onChange({ ...section, columns: value.split("\n") })} /><TextField label="Rows (one row per line, cells separated by |)" area value={section.rows.map((row) => row.join(" | ")).join("\n")} onChange={(value) => onChange({ ...section, rows: value.split("\n").map((row) => row.split("|").map((cell) => cell.trim())) })} /></>;
  if (section.type === "callout") return <><label className="admin-field"><span>Tone</span><select value={section.tone ?? "neutral"} onChange={(event) => onChange({ ...section, tone: event.target.value as "neutral" | "accent" | "warning" })}><option value="neutral">Neutral</option><option value="accent">Accent</option><option value="warning">Warning</option></select></label><TextField label="Title (optional)" value={section.title ?? ""} onChange={(title) => onChange({ ...section, title })} /><TextField label="Text" area value={section.text} onChange={(text) => onChange({ ...section, text })} /></>;
  if (section.type === "quote") return <><TextField label="Quote" area value={section.text} onChange={(text) => onChange({ ...section, text })} /><TextField label="Attribution (optional)" value={section.attribution ?? ""} onChange={(attribution) => onChange({ ...section, attribution })} /></>;
  if (section.type === "cta") return <><TextField label="Label" value={section.label} onChange={(label) => onChange({ ...section, label })} /><TextField label="URL" value={section.href} onChange={(href) => onChange({ ...section, href })} placeholder="https://… or /ko/contact" /></>;
  return null;
}

function LocaleEditor({ locale, value, onChange, onRemove }: { locale: Locale; value: LocalizedPost; onChange: (value: LocalizedPost) => void; onRemove: () => void }) {
  const [addType, setAddType] = useState<Section["type"]>("paragraph");
  const move = (index: number, offset: number) => { const sections = [...value.sections]; const target = index + offset; if (target < 0 || target >= sections.length) return; [sections[index], sections[target]] = [sections[target], sections[index]]; onChange({ ...value, sections }); };
  return <fieldset className="locale-editor"><legend>{locale === "ko" ? "한국어" : "English"}<button type="button" className="text-button danger" onClick={onRemove}>Remove locale</button></legend>
    <div className="form-row"><TextField label="Title" required value={value.title} onChange={(title) => onChange({ ...value, title })} /><TextField label="SEO description (optional)" value={value.seoDescription ?? ""} onChange={(seoDescription) => onChange({ ...value, seoDescription })} /></div>
    <TextField label="Summary" area required value={value.summary} onChange={(summary) => onChange({ ...value, summary })} />
    <div className="section-builder"><h4>Sections</h4>{value.sections.map((section, index) => <div className="section-editor" key={index}><div className="section-editor-head"><strong>{index + 1}. {section.type}</strong><span><button type="button" className="icon-button" onClick={() => move(index, -1)} disabled={index === 0}>↑</button><button type="button" className="icon-button" onClick={() => move(index, 1)} disabled={index === value.sections.length - 1}>↓</button><button type="button" className="icon-button danger" onClick={() => onChange({ ...value, sections: value.sections.filter((_, i) => i !== index) })}>×</button></span></div><SectionEditor section={section} onChange={(next) => onChange({ ...value, sections: value.sections.map((item, i) => i === index ? next : item) })} /></div>)}
      <div className="add-section"><select value={addType} onChange={(event) => setAddType(event.target.value as Section["type"])}>{sectionTypes.map((type) => <option key={type}>{type}</option>)}</select><button type="button" className="secondary-button" onClick={() => onChange({ ...value, sections: [...value.sections, newSection(addType)] })}>+ Add section</button></div>
    </div>
  </fieldset>;
}

export function AdminEditor({ categories, locale }: { categories: CategoryConfig[]; locale: Locale }) {
  const [mode, setMode] = useState<Mode>("form");
  const [posts, setPosts] = useState<PostSummary[]>([]);
  const [post, setPost] = useState<Post>(() => emptyPost(categories[0]?.path ?? ""));
  const [json, setJson] = useState("");
  const [tag, setTag] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const loadPosts = async () => { const response = await fetch("/api/admin/posts"); const result = await response.json(); if (!response.ok) throw new Error(result.error); setPosts(result); };
  useEffect(() => { fetch("/api/admin/posts").then(async (response) => { const result = await response.json(); if (!response.ok) throw new Error(result.error); return result; }).then(setPosts).catch((error) => setStatus(error instanceof Error ? error.message : "Could not load posts")); }, []);

  const loadPost = async (postId: string) => { setBusy(true); setStatus("Loading…"); try { const response = await fetch(`/api/admin/posts/${postId}`); const result = await response.json(); if (!response.ok) throw new Error(result.error); setPost(result); setJson(JSON.stringify(result, null, 2)); setMode("form"); setStatus(`Loaded ${postId}.`); } catch (error) { setStatus(error instanceof Error ? error.message : "Load failed"); } finally { setBusy(false); } };
  const deletePost = async (postId: string) => { if (!window.confirm(`Delete ${postId} and all of its assets? This creates GitHub commits.`)) return; setBusy(true); setStatus("Deleting…"); try { const response = await fetch(`/api/admin/posts/${postId}`, { method: "DELETE" }); const result = await response.json(); if (!response.ok) throw new Error(result.error); await loadPosts(); setPosts((current) => current.filter((item) => item.postId !== postId)); setStatus(`Deleted ${postId}. Vercel is rebuilding the site now.`); } catch (error) { setStatus(error instanceof Error ? error.message : "Delete failed"); } finally { setBusy(false); } };
  const publish = async () => { setBusy(true); setStatus("Validating…"); try { const value = mode === "json" ? JSON.parse(json) as Post : post; const response = await fetch("/api/admin/posts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(value) }); const result = await response.json(); if (!response.ok) throw new Error(result.error); setPost(value); setJson(JSON.stringify(value, null, 2)); await loadPosts(); const availableLocale = value.locales[locale] ? locale : value.locales.ko ? "ko" : "en"; setStatus(`Published. Live path: /${availableLocale}/${value.categoryPath}/${value.slug}. Vercel is rebuilding the site now (usually about one minute).`); } catch (error) { setStatus(error instanceof Error ? error.message : "Publish failed"); } finally { setBusy(false); } };
  const addTag = () => { const value = tag.trim(); if (value && !post.tags.includes(value)) setPost({ ...post, tags: [...post.tags, value] }); setTag(""); };

  return <div className="admin-workspace"><aside className="admin-sidebar"><div className="admin-sidebar-head"><h2>Posts</h2><button type="button" className="secondary-button small" onClick={() => { setPost(emptyPost(categories[0]?.path ?? "")); setJson(""); setMode("form"); setStatus("New post."); }}>+ New</button></div>{posts.length ? <div className="admin-post-list">{posts.map((item) => <div className="admin-post-item" key={item.postId}><strong>{item.titles[locale] ?? item.titles.ko ?? item.titles.en ?? item.postId}</strong><small>{item.categoryPath} · {item.publishedAt}</small><span><button type="button" onClick={() => loadPost(item.postId)} disabled={busy}>Edit</button><button type="button" className="danger" onClick={() => deletePost(item.postId)} disabled={busy}>Delete</button></span></div>)}</div> : <p className="muted">No compiled posts yet.</p>}</aside>
    <div className="admin-editor"><div className="editor-tabs" role="tablist"><button type="button" role="tab" aria-selected={mode === "form"} onClick={() => setMode("form")}>Form editor</button><button type="button" role="tab" aria-selected={mode === "json"} onClick={() => { setJson(JSON.stringify(post, null, 2)); setMode("json"); }}>JSON upload</button></div>
      {mode === "json" ? <><label className="file-button">Choose post JSON<input type="file" accept="application/json,.json" onChange={async (event) => { const file = event.target.files?.[0]; if (file) setJson(await file.text()); }} /></label><textarea className="json-editor" value={json} onChange={(event) => setJson(event.target.value)} placeholder="Paste a post.json here" spellCheck={false} /></> : <form onSubmit={(event) => { event.preventDefault(); publish(); }}>
        <div className="form-row"><TextField label="Post ID" required value={post.postId} onChange={(postId) => setPost({ ...post, postId })} placeholder="my-post" /><TextField label="Slug" required value={post.slug} onChange={(slug) => setPost({ ...post, slug })} placeholder="my-post" /></div>
        <div className="form-row"><label className="admin-field"><span>Category</span><select value={post.categoryPath} onChange={(event) => setPost({ ...post, categoryPath: event.target.value })}>{categories.map((category) => <option value={category.path} key={category.path}>{category.label[locale]}</option>)}</select></label><label className="admin-field"><span>Published date</span><input type="date" required value={post.publishedAt} onChange={(event) => setPost({ ...post, publishedAt: event.target.value })} /></label></div>
        <TextField label="Author" required value={post.author} onChange={(author) => setPost({ ...post, author })} />
        <div className="admin-field"><span>Tags</span><div className="tag-input"><input value={tag} onChange={(event) => setTag(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); addTag(); } }} placeholder="Type a tag" /><button type="button" className="secondary-button" onClick={addTag}>Add</button></div><div className="chips">{post.tags.map((item) => <button className="chip" type="button" key={item} onClick={() => setPost({ ...post, tags: post.tags.filter((value) => value !== item) })}>#{item} ×</button>)}</div></div>
        <label className="check-field"><input type="checkbox" checked={Boolean(post.featured)} onChange={(event) => setPost({ ...post, featured: event.target.checked || undefined })} /> Featured post</label>
        <fieldset className="cover-editor"><legend><label><input type="checkbox" checked={Boolean(post.cover)} onChange={(event) => setPost({ ...post, cover: event.target.checked ? { src: "", alt: { ko: "", en: "" } } : undefined })} /> Cover image</label></legend>{post.cover && <><TextField label="Source" value={post.cover.src} onChange={(src) => setPost({ ...post, cover: { ...post.cover!, src } })} /><div className="form-row"><TextField label="Korean alt text" value={post.cover.alt.ko} onChange={(ko) => setPost({ ...post, cover: { ...post.cover!, alt: { ...post.cover!.alt, ko } } })} /><TextField label="English alt text" value={post.cover.alt.en} onChange={(en) => setPost({ ...post, cover: { ...post.cover!, alt: { ...post.cover!.alt, en } } })} /></div></>}</fieldset>
        {(["ko", "en"] as Locale[]).map((code) => post.locales[code] ? <LocaleEditor key={code} locale={code} value={post.locales[code]!} onChange={(value) => setPost({ ...post, locales: { ...post.locales, [code]: value } })} onRemove={() => { const locales = { ...post.locales }; delete locales[code]; setPost({ ...post, locales }); }} /> : <button key={code} type="button" className="secondary-button add-locale" onClick={() => setPost({ ...post, locales: { ...post.locales, [code]: emptyLocalized() } })}>+ Add {code === "ko" ? "Korean" : "English"}</button>)}
      </form>}
      <div className="form-actions"><button className="cta" type="button" onClick={publish} disabled={busy || (mode === "json" && !json.trim())}>{busy ? "Working…" : "Validate & publish"}</button><a className="secondary-button" href="/content/post.schema.json" target="_blank">View schema</a></div>{status && <p className="form-status" role="status">{status}</p>}
    </div>
  </div>;
}
