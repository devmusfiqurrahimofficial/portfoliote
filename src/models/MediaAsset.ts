import { Schema, model, models, type Model } from "mongoose";

export interface IMediaAsset {
  _id: string;
  filename: string;
  mimeType: string;
  size: number;
  data: Buffer;
  uploadedBy: string;
  createdAt: Date;
  updatedAt: Date;
}

const MediaAssetSchema = new Schema<IMediaAsset>(
  {
    filename: { type: String, required: true, trim: true, maxlength: 200 },
    mimeType: { type: String, required: true, trim: true, maxlength: 80 },
    size: { type: Number, required: true, min: 1 },
    data: { type: Buffer, required: true },
    uploadedBy: { type: String, default: "", trim: true },
  },
  { timestamps: true }
);

export const MediaAssetModel: Model<IMediaAsset> =
  (models.MediaAsset as Model<IMediaAsset> | undefined) ||
  model<IMediaAsset>("MediaAsset", MediaAssetSchema);
