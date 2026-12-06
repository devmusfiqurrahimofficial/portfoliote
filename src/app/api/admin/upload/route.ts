import {
  jsonOk,
  requireAdminApi,
  ValidationError,
  withApiHandler,
} from "@/lib/api/handler";
import { dbConnect } from "@/lib/db/connect";
import { MediaAssetModel } from "@/models";

const MAX_UPLOAD_BYTES = 8 * 1024 * 1024; // 8 MB

function detectImageMimeType(buf: Buffer): string | null {
  if (buf.length < 12) return null;

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return "image/png";
  }

  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return "image/jpeg";
  }

  // GIF: "GIF87a" or "GIF89a"
  const head6 = buf.subarray(0, 6).toString("ascii");
  if (head6 === "GIF87a" || head6 === "GIF89a") {
    return "image/gif";
  }

  // WebP: "RIFF"...."WEBP"
  if (
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "image/webp";
  }

  // AVIF: ...."ftypavif", "ftypavis", or "ftypmif1"
  if (buf.subarray(4, 8).toString("ascii") === "ftyp") {
    const brand = buf.subarray(8, 12).toString("ascii");
    if (brand === "avif" || brand === "avis" || brand === "mif1") {
      return "image/avif";
    }
  }

  // ICO: 00 00 01 00
  if (buf[0] === 0x00 && buf[1] === 0x00 && buf[2] === 0x01 && buf[3] === 0x00) {
    return "image/x-icon";
  }

  return null;
}

function detectAllowedMimeType(buf: Buffer, allowDocument: boolean): string | null {
  if (allowDocument && buf.length >= 5 && buf.subarray(0, 5).toString("ascii") === "%PDF-") {
    return "application/pdf";
  }
  return detectImageMimeType(buf);
}

export const POST = withApiHandler(async (request) => {
  const admin = await requireAdminApi(request);

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    throw new ValidationError("Expected multipart/form-data request.");
  }

  const rawFile = formData.get("file");
  if (!(rawFile instanceof Blob) || typeof rawFile.arrayBuffer !== "function") {
    throw new ValidationError("Please select an image file to upload.");
  }

  if (rawFile.size === 0) {
    throw new ValidationError("Uploaded file is empty.");
  }

  if (rawFile.size > MAX_UPLOAD_BYTES) {
    throw new ValidationError("Image must be 8 MB or smaller.");
  }

  const allowDocument = formData.get("kind") === "document";
  const arrayBuffer = await rawFile.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const detectedMime = detectAllowedMimeType(buffer, allowDocument);

  if (!detectedMime) {
    throw new ValidationError(
      allowDocument
        ? "Unsupported file format. Please upload a PDF, PNG, JPG, WebP, AVIF, GIF, or ICO file."
        : "Unsupported file format. Please import a PNG, JPG, WebP, AVIF, GIF, or ICO image."
    );
  }

  const rawName = "name" in rawFile && typeof rawFile.name === "string" ? rawFile.name : "image";
  const safeFilename = rawName.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 120) || "image";

  await dbConnect();
  const created = await MediaAssetModel.create({
    filename: safeFilename,
    mimeType: detectedMime,
    size: buffer.length,
    data: buffer,
    uploadedBy: admin.email,
  });

  const id = String(created._id);
  return jsonOk(
    {
      id,
      url: `/api/media/${id}`,
      filename: created.filename,
      mimeType: created.mimeType,
      size: created.size,
    },
    { status: 201 }
  );
});
