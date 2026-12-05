import { Schema, model, models, type Model } from "mongoose";

export type InquiryType = "general" | "package" | "hosting" | "service" | "course" | "quote";
export type InquiryStatus = "new" | "in_progress" | "closed";

export interface IInquiry {
  _id: string;
  type: InquiryType;
  referenceId: string;
  referenceTitle: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  budget: string;
  message: string;
  status: InquiryStatus;
  notes: string;
  createdAt: Date;
  updatedAt: Date;
}

const InquirySchema = new Schema<IInquiry>(
  {
    type: {
      type: String,
      enum: ["general", "package", "hosting", "service", "course", "quote"],
      default: "general",
      required: true,
    },
    referenceId: { type: String, default: "", trim: true },
    referenceTitle: { type: String, default: "", trim: true },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, lowercase: true, trim: true, maxlength: 160 },
    phone: { type: String, default: "", trim: true, maxlength: 40 },
    company: { type: String, default: "", trim: true, maxlength: 120 },
    budget: { type: String, default: "", trim: true, maxlength: 80 },
    message: { type: String, required: true, trim: true, maxlength: 4000 },
    status: {
      type: String,
      enum: ["new", "in_progress", "closed"],
      default: "new",
      required: true,
    },
    notes: { type: String, default: "", trim: true, maxlength: 2000 },
  },
  { timestamps: true }
);

InquirySchema.index({ status: 1, createdAt: -1 });
InquirySchema.index({ type: 1, createdAt: -1 });

export const InquiryModel: Model<IInquiry> =
  (models.Inquiry as Model<IInquiry> | undefined) ||
  model<IInquiry>("Inquiry", InquirySchema);
