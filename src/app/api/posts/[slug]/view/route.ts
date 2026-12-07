import { jsonOk, RateLimitError, withApiHandler } from "@/lib/api/handler";
import { checkRateLimit } from "@/lib/api/rate-limit";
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
    // No cache revalidation here: counts are fetched live by <LivePostViews>, and expiring the
    // `posts` tag on every view would re-render the home page, sitemap and RSS per visitor.
    const views = await incrementPostViews(slug);

    return jsonOk(
      { counted: views !== null, views },
      { cacheControl: "no-store" }
    );
  }
);
