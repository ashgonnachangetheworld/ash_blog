import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { validatePost } from "../lib/post-validation.mjs";

const root = process.cwd();
const contentRoot = path.join(root, "content");
const generatedRoot = path.join(root, ".generated", "content");
const publicAssets = path.join(root, "public", "generated-assets");
const checkOnly = process.argv.includes("--check");
const maxPackage = 50 * 1024 * 1024;
const maxAsset = 15 * 1024 * 1024;
const allowedExtensions = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif", ".pdf"]);

function matchesSignature(data, extension) {
  const hex = data.subarray(0, 12).toString("hex");
  if (extension === ".jpg" || extension === ".jpeg") return hex.startsWith("ffd8ff");
  if (extension === ".png") return hex.startsWith("89504e470d0a1a0a");
  if (extension === ".gif") return data.subarray(0, 6).toString("ascii") === "GIF87a" || data.subarray(0, 6).toString("ascii") === "GIF89a";
  if (extension === ".webp") return data.subarray(0, 4).toString("ascii") === "RIFF" && data.subarray(8, 12).toString("ascii") === "WEBP";
  if (extension === ".pdf") return data.subarray(0, 5).toString("ascii") === "%PDF-";
  return false;
}

export function assertSafeRelative(value, label) {
  if (typeof value !== "string" || !value || path.isAbsolute(value) || /^[a-zA-Z]:[\\/]/.test(value) || value.split(/[\\/]/).includes("..")) {
    throw new Error(`${label}: unsafe relative path`);
  }
}

function copyAsset(source, relative, postId) {
  assertSafeRelative(relative, `${postId} asset`);
  const extension = path.extname(relative).toLowerCase();
  if (!allowedExtensions.has(extension)) throw new Error(`${postId}: unsupported asset ${relative}`);
  const stat = fs.statSync(source);
  if (stat.size > maxAsset) throw new Error(`${postId}: asset exceeds 15 MB: ${relative}`);
  const data = fs.readFileSync(source);
  if (!matchesSignature(data, extension)) throw new Error(`${postId}: file signature does not match ${extension}: ${relative}`);
  const hash = crypto.createHash("sha256").update(data).digest("hex").slice(0, 12);
  const outputName = `${postId}-${hash}${extension}`;
  if (!checkOnly) fs.copyFileSync(source, path.join(publicAssets, outputName));
  return `/generated-assets/${outputName}`;
}

function rewriteAssets(post, packageRoot) {
  const visit = (value) => {
    if (Array.isArray(value)) return value.map(visit);
    if (value && typeof value === "object") {
      for (const [key, child] of Object.entries(value)) {
        if (key === "src" && typeof child === "string" && child.startsWith("assets/")) {
          value[key] = copyAsset(path.join(packageRoot, child), child, post.postId);
        } else visit(child);
      }
    }
    return value;
  };
  return visit(post);
}

function loadDirectories(categoryPaths) {
  const postsRoot = path.join(contentRoot, "posts");
  if (!fs.existsSync(postsRoot)) return [];
  return fs.readdirSync(postsRoot, { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => {
    const packageRoot = path.join(postsRoot, entry.name);
    const source = path.join(packageRoot, "post.json");
    if (!fs.existsSync(source)) throw new Error(`${entry.name}: missing post.json`);
    return rewriteAssets(validatePost(JSON.parse(fs.readFileSync(source, "utf8")), source, categoryPaths), packageRoot);
  });
}

function loadZips(categoryPaths) {
  const packagesRoot = path.join(contentRoot, "packages");
  if (!fs.existsSync(packagesRoot)) return [];
  const names = fs.readdirSync(packagesRoot).filter((name) => name.toLowerCase().endsWith(".zip"));
  if (!names.length) return [];
  const require = createRequire(import.meta.url);
  const AdmZip = require("adm-zip");
  return names.map((name) => {
    const zipPath = path.join(packagesRoot, name);
    if (fs.statSync(zipPath).size > maxPackage) throw new Error(`${name}: package exceeds 50 MB`);
    const zip = new AdmZip(zipPath);
    for (const entry of zip.getEntries()) assertSafeRelative(entry.entryName, `${name} entry`);
    const manifest = zip.getEntry("post.json");
    if (!manifest) throw new Error(`${name}: missing root post.json`);
    const post = validatePost(JSON.parse(manifest.getData().toString("utf8")), zipPath, categoryPaths);
    const rewrite = (value) => {
      if (Array.isArray(value)) return value.map(rewrite);
      if (value && typeof value === "object") {
        for (const [key, child] of Object.entries(value)) {
          if (key === "src" && typeof child === "string" && child.startsWith("assets/")) {
            assertSafeRelative(child, `${name} asset`);
            const asset = zip.getEntry(child);
            if (!asset) throw new Error(`${name}: missing ${child}`);
            if (asset.header.size > maxAsset) throw new Error(`${name}: asset exceeds 15 MB: ${child}`);
            const extension = path.extname(child).toLowerCase();
            if (!allowedExtensions.has(extension)) throw new Error(`${name}: unsupported asset ${child}`);
            const data = asset.getData();
            if (!matchesSignature(data, extension)) throw new Error(`${name}: file signature does not match ${extension}: ${child}`);
            const hash = crypto.createHash("sha256").update(data).digest("hex").slice(0, 12);
            const outputName = `${post.postId}-${hash}${extension}`;
            if (!checkOnly) fs.writeFileSync(path.join(publicAssets, outputName), data);
            value[key] = `/generated-assets/${outputName}`;
          } else rewrite(child);
        }
      }
      return value;
    };
    return rewrite(post);
  });
}

export function compile() {
  if (!checkOnly) {
    fs.rmSync(generatedRoot, { recursive: true, force: true });
    fs.rmSync(publicAssets, { recursive: true, force: true });
    fs.mkdirSync(generatedRoot, { recursive: true });
    fs.mkdirSync(publicAssets, { recursive: true });
  }
  const sitePath = path.join(contentRoot, "site.json");
  const site = JSON.parse(fs.readFileSync(sitePath, "utf8"));
  if (!Array.isArray(site.categories) || !site.categories.length) throw new Error("site.json: categories must be a non-empty array");
  const categoryPaths = new Set();
  for (const category of site.categories) {
    if (!category || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(category.path ?? "")) throw new Error("site.json: category path must be lowercase kebab-case");
    if (!category.label?.ko || !category.label?.en) throw new Error(`site.json: category ${category.path} requires ko/en labels`);
    if (categoryPaths.has(category.path)) throw new Error(`site.json: duplicate category path ${category.path}`);
    categoryPaths.add(category.path);
  }
  const posts = [...loadDirectories(categoryPaths), ...loadZips(categoryPaths)];
  const ids = new Set();
  const routes = new Set();
  for (const post of posts) {
    if (ids.has(post.postId)) throw new Error(`duplicate postId: ${post.postId}`);
    const route = `${post.categoryPath}/${post.slug}`;
    if (routes.has(route)) throw new Error(`duplicate post route: ${route}`);
    ids.add(post.postId); routes.add(route);
  }
  if (!checkOnly) fs.writeFileSync(path.join(generatedRoot, "index.json"), JSON.stringify({ site, posts }, null, 2));
  return posts.length;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  try { console.log(`Validated ${compile()} post package(s).`); }
  catch (error) { console.error(error instanceof Error ? error.message : error); process.exit(1); }
}
