"use client";

export const POST_VIEWS_EVENT = "post-views-update";

const viewsCache = new Map<string, number>();
const pendingSlugs = new Set<string>();
let batchTimer: ReturnType<typeof setTimeout> | null = null;

export function getCachedPostViews(slug: string): number | undefined {
  return viewsCache.get(slug);
}

export function publishPostViews(slug: string, views: number): void {
  viewsCache.set(slug, views);
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent<{ slug: string; views: number }>(POST_VIEWS_EVENT, {
        detail: { slug, views },
      })
    );
  }
}

export function requestLivePostViews(slug: string): void {
  if (!slug || typeof window === "undefined") return;
  pendingSlugs.add(slug);

  if (batchTimer) return;
  batchTimer = setTimeout(() => {
    batchTimer = null;
    const batch = Array.from(pendingSlugs);
    pendingSlugs.clear();
    if (batch.length === 0) return;

    const query = encodeURIComponent(batch.join(","));
    fetch(`/api/posts/views?slugs=${query}`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((payload: { data?: { views?: Record<string, number> } } | null) => {
        const viewsMap = payload?.data?.views;
        if (!viewsMap) return;
        for (const [itemSlug, count] of Object.entries(viewsMap)) {
          if (typeof count === "number") {
            publishPostViews(itemSlug, count);
          }
        }
      })
      .catch(() => undefined);
  }, 15);
}
