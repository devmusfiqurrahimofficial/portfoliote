"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

interface HeroBackgroundVideoProps {
  src?: string;
  webmSrc?: string;
  poster?: string;
}

// Fade every edge (intersected, so corners blend too) instead of hard-cutting the video frame on the left/bottom.
const HERO_MASK = [
  "linear-gradient(to right, transparent 0%, rgba(0,0,0,0.6) 7%, black 15%, black 52%, rgba(0,0,0,0.5) 76%, transparent 100%)",
  "linear-gradient(to bottom, transparent 0%, black 12%, black 66%, rgba(0,0,0,0.5) 84%, transparent 100%)",
].join(", ");

// Phones and reduced-motion visitors get the poster only; the video file is never requested.
const VIDEO_QUERY = "(min-width: 768px) and (prefers-reduced-motion: no-preference)";

const LAYER = "absolute inset-0 h-full w-full object-contain object-left-top mix-blend-multiply dark:mix-blend-normal dark:opacity-45";

export function HeroBackgroundVideo({
  src = "/hero-bg.mp4",
  webmSrc,
  poster = "/hero-poster.png",
}: HeroBackgroundVideoProps) {
  const [showVideo, setShowVideo] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const query = window.matchMedia(VIDEO_QUERY);
    const sync = () => setShowVideo(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-x-clip">
      <div className="relative mx-auto flex h-full max-w-7xl items-start justify-start">
        <div
          className="relative -top-10 isolate h-[290px] w-[515px] shrink-0 sm:-top-12 sm:h-[420px] sm:w-[745px] lg:-top-14 lg:h-[520px] lg:w-[925px]"
          style={{ WebkitMaskImage: HERO_MASK, WebkitMaskComposite: "source-in", maskImage: HERO_MASK, maskComposite: "intersect" }}
        >
          {/* Solid page-colour backdrop: the video multiplies onto this instead of the site's moving mesh, so the robot stays in front of the pattern. */}
          <div className="absolute inset-0 bg-[var(--background)]" />
          {/* Server-rendered first frame: the LCP element. The video, same box and size, only covers it once playing. */}
          <Image
            src={poster}
            alt=""
            fill
            preload
            fetchPriority="high"
            sizes="(min-width: 1024px) 925px, (min-width: 640px) 745px, 515px"
            className={LAYER}
          />
          {showVideo && (
            <video
              autoPlay
              muted
              loop
              playsInline
              preload="none"
              onPlaying={() => setPlaying(true)}
              className={`${LAYER} transition-opacity duration-700 ease-in-out ${playing ? "opacity-100" : "opacity-0"}`}
            >
              {webmSrc && <source src={webmSrc} type="video/webm" />}
              <source src={src} type="video/mp4" />
            </video>
          )}
        </div>
      </div>

      <div className="absolute inset-0 bg-transparent dark:bg-zinc-950/50" />
    </div>
  );
}
