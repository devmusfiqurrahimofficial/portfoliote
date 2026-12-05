import { SignJWT, jwtVerify } from "jose";
import type { JwtUserPayload, UserRole } from "@/types";

export const ACCESS_COOKIE_NAME = "agency_access_token";
export const REFRESH_COOKIE_NAME = "agency_refresh_token";

export const ACCESS_TTL_SECONDS = 15 * 60; // 15 minutes
export const REFRESH_TTL_SECONDS = 7 * 24 * 60 * 60; // 7 days

export interface RefreshTokenPayload {
  sub: string;
  uid: string;
  tokenId: string;
}

function getAccessSecret(): Uint8Array {
  const secret = process.env.JWT_ACCESS_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error("JWT_ACCESS_SECRET must be configured (minimum 16 characters).");
  }
  return new TextEncoder().encode(secret);
}

function getRefreshSecret(): Uint8Array {
  const secret = process.env.JWT_REFRESH_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error("JWT_REFRESH_SECRET must be configured (minimum 16 characters).");
  }
  return new TextEncoder().encode(secret);
}

export async function signAccessToken(payload: JwtUserPayload): Promise<string> {
  return new SignJWT({
    uid: payload.uid,
    email: payload.email,
    role: payload.role,
    name: payload.name ?? "",
  })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(`${ACCESS_TTL_SECONDS}s`)
    .sign(getAccessSecret());
}

export async function verifyAccessToken(token: string): Promise<JwtUserPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getAccessSecret(), {
      algorithms: ["HS256"],
    });
    if (
      typeof payload.sub !== "string" ||
      typeof payload.uid !== "string" ||
      typeof payload.email !== "string" ||
      (payload.role !== "admin" && payload.role !== "client")
    ) {
      return null;
    }
    return {
      sub: payload.sub,
      uid: payload.uid,
      email: payload.email,
      role: payload.role as UserRole,
      name: typeof payload.name === "string" ? payload.name : undefined,
    };
  } catch {
    return null;
  }
}

export async function signRefreshToken(payload: RefreshTokenPayload): Promise<string> {
  return new SignJWT({
    uid: payload.uid,
    tokenId: payload.tokenId,
  })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(`${REFRESH_TTL_SECONDS}s`)
    .sign(getRefreshSecret());
}

export async function verifyRefreshToken(token: string): Promise<RefreshTokenPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getRefreshSecret(), {
      algorithms: ["HS256"],
    });
    if (
      typeof payload.sub !== "string" ||
      typeof payload.uid !== "string" ||
      typeof payload.tokenId !== "string"
    ) {
      return null;
    }
    return {
      sub: payload.sub,
      uid: payload.uid,
      tokenId: payload.tokenId,
    };
  } catch {
    return null;
  }
}

export function getCookieOptions(maxAgeSeconds: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict" as const,
    path: "/",
    maxAge: maxAgeSeconds,
  };
}
