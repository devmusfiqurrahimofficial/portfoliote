import { deleteModel, Schema, model, models, type Model } from "mongoose";

export interface StatItem {
  label: string;
  value: string;
  suffix: string;
}

export interface NavLinkItem {
  label: string;
  href: string;
}

export interface FooterLinkGroup {
  group: string;
  items: NavLinkItem[];
}

export interface SocialLinks {
  github: string;
  linkedin: string;
  x: string;
  youtube: string;
  facebook: string;
  instagram: string;
}

export interface GeoTarget {
  city: string;
  region: string;
  country: string;
  postalCode: string;
  latitude: number;
  longitude: number;
  serviceAreas: string[];
}

export interface GeoSeoConfig {
  siteUrl: string;
  brandName: string;
  legalName: string;
  founderName: string;
  jobTitle: string;
  description: string;
  defaultOgImage: string;
  logoUrl: string;
  sameAs: string[];
  geoTarget: GeoTarget;
  llmsTxtCustomIntro: string;
  googleSiteVerification: string;
  bingSiteVerification: string;
}

export interface ISiteSettings {
  _id: string;
  key: string;
  brandName: string;
  tagline: string;
  logoUrl: string;
  darkLogoUrl: string;
  faviconUrl: string;
  founderName: string;
  founderTitle: string;
  founderBio: string;
  founderAvatar: string;
  resumeUrl: string;
  heroBadge: string;
  heroTitle: string;
  heroHighlight: string;
  heroSubtitle: string;
  heroPrimaryCtaLabel: string;
  heroPrimaryCtaHref: string;
  heroSecondaryCtaLabel: string;
  heroSecondaryCtaHref: string;
  heroImage: string;
  stats: StatItem[];
  email: string;
  phone: string;
  whatsapp: string;
  address: string;
  workingHours: string;
  socialLinks: SocialLinks;
  navLinks: NavLinkItem[];
  footerLinks: FooterLinkGroup[];
  footerCopyright: string;
  geoSeo: GeoSeoConfig;
  createdAt: Date;
  updatedAt: Date;
}

const StatItemSchema = new Schema<StatItem>(
  {
    label: { type: String, required: true, trim: true },
    value: { type: String, required: true, trim: true },
    suffix: { type: String, default: "", trim: true },
  },
  { _id: false }
);

const NavLinkSchema = new Schema<NavLinkItem>(
  {
    label: { type: String, required: true, trim: true },
    href: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const FooterLinkGroupSchema = new Schema<FooterLinkGroup>(
  {
    group: { type: String, required: true, trim: true },
    items: { type: [NavLinkSchema], default: [] },
  },
  { _id: false }
);

const SocialLinksSchema = new Schema<SocialLinks>(
  {
    github: { type: String, default: "", trim: true },
    linkedin: { type: String, default: "", trim: true },
    x: { type: String, default: "", trim: true },
    youtube: { type: String, default: "", trim: true },
    facebook: { type: String, default: "", trim: true },
    instagram: { type: String, default: "", trim: true },
  },
  { _id: false }
);

const GeoTargetSchema = new Schema<GeoTarget>(
  {
    city: { type: String, default: "Dhaka", trim: true },
    region: { type: String, default: "Dhaka Division", trim: true },
    country: { type: String, default: "BD", trim: true },
    postalCode: { type: String, default: "1212", trim: true },
    latitude: { type: Number, default: 23.8103 },
    longitude: { type: Number, default: 90.4125 },
    serviceAreas: { type: [String], default: ["Worldwide", "United States", "United Kingdom", "Bangladesh"] },
  },
  { _id: false }
);

const GeoSeoSchema = new Schema<GeoSeoConfig>(
  {
    siteUrl: { type: String, default: "http://localhost:3000", trim: true },
    brandName: { type: String, default: "Towhid Digital Agency", trim: true },
    legalName: { type: String, default: "Towhid Digital Studio LLC", trim: true },
    founderName: { type: String, default: "Towhidul Islam", trim: true },
    jobTitle: { type: String, default: "Principal Full-Stack Engineer & Technical SEO Architect", trim: true },
    description: { type: String, default: "", trim: true },
    defaultOgImage: { type: String, default: "/opengraph-image", trim: true },
    logoUrl: { type: String, default: "/logo.svg", trim: true },
    sameAs: { type: [String], default: [] },
    geoTarget: { type: GeoTargetSchema, default: () => ({}) },
    llmsTxtCustomIntro: { type: String, default: "", trim: true },
    googleSiteVerification: { type: String, default: "", trim: true },
    bingSiteVerification: { type: String, default: "", trim: true },
  },
  { _id: false }
);

const SiteSettingsSchema = new Schema<ISiteSettings>(
  {
    key: { type: String, required: true, unique: true, default: "global" },
    brandName: { type: String, required: true, trim: true },
    tagline: { type: String, default: "", trim: true },
    logoUrl: { type: String, default: "", trim: true },
    darkLogoUrl: { type: String, default: "", trim: true },
    faviconUrl: { type: String, default: "", trim: true },
    founderName: { type: String, default: "", trim: true },
    founderTitle: { type: String, default: "", trim: true },
    founderBio: { type: String, default: "", trim: true },
    founderAvatar: { type: String, default: "", trim: true },
    resumeUrl: { type: String, default: "", trim: true },
    heroBadge: { type: String, default: "", trim: true },
    heroTitle: { type: String, required: true, trim: true },
    heroHighlight: { type: String, default: "", trim: true },
    heroSubtitle: { type: String, default: "", trim: true },
    heroPrimaryCtaLabel: { type: String, default: "Start a Project", trim: true },
    heroPrimaryCtaHref: { type: String, default: "/contact", trim: true },
    heroSecondaryCtaLabel: { type: String, default: "View Packages", trim: true },
    heroSecondaryCtaHref: { type: String, default: "/web-development", trim: true },
    heroImage: { type: String, default: "", trim: true },
    stats: { type: [StatItemSchema], default: [] },
    email: { type: String, default: "", trim: true },
    phone: { type: String, default: "", trim: true },
    whatsapp: { type: String, default: "", trim: true },
    address: { type: String, default: "", trim: true },
    workingHours: { type: String, default: "", trim: true },
    socialLinks: { type: SocialLinksSchema, default: () => ({}) },
    navLinks: { type: [NavLinkSchema], default: [] },
    footerLinks: { type: [FooterLinkGroupSchema], default: [] },
    footerCopyright: { type: String, default: "", trim: true },
    geoSeo: { type: GeoSeoSchema, default: () => ({}) },
  },
  { timestamps: true }
);

if (
  models.SiteSettings &&
  (!models.SiteSettings.schema.path("darkLogoUrl") ||
    !models.SiteSettings.schema.path("resumeUrl"))
) {
  try {
    deleteModel("SiteSettings");
  } catch {
    delete models.SiteSettings;
  }
}

export const SiteSettingsModel: Model<ISiteSettings> =
  (models.SiteSettings as Model<ISiteSettings> | undefined) ||
  model<ISiteSettings>("SiteSettings", SiteSettingsSchema);
