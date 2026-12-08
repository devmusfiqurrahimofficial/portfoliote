"use client";

import { useEffect, useRef } from "react";

const CELL = 110; // grid spacing in CSS px; points are jittered so triangles look irregular
const DRIFT = 18; // how far each point wanders from its home position
const BASE_SPEED = 0.45;
const MAX_BOOST = 6;

/** Animated low-poly line mesh behind the whole public site. Speeds up while the mouse moves. */
export function MeshBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let cols = 0;
    let rows = 0;
    let points: { x: number; y: number; phase: number; freq: number; flip: boolean }[] = [];
    let time = 0;
    let boost = 0;
    let lastMouse: { x: number; y: number } | null = null;
    let frame = 0;
    let lastTs = performance.now();

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas!.width = w * dpr;
      canvas!.height = h * dpr;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      // One extra cell on every side so drifting edges never show a gap.
      cols = Math.ceil(w / CELL) + 3;
      rows = Math.ceil(h / CELL) + 3;
      points = [];
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          points.push({
            x: (i - 1) * CELL + (Math.random() - 0.5) * CELL * 0.7,
            y: (j - 1) * CELL + (Math.random() - 0.5) * CELL * 0.7,
            phase: Math.random() * Math.PI * 2,
            freq: 0.6 + Math.random() * 0.8,
            flip: Math.random() < 0.5, // which diagonal splits this cell
          });
        }
      }
    }

    function draw() {
      const dark = document.documentElement.classList.contains("dark");
      ctx!.clearRect(0, 0, window.innerWidth, window.innerHeight);
      ctx!.strokeStyle = dark ? "rgba(255,255,255,0.1)" : "rgba(24,24,27,0.09)";
      ctx!.lineWidth = 1;

      const pos = points.map((p) => [
        p.x + Math.cos(time * p.freq + p.phase) * DRIFT,
        p.y + Math.sin(time * p.freq * 0.8 + p.phase) * DRIFT,
      ]);
      const line = (a: number, b: number) => {
        ctx!.moveTo(pos[a][0], pos[a][1]);
        ctx!.lineTo(pos[b][0], pos[b][1]);
      };

      ctx!.beginPath();
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const k = j * cols + i;
          if (i + 1 < cols) line(k, k + 1);
          if (j + 1 < rows) line(k, k + cols);
          if (i + 1 < cols && j + 1 < rows) {
            if (points[k].flip) line(k, k + cols + 1);
            else line(k + 1, k + cols);
          }
        }
      }
      ctx!.stroke();
    }

    function tick(ts: number) {
      const dt = Math.min((ts - lastTs) / 1000, 0.05);
      lastTs = ts;
      time += dt * BASE_SPEED * (1 + boost);
      boost *= 0.94; // ease back to the calm drift after the mouse stops
      draw();
      frame = requestAnimationFrame(tick);
    }

    function onMouseMove(e: MouseEvent) {
      if (lastMouse) {
        const moved = Math.hypot(e.clientX - lastMouse.x, e.clientY - lastMouse.y);
        boost = Math.min(MAX_BOOST, boost + moved * 0.04);
      }
      lastMouse = { x: e.clientX, y: e.clientY };
    }

    function onResize() {
      resize();
      if (reduceMotion) draw();
    }

    resize();
    window.addEventListener("resize", onResize);
    if (reduceMotion) {
      draw(); // static mesh only
      // Redraw on theme change so line colour follows light/dark.
      window.addEventListener("agency-theme-change", draw);
    } else {
      window.addEventListener("mousemove", onMouseMove, { passive: true });
      frame = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("agency-theme-change", draw);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 h-full w-full" />;
}
