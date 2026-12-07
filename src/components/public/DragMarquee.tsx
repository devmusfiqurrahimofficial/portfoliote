"use client";

import { useEffect, useRef, type ReactNode } from "react";

interface DragMarqueeProps {
  /** "rtl" scrolls content leftwards, "ltr" rightwards. */
  direction: "rtl" | "ltr";
  /** Seconds for one full loop (one copy of the content). */
  durationSeconds: number;
  /** Must be two identical copies of the content, side by side. */
  children: ReactNode;
}

const DRAG_THRESHOLD_PX = 5;

/** Infinite auto-scrolling strip that can also be dragged with mouse, swiped by touch or by trackpad. */
export function DragMarquee({ direction, durationSeconds, children }: DragMarqueeProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const track = trackRef.current;
    if (!wrap || !track) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const sign = direction === "rtl" ? -1 : 1;
    let half = track.scrollWidth / 2;
    let offset = direction === "ltr" ? -half : 0;
    let hovered = false;
    let focused = false;
    let pointerId: number | null = null;
    let startX = 0;
    let startOffset = 0;
    let dragged = false;
    let last = performance.now();
    let raf = 0;

    // Keep offset in [-half, 0) so the two copies loop seamlessly.
    const render = () => {
      if (half > 0) offset = (((offset % half) + half) % half) - half;
      track.style.transform = `translate3d(${offset}px,0,0)`;
    };

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      if (!reduceMotion && !hovered && !focused && pointerId === null && half > 0) {
        offset += (sign * half * dt) / durationSeconds;
      }
      render();
      raf = requestAnimationFrame(tick);
    };

    const ro = new ResizeObserver(() => {
      half = track.scrollWidth / 2;
      render();
    });
    ro.observe(track);

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      pointerId = e.pointerId;
      startX = e.clientX;
      startOffset = offset;
      dragged = false;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return;
      const dx = e.clientX - startX;
      if (!dragged && Math.abs(dx) > DRAG_THRESHOLD_PX) {
        dragged = true;
        // Capture only once it's a real drag, so a plain click still reaches the link.
        wrap.setPointerCapture(e.pointerId);
        wrap.dataset.dragging = "true";
      }
      if (dragged) {
        offset = startOffset + dx;
        render();
      }
    };
    const onPointerEnd = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return;
      pointerId = null;
      delete wrap.dataset.dragging;
    };
    // A drag must not also open the card it ended on.
    const onClick = (e: MouseEvent) => {
      if (!dragged) return;
      e.preventDefault();
      e.stopPropagation();
      dragged = false;
    };
    const onDragStart = (e: DragEvent) => e.preventDefault();
    // Trackpad two-finger horizontal swipe (and Shift+wheel). Vertical wheel still scrolls the page.
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault(); // also stops the browser's swipe-to-go-back gesture here
      offset -= e.deltaMode === 1 ? e.deltaX * 16 : e.deltaX;
      render();
    };
    const onEnter = (e: PointerEvent) => {
      if (e.pointerType === "mouse") hovered = true;
    };
    const onLeave = () => {
      hovered = false;
    };
    const onFocusIn = () => {
      focused = true;
    };
    const onFocusOut = (e: FocusEvent) => {
      if (!wrap.contains(e.relatedTarget as Node | null)) focused = false;
    };

    wrap.addEventListener("pointerdown", onPointerDown);
    wrap.addEventListener("pointermove", onPointerMove);
    wrap.addEventListener("pointerup", onPointerEnd);
    wrap.addEventListener("pointercancel", onPointerEnd);
    wrap.addEventListener("click", onClick, true);
    wrap.addEventListener("dragstart", onDragStart);
    wrap.addEventListener("wheel", onWheel, { passive: false });
    wrap.addEventListener("pointerenter", onEnter);
    wrap.addEventListener("pointerleave", onLeave);
    wrap.addEventListener("focusin", onFocusIn);
    wrap.addEventListener("focusout", onFocusOut);
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      wrap.removeEventListener("pointerdown", onPointerDown);
      wrap.removeEventListener("pointermove", onPointerMove);
      wrap.removeEventListener("pointerup", onPointerEnd);
      wrap.removeEventListener("pointercancel", onPointerEnd);
      wrap.removeEventListener("click", onClick, true);
      wrap.removeEventListener("dragstart", onDragStart);
      wrap.removeEventListener("wheel", onWheel);
      wrap.removeEventListener("pointerenter", onEnter);
      wrap.removeEventListener("pointerleave", onLeave);
      wrap.removeEventListener("focusin", onFocusIn);
      wrap.removeEventListener("focusout", onFocusOut);
    };
  }, [direction, durationSeconds]);

  return (
    <div
      ref={wrapRef}
      // pan-y: the browser keeps vertical page scrolling, horizontal swipes come to us.
      className="relative mt-4 w-full cursor-grab touch-pan-y select-none overflow-hidden py-8 data-[dragging=true]:cursor-grabbing"
    >
      <div
        ref={trackRef}
        className="flex w-max will-change-transform"
        // Matches the JS start position so there's no jump when it takes over.
        style={direction === "ltr" ? { transform: "translate3d(-50%,0,0)" } : undefined}
      >
        {children}
      </div>
    </div>
  );
}
