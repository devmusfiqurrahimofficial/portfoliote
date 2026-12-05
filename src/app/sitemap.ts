import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/env";
import { getCachedDiscoveryBundle } from "@/services/discovery.service";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { settings, packages, hostingPlans, services, projects, posts } =
    await getCachedDiscoveryBundle();
  const baseUrl = settings.geoSeo.siteUrl || getSiteUrl();
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: settings.updatedAt ?? now, changeFrequency: "weekly", priority: 1.0 },
    { url: `${baseUrl}/web-development`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/hosting-plans`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/services`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/portfolio`, lastModified: now, changeFrequency: "weekly", priority: 0.85 },
    { url: `${baseUrl}/learn`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${baseUrl}/posts`, lastModified: now, changeFrequency: "daily", priority: 0.85 },
    { url: `${baseUrl}/about`, lastModified: settings.updatedAt ?? now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${baseUrl}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.75 },
  ];

  const dynamicRoutes: MetadataRoute.Sitemap = [];

  for (const pkg of packages) {
    if (pkg.seo?.noIndex) continue;
    dynamicRoutes.push({
      url: `${baseUrl}/web-development/${pkg.slug}`,
      lastModified: pkg.updatedAt ? new Date(pkg.updatedAt) : now,
      changeFrequency: "monthly",
      priority: 0.85,
    });
  }

  for (const plan of hostingPlans) {
    if (plan.seo?.noIndex) continue;
    dynamicRoutes.push({
      url: `${baseUrl}/hosting-plans/${plan.slug}`,
      lastModified: plan.updatedAt ? new Date(plan.updatedAt) : now,
      changeFrequency: "monthly",
      priority: 0.8,
    });
  }

  for (const service of services) {
    if (service.seo?.noIndex) continue;
    dynamicRoutes.push({
      url: `${baseUrl}/services/${service.slug}`,
      lastModified: service.updatedAt ? new Date(service.updatedAt) : now,
      changeFrequency: "monthly",
      priority: 0.85,
    });
  }

  for (const project of projects) {
    if (project.seo?.noIndex) continue;
    dynamicRoutes.push({
      url: `${baseUrl}/portfolio/${project.slug}`,
      lastModified: project.updatedAt ? new Date(project.updatedAt) : now,
      changeFrequency: "monthly",
      priority: 0.8,
    });
  }

  for (const post of posts) {
    if (post.seo?.noIndex) continue;
    dynamicRoutes.push({
      url: `${baseUrl}/posts/${post.slug}`,
      lastModified: post.updatedAt ? new Date(post.updatedAt) : now,
      changeFrequency: "weekly",
      priority: 0.75,
    });
  }

  return [...staticRoutes, ...dynamicRoutes];
}
