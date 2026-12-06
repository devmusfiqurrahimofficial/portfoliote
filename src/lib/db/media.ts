import { Types } from "mongoose";
import { tryDbConnectForRead } from "@/lib/db/connect";
import { MediaAssetModel } from "@/models";

interface BsonBinaryLike {
  buffer?: Uint8Array;
  position?: number;
}

export function extractMediaBytes(raw: unknown): Uint8Array | null {
  if (!raw) return null;
  if (Buffer.isBuffer(raw)) {
    return new Uint8Array(raw);
  }
  if (raw instanceof Uint8Array) {
    return raw;
  }
  if (typeof raw === "object" && "buffer" in raw) {
    const bin = raw as BsonBinaryLike;
    if (bin.buffer instanceof Uint8Array) {
      const end = typeof bin.position === "number" ? bin.position : bin.buffer.byteLength;
      return new Uint8Array(bin.buffer.subarray(0, end));
    }
  }
  return null;
}

export async function getMediaAssetById(
  id: string
): Promise<{ filename: string; mimeType: string; bytes: Uint8Array } | null> {
  if (!Types.ObjectId.isValid(id)) {
    return null;
  }
  if (!(await tryDbConnectForRead())) {
    return null;
  }

  const asset = await MediaAssetModel.findById(id)
    .select("filename mimeType data")
    .lean();

  if (!asset) {
    return null;
  }

  const bytes = extractMediaBytes(asset.data);
  if (!bytes || bytes.byteLength === 0) {
    return null;
  }

  return {
    filename: asset.filename || "file",
    mimeType: asset.mimeType,
    bytes,
  };
}
