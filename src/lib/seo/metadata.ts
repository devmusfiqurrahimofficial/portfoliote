import type { Metadata } from "next";
import type { ISiteSettings } from "@/models";
import type { SeoMetaData } from "@/types";
import { normalizeBaseUrl } from "@/lib/utils";
import { getSiteUrl } from "@/lib/env";

interface BuildMetadataInput {
  settings: ISiteSettings;
  title: string;
  description?: string;
  path: string;
  seo?: Partial<SeoMetaData>;
  ogType?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  fallbackOgImage?: string;
}

function resolveAbsoluteUrl(baseUrl: string, value: string): string {
  if (!value) return "";
  if (value.startsWith("http://") || value.startsWith("https://")) {
    return value;
  }
  return `${baseUrl}${value.startsWith("/") ? value : `/${value}`}`;
}

const MAX_TITLE = 60;
const MAX_DESCRIPTION = 155;

/** "Title | Brand", or just the title when the suffix would push it past 60 chars (Google truncates there). */
export function fitTitle(title: string, brandName: string): string {
  if (title.includes(brandName)) return title;
  const withBrand = `${title} | ${brandName}`;
  return withBrand.length <= MAX_TITLE ? withBrand : title;
}

/** Cut at the last word boundary so the snippet ends on a whole word with an ellipsis, at most 155 chars. */
export function clampDescription(text: string): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= MAX_DESCRIPTION) return clean;
  const cut = clean.slice(0, MAX_DESCRIPTION - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > 80 ? cut.slice(0, lastSpace) : cut).replace(/[\s,;:.\-—]+$/, "")}…`;
}

/** Canonical URL for a page: the CMS override if set, else baseUrl + path. Shared with sitemap.ts so both always agree. */
export function resolveCanonicalUrl(baseUrl: string, path: string, seo?: Partial<SeoMetaData>): string {
  const base = normalizeBaseUrl(baseUrl);
  const override = seo?.canonicalUrl?.trim();
  return override ? resolveAbsoluteUrl(base, override) : resolveAbsoluteUrl(base, path);
}

/** A page belongs in the sitemap only if it is indexable and canonical to itself. */
export function isSitemapEntry(baseUrl: string, path: string, seo?: Partial<SeoMetaData>): boolean {
  return !seo?.noIndex && resolveCanonicalUrl(baseUrl, path, seo) === resolveCanonicalUrl(baseUrl, path);
}

export function buildMetadata({
  settings,
  title,
  description,
  path,
  seo,
  ogType = "website",
  publishedTime,
  modifiedTime,
  fallbackOgImage,
}: BuildMetadataInput): Metadata {
  const baseUrl = normalizeBaseUrl(settings.geoSeo.siteUrl || getSiteUrl());
  const brandName = settings.geoSeo.brandName || settings.brandName;

  const resolvedTitle = seo?.metaTitle?.trim() || title;
  const fullTitle = fitTitle(resolvedTitle, brandName);

  const resolvedDescription = clampDescription(
    seo?.metaDescription?.trim() ||
    description?.trim() ||
    settings.geoSeo.description ||
    settings.tagline
  );

  const canonical = resolveCanonicalUrl(baseUrl, path, seo);

  const ogImagePath =
    seo?.ogImage?.trim() ||
    fallbackOgImage ||
    settings.geoSeo.defaultOgImage ||
    "/opengraph-image";
  const ogImageUrl = resolveAbsoluteUrl(baseUrl, ogImagePath);

  const keywords = Array.from(
    new Set([seo?.focusKeyword || "", ...(seo?.secondaryKeywords ?? [])].filter(Boolean))
  );

  const noIndex = Boolean(seo?.noIndex);

  const faviconHref = settings.faviconUrl?.trim() || "/favicon.ico";

  return {
    metadataBase: new URL(baseUrl),
    title: fullTitle,
    description: resolvedDescription,
    icons: {
      icon: [{ url: faviconHref }],
      shortcut: [{ url: faviconHref }],
      apple: [{ url: faviconHref }],
    },
    ...(keywords.length > 0 ? { keywords } : {}),
    alternates: {
      canonical,
      types: {
        "application/rss+xml": `${baseUrl}/rss.xml`,
        // llms.txt convention: a plain-text site summary for AI crawlers.
        "text/plain": `${baseUrl}/llms.txt`,
      },
    },
    robots: {
      // noindex keeps a page out of results; its links should still pass to the rest of the site.
      index: !noIndex,
      follow: true,
      googleBot: {
        index: !noIndex,
        follow: true,
        "max-snippet": -1,
        "max-image-preview": "large",
        "max-video-preview": -1,
      },
    },
    openGraph: {
      type: ogType,
      url: canonical,
      title: fullTitle,
      description: resolvedDescription,
      siteName: brandName,
      images: ogImageUrl
        ? [
            {
              url: ogImageUrl,
              width: 1200,
              height: 630,
              alt: resolvedTitle,
            },
          ]
        : undefined,
      ...(ogType === "article" && publishedTime ? { publishedTime } : {}),
      ...(ogType === "article" && modifiedTime ? { modifiedTime } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: resolvedDescription,
      images: ogImageUrl ? [ogImageUrl] : undefined,
    },
  };
}
