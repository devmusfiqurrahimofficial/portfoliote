import { jsonOk, withApiHandler } from "@/lib/api/handler";
import { getCachedPosts } from "@/services/public-data.service";

const PUBLIC_CACHE = "public, s-maxage=3600, stale-while-revalidate=86400";

export const GET = withApiHandler(async (request) => {
  const sp = request.nextUrl.searchParams;
  const tag = sp.get("tag") ?? undefined;
  const category = sp.get("category") ?? undefined;
  const page = Math.max(1, Number(sp.get("page")) || 1);
  const limit = Math.min(50, Math.max(1, Number(sp.get("limit")) || 12));

  const { items, total } = await getCachedPosts({ tag, category, page, limit });
  return jsonOk(items, {
    cacheControl: PUBLIC_CACHE,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  });
});
