import { Sparkles } from "lucide-react";

interface TldrBoxProps {
  summary?: string;
  label?: string;
}

/**
 * Answer-first Executive Summary box designed for instant human scanning
 * and reliable Generative Engine Optimization (GEO) extraction.
 */
export function TldrBox({
  summary,
  label = "Executive Summary & Key Takeaways",
}: TldrBoxProps) {
  if (!summary || summary.trim().length === 0) {
    return null;
  }

  return (
    <aside
      aria-label={label}
      className="rounded-2xl border border-sky-200/80 bg-sky-50/70 p-5 dark:border-sky-500/30 dark:bg-sky-950/25"
    >
      <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-300">
        <Sparkles className="h-4 w-4" aria-hidden="true" />
        <span>{label}</span>
      </div>
      <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-200 sm:text-base">
        {summary}
      </p>
    </aside>
  );
}
