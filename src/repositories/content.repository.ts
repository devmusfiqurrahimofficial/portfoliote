import {
  dbConnect,
  isDatabaseConfigured,
  tryDbConnectForRead,
} from "@/lib/db/connect";
import { getDefaultSiteSettings, serializeDoc } from "@/lib/db/serialize";
import {
  CourseModel,
  HostingPlanModel,
  InquiryModel,
  PackageModel,
  PostModel,
  ProjectModel,
  RedirectModel,
  ServiceModel,
  SiteSettingsModel,
  UserModel,
  type ICourse,
  type IHostingPlan,
  type IInquiry,
  type IPackage,
  type IPost,
  type IProject,
  type IRedirect,
  type IService,
  type ISiteSettings,
  type IUser,
} from "@/models";

const LIST_SEO_SELECT =
  "seo.metaTitle seo.metaDescription seo.ogImage seo.tldrSummary seo.noIndex";

export async function findSiteSettings(): Promise<ISiteSettings> {
  if (!(await tryDbConnectForRead())) {
    return getDefaultSiteSettings();
  }
  const doc = await SiteSettingsModel.collection.findOne({ key: "global" });
  if (!doc) {
    return getDefaultSiteSettings();
  }
  return serializeDoc(doc as unknown as ISiteSettings);
}

export async function findPublishedPackages(category?: string): Promise<IPackage[]> {
  if (!(await tryDbConnectForRead())) return [];
  const filter: Record<string, unknown> = { isPublished: true };
  if (category && category !== "All") {
    filter.category = category;
  }
  const docs = await PackageModel.find(filter)
    .select(
      `slug category title subtitle price currency billingCycle deliveryDays features isPopular sortOrder updatedAt ${LIST_SEO_SELECT}`
    )
    .sort({ sortOrder: 1, createdAt: -1 })
    .lean();
  return serializeDoc(docs);
}

export async function findPackageBySlug(slug: string): Promise<IPackage | null> {
  if (!(await tryDbConnectForRead())) return null;
  const doc = await PackageModel.findOne({ slug, isPublished: true }).lean();
  return doc ? serializeDoc(doc) : null;
}

export async function findPublishedHostingPlans(): Promise<IHostingPlan[]> {
  if (!(await tryDbConnectForRead())) return [];
  const docs = await HostingPlanModel.find({ isPublished: true })
    .select(
      `slug name tagline tier specs priceYearly currency features isPopular sortOrder updatedAt ${LIST_SEO_SELECT}`
    )
    .sort({ sortOrder: 1, createdAt: -1 })
    .lean();
  return serializeDoc(docs);
}

export async function findHostingPlanBySlug(slug: string): Promise<IHostingPlan | null> {
  if (!(await tryDbConnectForRead())) return null;
  const doc = await HostingPlanModel.findOne({ slug, isPublished: true }).lean();
  return doc ? serializeDoc(doc) : null;
}

export async function findPublishedServices(featuredOnly = false): Promise<IService[]> {
  if (!(await tryDbConnectForRead())) return [];
  const filter: Record<string, unknown> = { isPublished: true };
  if (featuredOnly) {
    filter.isFeatured = true;
  }
  const docs = await ServiceModel.find(filter)
    .select(
      `slug title tagline icon price currency summary deliverables isFeatured sortOrder updatedAt ${LIST_SEO_SELECT}`
    )
    .sort({ sortOrder: 1, createdAt: -1 })
    .lean();
  return serializeDoc(docs);
}

export async function findServiceBySlug(slug: string): Promise<IService | null> {
  if (!(await tryDbConnectForRead())) return null;
  const doc = await ServiceModel.findOne({ slug, isPublished: true }).lean();
  return doc ? serializeDoc(doc) : null;
}

export async function findPublishedProjects(options?: {
  category?: string;
  featuredOnly?: boolean;
  limit?: number;
}): Promise<IProject[]> {
  if (!(await tryDbConnectForRead())) return [];
  const filter: Record<string, unknown> = { isPublished: true };
  if (options?.category && options.category !== "All") {
    filter.category = options.category;
  }
  if (options?.featuredOnly) {
    filter.isFeatured = true;
  }
  const query = ProjectModel.find(filter)
    .select(
      `slug title category clientName liveUrl thumbnail thumbnailAlt summary impactMetrics techStack isFeatured sortOrder updatedAt ${LIST_SEO_SELECT}`
    )
    .sort({ sortOrder: 1, createdAt: -1 });
  if (options?.limit) {
    query.limit(options.limit);
  }
  const docs = await query.lean();
  return serializeDoc(docs);
}

export async function findProjectBySlug(slug: string): Promise<IProject | null> {
  if (!(await tryDbConnectForRead())) return null;
  const doc = await ProjectModel.findOne({ slug, isPublished: true }).lean();
  return doc ? serializeDoc(doc) : null;
}

export async function findPublishedPosts(options?: {
  tag?: string;
  category?: string;
  page?: number;
  limit?: number;
}): Promise<{ items: IPost[]; total: number }> {
  if (!(await tryDbConnectForRead())) return { items: [], total: 0 };
  const filter: Record<string, unknown> = { isPublished: true };
  if (options?.tag) {
    filter.tags = options.tag;
  }
  if (options?.category && options.category !== "All") {
    filter.category = options.category;
  }
  const page = Math.max(1, options?.page ?? 1);
  const limit = Math.min(50, Math.max(1, options?.limit ?? 12));
  const skip = (page - 1) * limit;

  const [docs, total] = await Promise.all([
    PostModel.find(filter)
      .select(
        `slug title excerpt coverImage coverImageAlt category tags authorName authorRole readingTimeMinutes views isFeatured publishedAt updatedAt ${LIST_SEO_SELECT}`
      )
      .sort({ publishedAt: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    PostModel.countDocuments(filter),
  ]);

  return { items: serializeDoc(docs), total };
}

export async function findPostBySlug(slug: string): Promise<IPost | null> {
  if (!(await tryDbConnectForRead())) return null;
  const doc = await PostModel.findOne({ slug, isPublished: true }).lean();
  return doc ? serializeDoc(doc) : null;
}

export async function incrementPostViews(slug: string): Promise<number | null> {
  if (!(await tryDbConnectForRead())) return null;
  const updated = await PostModel.findOneAndUpdate(
    { slug, isPublished: true },
    { $inc: { views: 1 } },
    { returnDocument: "after" }
  )
    .select("views")
    .lean();
  return typeof updated?.views === "number" ? updated.views : null;
}

export async function findPostViewsMap(
  slugs?: string[]
): Promise<Record<string, number>> {
  if (!(await tryDbConnectForRead())) return {};
  const filter: Record<string, unknown> = { isPublished: true };
  if (slugs && slugs.length > 0) {
    filter.slug = { $in: slugs };
  }
  const docs = await PostModel.find(filter).select("slug views").lean();
  const map: Record<string, number> = {};
  for (const doc of docs) {
    if (typeof doc.slug === "string") {
      map[doc.slug] = typeof doc.views === "number" ? doc.views : 0;
    }
  }
  return map;
}

export async function findPublishedCourses(options?: {
  type?: string;
  isFree?: boolean;
}): Promise<ICourse[]> {
  if (!(await tryDbConnectForRead())) return [];
  const filter: Record<string, unknown> = { isPublished: true };
  if (options?.type && options.type !== "all") {
    filter.type = options.type;
  }
  if (typeof options?.isFree === "boolean") {
    filter.isFree = options.isFree;
  }
  const docs = await CourseModel.find(filter)
    .select(
      `slug title type level duration thumbnail summary price currency isFree enrollUrl modules sortOrder updatedAt ${LIST_SEO_SELECT}`
    )
    .sort({ sortOrder: 1, createdAt: -1 })
    .lean();
  return serializeDoc(docs);
}

export async function findActiveRedirects(): Promise<
  Pick<IRedirect, "fromPath" | "toPath" | "statusCode">[]
> {
  if (!(await tryDbConnectForRead())) return [];
  const docs = await RedirectModel.find({ isActive: true })
    .select("fromPath toPath statusCode")
    .lean();
  return serializeDoc(docs);
}

export async function findActiveRedirectByPath(
  fromPath: string
): Promise<Pick<IRedirect, "_id" | "fromPath" | "toPath" | "statusCode"> | null> {
  if (!(await tryDbConnectForRead())) return null;
  const doc = await RedirectModel.findOne({ fromPath, isActive: true })
    .select("_id fromPath toPath statusCode")
    .lean();
  return doc ? serializeDoc(doc) : null;
}

export async function findUserByFirebaseUid(firebaseUid: string): Promise<IUser | null> {
  if (!isDatabaseConfigured()) return null;
  await dbConnect();
  const doc = await UserModel.findOne({ firebaseUid }).lean();
  return doc ? serializeDoc(doc) : null;
}

export async function findInquiries(options?: {
  status?: string;
  page?: number;
  limit?: number;
}): Promise<{ items: IInquiry[]; total: number }> {
  if (!isDatabaseConfigured()) return { items: [], total: 0 };
  await dbConnect();
  const filter: Record<string, unknown> = {};
  if (options?.status && options.status !== "all") {
    filter.status = options.status;
  }
  const page = Math.max(1, options?.page ?? 1);
  const limit = Math.min(50, Math.max(1, options?.limit ?? 20));
  const skip = (page - 1) * limit;

  const [docs, total] = await Promise.all([
    InquiryModel.find(filter)
      .select(
        "type referenceId referenceTitle name email phone company budget message status notes createdAt updatedAt"
      )
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    InquiryModel.countDocuments(filter),
  ]);

  return { items: serializeDoc(docs), total };
}
