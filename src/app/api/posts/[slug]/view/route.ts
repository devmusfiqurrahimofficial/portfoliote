import { jsonOk, RateLimitError, withApiHandler } from "@/lib/api/handler";
import { checkRateLimit } from "@/lib/api/rate-limit";
import { incrementPostViews } from "@/repositories/content.repository";

export const POST = withApiHandler<{ params: Promise<{ slug: string }> }>(
  async (request, context) => {
    const rl = checkRateLimit(request, "posts:view", 30, 60_000);
    if (!rl.allowed) {
      throw new RateLimitError();
    }
    const { slug } = await context.params;
    await incrementPostViews(slug);
    return jsonOk({ counted: true });
  }
);
