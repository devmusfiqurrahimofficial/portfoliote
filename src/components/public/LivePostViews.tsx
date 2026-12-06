"use client";

import { useEffect, useState } from "react";
import {
  getCachedPostViews,
  POST_VIEWS_EVENT,
  requestLivePostViews,
} from "@/lib/post-views-client";

interface LivePostViewsProps {
  slug: string;
  initialViews: number;
  suffix?: string;
  syncOnMount?: boolean;
}

export function LivePostViews({
  slug,
  initialViews,
  suffix = "",
  syncOnMount = true,
}: LivePostViewsProps) {
  const [views, setViews] = useState<number>(
    () => getCachedPostViews(slug) ?? initialViews
  );

  useEffect(() => {
    const handleUpdate = (event: Event) => {
      const custom = event as CustomEvent<{ slug?: string; views?: number }>;
      if (custom.detail?.slug === slug && typeof custom.detail.views === "number") {
        setViews(custom.detail.views);
      }
    };

    window.addEventListener(POST_VIEWS_EVENT, handleUpdate);

    if (syncOnMount) {
      requestLivePostViews(slug);
    }

    return () => {
      window.removeEventListener(POST_VIEWS_EVENT, handleUpdate);
    };
  }, [slug, syncOnMount]);

  return (
    <span>
      {views.toLocaleString()}
      {suffix}
    </span>
  );
}
