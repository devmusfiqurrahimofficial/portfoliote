import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Calendar, Clock, Eye, FileText, Sparkles } from "lucide-react";
import { LivePostViews } from "@/components/public/LivePostViews";
import type { IPost } from "@/models/Post";

interface InsightCardProps {
  post: IPost;
  compact?: boolean;
  showTags?: boolean;
  headingAs?: "h2" | "h3";
  className?: string;
  /** Set on the first above-the-fold card so its cover image is not lazy-loaded (LCP). */
  preload?: boolean;
}

export function InsightCard({
  post,
  compact = false,
  showTags = true,
  headingAs = "h2",
  className = "",
  preload = false,
}: InsightCardProps) {
  const displayDate = new Date(post.publishedAt ?? post.updatedAt ?? post.createdAt);
  const HeadingTag = headingAs;

  return (
    <article
      className={`card-elevated-interactive group flex flex-col overflow-hidden rounded-2xl border border-transparent bg-white transition-all duration-200 hover:-translate-y-1 hover:border-transparent dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700 ${className}`}
    >
      <Link
        href={`/posts/${post.slug}`}
        className={`relative block w-full overflow-hidden border-b border-zinc-100 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-800 ${
          compact ? "h-36" : "h-48"
        }`}
      >
        {post.coverImage ? (
          <Image
            src={post.coverImage}
            alt={post.coverImageAlt || post.title}
            fill
            preload={preload}
            sizes={compact ? "(max-width: 768px) 100vw, 360px" : "(max-width: 768px) 100vw, 400px"}
            className="object-cover transition duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-zinc-100 dark:bg-zinc-800/80">
            <FileText
              className="h-9 w-9 text-zinc-400 dark:text-zinc-500"
              aria-hidden="true"
            />
          </div>
        )}

        {post.isFeatured && (
          <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-zinc-950/80 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-100 backdrop-blur-sm">
            <Sparkles className="h-3 w-3" aria-hidden="true" />
            Featured
          </span>
        )}
      </Link>

      <div className={`flex flex-1 flex-col ${compact ? "p-4" : "p-6"}`}>
        <div className="flex items-center justify-between text-xs font-medium text-zinc-500">
          <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
            {post.category}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            {post.readingTimeMinutes} min read
          </span>
        </div>

        <HeadingTag
          className={`font-bold leading-snug text-zinc-900 dark:text-white ${
            compact ? "mt-3 text-base" : "mt-4 text-xl"
          }`}
        >
          <Link href={`/posts/${post.slug}`} className="transition-colors hover:text-zinc-600 dark:hover:text-zinc-300">
            {post.title}
          </Link>
        </HeadingTag>

        <p
          className={`mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400 ${
            compact ? "line-clamp-2 text-xs" : "line-clamp-3"
          }`}
        >
          {post.excerpt || post.seo?.tldrSummary}
        </p>

        {showTags && !compact && post.tags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {post.tags.slice(0, 4).map((t) => (
              <Link
                key={t}
                href={`/posts?tag=${encodeURIComponent(t)}`}
                className="rounded bg-zinc-100 px-2 py-0.5 text-xs text-zinc-600 transition-colors hover:bg-zinc-200 hover:text-zinc-900 dark:bg-zinc-800 dark:text-zinc-300"
              >
                #{t}
              </Link>
            ))}
          </div>
        )}

        <div
          className={`mt-auto flex items-center justify-between border-t border-zinc-100 text-xs text-zinc-500 dark:border-zinc-800 ${
            compact ? "pt-3 mt-4" : "pt-4 mt-5"
          }`}
        >
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              <time dateTime={displayDate.toISOString()}>
                {displayDate.toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </time>
            </span>
            {!compact && (
              <span className="inline-flex items-center gap-1">
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                <LivePostViews slug={post.slug} initialViews={post.views} />
              </span>
            )}
          </div>
          <Link
            href={`/posts/${post.slug}`}
            className="inline-flex items-center gap-1 font-semibold text-indigo-600 transition-colors hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300"
          >
            <span>Read</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
