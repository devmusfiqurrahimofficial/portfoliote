import { NextResponse, type NextRequest } from "next/server";
import { dbConnect } from "@/lib/db/connect";
import { UserModel } from "@/models";
import { ACCESS_COOKIE_NAME, verifyAccessToken } from "@/lib/auth/jwt";

export async function GET(request: NextRequest) {
  const token = request.cookies.get(ACCESS_COOKIE_NAME)?.value;
  if (!token) {
    return NextResponse.json(
      { success: false, error: { code: "UNAUTHORIZED", message: "Not authenticated." } },
      { status: 401 }
    );
  }

  const payload = await verifyAccessToken(token);
  if (!payload) {
    return NextResponse.json(
      { success: false, error: { code: "UNAUTHORIZED", message: "Invalid or expired token." } },
      { status: 401 }
    );
  }

  try {
    await dbConnect();
    const user = await UserModel.findById(payload.sub)
      .select("_id email name avatar role isActive lastLoginAt")
      .lean();

    if (!user || !user.isActive) {
      return NextResponse.json(
        { success: false, error: { code: "FORBIDDEN", message: "User inactive or missing." } },
        { status: 403 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        id: String(user._id),
        email: user.email,
        name: user.name,
        avatar: user.avatar,
        role: user.role,
        lastLoginAt: user.lastLoginAt ?? null,
      },
    });
  } catch (error: unknown) {
    console.error("[auth/me] error:", error);
    return NextResponse.json(
      { success: false, error: { code: "INTERNAL_ERROR", message: "Failed to load user profile." } },
      { status: 500 }
    );
  }
}
