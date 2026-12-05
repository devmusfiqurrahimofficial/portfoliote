import {
  jsonOk,
  parseValidatedBody,
  requireAdminApi,
  withApiHandler,
} from "@/lib/api/handler";
import { CACHE_TAGS, revalidateCmsTags } from "@/lib/cache/tags";
import { dbConnect } from "@/lib/db/connect";
import { serializeDoc } from "@/lib/db/serialize";
import { SiteSettingsModel } from "@/models";
import { findSiteSettings } from "@/repositories/content.repository";
import { SiteSettingsUpdateSchema } from "@/validators/cms.validator";

export const GET = withApiHandler(async (request) => {
  await requireAdminApi(request);
  const settings = await findSiteSettings();
  return jsonOk(settings);
});

export const PUT = withApiHandler(async (request) => {
  await requireAdminApi(request);
  const payload = await parseValidatedBody(request, SiteSettingsUpdateSchema);
  await dbConnect();

  const updated = await SiteSettingsModel.findOneAndUpdate(
    { key: "global" },
    { $set: { ...payload, key: "global" } },
    { upsert: true, new: true, runValidators: true }
  ).lean();

  revalidateCmsTags(CACHE_TAGS.settings);
  return jsonOk(serializeDoc(updated));
});
