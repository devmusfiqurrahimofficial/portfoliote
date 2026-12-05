import { Schema, model, models, type Model } from "mongoose";
import { SeoSubSchema } from "@/models/schemas/seo.schema";
import type { SeoMetaData } from "@/types";

export interface CourseModule {
  title: string;
  duration: string;
  lessons: string[];
}

export interface ICourse {
  _id: string;
  slug: string;
  title: string;
  type: "tutorial" | "course" | "live";
  level: "Beginner" | "Intermediate" | "Advanced";
  duration: string;
  thumbnail: string;
  summary: string;
  price: number;
  currency: string;
  isFree: boolean;
  enrollUrl: string;
  modules: CourseModule[];
  isPublished: boolean;
  sortOrder: number;
  seo: SeoMetaData;
  createdAt: Date;
  updatedAt: Date;
}

const CourseModuleSchema = new Schema<CourseModule>(
  {
    title: { type: String, required: true, trim: true },
    duration: { type: String, default: "", trim: true },
    lessons: { type: [String], default: [] },
  },
  { _id: false }
);

const CourseSchema = new Schema<ICourse>(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    title: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ["tutorial", "course", "live"],
      default: "course",
      required: true,
    },
    level: {
      type: String,
      enum: ["Beginner", "Intermediate", "Advanced"],
      default: "Intermediate",
    },
    duration: { type: String, default: "4 Hours", trim: true },
    thumbnail: { type: String, default: "", trim: true },
    summary: { type: String, default: "", trim: true },
    price: { type: Number, default: 0, min: 0 },
    currency: { type: String, default: "USD", trim: true, uppercase: true },
    isFree: { type: Boolean, default: false },
    enrollUrl: { type: String, default: "", trim: true },
    modules: { type: [CourseModuleSchema], default: [] },
    isPublished: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
    seo: { type: SeoSubSchema, default: () => ({}) },
  },
  { timestamps: true }
);

CourseSchema.index({ isPublished: 1, type: 1, sortOrder: 1 });
CourseSchema.index({ isPublished: 1, isFree: 1, sortOrder: 1 });

export const CourseModel: Model<ICourse> =
  (models.Course as Model<ICourse> | undefined) ||
  model<ICourse>("Course", CourseSchema);
