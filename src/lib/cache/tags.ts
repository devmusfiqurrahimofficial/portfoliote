import { revalidatePath, revalidateTag } from "next/cache";
import { after } from "next/server";
import { getSiteUrl } from "@/lib/env";
import { indexNowUrls, submitToIndexNow } from "@/lib/seo/indexnow";
import { invalidateRedirectCache } from "@/lib/seo/redirect-cache";
import { invalidateSlugCache } from "@/lib/seo/slug-cache";

export const CACHE_TAGS = {
  settings: "site-settings",
  packages: "packages",
  hosting: "hosting-plans",
  services: "services",
  projects: "projects",
  posts: "posts",
  courses: "courses",
  inquiries: "inquiries",
  redirects: "redirects",
  sitemap: "sitemap",
  llmsTxt: "llms-txt",
} as const;

/**
 * Invalidates cache tags immediately on Admin CMS mutations so public pages,
 * sitemap.xml, llms.txt, llms-full.txt, and rss.xml stay fresh.
 */
export function revalidateCmsTags(...tags: string[]): void {
  const uniqueTags = new Set([...tags, CACHE_TAGS.sitemap, CACHE_TAGS.llmsTxt]);
  for (const tag of uniqueTags) {
    revalidateTag(tag, { expire: 0 });
  }
  revalidatePath("/", "layout");
  revalidatePath("/favicon.ico");
  invalidateSlugCache();
  if (uniqueTags.has(CACHE_TAGS.redirects)) {
    invalidateRedirectCache();
  }
}

/**
 * revalidateCmsTags for an admin content change, plus an IndexNow ping for the public URLs it touched.
 * The ping runs after the response and never fails the save (see submitToIndexNow).
 */
export function revalidateCmsContent(tag: string, slugs: string[] = []): void {
  revalidateCmsTags(tag);
  const urls = indexNowUrls(getSiteUrl(), tag, slugs);
  if (urls.length > 0) after(() => submitToIndexNow(urls));
}
