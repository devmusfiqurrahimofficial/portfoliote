import { test } from "node:test";
import assert from "node:assert/strict";
import { isSitemapEntry, resolveCanonicalUrl } from "./metadata";

const BASE = "https://www.musfiqurrahim.dev/";

test("canonical defaults to base + path, override wins", () => {
  assert.equal(resolveCanonicalUrl(BASE, "/posts/a"), "https://www.musfiqurrahim.dev/posts/a");
  assert.equal(resolveCanonicalUrl(BASE, "/posts/a", { canonicalUrl: "/posts/b" }), "https://www.musfiqurrahim.dev/posts/b");
  assert.equal(resolveCanonicalUrl(BASE, "/posts/a", { canonicalUrl: "https://other.dev/x" }), "https://other.dev/x");
});

test("sitemap keeps only indexable, self-canonical pages", () => {
  assert.equal(isSitemapEntry(BASE, "/posts/a"), true);
  assert.equal(isSitemapEntry(BASE, "/posts/a", { canonicalUrl: "  " }), true);
  assert.equal(isSitemapEntry(BASE, "/posts/a", { canonicalUrl: "/posts/a" }), true);
  assert.equal(isSitemapEntry(BASE, "/posts/a", { noIndex: true }), false);
  assert.equal(isSitemapEntry(BASE, "/posts/a", { canonicalUrl: "/posts/b" }), false);
});

test("title keeps the brand suffix only while it fits in 60 chars", async () => {
  const { fitTitle } = await import("./metadata");
  assert.equal(fitTitle("About", "Musfiqur Rahim"), "About | Musfiqur Rahim");
  const long = "Learning Center — Courses, Tutorials & Live Workshops"; // 52 + 17 > 60
  assert.equal(fitTitle(long, "Musfiqur Rahim"), long);
  assert.equal(fitTitle("Musfiqur Rahim — MERN & Next.js Developer", "Musfiqur Rahim"), "Musfiqur Rahim — MERN & Next.js Developer");
});

test("descriptions over 155 chars end on a whole word with an ellipsis", async () => {
  const { clampDescription } = await import("./metadata");
  const short = "Fast websites for small businesses.";
  assert.equal(clampDescription(`  ${short}  `), short);
  const long = "Musfiqur Rahim is a MERN stack developer in Dhaka building fast websites, online stores and AI chatbots for businesses in the USA, UK, Australia and Canada today.";
  const out = clampDescription(long);
  assert.ok(out.length <= 155, `${out.length}`);
  assert.ok(out.endsWith("…"));
  assert.ok(long.startsWith(out.slice(0, -1)));
  assert.ok(!/[ ,]…$/.test(out));
});
