import type { Model } from "mongoose";
import type { ZodType } from "zod";
import { CACHE_TAGS } from "@/lib/cache/tags";
import { estimateReadingTime } from "@/lib/utils";
import {
  CourseModel,
  HostingPlanModel,
  InquiryModel,
  PackageModel,
  PostModel,
  ProjectModel,
  RedirectModel,
  ServiceModel,
  UserModel,
} from "@/models";
import {
  CourseInputSchema,
  HostingPlanInputSchema,
  InquiryAdminUpdateSchema,
  PackageInputSchema,
  PostInputSchema,
  ProjectInputSchema,
  RedirectInputSchema,
  ServiceInputSchema,
  UserAdminUpdateSchema,
} from "@/validators/cms.validator";

export type AdminResourceKey =
  | "packages"
  | "hosting-plans"
  | "services"
  | "projects"
  | "posts"
  | "courses"
  | "inquiries"
  | "redirects"
  | "users";

export type GenericMongooseModel = Model<Record<string, unknown>>;

export interface ResourceConfig {
  model: GenericMongooseModel;
  cacheTag: string;
  listSelect: string;
  defaultSort: Record<string, 1 | -1>;
  createSchema?: ZodType<Record<string, unknown>>;
  updateSchema: ZodType<Record<string, unknown>>;
  allowCreate: boolean;
  allowDelete: boolean;
  transformWrite?: (data: Record<string, unknown>, isCreate: boolean) => Record<string, unknown>;
}

const asGenericModel = <T>(m: Model<T>): GenericMongooseModel =>
  m as unknown as GenericMongooseModel;

const asGenericSchema = <T>(s: ZodType<T>): ZodType<Record<string, unknown>> =>
  s as unknown as ZodType<Record<string, unknown>>;

const REGISTRY: Record<AdminResourceKey, ResourceConfig> = {
  packages: {
    model: asGenericModel(PackageModel),
    cacheTag: CACHE_TAGS.packages,
    listSelect:
      "slug category title price currency billingCycle deliveryDays isPopular isPublished sortOrder seo updatedAt",
    defaultSort: { sortOrder: 1, createdAt: -1 },
    createSchema: asGenericSchema(PackageInputSchema),
    updateSchema: asGenericSchema(PackageInputSchema.partial()),
    allowCreate: true,
    allowDelete: true,
  },
  "hosting-plans": {
    model: asGenericModel(HostingPlanModel),
    cacheTag: CACHE_TAGS.hosting,
    listSelect:
      "slug name tier specs priceYearly currency isPopular isPublished sortOrder seo updatedAt",
    defaultSort: { sortOrder: 1, createdAt: -1 },
    createSchema: asGenericSchema(HostingPlanInputSchema),
    updateSchema: asGenericSchema(HostingPlanInputSchema.partial()),
    allowCreate: true,
    allowDelete: true,
  },
  services: {
    model: asGenericModel(ServiceModel),
    cacheTag: CACHE_TAGS.services,
    listSelect:
      "slug title tagline icon price currency isFeatured isPublished sortOrder seo updatedAt",
    defaultSort: { sortOrder: 1, createdAt: -1 },
    createSchema: asGenericSchema(ServiceInputSchema),
    updateSchema: asGenericSchema(ServiceInputSchema.partial()),
    allowCreate: true,
    allowDelete: true,
  },
  projects: {
    model: asGenericModel(ProjectModel),
    cacheTag: CACHE_TAGS.projects,
    listSelect:
      "slug title category clientName liveUrl techStack isFeatured isPublished sortOrder seo updatedAt",
    defaultSort: { sortOrder: 1, createdAt: -1 },
    createSchema: asGenericSchema(ProjectInputSchema),
    updateSchema: asGenericSchema(ProjectInputSchema.partial()),
    allowCreate: true,
    allowDelete: true,
  },
  posts: {
    model: asGenericModel(PostModel),
    cacheTag: CACHE_TAGS.posts,
    listSelect:
      "slug title category tags authorName readingTimeMinutes views isFeatured isPublished publishedAt seo updatedAt",
    defaultSort: { publishedAt: -1, createdAt: -1 },
    createSchema: asGenericSchema(PostInputSchema),
    updateSchema: asGenericSchema(PostInputSchema.partial()),
    allowCreate: true,
    allowDelete: true,
    transformWrite: (data, isCreate) => {
      const next = { ...data };
      if (typeof next.content === "string" && !next.readingTimeMinutes) {
        next.readingTimeMinutes = estimateReadingTime(next.content);
      }
      if (typeof next.publishedAt === "string") {
        const trimmed = next.publishedAt.trim();
        if (trimmed.length > 0) {
          const parsed = new Date(trimmed);
          if (!Number.isNaN(parsed.getTime())) {
            next.publishedAt = parsed;
          } else {
            delete next.publishedAt;
          }
        } else {
          delete next.publishedAt;
        }
      }
      if (next.isPublished === true && !next.publishedAt && isCreate) {
        next.publishedAt = new Date();
      }
      return next;
    },
  },
  courses: {
    model: asGenericModel(CourseModel),
    cacheTag: CACHE_TAGS.courses,
    listSelect:
      "slug title type level duration price currency isFree isPublished sortOrder seo updatedAt",
    defaultSort: { sortOrder: 1, createdAt: -1 },
    createSchema: asGenericSchema(CourseInputSchema),
    updateSchema: asGenericSchema(CourseInputSchema.partial()),
    allowCreate: true,
    allowDelete: true,
  },
  inquiries: {
    model: asGenericModel(InquiryModel),
    cacheTag: CACHE_TAGS.inquiries,
    listSelect:
      "type referenceId referenceTitle name email phone company budget message status notes createdAt updatedAt",
    defaultSort: { createdAt: -1 },
    updateSchema: asGenericSchema(InquiryAdminUpdateSchema),
    allowCreate: false,
    allowDelete: true,
  },
  redirects: {
    model: asGenericModel(RedirectModel),
    cacheTag: CACHE_TAGS.redirects,
    listSelect: "fromPath toPath statusCode isActive hits createdAt updatedAt",
    defaultSort: { createdAt: -1 },
    createSchema: asGenericSchema(RedirectInputSchema),
    updateSchema: asGenericSchema(RedirectInputSchema.partial()),
    allowCreate: true,
    allowDelete: true,
  },
  users: {
    model: asGenericModel(UserModel),
    cacheTag: "users",
    listSelect: "firebaseUid email name avatar role isActive lastLoginAt createdAt",
    defaultSort: { createdAt: -1 },
    updateSchema: asGenericSchema(UserAdminUpdateSchema),
    allowCreate: false,
    allowDelete: false,
  },
};

export function getAdminResourceConfig(resource: string): ResourceConfig | null {
  // hasOwn, not `in`: `in` matches prototype keys like "constructor" and crashes the route.
  if (Object.hasOwn(REGISTRY, resource)) {
    return REGISTRY[resource as AdminResourceKey];
  }
  return null;
}
