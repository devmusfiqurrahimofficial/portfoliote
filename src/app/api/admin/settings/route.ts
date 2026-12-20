import {
  jsonOk,
  parseValidatedBody,
  requireAdminApi,
  withApiHandler,
} from "@/lib/api/handler";
import { CACHE_TAGS, revalidateCmsContent } from "@/lib/cache/tags";
import { dbConnect } from "@/lib/db/connect";
import { serializeDoc } from "@/lib/db/serialize";
import { SiteSettingsModel } from "@/models";
import { findSiteSettings } from "@/repositories/content.repository";
import { SiteSettingsUpdateSchema } from "@/validators/cms.validator";

export const GET = withApiHandler(async (request) => {
  await requireAdminApi(request);
  const settings = await findSiteSettings();
  return jsonOk(settings, { cacheControl: "no-store" });
});

export const PUT = withApiHandler(async (request) => {
  await requireAdminApi(request);
  const payload = await parseValidatedBody(request, SiteSettingsUpdateSchema);
  await dbConnect();

  const now = new Date();
  const updated = await SiteSettingsModel.collection.findOneAndUpdate(
    { key: "global" },
    {
      $set: { ...payload, key: "global", updatedAt: now },
      $setOnInsert: { createdAt: now },
    },
    { upsert: true, returnDocument: "after" }
  );

  revalidateCmsContent(CACHE_TAGS.settings);
  return jsonOk(serializeDoc(updated));
});
