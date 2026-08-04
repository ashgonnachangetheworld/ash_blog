"use client";
import { useState } from "react";
import type { Section } from "@/lib/types";

function Tabs({ items }: { items: { label: string; content: string }[] }) {
  const [selected, setSelected] = useState(0);
  return <div className="tabs"><div className="tab-list" role="tablist">{items.map((item, index) => <button key={item.label} role="tab" aria-selected={selected === index} onClick={() => setSelected(index)}>{item.label}</button>)}</div><div className="tab-panel" role="tabpanel">{items[selected]?.content}</div></div>;
}

export function PostRenderer({ sections }: { sections: Section[] }) {
  return <div>{sections.map((section, index) => {
    const key = `${section.type}-${index}`;
    if (section.type === "lead" || section.type === "paragraph") return <p className={`content-section ${section.type}`} key={key}>{section.text}</p>;
    if (section.type === "heading") return section.level === 2 ? <h2 key={key}>{section.text}</h2> : <h3 key={key}>{section.text}</h3>;
    if (section.type === "image") return <figure className="content-section article-image" key={key}><img src={section.src} alt={section.alt} />{section.caption && <figcaption>{section.caption}</figcaption>}</figure>;
    if (section.type === "gallery") return <div className="content-section gallery" key={key}>{section.images.map((image) => <figure key={image.src}><img src={image.src} alt={image.alt} />{image.caption && <figcaption>{image.caption}</figcaption>}</figure>)}</div>;
    if (section.type === "accordion") return <div className="content-section accordion" key={key}>{section.items.map((item) => <details key={item.title}><summary>{item.title}</summary><p>{item.content}</p></details>)}</div>;
    if (section.type === "tabs") return <div className="content-section" key={key}><Tabs items={section.items} /></div>;
    if (section.type === "comparison") return <div className="content-section comparison" key={key}><table><thead><tr>{section.columns.map((cell) => <th key={cell}>{cell}</th>)}</tr></thead><tbody>{section.rows.map((row, rowIndex) => <tr key={rowIndex}>{row.map((cell, cellIndex) => <td key={cellIndex}>{cell}</td>)}</tr>)}</tbody></table></div>;
    if (section.type === "callout") return <aside className={`content-section callout ${section.tone ?? "neutral"}`} key={key}>{section.title && <strong>{section.title}</strong>}<p>{section.text}</p></aside>;
    if (section.type === "quote") return <blockquote className="quote" key={key}>{section.text}{section.attribution && <cite>— {section.attribution}</cite>}</blockquote>;
    if (section.type === "divider") return <hr className="divider" key={key} />;
    if (section.type === "cta") return <p className="content-section" key={key}><a className="cta" href={section.href}>{section.label}</a></p>;
    return null;
  })}</div>;
}

