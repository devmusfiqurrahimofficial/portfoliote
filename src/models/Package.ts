import { Schema, model, models, type Model } from "mongoose";
import { SeoSubSchema } from "@/models/schemas/seo.schema";
import type { SeoMetaData } from "@/types";

export interface IPackage {
  _id: string;
  slug: string;
  category: string;
  title: string;
  subtitle: string;
  price: number;
  currency: string;
  billingCycle: "one-time" | "monthly" | "project";
  deliveryDays: number;
  features: string[];
  isPopular: boolean;
  isPublished: boolean;
  sortOrder: number;
  seo: SeoMetaData;
  createdAt: Date;
  updatedAt: Date;
}

const PackageSchema = new Schema<IPackage>(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    category: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, default: "", trim: true },
    price: { type: Number, required: true, min: 0 },
    currency: { type: String, default: "USD", trim: true, uppercase: true },
    billingCycle: {
      type: String,
      enum: ["one-time", "monthly", "project"],
      default: "one-time",
    },
    deliveryDays: { type: Number, default: 14, min: 1 },
    features: { type: [String], default: [] },
    isPopular: { type: Boolean, default: false },
    isPublished: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
    seo: { type: SeoSubSchema, default: () => ({}) },
  },
  { timestamps: true }
);

PackageSchema.index({ isPublished: 1, category: 1, sortOrder: 1 });
PackageSchema.index({ isPublished: 1, isPopular: 1, sortOrder: 1 });

export const PackageModel: Model<IPackage> =
  (models.Package as Model<IPackage> | undefined) ||
  model<IPackage>("Package", PackageSchema);
