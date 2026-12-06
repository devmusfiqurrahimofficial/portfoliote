"use client";

interface ApiEnvelope<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: Record<string, string[]>;
  };
}

export interface UploadedMediaInfo {
  id: string;
  url: string;
  filename: string;
  mimeType: string;
  size: number;
}

let refreshPromise: Promise<boolean> | null = null;

async function attemptSessionRefresh(): Promise<boolean> {
  if (!refreshPromise) {
    refreshPromise = fetch("/api/auth/refresh", {
      method: "POST",
      credentials: "include",
    })
      .then((res) => res.ok)
      .catch(() => false)
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

/**
 * Typed fetch wrapper for Admin CMS APIs with automatic JWT refresh retry on 401.
 */
export async function adminFetch<T>(
  url: string,
  init: RequestInit = {}
): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && !(init.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  let res = await fetch(url, {
    ...init,
    cache: init.cache ?? "no-store",
    headers,
    credentials: "include",
  });

  if (res.status === 401) {
    const refreshed = await attemptSessionRefresh();
    if (refreshed) {
      res = await fetch(url, {
        ...init,
        cache: init.cache ?? "no-store",
        headers,
        credentials: "include",
      });
    }
  }

  const json = (await res.json()) as ApiEnvelope<T>;
  if (!res.ok || !json.success || json.data === undefined) {
    const detailMsg = json.error?.details
      ? Object.entries(json.error.details)
          .map(([field, msgs]) => `${field}: ${msgs.join(", ")}`)
          .join(" | ")
      : "";
    throw new Error(detailMsg || json.error?.message || `Request failed (${res.status})`);
  }

  return json.data;
}

/**
 * Uploads an image or document file via multipart/form-data to `/api/admin/upload`.
 */
export async function adminUploadFile(
  file: File,
  kind: "image" | "document" = "image"
): Promise<UploadedMediaInfo> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("kind", kind);
  return adminFetch<UploadedMediaInfo>("/api/admin/upload", {
    method: "POST",
    body: formData,
  });
}

/**
 * Uploads an image file via multipart/form-data to `/api/admin/upload`.
 */
export async function adminUploadImage(file: File): Promise<UploadedMediaInfo> {
  return adminUploadFile(file, "image");
}
