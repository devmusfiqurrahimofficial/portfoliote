import type {
  ICourse,
  IHostingPlan,
  IPackage,
  IPost,
  IProject,
  IService,
  ISiteSettings,
} from "@/models";
import type { SeoFaqItem } from "@/types";
import { countWords, normalizeBaseUrl } from "@/lib/utils";
import { getSiteUrl } from "@/lib/env";

type JsonValue =
  | string
  | number
  | boolean
  | JsonObject
  | JsonValue[];

export interface JsonObject {
  [key: string]: JsonValue;
}

function cleanObject<T extends Record<string, unknown>>(obj: T): JsonObject {
  const result: JsonObject = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value === undefined || value === null || value === "") {
      continue;
    }
    if (Array.isArray(value)) {
      const cleanedArr = value
        .filter((v) => v !== undefined && v !== null && v !== "")
        .map((v) =>
          typeof v === "object" && v !== null
            ? cleanObject(v as Record<string, unknown>)
            : (v as JsonValue)
        );
      if (cleanedArr.length > 0) {
        result[key] = cleanedArr;
      }
      continue;
    }
    if (typeof value === "object") {
      const nested = cleanObject(value as Record<string, unknown>);
      if (Object.keys(nested).length > 0) {
        result[key] = nested;
      }
      continue;
    }
    result[key] = value as JsonValue;
  }
  return result;
}

function toAbsoluteUrl(baseUrl: string, pathOrUrl: string): string {
  if (!pathOrUrl) return "";
  if (pathOrUrl.startsWith("http://") || pathOrUrl.startsWith("https://")) {
    return pathOrUrl;
  }
  return `${baseUrl}${pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`}`;
}

export function getEntityIds(settings: ISiteSettings) {
  const baseUrl = normalizeBaseUrl(settings.geoSeo.siteUrl || getSiteUrl());
  return {
    baseUrl,
    organizationId: `${baseUrl}/#organization`,
    personId: `${baseUrl}/#person`,
    websiteId: `${baseUrl}/#website`,
  };
}

// Skills the site itself claims (hero badge, services); keeps Person.knowsAbout factual.
const KNOWS_ABOUT = [
  "React",
  "Next.js",
  "Node.js",
  "MongoDB",
  "MERN stack",
  "TypeScript",
  "E-commerce development",
  "AI chatbots",
  "Technical SEO",
  "Generative Engine Optimization",
];

function buildAreaServed(settings: ISiteSettings) {
  return settings.geoSeo.geoTarget.serviceAreas.map((area) =>
    cleanObject({
      "@type": area.toLowerCase() === "worldwide" ? "Place" : "Country",
      name: area,
    })
  );
}

export function buildGlobalKnowledgeGraph(settings: ISiteSettings): JsonObject {
  const { baseUrl, organizationId, personId, websiteId } = getEntityIds(settings);
  const geo = settings.geoSeo;
  const target = geo.geoTarget;
  const brandName = geo.brandName || settings.brandName;
  const founderName = geo.founderName || settings.founderName;
  const logoUrl = toAbsoluteUrl(baseUrl, geo.logoUrl || settings.logoUrl || "/opengraph-image");
  const imageUrl = toAbsoluteUrl(baseUrl, geo.defaultOgImage || "/opengraph-image");

  const sameAs = Array.from(
    new Set([
      ...geo.sameAs,
      settings.socialLinks.github,
      settings.socialLinks.linkedin,
      settings.socialLinks.x,
      settings.socialLinks.youtube,
      settings.socialLinks.facebook,
      settings.socialLinks.instagram,
    ])
  ).filter(Boolean);

  const areaServed = buildAreaServed(settings);
  const address = target.city
    ? cleanObject({
        "@type": "PostalAddress",
        streetAddress: settings.address,
        addressLocality: target.city,
        addressRegion: target.region,
        postalCode: target.postalCode,
        addressCountry: target.country,
      })
    : undefined;

  const organization = cleanObject({
    "@type": ["ProfessionalService", "Organization"],
    "@id": organizationId,
    name: brandName,
    legalName: geo.legalName || brandName,
    url: baseUrl,
    description: geo.description || settings.tagline,
    logo: logoUrl ? cleanObject({ "@type": "ImageObject", url: logoUrl }) : undefined,
    image: imageUrl || undefined,
    email: settings.email,
    telephone: settings.phone,
    founder: cleanObject({ "@id": personId }),
    sameAs,
    address,
    geo:
      target.latitude || target.longitude
        ? cleanObject({
            "@type": "GeoCoordinates",
            latitude: target.latitude,
            longitude: target.longitude,
          })
        : undefined,
    areaServed,
  });

  const person = cleanObject({
    "@type": "Person",
    "@id": personId,
    name: founderName,
    jobTitle: geo.jobTitle || settings.founderTitle,
    description: settings.founderBio,
    url: `${baseUrl}/about`,
    image: settings.founderAvatar ? toAbsoluteUrl(baseUrl, settings.founderAvatar) : undefined,
    address,
    knowsAbout: KNOWS_ABOUT,
    sameAs,
    worksFor: cleanObject({ "@id": organizationId }),
  });

  const website = cleanObject({
    "@type": "WebSite",
    "@id": websiteId,
    url: baseUrl,
    name: brandName,
    description: geo.description || settings.tagline,
    publisher: cleanObject({ "@id": organizationId }),
    potentialAction: cleanObject({
      "@type": "SearchAction",
      target: cleanObject({
        "@type": "EntryPoint",
        urlTemplate: `${baseUrl}/posts?q={search_term_string}`,
      }),
      "query-input": "required name=search_term_string",
    }),
  });

  return {
    "@context": "https://schema.org",
    "@graph": [organization, person, website],
  };
}

export function buildBreadcrumbJsonLd(
  settings: ISiteSettings,
  items: { name: string; path: string }[]
): JsonObject {
  const { baseUrl } = getEntityIds(settings);
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: toAbsoluteUrl(baseUrl, item.path),
    })),
  };
}

export function buildFaqJsonLd(faqs: SeoFaqItem[]): JsonObject | null {
  const valid = faqs.filter((f) => f.question.trim() && f.answer.trim());
  if (valid.length === 0) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: valid.map((f) => ({
      "@type": "Question",
      name: f.question.trim(),
      acceptedAnswer: {
        "@type": "Answer",
        text: f.answer.trim(),
      },
    })),
  };
}

export function buildPackageJsonLd(settings: ISiteSettings, pkg: IPackage): JsonObject {
  const { baseUrl, organizationId } = getEntityIds(settings);
  const url = `${baseUrl}/web-development/${pkg.slug}`;
  return cleanObject({
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${url}#service`,
    name: pkg.title,
    serviceType: pkg.category,
    description: pkg.seo?.metaDescription || pkg.seo?.tldrSummary || pkg.subtitle,
    url,
    provider: { "@id": organizationId },
    areaServed: buildAreaServed(settings),
    offers: {
      "@type": "Offer",
      url,
      price: pkg.price,
      priceCurrency: pkg.currency || "USD",
      availability: "https://schema.org/InStock",
      priceSpecification: {
        "@type": "UnitPriceSpecification",
        price: pkg.price,
        priceCurrency: pkg.currency || "USD",
        unitText: pkg.billingCycle,
      },
    },
  });
}

export function buildHostingPlanJsonLd(
  settings: ISiteSettings,
  plan: IHostingPlan
): JsonObject {
  const { baseUrl, organizationId } = getEntityIds(settings);
  const url = `${baseUrl}/hosting-plans/${plan.slug}`;
  return cleanObject({
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${url}#service`,
    name: plan.name,
    serviceType: `Managed Cloud Hosting (${plan.tier})`,
    description:
      plan.seo?.metaDescription ||
      plan.seo?.tldrSummary ||
      `${plan.specs.cpu}, ${plan.specs.ram}, ${plan.specs.disk}, ${plan.specs.bandwidth}`,
    url,
    provider: { "@id": organizationId },
    areaServed: buildAreaServed(settings),
    offers: {
      "@type": "Offer",
      url,
      price: plan.priceYearly,
      priceCurrency: plan.currency || "USD",
      availability: "https://schema.org/InStock",
      priceSpecification: {
        "@type": "UnitPriceSpecification",
        price: plan.priceYearly,
        priceCurrency: plan.currency || "USD",
        unitText: "YEAR",
      },
    },
  });
}

export function buildServiceJsonLd(settings: ISiteSettings, service: IService): JsonObject {
  const { baseUrl, organizationId } = getEntityIds(settings);
  const url = `${baseUrl}/services/${service.slug}`;
  return cleanObject({
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${url}#service`,
    name: service.title,
    description: service.seo?.metaDescription || service.summary,
    url,
    provider: { "@id": organizationId },
    areaServed: buildAreaServed(settings),
    offers: {
      "@type": "Offer",
      url,
      price: service.price,
      priceCurrency: service.currency || "USD",
      availability: "https://schema.org/InStock",
    },
  });
}

export function buildProjectJsonLd(settings: ISiteSettings, project: IProject): JsonObject {
  const { baseUrl, organizationId, personId } = getEntityIds(settings);
  const url = `${baseUrl}/portfolio/${project.slug}`;
  const isSoftware = ["SaaS", "Web App", "Mobile App"].includes(project.category);

  return cleanObject({
    "@context": "https://schema.org",
    "@type": isSoftware ? "SoftwareApplication" : "CreativeWork",
    "@id": `${url}#work`,
    name: project.title,
    applicationCategory: isSoftware ? project.category : undefined,
    operatingSystem: isSoftware ? "Web" : undefined,
    description: project.seo?.metaDescription || project.summary,
    url,
    sameAs: project.liveUrl || undefined,
    image: project.thumbnail ? toAbsoluteUrl(baseUrl, project.thumbnail) : undefined,
    keywords: project.techStack.join(", "),
    dateModified: project.updatedAt ? new Date(project.updatedAt).toISOString() : undefined,
    creator: { "@id": organizationId },
    author: { "@id": personId },
  });
}

export function buildPostJsonLd(settings: ISiteSettings, post: IPost): JsonObject {
  const { baseUrl, organizationId, personId } = getEntityIds(settings);
  const url = `${baseUrl}/posts/${post.slug}`;
  const ogImg = post.seo?.ogImage || post.coverImage || `/posts/${post.slug}/opengraph-image`;

  return cleanObject({
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    headline: post.title,
    description: post.seo?.metaDescription || post.excerpt,
    image: toAbsoluteUrl(baseUrl, ogImg),
    url,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
    author: {
      "@type": "Person",
      "@id": personId,
      name: post.authorName || settings.founderName,
    },
    publisher: { "@id": organizationId },
    datePublished: new Date(post.publishedAt || post.createdAt).toISOString(),
    dateModified: new Date(post.updatedAt || post.publishedAt || post.createdAt).toISOString(),
    wordCount: countWords(post.content),
    articleSection: post.category,
    keywords: post.tags.join(", "),
  });
}

export function buildCourseJsonLd(settings: ISiteSettings, course: ICourse): JsonObject {
  const { baseUrl, organizationId } = getEntityIds(settings);
  const url = `${baseUrl}/learn`;
  return cleanObject({
    "@context": "https://schema.org",
    "@type": "Course",
    "@id": `${baseUrl}/learn#${course.slug}`,
    name: course.title,
    description: course.seo?.metaDescription || course.summary,
    provider: { "@id": organizationId },
    educationalLevel: course.level,
    offers: {
      "@type": "Offer",
      url,
      price: course.isFree ? 0 : course.price,
      priceCurrency: course.currency || "USD",
      category: course.isFree ? "Free" : "Paid",
      availability: "https://schema.org/InStock",
    },
  });
}
