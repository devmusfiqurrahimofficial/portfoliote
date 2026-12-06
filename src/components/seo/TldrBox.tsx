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
      className="card-elevated rounded-2xl border border-indigo-200/50 border-l-2 border-l-indigo-600 bg-white p-5 transition-all duration-200 dark:border-zinc-800 dark:border-l-indigo-400 dark:bg-zinc-900"
    >
      <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
        <Sparkles className="h-4 w-4" aria-hidden="true" />
        <span>{label}</span>
      </div>
      <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300 sm:text-base">
        {summary}
      </p>
    </aside>
  );
}
