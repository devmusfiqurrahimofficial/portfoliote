import { jsonOk, requireAdminApi, withApiHandler } from "@/lib/api/handler";
import { dbConnect, isDatabaseConfigured } from "@/lib/db/connect";
import {
  CourseModel,
  HostingPlanModel,
  PackageModel,
  PostModel,
  ProjectModel,
  ServiceModel,
} from "@/models";

export interface SeoHealthIssue {
  id: string;
  resource: string;
  title: string;
  slug: string;
  url: string;
  missingFields: string[];
}

interface RawSeoCheckDoc {
  _id: unknown;
  slug: string;
  title?: string;
  name?: string;
  seo?: {
    metaDescription?: string;
    tldrSummary?: string;
    ogImage?: string;
    faqs?: unknown[];
  };
}

function evaluateDocs(
  docs: RawSeoCheckDoc[],
  resource: string,
  basePath: string
): SeoHealthIssue[] {
  const issues: SeoHealthIssue[] = [];
  for (const doc of docs) {
    const missing: string[] = [];
    if (!doc.seo?.metaDescription?.trim()) missing.push("metaDescription");
    if (!doc.seo?.tldrSummary?.trim()) missing.push("tldrSummary");
    if (!doc.seo?.ogImage?.trim()) missing.push("ogImage");
    if (!doc.seo?.faqs || doc.seo.faqs.length === 0) missing.push("faqs");

    if (missing.length > 0) {
      issues.push({
        id: String(doc._id),
        resource,
        title: doc.title || doc.name || doc.slug,
        slug: doc.slug,
        url: `${basePath}/${doc.slug}`,
        missingFields: missing,
      });
    }
  }
  return issues;
}

export const GET = withApiHandler(async (request) => {
  await requireAdminApi(request);
  if (!isDatabaseConfigured()) {
    return jsonOk({ totalChecked: 0, issueCount: 0, issues: [] });
  }

  await dbConnect();
  const selectFields = "slug title name seo.metaDescription seo.tldrSummary seo.ogImage seo.faqs";

  const [packages, hosting, services, projects, posts, courses] = await Promise.all([
    PackageModel.find({ isPublished: true }).select(selectFields).lean<RawSeoCheckDoc[]>(),
    HostingPlanModel.find({ isPublished: true }).select(selectFields).lean<RawSeoCheckDoc[]>(),
    ServiceModel.find({ isPublished: true }).select(selectFields).lean<RawSeoCheckDoc[]>(),
    ProjectModel.find({ isPublished: true }).select(selectFields).lean<RawSeoCheckDoc[]>(),
    PostModel.find({ isPublished: true }).select(selectFields).lean<RawSeoCheckDoc[]>(),
    CourseModel.find({ isPublished: true }).select(selectFields).lean<RawSeoCheckDoc[]>(),
  ]);

  const totalChecked =
    packages.length +
    hosting.length +
    services.length +
    projects.length +
    posts.length +
    courses.length;

  const issues: SeoHealthIssue[] = [
    ...evaluateDocs(packages, "packages", "/web-development"),
    ...evaluateDocs(hosting, "hosting-plans", "/hosting-plans"),
    ...evaluateDocs(services, "services", "/services"),
    ...evaluateDocs(projects, "projects", "/portfolio"),
    ...evaluateDocs(posts, "posts", "/posts"),
    ...evaluateDocs(courses, "courses", "/learn"),
  ];

  return jsonOk({
    totalChecked,
    issueCount: issues.length,
    issues,
  });
});
