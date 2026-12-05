import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Calendar, Clock, Eye, RefreshCw } from "lucide-react";
import {
  getCachedPostBySlug,
  getCachedPosts,
  getCachedSiteSettings,
} from "@/services/public-data.service";
import { buildMetadata } from "@/lib/seo/metadata";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildPostJsonLd,
} from "@/lib/seo/json-ld";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { TldrBox } from "@/components/seo/TldrBox";
import { FaqAccordion } from "@/components/seo/FaqAccordion";
import { AuthorBioCard } from "@/components/seo/AuthorBioCard";
import { MarkdownRenderer } from "@/components/public/MarkdownRenderer";
import { PostViewTracker } from "@/components/public/PostViewTracker";

export async function generateMetadata(
  props: PageProps<"/posts/[slug]">
): Promise<Metadata> {
  const { slug } = await props.params;
  const [settings, post] = await Promise.all([
    getCachedSiteSettings(),
    getCachedPostBySlug(slug),
  ]);
  if (!post) {
    return buildMetadata({ settings, title: "Article Not Found", path: `/posts/${slug}` });
  }
  return buildMetadata({
    settings,
    title: post.title,
    description: post.excerpt || post.seo?.tldrSummary,
    path: `/posts/${post.slug}`,
    seo: post.seo,
    ogType: "article",
    publishedTime: new Date(post.publishedAt ?? post.createdAt).toISOString(),
    modifiedTime: new Date(post.updatedAt ?? post.createdAt).toISOString(),
    fallbackOgImage: post.coverImage || `/posts/${post.slug}/opengraph-image`,
  });
}

async function PostDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [settings, post, recentPosts] = await Promise.all([
    getCachedSiteSettings(),
    getCachedPostBySlug(slug),
    getCachedPosts({ page: 1, limit: 4 }),
  ]);

  if (!post) {
    notFound();
  }

  const related = recentPosts.items.filter((p) => p.slug !== post.slug).slice(0, 3);
  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Insights", path: "/posts" },
    { name: post.title, path: `/posts/${post.slug}` },
  ];
  const faqSchema = buildFaqJsonLd(post.seo?.faqs ?? []);

  const publishedDate = new Date(post.publishedAt ?? post.createdAt);
  const updatedDate = new Date(post.updatedAt ?? post.createdAt);

  return (
    <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <JsonLd data={buildPostJsonLd(settings, post)} />
      <JsonLd data={buildBreadcrumbJsonLd(settings, breadcrumbs)} />
      {faqSchema && <JsonLd data={faqSchema} />}
      <PostViewTracker slug={post.slug} />

      <Breadcrumbs items={breadcrumbs} />

      <header>
        <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
          <span className="rounded-full bg-sky-100 px-3 py-1 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300">
            {post.category}
          </span>
          <span className="inline-flex items-center gap-1 text-slate-500">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            {post.readingTimeMinutes} min read
          </span>
          <span className="inline-flex items-center gap-1 text-slate-500">
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            {post.views.toLocaleString()} views
          </span>
        </div>

        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl lg:text-5xl">
          {post.title}
        </h1>

        {post.excerpt && (
          <p className="mt-4 text-lg leading-relaxed text-slate-600 dark:text-slate-300">
            {post.excerpt}
          </p>
        )}

        <div className="mt-5 flex flex-wrap items-center gap-4 border-y border-slate-200 py-3 text-xs text-slate-500 dark:border-slate-800">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            Published:{" "}
            <time dateTime={publishedDate.toISOString()}>
              {publishedDate.toLocaleDateString("en-US", {
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </time>
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300">
            <RefreshCw className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
            Last Updated:{" "}
            <time dateTime={updatedDate.toISOString()}>
              {updatedDate.toLocaleDateString("en-US", {
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </time>
          </span>
        </div>
      </header>

      {post.coverImage && (
        <div className="relative mt-8 aspect-[16/9] w-full overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800">
          <Image
            src={post.coverImage}
            alt={post.title}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 896px"
            className="object-cover"
          />
        </div>
      )}

      {post.seo?.tldrSummary && (
        <div className="mt-8">
          <TldrBox label="Executive Summary / Key Takeaways" summary={post.seo.tldrSummary} />
        </div>
      )}

      <div className="mt-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-10">
        <MarkdownRenderer content={post.content} />

        {post.tags.length > 0 && (
          <div className="mt-8 flex flex-wrap gap-2 border-t border-slate-100 pt-6 dark:border-slate-800">
            {post.tags.map((tag) => (
              <Link
                key={tag}
                href={`/posts?tag=${encodeURIComponent(tag)}`}
                className="rounded-lg bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
              >
                #{tag}
              </Link>
            ))}
          </div>
        )}
      </div>

      <FaqAccordion faqs={post.seo?.faqs ?? []} />
      <AuthorBioCard
        settings={settings}
        authorName={post.authorName}
        authorRole={post.authorRole}
      />

      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Related Insights</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {related.map((item) => (
              <Link
                key={item._id}
                href={`/posts/${item.slug}`}
                className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-sky-400 dark:border-slate-800 dark:bg-slate-900"
              >
                <span className="text-xs font-semibold text-sky-600 dark:text-sky-400">
                  {item.category}
                </span>
                <h3 className="mt-1 font-bold text-slate-900 dark:text-white">{item.title}</h3>
              </Link>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}

export default function PostDetailPage(props: PageProps<"/posts/[slug]">) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl px-4 py-16 text-sm text-slate-500">
          Loading article...
        </div>
      }
    >
      <PostDetailContent params={props.params} />
    </Suspense>
  );
}
