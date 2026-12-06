import { jsonOk, withApiHandler } from "@/lib/api/handler";
import { findPostViewsMap } from "@/repositories/content.repository";

export const GET = withApiHandler(async (request) => {
  const rawSlugs = request.nextUrl.searchParams.get("slugs") ?? "";
  const slugs = rawSlugs
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 60);

  const views = await findPostViewsMap(slugs.length > 0 ? slugs : undefined);
  return jsonOk({ views }, { cacheControl: "no-store" });
});
