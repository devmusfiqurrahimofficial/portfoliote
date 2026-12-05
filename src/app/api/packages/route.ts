import { jsonOk, withApiHandler } from "@/lib/api/handler";
import { getCachedPackages } from "@/services/public-data.service";

const PUBLIC_CACHE = "public, s-maxage=3600, stale-while-revalidate=86400";

export const GET = withApiHandler(async (request) => {
  const category = request.nextUrl.searchParams.get("category") ?? undefined;
  const items = await getCachedPackages(category);
  return jsonOk(items, { cacheControl: PUBLIC_CACHE });
});
