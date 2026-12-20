import { getOptionalEnv } from "@/lib/env";

// CMS cache tag -> public section it feeds ("" = site-wide, ping home). Unlisted tags (inquiries, redirects, users) never ping.
const SECTION_BY_TAG: Record<string, string> = {
  "site-settings": "",
  packages: "/web-development",
  "hosting-plans": "/hosting-plans",
  services: "/services",
  projects: "/portfolio",
  posts: "/posts",
  courses: "/learn",
};
// Sections that list items but have no /<section>/<slug> pages.
const LISTING_ONLY = new Set(["/learn"]);

/** Absolute URLs to submit after a CMS change: the section listing plus each changed detail page. */
export function indexNowUrls(baseUrl: string, tag: string, slugs: string[] = []): string[] {
  const section = SECTION_BY_TAG[tag];
  if (section === undefined) return [];
  const base = baseUrl.replace(/\/+$/, "");
  const detailSlugs = LISTING_ONLY.has(section) ? [] : slugs;
  const paths = section
    ? [section, ...detailSlugs.filter(Boolean).map((slug) => `${section}/${encodeURIComponent(slug)}`)]
    : ["/"];
  return [...new Set(paths)].map((path) => `${base}${path}`);
}

/** Never throws: a failed ping is logged and must not affect the CMS save. Production deploys only. */
export async function submitToIndexNow(urls: string[]): Promise<void> {
  const key = getOptionalEnv("INDEXNOW_KEY");
  if (urls.length === 0 || !key || process.env.VERCEL_ENV !== "production") return;
  try {
    const { host } = new URL(urls[0]);
    const res = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "content-type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host, key, keyLocation: `https://${host}/${key}.txt`, urlList: urls }),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) console.error(`[indexnow] HTTP ${res.status} for ${urls.length} URL(s)`);
  } catch (error: unknown) {
    console.error("[indexnow] ping failed:", error);
  }
}
