import test from "node:test";
import assert from "node:assert/strict";
import { assertSafeRelative } from "../scripts/compile-content.mjs";
import { validatePost } from "../lib/post-validation.mjs";

const basePost = () => ({
  schemaVersion: 1,
  postId: "test-post",
  slug: "test-post",
  publishedAt: "2026-08-04",
  author: "Teacher",
  categoryPath: "education",
  tags: [],
  locales: { ko: { title: "제목", summary: "요약", sections: [] } },
});

test("accepts a post with only one locale", () => {
  assert.equal(validatePost(basePost(), "fixture").postId, "test-post");
});

test("rejects a post without localized content", () => {
  const post = basePost(); post.locales = {};
  assert.throws(() => validatePost(post, "fixture"), /at least one/);
});

test("rejects unsafe CTA protocols", () => {
  const post = basePost();
  post.locales.ko.sections.push({ type: "cta", label: "Bad", href: "javascript:alert(1)" });
  assert.throws(() => validatePost(post, "fixture"), /unsafe CTA URL/);
});

test("accepts internal CTA paths", () => {
  const post = basePost();
  post.locales.ko.sections.push({ type: "cta", label: "Contact", href: "/ko/contact" });
  assert.doesNotThrow(() => validatePost(post, "fixture"));
});

test("rejects a malformed postId used by edit and delete routes", () => {
  const post = basePost(); post.postId = "../test";
  assert.throws(() => validatePost(post, "fixture"), /postId must be lowercase kebab-case/);
});

test("rejects categories outside the configured list", () => {
  assert.throws(() => validatePost(basePost(), "fixture", ["projects"]), /unknown categoryPath/);
  assert.doesNotThrow(() => validatePost(basePost(), "fixture", ["education"]));
});

test("rejects path traversal and absolute paths", () => {
  assert.throws(() => assertSafeRelative("../secret.txt", "asset"), /unsafe/);
  assert.throws(() => assertSafeRelative("C:\\secret.txt", "asset"), /unsafe/);
  assert.doesNotThrow(() => assertSafeRelative("assets/photo.webp", "asset"));
});
