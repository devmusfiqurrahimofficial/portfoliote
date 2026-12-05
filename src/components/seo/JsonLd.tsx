import type { JsonObject } from "@/lib/seo/json-ld";

interface JsonLdProps {
  data: JsonObject | JsonObject[] | null | undefined;
}

/**
 * Safely serializes JSON-LD into a script tag, escaping HTML-sensitive characters
 * to prevent script breakout XSS.
 */
export function JsonLd({ data }: JsonLdProps) {
  if (!data) return null;
  const serialized = JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026");

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serialized }}
    />
  );
}
