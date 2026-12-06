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
  const fullTitle = resolvedTitle.includes(brandName)
    ? resolvedTitle
    : `${resolvedTitle} | ${brandName}`;

  const resolvedDescription =
    seo?.metaDescription?.trim() ||
    description?.trim() ||
    settings.geoSeo.description ||
    settings.tagline;

  const canonical = seo?.canonicalUrl?.trim()
    ? resolveAbsoluteUrl(baseUrl, seo.canonicalUrl.trim())
    : resolveAbsoluteUrl(baseUrl, path);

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

  const verificationOther: Record<string, string> = {};
  if (settings.geoSeo.bingSiteVerification) {
    verificationOther["msvalidate.01"] = settings.geoSeo.bingSiteVerification;
  }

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
      },
    },
    robots: {
      index: !noIndex,
      follow: !noIndex,
      googleBot: {
        index: !noIndex,
        follow: !noIndex,
        "max-snippet": -1,
        "max-image-preview": "large",
        "max-video-preview": -1,
      },
    },
    ...(settings.geoSeo.googleSiteVerification || settings.geoSeo.bingSiteVerification
      ? {
          verification: {
            ...(settings.geoSeo.googleSiteVerification
              ? { google: settings.geoSeo.googleSiteVerification }
              : {}),
            ...(Object.keys(verificationOther).length > 0 ? { other: verificationOther } : {}),
          },
        }
      : {}),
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
