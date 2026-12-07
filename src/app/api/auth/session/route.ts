import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { dbConnect } from "@/lib/db/connect";
import { UserModel } from "@/models";
import { verifyFirebaseIdToken, type VerifiedFirebaseUser } from "@/lib/auth/firebase-admin";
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

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, error: { code: "VALIDATION_ERROR", message: "Malformed JSON payload." } },
      { status: 400 }
    );
  }

  const parsed = SessionExchangeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: { code: "VALIDATION_ERROR", message: "Valid Firebase idToken is required." } },
      { status: 400 }
    );
  }

  let fbUser: VerifiedFirebaseUser;
  try {
    fbUser = await verifyFirebaseIdToken(parsed.data.idToken);
  } catch (error: unknown) {
    console.error("[auth/session] Firebase token verification failed:", error);
    return NextResponse.json(
      { success: false, error: { code: "UNAUTHORIZED", message: "Firebase token verification failed." } },
      { status: 401 }
    );
  }

  try {
    await dbConnect();
  } catch (error: unknown) {
    console.error("[auth/session] Database connection failed:", error);
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "DATABASE_UNAVAILABLE",
          message:
            "Database connection unavailable. Please verify your MongoDB Atlas IP whitelist and MONGODB_URI.",
        },
      },
      { status: 503 }
    );
  }

  try {
    const seedAdminEmail = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
    // An unverified email must never claim an existing account or the seed admin role.
    const defaultRole: UserRole =
      fbUser.emailVerified && seedAdminEmail && fbUser.email === seedAdminEmail ? "admin" : "client";

    let user = await UserModel.findOne({ firebaseUid: fbUser.uid }).select(
      "_id firebaseUid email name avatar role isActive"
    );

    if (!user && !fbUser.emailVerified) {
      return NextResponse.json(
        { success: false, error: { code: "FORBIDDEN", message: "Please verify your email address before signing in." } },
        { status: 403 }
      );
    }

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
    console.error("[auth/session] internal error:", error);
    return NextResponse.json(
      { success: false, error: { code: "INTERNAL_ERROR", message: "Unable to complete login session." } },
      { status: 500 }
    );
  }
}
