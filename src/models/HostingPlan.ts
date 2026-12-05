import { Schema, model, models, type Model } from "mongoose";
import { SeoSubSchema } from "@/models/schemas/seo.schema";
import type { SeoMetaData } from "@/types";

export interface HostingSpecs {
  cpu: string;
  ram: string;
  disk: string;
  bandwidth: string;
  sitesAllowed: string;
  ssl: string;
  backups: string;
}

export interface IHostingPlan {
  _id: string;
  slug: string;
  name: string;
  tagline: string;
  tier: string;
  specs: HostingSpecs;
  priceYearly: number;
  currency: string;
  features: string[];
  isPopular: boolean;
  isPublished: boolean;
  sortOrder: number;
  seo: SeoMetaData;
  createdAt: Date;
  updatedAt: Date;
}

const HostingSpecsSchema = new Schema<HostingSpecs>(
  {
    cpu: { type: String, required: true, trim: true },
    ram: { type: String, required: true, trim: true },
    disk: { type: String, required: true, trim: true },
    bandwidth: { type: String, required: true, trim: true },
    sitesAllowed: { type: String, default: "1 Website", trim: true },
    ssl: { type: String, default: "Free Wildcard SSL", trim: true },
    backups: { type: String, default: "Daily Automated", trim: true },
  },
  { _id: false }
);

const HostingPlanSchema = new Schema<IHostingPlan>(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    name: { type: String, required: true, trim: true },
    tagline: { type: String, default: "", trim: true },
    tier: { type: String, default: "Standard", trim: true },
    specs: { type: HostingSpecsSchema, required: true },
    priceYearly: { type: Number, required: true, min: 0 },
    currency: { type: String, default: "USD", trim: true, uppercase: true },
    features: { type: [String], default: [] },
    isPopular: { type: Boolean, default: false },
    isPublished: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
    seo: { type: SeoSubSchema, default: () => ({}) },
  },
  { timestamps: true }
);

HostingPlanSchema.index({ isPublished: 1, sortOrder: 1 });

export const HostingPlanModel: Model<IHostingPlan> =
  (models.HostingPlan as Model<IHostingPlan> | undefined) ||
  model<IHostingPlan>("HostingPlan", HostingPlanSchema);
