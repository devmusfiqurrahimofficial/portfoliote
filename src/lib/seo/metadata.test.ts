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
