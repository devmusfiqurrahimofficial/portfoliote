import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { dbConnect } from "@/lib/db/connect";
import { UserModel } from "@/models";
import { verifyFirebaseIdToken } from "@/lib/auth/firebase-admin";
import { attachSessionCookies, issueSessionTokens } from "@/lib/auth/server-session";
import { checkRateLimit } from "@/lib/api/rate-limit";
import type { UserRole } from "@/types";

const SessionExchangeSchema = z.object({
  idToken: z.string().min(20, "Invalid Firebase ID token"),
});

export async function POST(request: NextRequest) {
  const rl = checkRateLimit(request, "auth:session", 20, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { success: false, error: { code: "RATE_LIMITED", message: "Too many login attempts. Try again shortly." } },
      { status: 429 }
    );
  }

  try {
    const body: unknown = await request.json();
    const parsed = SessionExchangeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: { code: "VALIDATION_ERROR", message: "Valid Firebase idToken is required." } },
        { status: 400 }
      );
    }

    const fbUser = await verifyFirebaseIdToken(parsed.data.idToken);
    await dbConnect();

    const seedAdminEmail = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
    const defaultRole: UserRole =
      seedAdminEmail && fbUser.email === seedAdminEmail ? "admin" : "client";

    let user = await UserModel.findOne({ firebaseUid: fbUser.uid }).select(
      "_id firebaseUid email name avatar role isActive"
    );

    if (!user) {
      // Check if an account was pre-created by email
      user = await UserModel.findOne({ email: fbUser.email }).select(
        "_id firebaseUid email name avatar role isActive"
      );
      if (user) {
        user.firebaseUid = fbUser.uid;
        user.name = user.name || fbUser.name;
        user.avatar = user.avatar || fbUser.avatar;
      } else {
        user = new UserModel({
          firebaseUid: fbUser.uid,
          email: fbUser.email,
          name: fbUser.name,
          avatar: fbUser.avatar,
          role: defaultRole,
          isActive: true,
        });
      }
    }

    if (!user.isActive) {
      return NextResponse.json(
        { success: false, error: { code: "FORBIDDEN", message: "Account is deactivated." } },
        { status: 403 }
      );
    }

    const jwtPayload = {
      sub: String(user._id),
      uid: user.firebaseUid,
      email: user.email,
      role: user.role,
      name: user.name,
    };

    const { accessToken, refreshToken, refreshTokenHash } = await issueSessionTokens(jwtPayload);
    user.refreshTokenHash = refreshTokenHash;
    user.lastLoginAt = new Date();
    if (!user.avatar && fbUser.avatar) user.avatar = fbUser.avatar;
    if (!user.name && fbUser.name) user.name = fbUser.name;
    await user.save();

    const response = NextResponse.json({
      success: true,
      data: {
        user: {
          id: String(user._id),
          email: user.email,
          name: user.name,
          avatar: user.avatar,
          role: user.role,
        },
      },
    });

    return attachSessionCookies(response, accessToken, refreshToken);
  } catch (error: unknown) {
    console.error("[auth/session] error:", error);
    return NextResponse.json(
      { success: false, error: { code: "UNAUTHORIZED", message: "Authentication verification failed." } },
      { status: 401 }
    );
  }
}
