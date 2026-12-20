import { Schema, model, models, type Model } from "mongoose";
import { SeoSubSchema } from "@/models/schemas/seo.schema";
import type { SeoMetaData } from "@/types";

export interface IProject {
  _id: string;
  slug: string;
  title: string;
  category: string;
  clientName: string;
  liveUrl: string;
  repoUrl: string;
  thumbnail: string;
  thumbnailAlt: string;
  gallery: string[];
  summary: string;
  challenge: string;
  solution: string;
  impactMetrics: string[];
  techStack: string[];
  isFeatured: boolean;
  isPublished: boolean;
  sortOrder: number;
  seo: SeoMetaData;
  createdAt: Date;
  updatedAt: Date;
}

const ProjectSchema = new Schema<IProject>(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    title: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    clientName: { type: String, default: "", trim: true },
    liveUrl: { type: String, default: "", trim: true },
    repoUrl: { type: String, default: "", trim: true },
    thumbnail: { type: String, default: "", trim: true },
    thumbnailAlt: { type: String, default: "", trim: true },
    gallery: { type: [String], default: [] },
    summary: { type: String, default: "", trim: true },
    challenge: { type: String, default: "", trim: true },
    solution: { type: String, default: "", trim: true },
    impactMetrics: { type: [String], default: [] },
    techStack: { type: [String], default: [] },
    isFeatured: { type: Boolean, default: false },
    isPublished: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
    seo: { type: SeoSubSchema, default: () => ({}) },
  },
  { timestamps: true }
);

ProjectSchema.index({ isPublished: 1, category: 1, sortOrder: 1 });
ProjectSchema.index({ isPublished: 1, isFeatured: 1, sortOrder: 1 });
ProjectSchema.index({ title: "text", summary: "text", category: "text", techStack: "text" });

export const ProjectModel: Model<IProject> =
  (models.Project as Model<IProject> | undefined) ||
  model<IProject>("Project", ProjectSchema);
