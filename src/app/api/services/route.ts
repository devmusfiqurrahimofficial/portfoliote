import { jsonOk, withApiHandler } from "@/lib/api/handler";
import { getCachedServices } from "@/services/public-data.service";

const PUBLIC_CACHE = "public, s-maxage=3600, stale-while-revalidate=86400";

export const GET = withApiHandler(async (request) => {
  const featured = request.nextUrl.searchParams.get("featured") === "true";
  const items = await getCachedServices(featured);
  return jsonOk(items, { cacheControl: PUBLIC_CACHE });
});
