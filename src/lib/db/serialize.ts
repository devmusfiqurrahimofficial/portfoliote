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
    brandName: "Musfiqur Rahim",
    tagline: "MERN stack web development, e-commerce and AI automation for businesses that need speed, search visibility and AI citations.",
    logoUrl: "",
    darkLogoUrl: "",
    faviconUrl: "/favicon.ico",
    founderName: "Musfiqur Rahim",
    founderTitle: "MERN Stack Developer",
    founderBio:
      "Musfiqur Rahim is a MERN stack developer in Dhaka building fast websites, online stores and AI chatbots for businesses in the USA, UK, Australia and Canada.",
    founderAvatar: "",
    resumeUrl: "",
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
      { label: "Projects Built", value: "20", suffix: "+" },
      { label: "Portfolio Projects", value: "10", suffix: "" },
      { label: "Years Coding", value: "2.5", suffix: "+" },
    ],
    email: "devmusfiqurrahimofficial@gmail.com",
    phone: "+8801632911828",
    whatsapp: "https://wa.me/8801632911828",
    address: "Dhaka, Bangladesh",
    workingHours: "Sun – Thu, 10:00 AM – 7:00 PM (GMT+6)",
    socialLinks: {
      github: "https://github.com/devmusfiqurrahimofficial",
      linkedin: "https://www.linkedin.com/in/musfiqur-rahim",
      x: "",
      youtube: "",
      facebook: "",
      instagram: "",
    },
    navLinks: [
      { label: "Web Packages", href: "/web-development" },
      { label: "Services", href: "/services" },
      { label: "Portfolio", href: "/portfolio" },
      { label: "Insights", href: "/posts" },
      { label: "About", href: "/about" },
    ],
    footerLinks: [
      {
        group: "Solutions",
        items: [
          { label: "Web Development Packages", href: "/web-development" },
          { label: "Managed Cloud Hosting", href: "/hosting-plans" },
          { label: "Services", href: "/services" },
          { label: "Client Portfolio", href: "/portfolio" },
        ],
      },
      {
        group: "Resources",
        items: [
          { label: "Learning Center", href: "/learn" },
          { label: "Engineering & SEO Blog", href: "/posts" },
          { label: "About Musfiqur Rahim", href: "/about" },
          { label: "Request a Quote", href: "/contact" },
        ],
      },
    ],
    footerCopyright: `© ${new Date().getFullYear()} Musfiqur Rahim. Engineered for speed, clarity & search authority.`,
    geoSeo: {
      siteUrl,
      brandName: "Musfiqur Rahim",
      legalName: "Musfiqur Rahim",
      founderName: "Musfiqur Rahim",
      jobTitle: "MERN Stack Developer",
      description:
        "Musfiqur Rahim is a MERN stack developer in Dhaka building fast websites, online stores and AI chatbots for businesses in the USA, UK, Australia and Canada.",
      defaultOgImage: "/opengraph-image",
      logoUrl: "/logo.svg",
      sameAs: [
        "https://github.com/devmusfiqurrahimofficial",
        "https://www.linkedin.com/in/musfiqur-rahim",
      ],
      geoTarget: {
        city: "Dhaka",
        region: "Dhaka Division",
        country: "BD",
        postalCode: "1212",
        latitude: 23.8103,
        longitude: 90.4125,
        serviceAreas: ["United States", "United Kingdom", "Australia", "Canada", "Bangladesh"],
      },
      llmsTxtCustomIntro:
        "",
      googleSiteVerification: "",
      bingSiteVerification: "",
    },
    createdAt: now,
    updatedAt: now,
  };
}
