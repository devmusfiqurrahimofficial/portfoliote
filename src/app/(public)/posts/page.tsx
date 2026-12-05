import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Calendar, Clock, Eye } from "lucide-react";
import { getCachedPosts, getCachedSiteSettings } from "@/services/public-data.service";
import { buildMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd } from "@/lib/seo/json-ld";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getCachedSiteSettings();
  return buildMetadata({
    settings,
    title: "Insights & Engineering Blog",
    description:
      "Deep-dive guides on Next.js 16 performance, MongoDB indexing, hybrid security, and Generative Engine Optimization (GEO).",
    path: "/posts",
  });
}

async function PostsContent({
  searchParams,
}: {
  searchParams: Promise<{ tag?: string; category?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const tag = sp.tag || undefined;
  const category = sp.category || "All";
  const page = Math.max(1, Number(sp.page) || 1);
  const limit = 9;

  const [settings, postsResult, allPostsForCategories] = await Promise.all([
    getCachedSiteSettings(),
    getCachedPosts({ tag, category, page, limit }),
    getCachedPosts({ page: 1, limit: 50 }),
  ]);

  const categories = [
    "All",
    ...Array.from(new Set(allPostsForCategories.items.map((p) => p.category).filter(Boolean))),
  ];
  const totalPages = Math.max(1, Math.ceil(postsResult.total / limit));

  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Insights", path: "/posts" },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <JsonLd data={buildBreadcrumbJsonLd(settings, breadcrumbs)} />
      <Breadcrumbs items={breadcrumbs} />

      <header className="max-w-3xl">
        <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Engineering &amp; SEO/GEO Insights
        </h1>
        <p className="mt-3 text-lg text-slate-600 dark:text-slate-300">
          Field-tested technical playbooks on Next.js App Router, MongoDB architecture, and ranking
          in Google + AI answer engines.
        </p>
      </header>

      {/* Category Pills */}
      <nav aria-label="Post categories" className="mt-8 flex flex-wrap gap-2">
        {categories.map((cat) => {
          const active = cat === category && !tag;
          const href =
            cat === "All" ? "/posts" : `/posts?category=${encodeURIComponent(cat)}`;
          return (
            <Link
              key={cat}
              href={href}
              className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                active
                  ? "bg-sky-600 text-white"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
              }`}
            >
              {cat}
            </Link>
          );
        })}
        {tag && (
          <Link
            href="/posts"
            className="rounded-full bg-amber-100 px-4 py-2 text-sm font-medium text-amber-800 dark:bg-amber-500/20 dark:text-amber-300"
          >
            Tag: #{tag} ×
          </Link>
        )}
      </nav>

      {/* Posts Grid */}
      <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {postsResult.items.map((post) => (
          <article
            key={post._id}
            className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-sky-400 dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span className="rounded-full bg-sky-100 px-2.5 py-0.5 font-semibold text-sky-700 dark:bg-sky-500/15 dark:text-sky-300">
                {post.category}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                {post.readingTimeMinutes} min read
              </span>
            </div>

            <h2 className="mt-4 text-xl font-bold leading-snug text-slate-900 dark:text-white">
              <Link href={`/posts/${post.slug}`} className="hover:text-sky-600">
                {post.title}
              </Link>
            </h2>

            <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {post.excerpt || post.seo?.tldrSummary}
            </p>

            {post.tags.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-1.5">
                {post.tags.slice(0, 4).map((t) => (
                  <Link
                    key={t}
                    href={`/posts?tag=${encodeURIComponent(t)}`}
                    className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                  >
                    #{t}
                  </Link>
                ))}
              </div>
            )}

            <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  {new Date(post.publishedAt ?? post.updatedAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  {post.views.toLocaleString()}
                </span>
              </div>
              <Link
                href={`/posts/${post.slug}`}
                className="inline-flex items-center gap-1 font-semibold text-sky-600 hover:underline dark:text-sky-400"
              >
                <span>Read</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </article>
        ))}
      </div>

      {postsResult.items.length === 0 && (
        <p className="mt-10 rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-700">
          No published articles match this filter yet.
        </p>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-10 flex items-center justify-center gap-2">
          {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((p) => {
            const params = new URLSearchParams();
            if (tag) params.set("tag", tag);
            if (category !== "All") params.set("category", category);
            if (p > 1) params.set("page", String(p));
            const qs = params.toString();
            return (
              <Link
                key={p}
                href={qs ? `/posts?${qs}` : "/posts"}
                className={`rounded-lg px-3.5 py-2 text-sm font-semibold ${
                  p === page
                    ? "bg-sky-600 text-white"
                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                }`}
              >
                {p}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function PostsPage(props: PageProps<"/posts">) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-16 text-sm text-slate-500">
          Loading insights...
        </div>
      }
    >
      <PostsContent searchParams={props.searchParams} />
    </Suspense>
  );
}
