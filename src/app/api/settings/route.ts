import { jsonOk, withApiHandler } from "@/lib/api/handler";
import { getCachedSiteSettings } from "@/services/public-data.service";

const PUBLIC_CACHE = "public, s-maxage=3600, stale-while-revalidate=86400";

export const GET = withApiHandler(async () => {
  const settings = await getCachedSiteSettings();
  return jsonOk(settings, { cacheControl: PUBLIC_CACHE });
});
