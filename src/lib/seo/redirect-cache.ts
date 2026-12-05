import { dbConnect, isDatabaseConfigured } from "@/lib/db/connect";
import { RedirectModel, type IRedirect } from "@/models";

interface CachedRedirectEntry {
  toPath: string;
  statusCode: 301 | 302;
}

let redirectMapCache: Map<string, CachedRedirectEntry> = new Map();
let lastLoadedAt = 0;
const CACHE_TTL_MS = 60_000;

export function invalidateRedirectCache(): void {
  lastLoadedAt = 0;
  redirectMapCache.clear();
}

export async function lookupActiveRedirect(
  pathname: string
): Promise<CachedRedirectEntry | null> {
  if (!isDatabaseConfigured()) {
    return null;
  }

  const now = Date.now();
  if (now - lastLoadedAt > CACHE_TTL_MS) {
    try {
      await dbConnect();
      const rows = await RedirectModel.find({ isActive: true })
        .select("fromPath toPath statusCode")
        .lean<Pick<IRedirect, "fromPath" | "toPath" | "statusCode">[]>();

      const nextMap = new Map<string, CachedRedirectEntry>();
      for (const row of rows) {
        const normalizedFrom = row.fromPath.startsWith("/") ? row.fromPath : `/${row.fromPath}`;
        nextMap.set(normalizedFrom.toLowerCase(), {
          toPath: row.toPath,
          statusCode: row.statusCode,
        });
      }
      redirectMapCache = nextMap;
      lastLoadedAt = now;
    } catch (error: unknown) {
      console.error("[redirect-cache] lookup failed:", error);
      return null;
    }
  }

  const normalized = pathname.length > 1 ? pathname.replace(/\/+$/, "").toLowerCase() : "/";
  return redirectMapCache.get(normalized) ?? null;
}
