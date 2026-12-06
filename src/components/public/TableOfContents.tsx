"use client";

import { useEffect, useState } from "react";
import { ListTree } from "lucide-react";

export interface TocItem {
  id: string;
  text: string;
  level: 2 | 3;
}

interface TableOfContentsProps {
  headings: TocItem[];
  title?: string;
}

export function TableOfContents({
  headings,
  title = "What's on the page",
}: TableOfContentsProps) {
  const [activeId, setActiveId] = useState<string>(() => headings[0]?.id ?? "");

  useEffect(() => {
    if (headings.length === 0) return;

    let rafId = 0;

    const updateActiveHeading = () => {
      rafId = 0;
      const offsetTop = 140;
      let current = headings[0]?.id ?? "";

      for (const item of headings) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= offsetTop) {
          current = item.id;
        } else {
          break;
        }
      }

      // When scrolled near the bottom of the document, highlight the last visible heading
      if (
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 48
      ) {
        current = headings[headings.length - 1]?.id ?? current;
      }

      setActiveId((prev) => (prev === current ? prev : current));
    };

    const handleScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateActiveHeading);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    rafId = window.requestAnimationFrame(updateActiveHeading);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [headings]);

  if (headings.length === 0) {
    return null;
  }

  return (
    <nav
      aria-label={title}
      className="card-elevated rounded-2xl border border-indigo-200/50 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
    >
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-white">
        <ListTree className="h-4 w-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
        <span>{title}</span>
      </div>

      <ul className="mt-4 space-y-1 border-l-2 border-zinc-200 dark:border-zinc-800">
        {headings.map((item) => {
          const isActive = activeId === item.id;
          return (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  setActiveId(item.id);
                  const target = document.getElementById(item.id);
                  if (target) {
                    target.scrollIntoView({ behavior: "smooth", block: "start" });
                    window.history.replaceState(null, "", `#${item.id}`);
                  }
                }}
                className={`-ml-[2px] block border-l-2 py-1.5 pr-2 text-sm leading-snug transition ${
                  item.level === 3 ? "pl-6 text-[13px]" : "pl-4"
                } ${
                  isActive
                    ? "border-indigo-600 font-semibold text-indigo-600 dark:border-indigo-400 dark:text-indigo-400"
                    : "border-transparent text-zinc-500 hover:border-zinc-400 hover:text-zinc-900 dark:text-zinc-400 dark:hover:border-zinc-600 dark:hover:text-zinc-200"
                }`}
              >
                {item.text}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
