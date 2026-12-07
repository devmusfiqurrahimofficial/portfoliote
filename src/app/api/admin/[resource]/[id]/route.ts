import { Types } from "mongoose";
import {
  ForbiddenError,
  jsonOk,
  NotFoundError,
  parseValidatedBody,
  requireAdminApi,
  ValidationError,
  withApiHandler,
} from "@/lib/api/handler";
import { getAdminResourceConfig } from "@/lib/api/admin-resource-registry";
import { revalidateCmsTags } from "@/lib/cache/tags";
import { dbConnect } from "@/lib/db/connect";
import { serializeDoc } from "@/lib/db/serialize";

function assertValidObjectId(id: string): void {
  if (!Types.ObjectId.isValid(id)) {
    throw new ValidationError("Invalid record ID.");
  }
}

export const GET = withApiHandler<{ params: Promise<{ resource: string; id: string }> }>(
  async (request, context) => {
    await requireAdminApi(request);
    const { resource, id } = await context.params;
    assertValidObjectId(id);

    const config = getAdminResourceConfig(resource);
    if (!config) {
      throw new NotFoundError(`Unknown admin resource: ${resource}`);
    }

    await dbConnect();
    const item = await config.model.findById(id).lean();
    if (!item) {
      throw new NotFoundError("Record not found.");
    }

    return jsonOk(serializeDoc(item));
  }
);

export const PATCH = withApiHandler<{ params: Promise<{ resource: string; id: string }> }>(
  async (request, context) => {
    await requireAdminApi(request);
    const { resource, id } = await context.params;
    assertValidObjectId(id);

    const config = getAdminResourceConfig(resource);
    if (!config) {
      throw new NotFoundError(`Unknown admin resource: ${resource}`);
    }

    const parsed = await parseValidatedBody(request, config.updateSchema);
    const payload = config.transformWrite ? config.transformWrite(parsed, false) : parsed;

    await dbConnect();
    const updated = await config.model
      .findByIdAndUpdate(id, { $set: payload }, { returnDocument: "after", runValidators: true, strict: false })
      .lean();

    if (!updated) {
      throw new NotFoundError("Record not found.");
    }

    revalidateCmsTags(config.cacheTag);
    return jsonOk(serializeDoc(updated));
  }
);

export const DELETE = withApiHandler<{ params: Promise<{ resource: string; id: string }> }>(
  async (request, context) => {
    await requireAdminApi(request);
    const { resource, id } = await context.params;
    assertValidObjectId(id);

    const config = getAdminResourceConfig(resource);
    if (!config) {
      throw new NotFoundError(`Unknown admin resource: ${resource}`);
    }
    if (!config.allowDelete) {
      throw new ForbiddenError(`Deletion is disabled for ${resource}.`);
    }

    await dbConnect();
    const deleted = await config.model.findByIdAndDelete(id).lean();
    if (!deleted) {
      throw new NotFoundError("Record not found.");
    }

    revalidateCmsTags(config.cacheTag);
    return jsonOk({ deleted: true, id });
  }
);
