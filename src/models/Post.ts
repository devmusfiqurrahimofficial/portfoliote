import { deleteModel, Schema, model, models, type Model } from "mongoose";
import { SeoSubSchema } from "@/models/schemas/seo.schema";
import type { SeoMetaData } from "@/types";

export interface IPost {
  _id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  coverImage: string;
  coverImageAlt: string;
  category: string;
  tags: string[];
  authorName: string;
  authorRole: string;
  readingTimeMinutes: number;
  views: number;
  isFeatured: boolean;
  isPublished: boolean;
  publishedAt?: Date;
  seo: SeoMetaData;
  createdAt: Date;
  updatedAt: Date;
}

const PostSchema = new Schema<IPost>(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    title: { type: String, required: true, trim: true },
    excerpt: { type: String, default: "", trim: true },
    content: { type: String, required: true },
    coverImage: { type: String, default: "", trim: true },
    coverImageAlt: { type: String, default: "", trim: true },
    category: { type: String, default: "Engineering", trim: true },
    tags: { type: [String], default: [] },
    authorName: { type: String, default: "Towhidul Islam", trim: true },
    authorRole: { type: String, default: "Principal Full-Stack Engineer", trim: true },
    readingTimeMinutes: { type: Number, default: 5, min: 1 },
    views: { type: Number, default: 0, min: 0 },
    isFeatured: { type: Boolean, default: false },
    isPublished: { type: Boolean, default: true },
    publishedAt: { type: Date },
    seo: { type: SeoSubSchema, default: () => ({}) },
  },
  { timestamps: true }
);

PostSchema.index({ isPublished: 1, publishedAt: -1 });
PostSchema.index({ isPublished: 1, isFeatured: -1, publishedAt: -1 });
PostSchema.index({ isPublished: 1, tags: 1, publishedAt: -1 });
PostSchema.index({ isPublished: 1, category: 1, publishedAt: -1 });
PostSchema.index({ title: "text", excerpt: "text", content: "text", tags: "text" });

if (models.Post && !models.Post.schema.path("isFeatured")) {
  try {
    deleteModel("Post");
  } catch {
    delete models.Post;
  }
}

export const PostModel: Model<IPost> =
  (models.Post as Model<IPost> | undefined) || model<IPost>("Post", PostSchema);
