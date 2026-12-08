import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/env";
import { getCachedDiscoveryBundle } from "@/services/discovery.service";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { settings, packages, hostingPlans, services, projects, posts, courses } =
    await getCachedDiscoveryBundle();
  const baseUrl = settings.geoSeo.siteUrl || getSiteUrl();

  // Real last-edited dates only: a lastmod that changes on every fetch teaches Google to ignore it.
  // Missing dates are left out (no <lastmod>) rather than faked.
  const dateOf = (value?: Date | string) => (value ? new Date(value) : undefined);
  const latest = (items: { updatedAt?: Date | string }[], fallback?: Date | string) => {
    const times = items.map((i) => dateOf(i.updatedAt)?.getTime() ?? 0).filter((t) => t > 0);
    return times.length ? new Date(Math.max(...times)) : dateOf(fallback);
  };
  const site = settings.updatedAt;

  const staticRoutes: MetadataRoute.Sitemap = [
    // Home shows settings plus featured services, packages, projects and posts.
    { url: `${baseUrl}/`, lastModified: latest([settings, ...services, ...packages, ...projects, ...posts]), changeFrequency: "weekly", priority: 1.0 },
    { url: `${baseUrl}/web-development`, lastModified: latest(packages, site), changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/hosting-plans`, lastModified: latest(hostingPlans, site), changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/services`, lastModified: latest(services, site), changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/portfolio`, lastModified: latest(projects, site), changeFrequency: "weekly", priority: 0.85 },
    { url: `${baseUrl}/learn`, lastModified: latest(courses, site), changeFrequency: "weekly", priority: 0.8 },
    { url: `${baseUrl}/posts`, lastModified: latest(posts, site), changeFrequency: "daily", priority: 0.85 },
    { url: `${baseUrl}/about`, lastModified: dateOf(site), changeFrequency: "monthly", priority: 0.7 },
    { url: `${baseUrl}/contact`, lastModified: dateOf(site), changeFrequency: "monthly", priority: 0.75 },
  ];

  const dynamicRoutes: MetadataRoute.Sitemap = [];

  for (const pkg of packages) {
    if (pkg.seo?.noIndex) continue;
    dynamicRoutes.push({
      url: `${baseUrl}/web-development/${pkg.slug}`,
      lastModified: pkg.updatedAt ? new Date(pkg.updatedAt) : undefined,
      changeFrequency: "monthly",
      priority: 0.85,
    });
  }

  for (const plan of hostingPlans) {
    if (plan.seo?.noIndex) continue;
    dynamicRoutes.push({
      url: `${baseUrl}/hosting-plans/${plan.slug}`,
      lastModified: plan.updatedAt ? new Date(plan.updatedAt) : undefined,
      changeFrequency: "monthly",
      priority: 0.8,
    });
  }

  for (const service of services) {
    if (service.seo?.noIndex) continue;
    dynamicRoutes.push({
      url: `${baseUrl}/services/${service.slug}`,
      lastModified: service.updatedAt ? new Date(service.updatedAt) : undefined,
      changeFrequency: "monthly",
      priority: 0.85,
    });
  }

  for (const project of projects) {
    if (project.seo?.noIndex) continue;
    dynamicRoutes.push({
      url: `${baseUrl}/portfolio/${project.slug}`,
      lastModified: project.updatedAt ? new Date(project.updatedAt) : undefined,
      changeFrequency: "monthly",
      priority: 0.8,
    });
  }

  for (const post of posts) {
    if (post.seo?.noIndex) continue;
    dynamicRoutes.push({
      url: `${baseUrl}/posts/${post.slug}`,
      lastModified: post.updatedAt ? new Date(post.updatedAt) : undefined,
      changeFrequency: "weekly",
      priority: 0.75,
    });
  }

  return [...staticRoutes, ...dynamicRoutes];
}
