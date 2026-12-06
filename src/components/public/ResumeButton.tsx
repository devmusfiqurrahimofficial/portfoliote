import { FileText } from "lucide-react";

interface ResumeButtonProps {
  resumeUrl?: string;
  className?: string;
}

export function ResumeButton({ resumeUrl, className = "" }: ResumeButtonProps) {
  const url = resumeUrl?.trim();

  if (!url) {
    return (
      <span
        aria-disabled="true"
        title="Resume will be available once uploaded in Admin Settings"
        className={`inline-flex cursor-not-allowed items-center gap-2 rounded-xl border border-slate-200 bg-white/80 px-5 py-2.5 text-sm font-semibold text-slate-400 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-500 ${className}`}
      >
        <FileText className="h-4 w-4" aria-hidden="true" />
        <span>My Resume</span>
      </span>
    );
  }

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-5 py-2.5 text-sm font-semibold text-zinc-900 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-zinc-300 hover:bg-zinc-50 hover:shadow-md active:translate-y-0 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-zinc-700 dark:hover:bg-zinc-800 ${className}`}
    >
      <FileText className="h-4 w-4 text-zinc-600 dark:text-zinc-300" aria-hidden="true" />
      <span>My Resume</span>
    </a>
  );
}
