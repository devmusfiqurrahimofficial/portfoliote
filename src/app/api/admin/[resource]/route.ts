import {
  ForbiddenError,
  jsonOk,
  NotFoundError,
  parseValidatedBody,
  requireAdminApi,
  withApiHandler,
} from "@/lib/api/handler";
import { getAdminResourceConfig } from "@/lib/api/admin-resource-registry";
import { revalidateCmsContent } from "@/lib/cache/tags";
import { dbConnect } from "@/lib/db/connect";
import { serializeDoc } from "@/lib/db/serialize";

export const GET = withApiHandler<{ params: Promise<{ resource: string }> }>(
  async (request, context) => {
    await requireAdminApi(request);
    const { resource } = await context.params;
    const config = getAdminResourceConfig(resource);
    if (!config) {
      throw new NotFoundError(`Unknown admin resource: ${resource}`);
    }

    await dbConnect();
    const sp = request.nextUrl.searchParams;
    const page = Math.max(1, Number(sp.get("page")) || 1);
    const limit = Math.min(100, Math.max(1, Number(sp.get("limit")) || 50));
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      config.model
        .find({})
        .select(config.listSelect)
        .sort(config.defaultSort)
        .skip(skip)
        .limit(limit)
        .lean(),
      config.model.countDocuments({}),
    ]);

    return jsonOk(serializeDoc(items), {
      meta: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  }
);

export const POST = withApiHandler<{ params: Promise<{ resource: string }> }>(
  async (request, context) => {
    await requireAdminApi(request);
    const { resource } = await context.params;
    const config = getAdminResourceConfig(resource);
    if (!config) {
      throw new NotFoundError(`Unknown admin resource: ${resource}`);
    }
    if (!config.allowCreate || !config.createSchema) {
      throw new ForbiddenError(`Creation is disabled for ${resource}.`);
    }

    const parsed = await parseValidatedBody(request, config.createSchema);
    const payload = config.transformWrite ? config.transformWrite(parsed, true) : parsed;

    await dbConnect();
    const created = await config.model.create(payload);

    revalidateCmsContent(config.cacheTag, [String(created.get("slug") ?? "")]);
    return jsonOk(serializeDoc(created.toObject()), { status: 201 });
  }
);
