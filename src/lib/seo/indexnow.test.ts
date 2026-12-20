import { test } from "node:test";
import assert from "node:assert/strict";
import { indexNowUrls, submitToIndexNow } from "./indexnow";

const BASE = "https://www.musfiqurrahim.dev/";

test("content change sends the listing plus each detail URL, no duplicates", () => {
  assert.deepEqual(indexNowUrls(BASE, "posts", ["wordpress-to-nextjs-migration", "", "wordpress-to-nextjs-migration"]), [
    "https://www.musfiqurrahim.dev/posts",
    "https://www.musfiqurrahim.dev/posts/wordpress-to-nextjs-migration",
  ]);
  assert.deepEqual(indexNowUrls(BASE, "packages", ["landing-page-package"]), [
    "https://www.musfiqurrahim.dev/web-development",
    "https://www.musfiqurrahim.dev/web-development/landing-page-package",
  ]);
});

test("settings ping home; non-public tags ping nothing", () => {
  assert.deepEqual(indexNowUrls(BASE, "site-settings"), ["https://www.musfiqurrahim.dev/"]);
  for (const tag of ["inquiries", "redirects", "users", "nope"]) {
    assert.deepEqual(indexNowUrls(BASE, tag, ["x"]), []);
  }
});

test("courses have no detail pages, so only /learn is sent", () => {
  assert.deepEqual(indexNowUrls(BASE, "courses", ["nextjs-course"]), ["https://www.musfiqurrahim.dev/learn"]);
});

test("slugs are URL-encoded", () => {
  assert.equal(indexNowUrls(BASE, "services", ["a b"])[1], "https://www.musfiqurrahim.dev/services/a%20b");
});

test("outside production it never calls the network", async () => {
  const realFetch = globalThis.fetch;
  globalThis.fetch = () => assert.fail("fetch must not be called");
  process.env.INDEXNOW_KEY = "test-key";
  delete process.env.VERCEL_ENV;
  try {
    await submitToIndexNow(["https://www.musfiqurrahim.dev/posts"]);
  } finally {
    globalThis.fetch = realFetch;
  }
});

test("a failed ping resolves instead of throwing", async () => {
  const realFetch = globalThis.fetch;
  const realError = console.error;
  globalThis.fetch = async () => {
    throw new Error("network down");
  };
  console.error = () => {};
  process.env.INDEXNOW_KEY = "test-key";
  process.env.VERCEL_ENV = "production";
  try {
    await submitToIndexNow(["https://www.musfiqurrahim.dev/posts"]);
  } finally {
    globalThis.fetch = realFetch;
    console.error = realError;
    delete process.env.VERCEL_ENV;
  }
});
