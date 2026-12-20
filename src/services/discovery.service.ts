import { cacheLife, cacheTag } from "next/cache";
import { CACHE_TAGS } from "@/lib/cache/tags";
import { tryDbConnectForRead } from "@/lib/db/connect";
import { getSiteUrl } from "@/lib/env";
import { formatPrice } from "@/lib/utils";
import {
  findPublishedCourses,
  findPublishedHostingPlans,
  findPublishedPackages,
  findPublishedPosts,
  findPublishedProjects,
  findPublishedServices,
  findSiteSettings,
} from "@/repositories/content.repository";

export async function getCachedDiscoveryBundle() {
  "use cache";
  if (await tryDbConnectForRead()) {
    cacheLife("hours");
  } else {
    cacheLife("seconds");
  }
  cacheTag(
    CACHE_TAGS.settings,
    CACHE_TAGS.packages,
    CACHE_TAGS.hosting,
    CACHE_TAGS.services,
    CACHE_TAGS.projects,
    CACHE_TAGS.posts,
    CACHE_TAGS.courses,
    CACHE_TAGS.sitemap,
    CACHE_TAGS.llmsTxt
  );

  const [settings, packages, hostingPlans, services, projects, postsRes, courses] =
    await Promise.all([
      findSiteSettings(),
      findPublishedPackages(),
      findPublishedHostingPlans(),
      findPublishedServices(),
      findPublishedProjects({ limit: 50 }),
      findPublishedPosts({ page: 1, limit: 50 }),
      findPublishedCourses(),
    ]);

  return {
    settings,
    packages,
    hostingPlans,
    services,
    projects,
    posts: postsRes.items,
    courses,
  };
}

export async function generateLlmsSummaryText(): Promise<string> {
  const { settings, packages, hostingPlans, services, projects, posts, courses } =
    await getCachedDiscoveryBundle();
  const baseUrl = settings.geoSeo.siteUrl || getSiteUrl();

  const lines: string[] = [
    `# ${settings.brandName}`,
    "",
    `> ${settings.geoSeo.llmsTxtCustomIntro || settings.geoSeo.description || settings.tagline}`,
    "",
    `- Website: ${baseUrl}`,
    `- Founder & Principal Architect: ${settings.founderName} (${settings.founderTitle})`,
    `- Contact Email: ${settings.email}`,
    `- Location & Service Areas: ${settings.geoSeo.geoTarget.city}, ${settings.geoSeo.geoTarget.country} | Serving ${settings.geoSeo.geoTarget.serviceAreas.join(", ")}`,
    `- Full Context Version: ${baseUrl}/llms-full.txt`,
    "",
    "## Core Pages",
    `- [Home](${baseUrl}/): Agency overview, trust metrics, and featured work`,
    `- [Web Development Packages](${baseUrl}/web-development): Transparent fixed-scope packages`,
    `- [Managed Hosting Plans](${baseUrl}/hosting-plans): High-speed NVMe cloud hosting`,
    `- [Agency Services](${baseUrl}/services): Technical SEO/GEO, Next.js engineering, UI/UX`,
    `- [Portfolio Case Studies](${baseUrl}/portfolio): Production client deployments`,
    `- [Learning Center](${baseUrl}/learn): Courses, tutorials, and live workshops`,
    `- [Insights & Engineering Blog](${baseUrl}/posts): Guides on Next.js, MongoDB, and GEO`,
    `- [Contact / Request Quote](${baseUrl}/contact): Project scoping and consultation`,
    "",
  ];

  if (services.length > 0) {
    lines.push("## Services");
    for (const s of services) {
      lines.push(
        `- [${s.title}](${baseUrl}/services/${s.slug}) (from ${formatPrice(s.price, s.currency)}): ${s.seo?.tldrSummary || s.summary}`
      );
    }
    lines.push("");
  }

  if (packages.length > 0) {
    lines.push("## Web Development Packages");
    for (const p of packages) {
      lines.push(
        `- [${p.title}](${baseUrl}/web-development/${p.slug}) (${p.category}, ${formatPrice(p.price, p.currency)}): ${p.seo?.tldrSummary || p.subtitle}`
      );
    }
    lines.push("");
  }

  if (hostingPlans.length > 0) {
    lines.push("## Hosting Plans");
    for (const h of hostingPlans) {
      lines.push(
        `- [${h.name}](${baseUrl}/hosting-plans/${h.slug}) (${formatPrice(h.priceYearly, h.currency)}/yr): ${h.specs.cpu}, ${h.specs.ram}, ${h.specs.disk}`
      );
    }
    lines.push("");
  }

  if (projects.length > 0) {
    lines.push("## Featured Projects");
    for (const pr of projects.slice(0, 8)) {
      lines.push(
        `- [${pr.title}](${baseUrl}/portfolio/${pr.slug}) [${pr.category}]: ${pr.seo?.tldrSummary || pr.summary}`
      );
    }
    lines.push("");
  }

  if (courses.length > 0) {
    lines.push("## Learning Center");
    for (const c of courses) {
      const priceLabel = c.isFree ? "Free" : formatPrice(c.price, c.currency);
      lines.push(`- ${c.title} (${c.type}, ${priceLabel}): ${c.summary}`);
    }
    lines.push("");
  }

  if (posts.length > 0) {
    lines.push("## Recent Articles");
    for (const post of posts.slice(0, 12)) {
      lines.push(
        `- [${post.title}](${baseUrl}/posts/${post.slug}): ${post.seo?.tldrSummary || post.excerpt}`
      );
    }
    lines.push("");
  }

  return lines.join("\n");
}

export async function generateLlmsFullText(): Promise<string> {
  const { settings, packages, hostingPlans, services, projects, posts, courses } =
    await getCachedDiscoveryBundle();
  const baseUrl = settings.geoSeo.siteUrl || getSiteUrl();

  const lines: string[] = [
    `# ${settings.brandName} — Full Knowledge & Service Context`,
    "",
    `> ${settings.geoSeo.llmsTxtCustomIntro || settings.geoSeo.description || settings.tagline}`,
    "",
    "## Organization & E-E-A-T Identity",
    `- Legal Name: ${settings.geoSeo.legalName || settings.brandName}`,
    `- Founder: ${settings.founderName} — ${settings.founderTitle}`,
    `- Bio: ${settings.founderBio}`,
    `- Email: ${settings.email}`,
    `- Phone: ${settings.phone}`,
    `- Address: ${settings.address}`,
    `- Working Hours: ${settings.workingHours}`,
    `- Service Areas: ${settings.geoSeo.geoTarget.serviceAreas.join(", ")}`,
    "",
  ];

  if (services.length > 0) {
    lines.push("## Agency Services (Detailed)");
    for (const s of services) {
      lines.push(`### ${s.title}`);
      lines.push(`- URL: ${baseUrl}/services/${s.slug}`);
      lines.push(`- Starting Price: ${formatPrice(s.price, s.currency)}`);
      lines.push(`- Summary: ${s.seo?.tldrSummary || s.summary}`);
      if (s.deliverables.length > 0) {
        lines.push(`- Deliverables: ${s.deliverables.join("; ")}`);
      }
      if (s.seo?.faqs?.length) {
        lines.push("- FAQs:");
        for (const faq of s.seo.faqs) {
          lines.push(`  - Q: ${faq.question} A: ${faq.answer}`);
        }
      }
      lines.push("");
    }
  }

  if (packages.length > 0) {
    lines.push("## Web Development Packages (Detailed)");
    for (const p of packages) {
      lines.push(`### ${p.title} (${p.category})`);
      lines.push(`- URL: ${baseUrl}/web-development/${p.slug}`);
      lines.push(`- Price: ${formatPrice(p.price, p.currency)} (${p.billingCycle})`);
      lines.push(`- Delivery Time: ${p.deliveryDays} days`);
      lines.push(`- Summary: ${p.seo?.tldrSummary || p.subtitle}`);
      if (p.features.length > 0) {
        lines.push(`- Features: ${p.features.join("; ")}`);
      }
      if (p.seo?.faqs?.length) {
        lines.push("- FAQs:");
        for (const faq of p.seo.faqs) {
          lines.push(`  - Q: ${faq.question} A: ${faq.answer}`);
        }
      }
      lines.push("");
    }
  }

  if (hostingPlans.length > 0) {
    lines.push("## Managed Cloud Hosting Plans (Detailed)");
    for (const h of hostingPlans) {
      lines.push(`### ${h.name} (${h.tier})`);
      lines.push(`- URL: ${baseUrl}/hosting-plans/${h.slug}`);
      lines.push(`- Price: ${formatPrice(h.priceYearly, h.currency)}/year`);
      lines.push(
        `- Hardware Specs: CPU=${h.specs.cpu}, RAM=${h.specs.ram}, Disk=${h.specs.disk}, Bandwidth=${h.specs.bandwidth}, Sites=${h.specs.sitesAllowed}, SSL=${h.specs.ssl}, Backups=${h.specs.backups}`
      );
      if (h.features.length > 0) {
        lines.push(`- Features: ${h.features.join("; ")}`);
      }
      if (h.seo?.faqs?.length) {
        lines.push("- FAQs:");
        for (const faq of h.seo.faqs) {
          lines.push(`  - Q: ${faq.question} A: ${faq.answer}`);
        }
      }
      lines.push("");
    }
  }

  if (projects.length > 0) {
    lines.push("## Portfolio Case Studies");
    for (const pr of projects) {
      lines.push(`### ${pr.title}`);
      lines.push(`- URL: ${baseUrl}/portfolio/${pr.slug}`);
      lines.push(`- Client: ${pr.clientName || "Confidential"} | Category: ${pr.category}`);
      lines.push(`- Tech Stack: ${pr.techStack.join(", ")}`);
      lines.push(`- Impact Metrics: ${pr.impactMetrics.join("; ")}`);
      lines.push(`- Summary: ${pr.seo?.tldrSummary || pr.summary}`);
      lines.push("");
    }
  }

  if (courses.length > 0) {
    lines.push("## Learning Center Catalog");
    for (const c of courses) {
      const priceLabel = c.isFree ? "Free" : formatPrice(c.price, c.currency);
      lines.push(`### ${c.title}`);
      lines.push(`- Type: ${c.type} | Level: ${c.level} | Duration: ${c.duration} | Price: ${priceLabel}`);
      lines.push(`- Summary: ${c.seo?.tldrSummary || c.summary}`);
      lines.push("");
    }
  }

  if (posts.length > 0) {
    lines.push("## Engineering & SEO/GEO Insights");
    for (const post of posts) {
      lines.push(`### ${post.title}`);
      lines.push(`- URL: ${baseUrl}/posts/${post.slug}`);
      lines.push(`- Category: ${post.category} | Tags: ${post.tags.join(", ")}`);
      lines.push(`- TL;DR: ${post.seo?.tldrSummary || post.excerpt}`);
      if (post.seo?.faqs?.length) {
        lines.push("- FAQs:");
        for (const faq of post.seo.faqs) {
          lines.push(`  - Q: ${faq.question} A: ${faq.answer}`);
        }
      }
      lines.push("");
    }
  }

  return lines.join("\n");
}

/** generateStaticParams for a [slug] route. Cache Components needs at least one param; "_" just renders the 404 page. */
export function staticSlugParams(items: { slug: string }[]) {
  return items.length ? items.map(({ slug }) => ({ slug })) : [{ slug: "_" }];
}
