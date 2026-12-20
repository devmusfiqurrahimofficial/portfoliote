import { revalidatePath, revalidateTag } from "next/cache";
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
