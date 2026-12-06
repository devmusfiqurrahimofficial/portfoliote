import { Types } from "mongoose";
import { NextResponse, type NextRequest } from "next/server";
import { getMediaAssetById } from "@/lib/db/media";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid media ID" }, { status: 400 });
  }

  const asset = await getMediaAssetById(id);
  if (!asset) {
    return NextResponse.json({ error: "Media not found" }, { status: 404 });
  }

  const headers: Record<string, string> = {
    "Content-Type": asset.mimeType,
    "Content-Length": String(asset.bytes.byteLength),
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": "public, max-age=31536000, immutable",
  };
  if (asset.mimeType === "application/pdf") {
    const safeName = asset.filename.replace(/[^a-zA-Z0-9._-]/g, "_") || "resume.pdf";
    headers["Content-Disposition"] = `inline; filename="${safeName}"`;
  }

  return new NextResponse(Buffer.from(asset.bytes), {
    status: 200,
    headers,
  });
}
