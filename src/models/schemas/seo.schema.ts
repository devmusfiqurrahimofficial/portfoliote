import { Schema } from "mongoose";
import type { SeoMetaData, SeoFaqItem } from "@/types";

const SeoFaqSchema = new Schema<SeoFaqItem>(
  {
    question: { type: String, required: true, trim: true, maxlength: 240 },
    answer: { type: String, required: true, trim: true, maxlength: 2000 },
  },
  { _id: false }
);

export const SeoSubSchema = new Schema<SeoMetaData>(
  {
    metaTitle: { type: String, default: "", trim: true, maxlength: 70 },
    metaDescription: { type: String, default: "", trim: true, maxlength: 165 },
    focusKeyword: { type: String, default: "", trim: true, maxlength: 100 },
    secondaryKeywords: { type: [String], default: [] },
    canonicalUrl: { type: String, default: "", trim: true, maxlength: 500 },
    ogImage: { type: String, default: "", trim: true, maxlength: 500 },
    noIndex: { type: Boolean, default: false },
    tldrSummary: { type: String, default: "", trim: true, maxlength: 600 },
    faqs: { type: [SeoFaqSchema], default: [] },
  },
  { _id: false }
);
