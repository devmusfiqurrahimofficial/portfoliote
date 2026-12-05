import { jsonOk, withApiHandler } from "@/lib/api/handler";
import { getCachedProjects } from "@/services/public-data.service";

const PUBLIC_CACHE = "public, s-maxage=3600, stale-while-revalidate=86400";

export const GET = withApiHandler(async (request) => {
  const sp = request.nextUrl.searchParams;
  const category = sp.get("category") ?? undefined;
  const featuredOnly = sp.get("featured") === "true";
  const rawLimit = sp.get("limit");
  const limit = rawLimit ? Math.min(50, Math.max(1, Number(rawLimit) || 12)) : undefined;

  const items = await getCachedProjects({ category, featuredOnly, limit });
  return jsonOk(items, { cacheControl: PUBLIC_CACHE });
});
