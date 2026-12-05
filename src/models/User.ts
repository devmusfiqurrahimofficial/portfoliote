import { Schema, model, models, type Model } from "mongoose";
import type { UserRole } from "@/types";

export interface IUser {
  _id: string;
  firebaseUid: string;
  email: string;
  name: string;
  avatar: string;
  role: UserRole;
  isActive: boolean;
  refreshTokenHash: string;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    firebaseUid: { type: String, required: true, unique: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, default: "", trim: true },
    avatar: { type: String, default: "", trim: true },
    role: { type: String, enum: ["admin", "client"], default: "client", required: true },
    isActive: { type: Boolean, default: true },
    refreshTokenHash: { type: String, default: "", select: false },
    lastLoginAt: { type: Date },
  },
  { timestamps: true }
);

UserSchema.index({ role: 1, isActive: 1 });

export const UserModel: Model<IUser> =
  (models.User as Model<IUser> | undefined) || model<IUser>("User", UserSchema);
