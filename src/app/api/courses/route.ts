import { jsonOk, withApiHandler } from "@/lib/api/handler";
import { getCachedCourses } from "@/services/public-data.service";

const PUBLIC_CACHE = "public, s-maxage=3600, stale-while-revalidate=86400";

export const GET = withApiHandler(async (request) => {
  const sp = request.nextUrl.searchParams;
  const type = sp.get("type") ?? undefined;
  const freeParam = sp.get("isFree");
  const isFree = freeParam === "true" ? true : freeParam === "false" ? false : undefined;

  const items = await getCachedCourses({ type, isFree });
  return jsonOk(items, { cacheControl: PUBLIC_CACHE });
});
