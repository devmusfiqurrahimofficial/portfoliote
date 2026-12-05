import { NextResponse } from "next/server";
import { getSiteUrl } from "@/lib/env";
import { getCachedDiscoveryBundle } from "@/services/discovery.service";

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const { settings, posts } = await getCachedDiscoveryBundle();
  const baseUrl = settings.geoSeo.siteUrl || getSiteUrl();

  const itemsXml = posts
    .filter((post) => !post.seo?.noIndex)
    .map((post) => {
      const link = `${baseUrl}/posts/${post.slug}`;
      const pubDate = new Date(post.publishedAt ?? post.updatedAt ?? new Date()).toUTCString();
      return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="true">${escapeXml(link)}</guid>
      <description>${escapeXml(post.seo?.tldrSummary || post.excerpt || "")}</description>
      <pubDate>${pubDate}</pubDate>
      <category>${escapeXml(post.category)}</category>
    </item>`;
    })
    .join("\n");

  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(settings.brandName)} — Engineering &amp; SEO Insights</title>
    <link>${escapeXml(baseUrl)}/posts</link>
    <description>${escapeXml(settings.geoSeo.description || settings.tagline)}</description>
    <language>en-us</language>
    <atom:link href="${escapeXml(baseUrl)}/rss.xml" rel="self" type="application/rss+xml" />
${itemsXml}
  </channel>
</rss>`;

  return new NextResponse(rss, {
    status: 200,
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
