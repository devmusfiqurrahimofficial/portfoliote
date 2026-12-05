import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/env";

const ALLOWED_BOTS = [
  "Googlebot",
  "Bingbot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "GPTBot",
  "PerplexityBot",
  "ClaudeBot",
  "Applebot",
  "*",
];

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();

  return {
    rules: ALLOWED_BOTS.map((userAgent) => ({
      userAgent,
      allow: ["/", "/llms.txt", "/llms-full.txt"],
      disallow: ["/admin", "/admin/", "/api", "/api/", "/login"],
    })),
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
