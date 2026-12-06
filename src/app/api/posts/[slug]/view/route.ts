import { revalidateTag } from "next/cache";
import { jsonOk, RateLimitError, withApiHandler } from "@/lib/api/handler";
import { checkRateLimit } from "@/lib/api/rate-limit";
import { CACHE_TAGS } from "@/lib/cache/tags";
import {
  findPostViewsMap,
  incrementPostViews,
} from "@/repositories/content.repository";

export const GET = withApiHandler<{ params: Promise<{ slug: string }> }>(
  async (_request, context) => {
    const { slug } = await context.params;
    const viewsMap = await findPostViewsMap([slug]);
    return jsonOk(
      { views: viewsMap[slug] ?? 0 },
      { cacheControl: "no-store" }
    );
  }
);

export const POST = withApiHandler<{ params: Promise<{ slug: string }> }>(
  async (request, context) => {
    const rl = checkRateLimit(request, "posts:view", 120, 60_000);
    if (!rl.allowed) {
      throw new RateLimitError();
    }
    const { slug } = await context.params;
    const views = await incrementPostViews(slug);

    if (views !== null) {
      revalidateTag(CACHE_TAGS.posts, { expire: 0 });
      revalidateTag(`post:${slug}`, { expire: 0 });
    }

    return jsonOk(
      { counted: views !== null, views },
      { cacheControl: "no-store" }
    );
  }
);
