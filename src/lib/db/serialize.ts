import type { ISiteSettings } from "@/models/SiteSettings";
import { getSiteUrl } from "@/lib/env";

/**
 * Converts a MongoDB `.lean()` document into a plain JSON-serializable object
 * with `_id` converted to `string` and `Date` converted to ISO strings.
 */
export function serializeDoc<T>(doc: T): T {
  return JSON.parse(JSON.stringify(doc)) as T;
}

/**
 * Provides a safe, CMS-compatible baseline SiteSettings object when the
 * database has not been seeded or configured yet (e.g., initial CI build).
 */
export function getDefaultSiteSettings(): ISiteSettings {
  const siteUrl = getSiteUrl();
  const now = new Date();
  return {
    _id: "default-site-settings",
    key: "global",
    brandName: "Towhid Digital",
    tagline: "Enterprise Next.js, Full-Stack Engineering & Technical SEO/GEO Agency",
    logoUrl: "/logo.svg",
    faviconUrl: "/favicon.ico",
    founderName: "Towhidul Islam",
    founderTitle: "Principal Full-Stack Engineer & Technical SEO Architect",
    founderBio:
      "Principal Full-Stack Engineer specializing in high-velocity Next.js architectures, MongoDB data modeling, and Generative Engine Optimization (GEO) for modern digital businesses.",
    founderAvatar: "",
    heroBadge: "Next.js 16 • Core Web Vitals 95+ • GEO & AI-Ready",
    heroTitle: "High-Speed Web Engineering Built to",
    heroHighlight: "Rank on Google & AI Engines",
    heroSubtitle:
      "We architect conversion-focused Next.js web applications, managed cloud hosting, and enterprise technical SEO/GEO systems that drive measurable organic growth and leads.",
    heroPrimaryCtaLabel: "Explore Web Packages",
    heroPrimaryCtaHref: "/web-development",
    heroSecondaryCtaLabel: "Book Strategy Call",
    heroSecondaryCtaHref: "/contact",
    heroImage: "",
    stats: [
      { label: "Projects Delivered", value: "180", suffix: "+" },
      { label: "Lighthouse Performance", value: "98", suffix: "/100" },
      { label: "Client Retention", value: "96", suffix: "%" },
      { label: "Years Engineering", value: "8", suffix: "+" },
    ],
    email: "hello@webdevtowhid.com",
    phone: "+880 1700-000000",
    whatsapp: "https://wa.me/8801700000000",
    address: "Gulshan Avenue, Dhaka 1212, Bangladesh",
    workingHours: "Sun – Thu, 10:00 AM – 7:00 PM (GMT+6)",
    socialLinks: {
      github: "https://github.com/webdevtowhid",
      linkedin: "https://linkedin.com/in/webdevtowhid",
      x: "https://x.com/webdevtowhid",
      youtube: "https://youtube.com/@webdevtowhid",
      facebook: "https://facebook.com/webdevtowhid",
      instagram: "https://instagram.com/webdevtowhid",
    },
    navLinks: [
      { label: "Web Packages", href: "/web-development" },
      { label: "Hosting", href: "/hosting-plans" },
      { label: "Services", href: "/services" },
      { label: "Portfolio", href: "/portfolio" },
      { label: "Learn", href: "/learn" },
      { label: "Insights", href: "/posts" },
      { label: "About", href: "/about" },
    ],
    footerLinks: [
      {
        group: "Solutions",
        items: [
          { label: "Web Development Packages", href: "/web-development" },
          { label: "Managed Cloud Hosting", href: "/hosting-plans" },
          { label: "Agency Services", href: "/services" },
          { label: "Client Portfolio", href: "/portfolio" },
        ],
      },
      {
        group: "Resources",
        items: [
          { label: "Learning Center", href: "/learn" },
          { label: "Engineering & SEO Blog", href: "/posts" },
          { label: "About the Agency", href: "/about" },
          { label: "Request a Quote", href: "/contact" },
        ],
      },
      {
        group: "AI & Discovery",
        items: [
          { label: "llms.txt", href: "/llms.txt" },
          { label: "llms-full.txt", href: "/llms-full.txt" },
          { label: "Sitemap XML", href: "/sitemap.xml" },
          { label: "RSS Feed", href: "/rss.xml" },
        ],
      },
    ],
    footerCopyright: `© ${new Date().getFullYear()} Towhid Digital. Engineered for speed, clarity & search authority.`,
    geoSeo: {
      siteUrl,
      brandName: "Towhid Digital",
      legalName: "Towhid Digital Studio",
      founderName: "Towhidul Islam",
      jobTitle: "Principal Full-Stack Engineer & Technical SEO Architect",
      description:
        "Full-stack Next.js agency specializing in custom web applications, managed NVMe hosting, and Enterprise Technical SEO & Generative Engine Optimization (GEO).",
      defaultOgImage: "/opengraph-image",
      logoUrl: "/logo.svg",
      sameAs: [
        "https://github.com/webdevtowhid",
        "https://linkedin.com/in/webdevtowhid",
        "https://x.com/webdevtowhid",
      ],
      geoTarget: {
        city: "Dhaka",
        region: "Dhaka Division",
        country: "BD",
        postalCode: "1212",
        latitude: 23.8103,
        longitude: 90.4125,
        serviceAreas: ["Worldwide", "United States", "United Kingdom", "Canada", "Bangladesh"],
      },
      llmsTxtCustomIntro:
        "Towhid Digital is a Principal-led full-stack Next.js engineering and technical SEO/GEO agency delivering Core Web Vitals 95+ web platforms, managed hosting, and AI-citation-ready digital architectures.",
      googleSiteVerification: "",
      bingSiteVerification: "",
    },
    createdAt: now,
    updatedAt: now,
  };
}
