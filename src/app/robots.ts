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
  "Applebot-Extended",
  "YandexBot",
  "DuckDuckBot",
  "Google-Extended",
  "CCBot",
  "*",
];

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();

  return {
    rules: ALLOWED_BOTS.map((userAgent) => ({
      userAgent,
      // /api/media/ serves public images (OG, favicon, logo, covers); the more specific Allow beats Disallow /api/.
      allow: ["/", "/llms.txt", "/llms-full.txt", "/api/media/"],
      disallow: ["/admin", "/admin/", "/api", "/api/", "/login"],
    })),
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
