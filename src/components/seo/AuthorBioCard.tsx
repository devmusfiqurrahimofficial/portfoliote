import Image from "next/image";
import Link from "next/link";
import type { ISiteSettings } from "@/models";

interface AuthorBioCardProps {
  settings: ISiteSettings;
  authorName?: string;
  authorRole?: string;
}

/**
 * E-E-A-T Author & Principal Architect credential card linked to `/about`.
 */
export function AuthorBioCard({
  settings,
  authorName,
  authorRole,
}: AuthorBioCardProps) {
  const name = authorName || settings.founderName;
  const role = authorRole || settings.founderTitle;
  const initials = name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <aside
      aria-label="Author credentials"
      className="card-elevated-interactive mt-10 flex flex-col gap-4 rounded-2xl border border-indigo-200/50 bg-white p-6 transition-all duration-200 hover:border-indigo-300 dark:border-zinc-800 dark:bg-zinc-900 sm:flex-row sm:items-center"
    >
      {settings.founderAvatar ? (
        <Image
          src={settings.founderAvatar}
          alt={name}
          width={64}
          height={64}
          className="h-16 w-16 shrink-0 rounded-full object-cover ring-2 ring-zinc-200 dark:ring-zinc-700"
        />
      ) : (
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-zinc-900 text-lg font-bold text-white dark:bg-zinc-100 dark:text-zinc-900">
          {initials}
        </div>
      )}
      <div className="flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-base font-bold text-zinc-900 dark:text-white">{name}</p>
          <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
            Verified Author
          </span>
        </div>
        <p className="mt-0.5 text-sm font-medium text-indigo-600 dark:text-indigo-400">{role}</p>
        <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          {settings.founderBio}
        </p>
        <div className="mt-3 flex flex-wrap gap-4 text-xs font-semibold">
          <Link href="/about" className="text-indigo-600 hover:underline dark:text-indigo-400">
            View Credentials &amp; Bio
          </Link>
          {settings.socialLinks.github && (
            <a
              href={settings.socialLinks.github}
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            >
              GitHub
            </a>
          )}
          {settings.socialLinks.linkedin && (
            <a
              href={settings.socialLinks.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            >
              LinkedIn
            </a>
          )}
        </div>
      </div>
    </aside>
  );
}
