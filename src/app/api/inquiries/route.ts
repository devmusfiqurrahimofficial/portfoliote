import {
  jsonOk,
  parseValidatedBody,
  RateLimitError,
  withApiHandler,
} from "@/lib/api/handler";
import { checkRateLimit } from "@/lib/api/rate-limit";
import { CACHE_TAGS, revalidateCmsTags } from "@/lib/cache/tags";
import { dbConnect } from "@/lib/db/connect";
import { InquiryModel } from "@/models";
import { InquiryCreateSchema } from "@/validators/cms.validator";

export const POST = withApiHandler(async (request) => {
  const rl = checkRateLimit(request, "inquiries:create", 8, 60_000);
  if (!rl.allowed) {
    throw new RateLimitError("Too many inquiries submitted. Please wait a minute.");
  }

  const payload = await parseValidatedBody(request, InquiryCreateSchema);
  await dbConnect();

  const created = await InquiryModel.create({
    ...payload,
    status: "new",
  });

  revalidateCmsTags(CACHE_TAGS.inquiries);

  return jsonOk(
    {
      id: String(created._id),
      status: created.status,
      message: "Thank you! Your inquiry has been received.",
    },
    { status: 201 }
  );
});
