import { NextResponse, type NextRequest } from "next/server";
import { dbConnect, isDatabaseConfigured } from "@/lib/db/connect";
import { UserModel } from "@/models";
import { ACCESS_COOKIE_NAME, REFRESH_COOKIE_NAME, verifyAccessToken, verifyRefreshToken } from "@/lib/auth/jwt";
import { clearSessionCookies } from "@/lib/auth/server-session";

export async function POST(request: NextRequest) {
  try {
    const access = request.cookies.get(ACCESS_COOKIE_NAME)?.value;
    const refresh = request.cookies.get(REFRESH_COOKIE_NAME)?.value;

    const payload =
      (access ? await verifyAccessToken(access) : null) ??
      (refresh ? await verifyRefreshToken(refresh) : null);

    if (payload && isDatabaseConfigured()) {
      await dbConnect();
      await UserModel.updateOne({ _id: payload.sub }, { $set: { refreshTokenHash: "" } });
    }
  } catch (error: unknown) {
    console.error("[auth/logout] non-fatal DB revoke error:", error);
  }

  const response = NextResponse.json({ success: true, data: { loggedOut: true } });
  return clearSessionCookies(response);
}
