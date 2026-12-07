"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface HeroBackgroundVideoProps {
  src?: string;
  poster?: string;
}

const CROSSFADE_LEAD_SECONDS = 0.75;

export function HeroBackgroundVideo({
  src = "/hero-bg.mp4",
  poster = "/hero-bg.webp",
}: HeroBackgroundVideoProps) {
  const videoARef = useRef<HTMLVideoElement | null>(null);
  const videoBRef = useRef<HTMLVideoElement | null>(null);
  const activeIndexRef = useRef<0 | 1>(0);
  const switchingRef = useRef(false);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [activeIndex, setActiveIndex] = useState<0 | 1>(0);

  useEffect(() => {
    const primary = videoARef.current;
    const secondary = videoBRef.current;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      primary?.pause();
      return;
    }

    if (primary) {
      primary.muted = true;
      primary.defaultMuted = true;
      void primary.play().catch(() => undefined);
    }
    if (secondary) {
      secondary.muted = true;
      secondary.defaultMuted = true;
    }

    return () => {
      if (resetTimerRef.current) {
        clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  const triggerSeamlessHandoff = useCallback((fromIndex: 0 | 1) => {
    if (switchingRef.current || activeIndexRef.current !== fromIndex) return;

    const nextIndex: 0 | 1 = fromIndex === 0 ? 1 : 0;
    const currentVideo = fromIndex === 0 ? videoARef.current : videoBRef.current;
    const nextVideo = nextIndex === 0 ? videoARef.current : videoBRef.current;

    if (!nextVideo) return;

    switchingRef.current = true;
    nextVideo.muted = true;
    nextVideo.currentTime = 0;
    void nextVideo.play().catch(() => undefined);

    activeIndexRef.current = nextIndex;
    setActiveIndex(nextIndex);

    if (resetTimerRef.current) {
      clearTimeout(resetTimerRef.current);
    }
    resetTimerRef.current = setTimeout(() => {
      if (currentVideo) {
        currentVideo.pause();
        currentVideo.currentTime = 0;
      }
      switchingRef.current = false;
    }, 800);
  }, []);

  const handleTimeUpdate = useCallback(
    (index: 0 | 1) => {
      if (activeIndexRef.current !== index || switchingRef.current) return;
      const video = index === 0 ? videoARef.current : videoBRef.current;
      if (!video || !Number.isFinite(video.duration) || video.duration <= 1.5) return;

      if (video.currentTime >= video.duration - CROSSFADE_LEAD_SECONDS) {
        triggerSeamlessHandoff(index);
      }
    },
    [triggerSeamlessHandoff]
  );

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-x-clip">
      <div className="relative mx-auto flex h-full max-w-7xl items-start justify-start">
        <div
          className="relative -top-10 h-[290px] w-[515px] shrink-0 mix-blend-multiply dark:mix-blend-normal sm:-top-12 sm:h-[420px] sm:w-[745px] lg:-top-14 lg:h-[520px] lg:w-[925px]"
          style={{
            WebkitMaskImage:
              "linear-gradient(to right, black 78%, transparent 100%), linear-gradient(to bottom, black 93%, transparent 100%)",
            WebkitMaskComposite: "source-in",
            maskImage:
              "linear-gradient(to right, black 78%, transparent 100%), linear-gradient(to bottom, black 93%, transparent 100%)",
            maskComposite: "intersect",
          }}
        >
          <video
            ref={videoARef}
            src={src}
            poster={poster}
            autoPlay
            muted
            playsInline
            preload="auto"
            // Warm the crossfade twin only once the first copy is buffered (served from HTTP cache).
            onCanPlayThrough={() => {
              if (videoBRef.current) videoBRef.current.preload = "auto";
            }}
            onTimeUpdate={() => handleTimeUpdate(0)}
            onEnded={() => triggerSeamlessHandoff(0)}
            className={`absolute inset-0 h-full w-full object-contain object-left-top transition-opacity duration-700 ease-in-out ${
              activeIndex === 0 ? "opacity-100 dark:opacity-45" : "opacity-0"
            }`}
          />
          <video
            ref={videoBRef}
            src={src}
            autoPlay={false}
            muted
            playsInline
            preload="none"
            onTimeUpdate={() => handleTimeUpdate(1)}
            onEnded={() => triggerSeamlessHandoff(1)}
            className={`absolute inset-0 h-full w-full object-contain object-left-top transition-opacity duration-700 ease-in-out ${
              activeIndex === 1 ? "opacity-100 dark:opacity-45" : "opacity-0"
            }`}
          />
        </div>
      </div>

      <div className="absolute inset-0 bg-transparent dark:bg-zinc-950/50" />
    </div>
  );
}
