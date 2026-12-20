import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { getCachedPosts, getCachedSiteSettings } from "@/services/public-data.service";
import { buildMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd } from "@/lib/seo/json-ld";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { InsightCard } from "@/components/public/InsightCard";
import { ScrollReveal } from "@/components/public/ScrollReveal";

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

async function PostsContent({ sp, isFallback = false }: { sp: { tag?: string; category?: string; page?: string }; isFallback?: boolean }) {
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
      {/* The fallback copy is replaced by the streamed one; only one should carry JSON-LD. */}
      {!isFallback && <JsonLd data={buildBreadcrumbJsonLd(settings, breadcrumbs)} />}
      <Breadcrumbs items={breadcrumbs} />

      <header className="animate-fade-up max-w-3xl">
        <h1 className="text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
          Engineering &amp; SEO/GEO Insights
        </h1>
        <p className="mt-3 text-lg text-zinc-600 dark:text-zinc-400">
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
              className={`rounded-full px-4 py-2 text-sm font-medium transition-all duration-200 hover:-translate-y-0.5 ${
                active
                  ? "bg-zinc-900 text-white shadow-sm dark:bg-zinc-100 dark:text-zinc-900"
                  : "border border-zinc-200 bg-white text-zinc-700 shadow-xs hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-950 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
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
        {postsResult.items.map((post, idx) => (
          <ScrollReveal key={post._id} delay={(idx % 3) * 80} className="flex">
            <InsightCard post={post} className="w-full" preload={idx === 0} />
          </ScrollReveal>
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
                className={`rounded-lg px-3.5 py-2 text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5 ${
                  p === page
                    ? "bg-zinc-900 text-white shadow-sm dark:bg-zinc-100 dark:text-zinc-900"
                    : "border border-zinc-200 bg-white text-zinc-700 shadow-xs hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
                }`}
              >
                {p}
              </Link>
            );
          })}
        </div>
      )}

      {/* Paginated and tag views canonicalise to /posts, so this list is what links every article from an indexable page. */}
      <section aria-labelledby="all-articles" className="mt-16 border-t border-zinc-200 pt-10 dark:border-zinc-800">
        <h2 id="all-articles" className="text-xl font-bold text-zinc-900 dark:text-white">
          All articles
        </h2>
        <ul className="mt-4 grid gap-x-8 gap-y-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
          {allPostsForCategories.items.map((post) => (
            <li key={post._id}>
              <Link
                href={`/posts/${post.slug}`}
                className="text-zinc-700 underline-offset-4 hover:text-indigo-600 hover:underline dark:text-zinc-300 dark:hover:text-indigo-400"
              >
                {post.title}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export default function PostsPage(props: PageProps<"/posts">) {
  return (
    // Fallback is the unfiltered list from cache, so the first HTML carries real content, not a loading message.
    <Suspense fallback={<PostsContent sp={{}} isFallback />}>
      {props.searchParams.then((sp) => <PostsContent sp={sp} />)}
    </Suspense>
  );
}
