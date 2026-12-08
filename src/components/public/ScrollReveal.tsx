"use client";

import { useEffect, useRef, type ReactNode } from "react";

interface ScrollRevealProps {
  children: ReactNode;
  delay?: number;
  className?: string;
}

const HIDDEN = ["translate-y-4", "opacity-0"];

/**
 * Fades content in as it scrolls into view. Content is visible in the server HTML, so anything on
 * screen at load shows immediately (no wait for JavaScript); only items that start below the fold
 * are hidden on mount and revealed when scrolled to.
 */
export function ScrollReveal({ children, delay = 0, className = "" }: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (node.getBoundingClientRect().top < window.innerHeight) return;

    node.classList.add(...HIDDEN);
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          node.classList.remove(...HIDDEN);
          observer.disconnect();
        }
      },
      { threshold: 0.05, rootMargin: "0px 0px -24px 0px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{
        transitionTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)",
        ...(delay > 0 ? { transitionDelay: `${delay}ms` } : {}),
      }}
      className={`transition-[opacity,transform] duration-500 ${className}`}
    >
      {children}
    </div>
  );
}
