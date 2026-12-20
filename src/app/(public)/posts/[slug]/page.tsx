import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getCachedDiscoveryBundle, staticSlugParams } from "@/services/discovery.service";
import { ArrowRight, Calendar, Clock, Eye, FileText, RefreshCw } from "lucide-react";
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
import { extractMarkdownHeadings } from "@/lib/markdown-headings";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { TldrBox } from "@/components/seo/TldrBox";
import { FaqAccordion } from "@/components/seo/FaqAccordion";
import { AuthorBioCard } from "@/components/seo/AuthorBioCard";
import { MarkdownRenderer } from "@/components/public/MarkdownRenderer";
import { PostViewTracker } from "@/components/public/PostViewTracker";
import { LivePostViews } from "@/components/public/LivePostViews";
import { TableOfContents, type TocItem } from "@/components/public/TableOfContents";
import { InsightCard } from "@/components/public/InsightCard";
import { ScrollReveal } from "@/components/public/ScrollReveal";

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
  const [settings, post, allPostsResult] = await Promise.all([
    getCachedSiteSettings(),
    getCachedPostBySlug(slug),
    getCachedPosts({ page: 1, limit: 30 }),
  ]);

  if (!post) {
    notFound();
  }

  const otherPosts = allPostsResult.items.filter((p) => p.slug !== post.slug);

  // Sidebar Related Insights: prioritize same category, then recent posts
  const sameCategory = otherPosts.filter((p) => p.category === post.category);
  const differentCategory = otherPosts.filter((p) => p.category !== post.category);
  const relatedSidebar = [...sameCategory, ...differentCategory].slice(0, 3);

  // Bottom "More insights": prioritize 3 featured posts, falling back to recent if fewer than 3 are marked featured
  const featuredPosts = otherPosts.filter((p) => p.isFeatured);
  const moreInsights = [
    ...featuredPosts,
    ...otherPosts.filter((p) => !p.isFeatured),
  ].slice(0, 3);

  const markdownHeadings = extractMarkdownHeadings(post.content);
  const tocHeadings: TocItem[] = markdownHeadings.map(({ id, text, level }) => ({
    id,
    text,
    level,
  }));
  if ((post.seo?.faqs?.length ?? 0) > 0) {
    tocHeadings.push({
      id: "faq-section",
      text: "Frequently Asked Questions",
      level: 2,
    });
  }
  if (tocHeadings.length === 0) {
    tocHeadings.push({
      id: "article-body",
      text: post.title,
      level: 2,
    });
  }

  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Insights", path: "/posts" },
    { name: post.title, path: `/posts/${post.slug}` },
  ];
  const faqSchema = buildFaqJsonLd(post.seo?.faqs ?? []);

  const publishedDate = new Date(post.publishedAt ?? post.createdAt);
  const updatedDate = new Date(post.updatedAt ?? post.createdAt);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <JsonLd data={buildPostJsonLd(settings, post)} />
      <JsonLd data={buildBreadcrumbJsonLd(settings, breadcrumbs)} />
      {faqSchema && <JsonLd data={faqSchema} />}
      <PostViewTracker slug={post.slug} />

      <Breadcrumbs items={breadcrumbs} />

      <div className="grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,3fr)]">
        {/* Left Main Blog Content (~70% space on desktop) */}
        <article className="min-w-0">
          <header className="animate-fade-up">
            <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
              <span className="rounded-full bg-indigo-50 px-3 py-1 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                {post.category}
              </span>
              <span className="inline-flex items-center gap-1 text-zinc-500">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                {post.readingTimeMinutes} min read
              </span>
              <span className="inline-flex items-center gap-1 text-zinc-500">
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                <LivePostViews
                  slug={post.slug}
                  initialViews={post.views}
                  suffix=" views"
                  syncOnMount={false}
                />
              </span>
            </div>

            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white sm:text-4xl lg:text-5xl">
              {post.title}
            </h1>

            {post.excerpt && (
              <p className="mt-4 text-lg leading-relaxed text-zinc-600 dark:text-zinc-400">
                {post.excerpt}
              </p>
            )}

            <div className="mt-5 flex flex-wrap items-center gap-4 border-y border-zinc-200 py-3 text-xs text-zinc-500 dark:border-zinc-800">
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
              <span className="inline-flex items-center gap-1.5 font-medium text-zinc-700 dark:text-zinc-300">
                <RefreshCw className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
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
            <div className="relative mt-8 aspect-[16/9] w-full overflow-hidden rounded-2xl border border-transparent dark:border-slate-800">
              <Image
                src={post.coverImage}
                alt={post.coverImageAlt || post.title}
                fill
                preload
                sizes="(max-width: 1024px) 100vw, 840px"
                className="object-cover"
              />
            </div>
          )}

          {post.seo?.tldrSummary && (
            <div className="mt-8">
              <TldrBox label="Executive Summary / Key Takeaways" summary={post.seo.tldrSummary} />
            </div>
          )}

          <div
            id="article-body"
            className="card-elevated mt-8 scroll-mt-24 rounded-3xl border border-transparent bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900 sm:p-10"
          >
            <MarkdownRenderer content={post.content} />

            {post.tags.length > 0 && (
              <div className="mt-8 flex flex-wrap gap-2 border-t border-zinc-100 pt-6 dark:border-zinc-800">
                {post.tags.map((tag) => (
                  <Link
                    key={tag}
                    href={`/posts?tag=${encodeURIComponent(tag)}`}
                    className="rounded-lg bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-200 hover:text-zinc-950 dark:bg-zinc-800 dark:text-zinc-300"
                  >
                    #{tag}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div id="faq-section" className="scroll-mt-24">
            <FaqAccordion faqs={post.seo?.faqs ?? []} />
          </div>

          <AuthorBioCard
            settings={settings}
            authorName={post.authorName}
            authorRole={post.authorRole}
          />
        </article>

        {/* Right Sticky Sidebar (~30% space on desktop) */}
        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <TableOfContents headings={tocHeadings} title="What's on the page" />

          {relatedSidebar.length > 0 && (
            <section className="card-elevated rounded-2xl border border-transparent bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
              <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-white">
                Related insights
              </h2>
              <div className="mt-4 space-y-4 divide-y divide-zinc-100 dark:divide-zinc-800">
                {relatedSidebar.map((item, idx) => (
                  <Link
                    key={item._id}
                    href={`/posts/${item.slug}`}
                    className={`group flex items-start gap-3 ${idx > 0 ? "pt-4" : ""}`}
                  >
                    <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-lg border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-800">
                      {item.coverImage ? (
                        <Image
                          src={item.coverImage}
                          alt={item.coverImageAlt || item.title}
                          fill
                          sizes="80px"
                          className="object-cover transition duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-zinc-100 dark:bg-zinc-800">
                          <FileText
                            className="h-4 w-4 text-zinc-400"
                            aria-hidden="true"
                          />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="block text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
                        {item.category}
                      </span>
                      <h3 className="mt-0.5 line-clamp-2 text-sm font-semibold leading-snug text-zinc-900 transition group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
                        {item.title}
                      </h3>
                      <span className="mt-1 block text-[11px] text-zinc-500">
                        {item.readingTimeMinutes} min read
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </aside>
      </div>

      {/* Bottom Featured More Insights Section */}
      {moreInsights.length > 0 && (
        <ScrollReveal>
          <section className="mt-16 border-t border-zinc-200/80 pt-12 dark:border-zinc-800">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                Keep reading
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-zinc-900 dark:text-white sm:text-3xl">
                More insights
              </h2>
            </div>

            <Link
              href="/posts"
              className="inline-flex items-center gap-1.5 self-start rounded-xl border border-zinc-200 bg-white px-4 py-2 text-sm font-semibold text-zinc-900 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-zinc-300 hover:bg-zinc-50 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900 dark:text-white dark:hover:border-zinc-700 sm:self-auto"
            >
              <span>All insights</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {moreInsights.map((item) => (
              <InsightCard
                key={item._id}
                post={item}
                compact={true}
                headingAs="h3"
                showTags={false}
              />
            ))}
          </div>
          </section>
        </ScrollReveal>
      )}
    </div>
  );
}

export async function generateStaticParams() {
  return staticSlugParams((await getCachedDiscoveryBundle()).posts);
}

// Rendered without a loading boundary: content, price, FAQ and JSON-LD prerender into the first HTML, and unknown slugs get a real 404.
export default function PostDetailPage(props: PageProps<"/posts/[slug]">) {
  return <PostDetailContent params={props.params} />;
}
