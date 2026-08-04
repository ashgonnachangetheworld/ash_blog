"use client";
import { useState } from "react";

export function AdminEditor() {
  const [json, setJson] = useState("");
  const [status, setStatus] = useState("");
  const loadFile = async (file?: File) => { if (file) setJson(await file.text()); };
  const publish = async () => {
    setStatus("Validating…");
    try {
      const post = JSON.parse(json);
      const response = await fetch("/api/admin/posts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(post) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      setStatus("Published. Vercel is rebuilding the site now.");
    } catch (error) { setStatus(error instanceof Error ? error.message : "Publish failed"); }
  };
  return <div className="admin-editor"><label className="file-button">Choose post JSON<input type="file" accept="application/json,.json" onChange={(event) => loadFile(event.target.files?.[0])} /></label><textarea value={json} onChange={(event) => setJson(event.target.value)} placeholder="Paste a post.json here" spellCheck={false} /><div className="form-actions"><button className="cta" type="button" onClick={publish} disabled={!json.trim()}>Validate & publish</button><a className="secondary-button" href="/content/post.schema.json" target="_blank">View schema</a></div>{status && <p className="form-status" role="status">{status}</p>}</div>;
}
