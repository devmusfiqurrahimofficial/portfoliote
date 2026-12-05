import { NextResponse, type NextRequest } from "next/server";
import { unstable_rethrow } from "next/navigation";
import type { ZodType } from "zod";
import { ACCESS_COOKIE_NAME, verifyAccessToken } from "@/lib/auth/jwt";
import { sanitizeNoSqlPayload } from "@/lib/utils";
import type { JwtUserPayload, PaginationMeta } from "@/types";

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: Record<string, string[]>;

  constructor(
    status: number,
    code: string,
    message: string,
    details?: Record<string, string[]>
  ) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export class ValidationError extends ApiError {
  constructor(message: string, details?: Record<string, string[]>) {
    super(400, "VALIDATION_ERROR", message, details);
  }
}

export class UnauthorizedError extends ApiError {
  constructor(message = "Authentication required.") {
    super(401, "UNAUTHORIZED", message);
  }
}

export class ForbiddenError extends ApiError {
  constructor(message = "Admin privileges required.") {
    super(403, "FORBIDDEN", message);
  }
}

export class NotFoundError extends ApiError {
  constructor(message = "Resource not found.") {
    super(404, "NOT_FOUND", message);
  }
}

export class ConflictError extends ApiError {
  constructor(message = "Resource already exists.") {
    super(409, "CONFLICT", message);
  }
}

export class RateLimitError extends ApiError {
  constructor(message = "Too many requests. Please try again later.") {
    super(429, "RATE_LIMITED", message);
  }
}

export function jsonOk<T>(
  data: T,
  options?: { status?: number; meta?: PaginationMeta; cacheControl?: string }
): NextResponse {
  const headers: Record<string, string> = {};
  if (options?.cacheControl) {
    headers["Cache-Control"] = options.cacheControl;
  }
  return NextResponse.json(
    {
      success: true,
      data,
      ...(options?.meta ? { meta: options.meta } : {}),
    },
    { status: options?.status ?? 200, headers }
  );
}

export async function parseValidatedBody<T>(
  request: NextRequest,
  schema: ZodType<T>
): Promise<T> {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    throw new ValidationError("Malformed JSON request body.");
  }

  const sanitized = sanitizeNoSqlPayload(raw);
  const parsed = schema.safeParse(sanitized);
  if (!parsed.success) {
    const details: Record<string, string[]> = {};
    for (const issue of parsed.error.issues) {
      const path = issue.path.join(".") || "root";
      if (!details[path]) details[path] = [];
      details[path].push(issue.message);
    }
    throw new ValidationError("Request validation failed.", details);
  }
  return parsed.data;
}

export async function requireAdminApi(request: NextRequest): Promise<JwtUserPayload> {
  const token = request.cookies.get(ACCESS_COOKIE_NAME)?.value;
  if (!token) {
    throw new UnauthorizedError();
  }
  const user = await verifyAccessToken(token);
  if (!user) {
    throw new UnauthorizedError("Session expired or invalid.");
  }
  if (user.role !== "admin") {
    throw new ForbiddenError();
  }
  return user;
}

function isMongoDuplicateError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === 11000
  );
}

export function handleApiError(error: unknown): NextResponse {
  unstable_rethrow(error);

  if (error instanceof ApiError) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: error.code,
          message: error.message,
          ...(error.details ? { details: error.details } : {}),
        },
      },
      { status: error.status }
    );
  }

  if (isMongoDuplicateError(error)) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "CONFLICT",
          message: "A record with that unique identifier or slug already exists.",
        },
      },
      { status: 409 }
    );
  }

  console.error("[API Error]", error);
  return NextResponse.json(
    {
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "An unexpected server error occurred.",
      },
    },
    { status: 500 }
  );
}

export function withApiHandler<C = unknown>(
  handler: (request: NextRequest, context: C) => Promise<NextResponse>
) {
  return async (request: NextRequest, context: C): Promise<NextResponse> => {
    try {
      return await handler(request, context);
    } catch (error: unknown) {
      return handleApiError(error);
    }
  };
}
