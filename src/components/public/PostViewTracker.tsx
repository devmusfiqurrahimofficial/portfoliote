"use client";

import { useEffect } from "react";
import { publishPostViews } from "@/lib/post-views-client";

const recentTracks = new Map<string, number>();

export function PostViewTracker({ slug }: { slug: string }) {
  useEffect(() => {
    const now = Date.now();
    const lastTracked = recentTracks.get(slug) ?? 0;
    if (now - lastTracked < 2000) return;
    recentTracks.set(slug, now);

    fetch(`/api/posts/${encodeURIComponent(slug)}/view`, {
      method: "POST",
      cache: "no-store",
      keepalive: true,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((payload: { data?: { views?: number | null } } | null) => {
        const nextViews = payload?.data?.views;
        if (typeof nextViews === "number") {
          publishPostViews(slug, nextViews);
        }
      })
      .catch(() => undefined);
  }, [slug]);

  return null;
}
