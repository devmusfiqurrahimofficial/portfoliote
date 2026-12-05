import { Schema, model, models, type Model } from "mongoose";
import { SeoSubSchema } from "@/models/schemas/seo.schema";
import type { SeoMetaData } from "@/types";

export interface ServiceProcessStep {
  title: string;
  description: string;
}

export interface IService {
  _id: string;
  slug: string;
  title: string;
  tagline: string;
  icon: string;
  price: number;
  currency: string;
  summary: string;
  deliverables: string[];
  processSteps: ServiceProcessStep[];
  isFeatured: boolean;
  isPublished: boolean;
  sortOrder: number;
  seo: SeoMetaData;
  createdAt: Date;
  updatedAt: Date;
}

const ServiceProcessStepSchema = new Schema<ServiceProcessStep>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const ServiceSchema = new Schema<IService>(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    title: { type: String, required: true, trim: true },
    tagline: { type: String, default: "", trim: true },
    icon: { type: String, default: "Code2", trim: true },
    price: { type: Number, required: true, min: 0 },
    currency: { type: String, default: "USD", trim: true, uppercase: true },
    summary: { type: String, required: true, trim: true },
    deliverables: { type: [String], default: [] },
    processSteps: { type: [ServiceProcessStepSchema], default: [] },
    isFeatured: { type: Boolean, default: false },
    isPublished: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
    seo: { type: SeoSubSchema, default: () => ({}) },
  },
  { timestamps: true }
);

ServiceSchema.index({ isPublished: 1, isFeatured: 1, sortOrder: 1 });

export const ServiceModel: Model<IService> =
  (models.Service as Model<IService> | undefined) ||
  model<IService>("Service", ServiceSchema);
