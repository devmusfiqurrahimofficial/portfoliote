import { cacheLife, cacheTag } from "next/cache";
import { CACHE_TAGS } from "@/lib/cache/tags";
import {
  findHostingPlanBySlug,
  findPackageBySlug,
  findPostBySlug,
  findProjectBySlug,
  findPublishedCourses,
  findPublishedHostingPlans,
  findPublishedPackages,
  findPublishedPosts,
  findPublishedProjects,
  findPublishedServices,
  findServiceBySlug,
  findSiteSettings,
} from "@/repositories/content.repository";

export async function getCachedSiteSettings() {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.settings);
  return findSiteSettings();
}

export async function getCachedPackages(category?: string) {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.packages);
  return findPublishedPackages(category);
}

export async function getCachedPackageBySlug(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.packages, `package:${slug}`);
  return findPackageBySlug(slug);
}

export async function getCachedHostingPlans() {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.hosting);
  return findPublishedHostingPlans();
}

export async function getCachedHostingPlanBySlug(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.hosting, `hosting:${slug}`);
  return findHostingPlanBySlug(slug);
}

export async function getCachedServices(featuredOnly = false) {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.services);
  return findPublishedServices(featuredOnly);
}

export async function getCachedServiceBySlug(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.services, `service:${slug}`);
  return findServiceBySlug(slug);
}

export async function getCachedProjects(options?: {
  category?: string;
  featuredOnly?: boolean;
  limit?: number;
}) {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.projects);
  return findPublishedProjects(options);
}

export async function getCachedProjectBySlug(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.projects, `project:${slug}`);
  return findProjectBySlug(slug);
}

export async function getCachedPosts(options?: {
  tag?: string;
  category?: string;
  page?: number;
  limit?: number;
}) {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.posts);
  return findPublishedPosts(options);
}

export async function getCachedPostBySlug(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.posts, `post:${slug}`);
  return findPostBySlug(slug);
}

export async function getCachedCourses(options?: { type?: string; isFree?: boolean }) {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.courses);
  return findPublishedCourses(options);
}
