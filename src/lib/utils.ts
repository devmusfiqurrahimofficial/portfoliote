import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merges Tailwind CSS classes safely without conflicts.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Converts arbitrary text into a URL-safe slug.
 */
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/['’"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Formats a numeric price with currency symbol/code.
 */
export function formatPrice(amount: number, currency = "USD"): string {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency.toUpperCase(),
      maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
    }).format(amount);
  } catch {
    return `${currency.toUpperCase()} ${amount.toLocaleString("en-US")}`;
  }
}

/**
 * Estimates reading time in minutes from Markdown/HTML content.
 */
export function estimateReadingTime(content: string): number {
  const plain = content.replace(/<[^>]*>/g, " ").replace(/[#*_`>\-\[\]()]/g, " ");
  const words = plain.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

const DEFAULT_WHATSAPP_URL = "https://wa.me/8801632911828";

/**
 * Normalizes a WhatsApp phone number or URL to a `https://wa.me/...` inbox link,
 * defaulting to the primary agency inbox when empty or left on the demo seed number.
 */
export function resolveWhatsAppHref(raw?: string): string {
  const trimmed = raw?.trim() ?? "";
  if (!trimmed || trimmed.includes("8801700000000")) {
    return DEFAULT_WHATSAPP_URL;
  }
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  const digits = trimmed.replace(/\D/g, "");
  return digits ? `https://wa.me/${digits}` : DEFAULT_WHATSAPP_URL;
}

/**
 * Counts words in text/markdown/HTML content for SEO/JSON-LD wordCount.
 */
export function countWords(content: string): number {
  const plain = content.replace(/<[^>]*>/g, " ").replace(/[#*_`>\-\[\]()]/g, " ");
  return plain.trim().split(/\s+/).filter(Boolean).length;
}

/**
 * Recursively strips MongoDB query operator keys (`$`-prefixed or dotted keys)
 * from untrusted input objects to prevent NoSQL operator injection.
 */
export function sanitizeNoSqlPayload<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeNoSqlPayload(item)) as unknown as T;
  }
  if (value !== null && typeof value === "object" && !(value instanceof Date)) {
    const clean: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      if (key.startsWith("$") || key.includes(".")) {
        continue;
      }
      clean[key] = sanitizeNoSqlPayload(val);
    }
    return clean as T;
  }
  return value;
}

/**
 * Normalizes a site URL by stripping trailing slashes.
 */
export function normalizeBaseUrl(url: string): string {
  return url.trim().replace(/\/+$/, "");
}
