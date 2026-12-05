import { jsonOk, requireAdminApi, withApiHandler } from "@/lib/api/handler";
import { dbConnect, isDatabaseConfigured } from "@/lib/db/connect";
import {
  CourseModel,
  HostingPlanModel,
  InquiryModel,
  PackageModel,
  PostModel,
  ProjectModel,
  RedirectModel,
  ServiceModel,
} from "@/models";

export const GET = withApiHandler(async (request) => {
  await requireAdminApi(request);
  if (!isDatabaseConfigured()) {
    return jsonOk({
      packages: 0,
      hostingPlans: 0,
      services: 0,
      projects: 0,
      posts: 0,
      courses: 0,
      redirects: 0,
      inquiriesTotal: 0,
      inquiriesNew: 0,
      totalPostViews: 0,
    });
  }

  await dbConnect();

  const [
    packages,
    hostingPlans,
    services,
    projects,
    posts,
    courses,
    redirects,
    inquiryAgg,
    postViewsAgg,
  ] = await Promise.all([
    PackageModel.countDocuments(),
    HostingPlanModel.countDocuments(),
    ServiceModel.countDocuments(),
    ProjectModel.countDocuments(),
    PostModel.countDocuments(),
    CourseModel.countDocuments(),
    RedirectModel.countDocuments({ isActive: true }),
    InquiryModel.aggregate<{ _id: string; count: number }>([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    PostModel.aggregate<{ _id: null; totalViews: number }>([
      { $group: { _id: null, totalViews: { $sum: "$views" } } },
    ]),
  ]);

  let inquiriesTotal = 0;
  let inquiriesNew = 0;
  for (const row of inquiryAgg) {
    inquiriesTotal += row.count;
    if (row._id === "new") inquiriesNew = row.count;
  }

  return jsonOk({
    packages,
    hostingPlans,
    services,
    projects,
    posts,
    courses,
    redirects,
    inquiriesTotal,
    inquiriesNew,
    totalPostViews: postViewsAgg[0]?.totalViews ?? 0,
  });
});
