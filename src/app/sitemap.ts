import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/env";
import { normalizeBaseUrl } from "@/lib/utils";
import { isSitemapEntry } from "@/lib/seo/metadata";
import { getCachedDiscoveryBundle } from "@/services/discovery.service";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { settings, packages, hostingPlans, services, projects, posts, courses } =
    await getCachedDiscoveryBundle();
  const baseUrl = normalizeBaseUrl(settings.geoSeo.siteUrl || getSiteUrl());

  // Real last-edited dates only: a lastmod that changes on every fetch teaches Google to ignore it.
  // Missing dates are left out (no <lastmod>) rather than faked.
  const dateOf = (value?: Date | string) => (value ? new Date(value) : undefined);
  const latest = (items: { updatedAt?: Date | string }[], fallback?: Date | string) => {
    const times = items.map((i) => dateOf(i.updatedAt)?.getTime() ?? 0).filter((t) => t > 0);
    return times.length ? new Date(Math.max(...times)) : dateOf(fallback);
  };
  const site = settings.updatedAt;

  const staticRoutes: MetadataRoute.Sitemap = [
    // Root URL without a trailing slash: that is how Next renders the home canonical.
    // Home shows settings plus featured services, packages, projects and posts.
    { url: baseUrl, lastModified: latest([settings, ...services, ...packages, ...projects, ...posts]), changeFrequency: "weekly", priority: 1.0 },
    { url: `${baseUrl}/web-development`, lastModified: latest(packages, site), changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/hosting-plans`, lastModified: latest(hostingPlans, site), changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/services`, lastModified: latest(services, site), changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/portfolio`, lastModified: latest(projects, site), changeFrequency: "weekly", priority: 0.85 },
    { url: `${baseUrl}/learn`, lastModified: latest(courses, site), changeFrequency: "weekly", priority: 0.8 },
    { url: `${baseUrl}/posts`, lastModified: latest(posts, site), changeFrequency: "daily", priority: 0.85 },
    { url: `${baseUrl}/about`, lastModified: dateOf(site), changeFrequency: "monthly", priority: 0.7 },
    { url: `${baseUrl}/contact`, lastModified: dateOf(site), changeFrequency: "monthly", priority: 0.75 },
  ];

  const collections = [
    { section: "web-development", items: packages, changeFrequency: "monthly", priority: 0.85 },
    { section: "hosting-plans", items: hostingPlans, changeFrequency: "monthly", priority: 0.8 },
    { section: "services", items: services, changeFrequency: "monthly", priority: 0.85 },
    { section: "portfolio", items: projects, changeFrequency: "monthly", priority: 0.8 },
    { section: "posts", items: posts, changeFrequency: "weekly", priority: 0.75 },
  ] as const;

  const dynamicRoutes: MetadataRoute.Sitemap = collections.flatMap(({ section, items, changeFrequency, priority }) =>
    items
      // Same rule as the page's canonical tag: noindexed or canonicalised-elsewhere pages stay out.
      .filter((item) => isSitemapEntry(baseUrl, `/${section}/${item.slug}`, item.seo))
      .map((item) => ({
        url: `${baseUrl}/${section}/${item.slug}`,
        lastModified: dateOf(item.updatedAt),
        changeFrequency,
        priority,
      }))
  );

  return [...staticRoutes, ...dynamicRoutes];
}
