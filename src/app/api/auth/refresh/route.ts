import { NextResponse, type NextRequest } from "next/server";
import { dbConnect } from "@/lib/db/connect";
import { UserModel } from "@/models";
import { REFRESH_COOKIE_NAME, verifyRefreshToken } from "@/lib/auth/jwt";
import {
  attachSessionCookies,
  clearSessionCookies,
  issueSessionTokens,
  verifyRefreshTokenHash,
} from "@/lib/auth/server-session";
import { checkRateLimit } from "@/lib/api/rate-limit";

export async function POST(request: NextRequest) {
  const rl = checkRateLimit(request, "auth:refresh", 30, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { success: false, error: { code: "RATE_LIMITED", message: "Too many refresh requests." } },
      { status: 429 }
    );
  }

  const rawRefresh = request.cookies.get(REFRESH_COOKIE_NAME)?.value;
  if (!rawRefresh) {
    return NextResponse.json(
      { success: false, error: { code: "UNAUTHORIZED", message: "Refresh token missing." } },
      { status: 401 }
    );
  }

  const decoded = await verifyRefreshToken(rawRefresh);
  if (!decoded) {
    const res = NextResponse.json(
      { success: false, error: { code: "UNAUTHORIZED", message: "Invalid or expired refresh token." } },
      { status: 401 }
    );
    return clearSessionCookies(res);
  }

  try {
    await dbConnect();
    const user = await UserModel.findById(decoded.sub).select(
      "+refreshTokenHash firebaseUid email name avatar role isActive"
    );

    if (!user || !user.isActive || !verifyRefreshTokenHash(rawRefresh, user.refreshTokenHash)) {
      const res = NextResponse.json(
        { success: false, error: { code: "UNAUTHORIZED", message: "Refresh session revoked." } },
        { status: 401 }
      );
      return clearSessionCookies(res);
    }

    const { accessToken, refreshToken, refreshTokenHash } = await issueSessionTokens({
      sub: String(user._id),
      uid: user.firebaseUid,
      email: user.email,
      role: user.role,
      name: user.name,
    });

    user.refreshTokenHash = refreshTokenHash;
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
    console.error("[auth/refresh] error:", error);
    return NextResponse.json(
      { success: false, error: { code: "INTERNAL_ERROR", message: "Unable to refresh session." } },
      { status: 500 }
    );
  }
}
