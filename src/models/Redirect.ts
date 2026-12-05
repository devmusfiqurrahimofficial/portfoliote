import { Schema, model, models, type Model } from "mongoose";

export interface IRedirect {
  _id: string;
  fromPath: string;
  toPath: string;
  statusCode: 301 | 302;
  isActive: boolean;
  hits: number;
  createdAt: Date;
  updatedAt: Date;
}

const RedirectSchema = new Schema<IRedirect>(
  {
    fromPath: { type: String, required: true, unique: true, trim: true },
    toPath: { type: String, required: true, trim: true },
    statusCode: { type: Number, enum: [301, 302], default: 301, required: true },
    isActive: { type: Boolean, default: true },
    hits: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

RedirectSchema.index({ isActive: 1, fromPath: 1 });

export const RedirectModel: Model<IRedirect> =
  (models.Redirect as Model<IRedirect> | undefined) ||
  model<IRedirect>("Redirect", RedirectSchema);
