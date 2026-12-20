import { dbConnect, isDatabaseConfigured } from "@/lib/db/connect";
import { HostingPlanModel, PackageModel, PostModel, ProjectModel, ServiceModel } from "@/models";

// Cache Components commits a 200 before a page's notFound() runs, so the proxy 404s unknown slugs first.
const SLUG_MODELS = {
  services: ServiceModel,
  "web-development": PackageModel,
  "hosting-plans": HostingPlanModel,
  portfolio: ProjectModel,
  posts: PostModel,
} as const;

const DETAIL_PATH = /^\/(services|web-development|hosting-plans|portfolio|posts)\/([^/]+)\/?$/;

let slugCache: Map<string, Set<string>> | null = null;
let lastLoadedAt = 0;
// shortcut: per-instance memory, so other serverless instances can 404 a brand-new slug for up to 60s; move to a shared store if that matters.
const CACHE_TTL_MS = 60_000;

export function invalidateSlugCache(): void {
  lastLoadedAt = 0;
  slugCache = null;
}

/** False only when the path is a CMS detail route whose slug is definitely not published. Fails open. */
export async function isKnownDetailPath(pathname: string): Promise<boolean> {
  const match = DETAIL_PATH.exec(pathname);
  if (!match || !isDatabaseConfigured()) return true;
  const [, section, rawSlug] = match;

  if (!slugCache || Date.now() - lastLoadedAt > CACHE_TTL_MS) {
    try {
      await dbConnect();
      const entries = await Promise.all(
        Object.entries(SLUG_MODELS).map(async ([key, model]) => {
          // Each model is queried the same way; the union type confuses mongoose's overloads.
          const rows = await (model as typeof PostModel)
            .find({ isPublished: true })
            .select("slug")
            .lean<{ slug: string }[]>();
          return [key, new Set(rows.map((r) => r.slug))] as const;
        })
      );
      slugCache = new Map(entries);
      lastLoadedAt = Date.now();
    } catch (error: unknown) {
      console.error("[slug-cache] lookup failed:", error);
      return true;
    }
  }

  let slug = rawSlug;
  try {
    slug = decodeURIComponent(rawSlug);
  } catch {
    return false;
  }
  return slugCache.get(section)?.has(slug) ?? true;
}
