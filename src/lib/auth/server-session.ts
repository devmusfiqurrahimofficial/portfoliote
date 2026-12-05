import { createHash, randomUUID, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  ACCESS_COOKIE_NAME,
  ACCESS_TTL_SECONDS,
  getCookieOptions,
  REFRESH_COOKIE_NAME,
  REFRESH_TTL_SECONDS,
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
} from "@/lib/auth/jwt";
import type { JwtUserPayload } from "@/types";

export function hashRefreshToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function verifyRefreshTokenHash(rawToken: string, storedHash: string): boolean {
  if (!storedHash) return false;
  const computed = Buffer.from(hashRefreshToken(rawToken), "hex");
  const expected = Buffer.from(storedHash, "hex");
  if (computed.length !== expected.length) return false;
  return timingSafeEqual(computed, expected);
}

export async function getServerSession(): Promise<JwtUserPayload | null> {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get(ACCESS_COOKIE_NAME)?.value;
  if (!accessToken) {
    return null;
  }
  return verifyAccessToken(accessToken);
}

export async function issueSessionTokens(user: JwtUserPayload): Promise<{
  accessToken: string;
  refreshToken: string;
  refreshTokenHash: string;
}> {
  const tokenId = randomUUID();
  const [accessToken, refreshToken] = await Promise.all([
    signAccessToken(user),
    signRefreshToken({ sub: user.sub, uid: user.uid, tokenId }),
  ]);
  return {
    accessToken,
    refreshToken,
    refreshTokenHash: hashRefreshToken(refreshToken),
  };
}

export function attachSessionCookies(
  response: NextResponse,
  accessToken: string,
  refreshToken: string
): NextResponse {
  response.cookies.set(ACCESS_COOKIE_NAME, accessToken, getCookieOptions(ACCESS_TTL_SECONDS));
  response.cookies.set(REFRESH_COOKIE_NAME, refreshToken, getCookieOptions(REFRESH_TTL_SECONDS));
  return response;
}

export function clearSessionCookies(response: NextResponse): NextResponse {
  response.cookies.set(ACCESS_COOKIE_NAME, "", getCookieOptions(0));
  response.cookies.set(REFRESH_COOKIE_NAME, "", getCookieOptions(0));
  return response;
}
