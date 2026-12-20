import { z } from "zod";
import { SeoInputSchema } from "./seo.validator";

const SlugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(2, "Slug must be at least 2 characters")
  .max(140)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug may only contain lowercase letters, numbers, and hyphens");

export const SiteSettingsUpdateSchema = z.object({
  brandName: z.string().trim().min(1).max(120),
  tagline: z.string().trim().max(240).default(""),
  logoUrl: z.string().trim().max(500).default(""),
  darkLogoUrl: z.string().trim().max(500).default(""),
  faviconUrl: z.string().trim().max(500).default(""),
  founderName: z.string().trim().max(120).default(""),
  founderTitle: z.string().trim().max(160).default(""),
  founderBio: z.string().trim().max(1000).default(""),
  founderAvatar: z.string().trim().max(500).default(""),
  resumeUrl: z.string().trim().max(500).default(""),
  heroBadge: z.string().trim().max(160).default(""),
  heroTitle: z.string().trim().min(1).max(200),
  heroHighlight: z.string().trim().max(160).default(""),
  heroSubtitle: z.string().trim().max(600).default(""),
  heroPrimaryCtaLabel: z.string().trim().max(60).default("Explore Web Packages"),
  heroPrimaryCtaHref: z.string().trim().max(200).default("/web-development"),
  heroSecondaryCtaLabel: z.string().trim().max(60).default("Book Strategy Call"),
  heroSecondaryCtaHref: z.string().trim().max(200).default("/contact"),
  heroImage: z.string().trim().max(500).default(""),
  stats: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(60),
        value: z.string().trim().min(1).max(20),
        suffix: z.string().trim().max(15).default(""),
      })
    )
    .default([]),
  email: z.string().trim().max(160).default(""),
  phone: z.string().trim().max(60).default(""),
  whatsapp: z.string().trim().max(300).default(""),
  address: z.string().trim().max(240).default(""),
  workingHours: z.string().trim().max(120).default(""),
  socialLinks: z
    .object({
      github: z.string().trim().max(300).default(""),
      linkedin: z.string().trim().max(300).default(""),
      x: z.string().trim().max(300).default(""),
      youtube: z.string().trim().max(300).default(""),
      facebook: z.string().trim().max(300).default(""),
      instagram: z.string().trim().max(300).default(""),
    })
    .default({
      github: "",
      linkedin: "",
      x: "",
      youtube: "",
      facebook: "",
      instagram: "",
    }),
  navLinks: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(40),
        href: z.string().trim().min(1).max(200),
      })
    )
    .default([]),
  footerLinks: z
    .array(
      z.object({
        group: z.string().trim().min(1).max(40),
        items: z.array(
          z.object({
            label: z.string().trim().min(1).max(50),
            href: z.string().trim().min(1).max(200),
          })
        ),
      })
    )
    .default([]),
  footerCopyright: z.string().trim().max(240).default(""),
  geoSeo: z.object({
    siteUrl: z.string().trim().min(1).max(300),
    brandName: z.string().trim().min(1).max(120),
    legalName: z.string().trim().max(160).default(""),
    founderName: z.string().trim().max(120).default(""),
    jobTitle: z.string().trim().max(160).default(""),
    description: z.string().trim().max(500).default(""),
    defaultOgImage: z.string().trim().max(500).default("/opengraph-image"),
    logoUrl: z.string().trim().max(500).default("/logo.svg"),
    sameAs: z.array(z.string().trim().max(300)).default([]),
    geoTarget: z.object({
      city: z.string().trim().max(80).default(""),
      region: z.string().trim().max(80).default(""),
      country: z.string().trim().max(80).default(""),
      postalCode: z.string().trim().max(30).default(""),
      latitude: z.coerce.number().min(-90).max(90).default(0),
      longitude: z.coerce.number().min(-180).max(180).default(0),
      serviceAreas: z.array(z.string().trim().max(100)).default([]),
    }),
    llmsTxtCustomIntro: z.string().trim().max(2000).default(""),
    googleSiteVerification: z.string().trim().max(200).default(""),
    bingSiteVerification: z.string().trim().max(200).default(""),
  }),
});

export const PackageInputSchema = z.object({
  slug: SlugSchema,
  category: z.string().trim().min(1).max(80),
  title: z.string().trim().min(2).max(140),
  subtitle: z.string().trim().max(240).default(""),
  price: z.coerce.number().min(0),
  currency: z.string().trim().min(3).max(5).default("USD"),
  billingCycle: z.enum(["one-time", "monthly", "project"]).default("one-time"),
  deliveryDays: z.coerce.number().int().min(1).max(365).default(14),
  features: z.array(z.string().trim().min(1).max(200)).default([]),
  isPopular: z.boolean().default(false),
  isPublished: z.boolean().default(true),
  sortOrder: z.coerce.number().int().default(0),
  seo: SeoInputSchema.default(() => ({
    metaTitle: "",
    metaDescription: "",
    focusKeyword: "",
    secondaryKeywords: [],
    canonicalUrl: "",
    ogImage: "",
    noIndex: false,
    tldrSummary: "",
    faqs: [],
  })),
});

export const HostingPlanInputSchema = z.object({
  slug: SlugSchema,
  name: z.string().trim().min(2).max(120),
  tagline: z.string().trim().max(240).default(""),
  tier: z.string().trim().min(1).max(60).default("Standard"),
  specs: z.object({
    cpu: z.string().trim().min(1).max(80),
    ram: z.string().trim().min(1).max(80),
    disk: z.string().trim().min(1).max(80),
    bandwidth: z.string().trim().min(1).max(80),
    sitesAllowed: z.string().trim().max(80).default("1 Website"),
    ssl: z.string().trim().max(80).default("Free Wildcard SSL"),
    backups: z.string().trim().max(80).default("Daily Automated"),
  }),
  priceYearly: z.coerce.number().min(0),
  currency: z.string().trim().min(3).max(5).default("USD"),
  features: z.array(z.string().trim().min(1).max(200)).default([]),
  isPopular: z.boolean().default(false),
  isPublished: z.boolean().default(true),
  sortOrder: z.coerce.number().int().default(0),
  seo: SeoInputSchema.default(() => ({
    metaTitle: "",
    metaDescription: "",
    focusKeyword: "",
    secondaryKeywords: [],
    canonicalUrl: "",
    ogImage: "",
    noIndex: false,
    tldrSummary: "",
    faqs: [],
  })),
});

export const ServiceInputSchema = z.object({
  slug: SlugSchema,
  title: z.string().trim().min(2).max(140),
  tagline: z.string().trim().max(240).default(""),
  icon: z.string().trim().max(60).default("Code2"),
  price: z.coerce.number().min(0),
  currency: z.string().trim().min(3).max(5).default("USD"),
  summary: z.string().trim().min(5).max(1500),
  deliverables: z.array(z.string().trim().min(1).max(240)).default([]),
  processSteps: z
    .array(
      z.object({
        title: z.string().trim().min(1).max(120),
        description: z.string().trim().min(1).max(400),
      })
    )
    .default([]),
  isFeatured: z.boolean().default(false),
  isPublished: z.boolean().default(true),
  sortOrder: z.coerce.number().int().default(0),
  seo: SeoInputSchema.default(() => ({
    metaTitle: "",
    metaDescription: "",
    focusKeyword: "",
    secondaryKeywords: [],
    canonicalUrl: "",
    ogImage: "",
    noIndex: false,
    tldrSummary: "",
    faqs: [],
  })),
});

export const ProjectInputSchema = z.object({
  slug: SlugSchema,
  title: z.string().trim().min(2).max(160),
  category: z.string().trim().min(1).max(80),
  clientName: z.string().trim().max(120).default(""),
  liveUrl: z.string().trim().max(500).default(""),
  repoUrl: z.string().trim().max(500).default(""),
  thumbnail: z.string().trim().max(500).default(""),
  thumbnailAlt: z.string().trim().max(200).default(""),
  gallery: z.array(z.string().trim().max(500)).default([]),
  summary: z.string().trim().max(1000).default(""),
  challenge: z.string().trim().max(2500).default(""),
  solution: z.string().trim().max(2500).default(""),
  impactMetrics: z.array(z.string().trim().max(160)).default([]),
  techStack: z.array(z.string().trim().max(60)).default([]),
  isFeatured: z.boolean().default(false),
  isPublished: z.boolean().default(true),
  sortOrder: z.coerce.number().int().default(0),
  seo: SeoInputSchema.default(() => ({
    metaTitle: "",
    metaDescription: "",
    focusKeyword: "",
    secondaryKeywords: [],
    canonicalUrl: "",
    ogImage: "",
    noIndex: false,
    tldrSummary: "",
    faqs: [],
  })),
});

export const PostInputSchema = z.object({
  slug: SlugSchema,
  title: z.string().trim().min(3).max(180),
  excerpt: z.string().trim().max(500).default(""),
  content: z.string().trim().min(20),
  coverImage: z.string().trim().max(500).default(""),
  coverImageAlt: z.string().trim().max(200).default(""),
  category: z.string().trim().max(80).default("Engineering"),
  tags: z.array(z.string().trim().max(60)).default([]),
  authorName: z.string().trim().max(120).default("Towhidul Islam"),
  authorRole: z.string().trim().max(160).default("Principal Full-Stack Engineer"),
  readingTimeMinutes: z.coerce.number().int().min(1).max(120).optional(),
  isFeatured: z.boolean().default(false),
  isPublished: z.boolean().default(true),
  publishedAt: z.string().optional(),
  seo: SeoInputSchema.default(() => ({
    metaTitle: "",
    metaDescription: "",
    focusKeyword: "",
    secondaryKeywords: [],
    canonicalUrl: "",
    ogImage: "",
    noIndex: false,
    tldrSummary: "",
    faqs: [],
  })),
});

export const CourseInputSchema = z.object({
  slug: SlugSchema,
  title: z.string().trim().min(2).max(160),
  type: z.enum(["tutorial", "course", "live"]).default("course"),
  level: z.enum(["Beginner", "Intermediate", "Advanced"]).default("Intermediate"),
  duration: z.string().trim().max(60).default("4 Hours"),
  thumbnail: z.string().trim().max(500).default(""),
  summary: z.string().trim().max(1000).default(""),
  price: z.coerce.number().min(0).default(0),
  currency: z.string().trim().min(3).max(5).default("USD"),
  isFree: z.boolean().default(false),
  enrollUrl: z.string().trim().max(500).default(""),
  modules: z
    .array(
      z.object({
        title: z.string().trim().min(1).max(140),
        duration: z.string().trim().max(60).default(""),
        lessons: z.array(z.string().trim().min(1).max(160)).default([]),
      })
    )
    .default([]),
  isPublished: z.boolean().default(true),
  sortOrder: z.coerce.number().int().default(0),
  seo: SeoInputSchema.default(() => ({
    metaTitle: "",
    metaDescription: "",
    focusKeyword: "",
    secondaryKeywords: [],
    canonicalUrl: "",
    ogImage: "",
    noIndex: false,
    tldrSummary: "",
    faqs: [],
  })),
});

export const InquiryCreateSchema = z.object({
  type: z.enum(["general", "package", "hosting", "service", "course", "quote"]).default("general"),
  referenceId: z.string().trim().max(160).default(""),
  referenceTitle: z.string().trim().max(200).default(""),
  name: z.string().trim().min(2, "Please enter your name").max(120),
  email: z.string().trim().email("Please enter a valid email address").max(160),
  phone: z.string().trim().max(40).default(""),
  company: z.string().trim().max(120).default(""),
  budget: z.string().trim().max(80).default(""),
  message: z.string().trim().min(10, "Please describe your project (at least 10 characters)").max(4000),
});

export const InquiryAdminUpdateSchema = z.object({
  status: z.enum(["new", "in_progress", "closed"]).optional(),
  notes: z.string().trim().max(2000).optional(),
});

export const RedirectInputSchema = z.object({
  fromPath: z
    .string()
    .trim()
    .min(1)
    .max(300)
    .transform((v) => (v.startsWith("/") ? v : `/${v}`)),
  toPath: z.string().trim().min(1).max(500),
  statusCode: z.union([z.literal(301), z.literal(302)]).default(301),
  isActive: z.boolean().default(true),
});

export const UserAdminUpdateSchema = z.object({
  role: z.enum(["admin", "client"]).optional(),
  isActive: z.boolean().optional(),
  name: z.string().trim().min(1).max(120).optional(),
});
