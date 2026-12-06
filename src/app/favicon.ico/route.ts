import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { getMediaAssetById } from "@/lib/db/media";
import { getCachedSiteSettings } from "@/services/public-data.service";

export async function GET() {
  const settings = await getCachedSiteSettings();
  const faviconUrl = settings.faviconUrl?.trim() || "";

  if (faviconUrl.startsWith("/api/media/")) {
    const mediaId = faviconUrl.slice("/api/media/".length).split("?")[0] ?? "";
    const asset = await getMediaAssetById(mediaId);
    if (asset) {
      return new NextResponse(Buffer.from(asset.bytes), {
        status: 200,
        headers: {
          "Content-Type": asset.mimeType,
          "Content-Length": String(asset.bytes.byteLength),
          "X-Content-Type-Options": "nosniff",
          "Cache-Control": "public, max-age=300, stale-while-revalidate=3600",
        },
      });
    }
  }

  try {
    const fallbackPath = path.join(process.cwd(), "public", "default-favicon.ico");
    const buf = await readFile(fallbackPath);
    return new NextResponse(buf, {
      status: 200,
      headers: {
        "Content-Type": "image/x-icon",
        "Content-Length": String(buf.byteLength),
        "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
      },
    });
  } catch {
    return new NextResponse(null, { status: 404 });
  }
}
