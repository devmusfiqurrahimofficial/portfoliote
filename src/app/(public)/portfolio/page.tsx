import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ExternalLink, Layers } from "lucide-react";
import { getCachedProjects, getCachedSiteSettings } from "@/services/public-data.service";
import { buildMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd } from "@/lib/seo/json-ld";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { QuoteModalButton } from "@/components/public/QuoteModalButton";
import { ScrollReveal } from "@/components/public/ScrollReveal";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getCachedSiteSettings();
  return buildMetadata({
    settings,
    title: "Portfolio & Case Studies",
    description:
      "Production Next.js, SaaS, headless e-commerce, and technical SEO/GEO case studies engineered for measurable speed and conversion.",
    path: "/portfolio",
  });
}

async function PortfolioContent({ sp, isFallback = false }: { sp: { category?: string }; isFallback?: boolean }) {
  const activeCategory = sp.category || "All";
  const [settings, allProjects] = await Promise.all([
    getCachedSiteSettings(),
    getCachedProjects(),
  ]);

  const categories = ["All", ...Array.from(new Set(allProjects.map((p) => p.category)))];
  const filtered =
    activeCategory === "All"
      ? allProjects
      : allProjects.filter((p) => p.category === activeCategory);

  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Portfolio", path: "/portfolio" },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* The fallback copy is replaced by the streamed one; only one should carry JSON-LD. */}
      {!isFallback && <JsonLd data={buildBreadcrumbJsonLd(settings, breadcrumbs)} />}
      <Breadcrumbs items={breadcrumbs} />

      <header className="animate-fade-up max-w-3xl">
        <h1 className="text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
          Portfolio &amp; Case Studies
        </h1>
        <p className="mt-3 text-lg text-zinc-600 dark:text-zinc-400">
          Real production platforms built with strict TypeScript, optimized MongoDB queries, and
          measurable search &amp; conversion outcomes.
        </p>
      </header>

      {/* Category Filter Pills */}
      <nav aria-label="Project categories" className="mt-8 flex flex-wrap gap-2">
        {categories.map((cat) => {
          const isActive = cat === activeCategory;
          const href =
            cat === "All"
              ? "/portfolio"
              : `/portfolio?category=${encodeURIComponent(cat)}`;
          return (
            <Link
              key={cat}
              href={href}
              className={`rounded-full px-4 py-2 text-sm font-medium transition-all duration-200 hover:-translate-y-0.5 ${
                isActive
                  ? "bg-zinc-900 text-white shadow-sm dark:bg-zinc-100 dark:text-zinc-900"
                  : "border border-zinc-200 bg-white text-zinc-700 shadow-xs hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-950 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
              }`}
            >
              {cat}
            </Link>
          );
        })}
      </nav>

      {/* Project Grid */}
      <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((project, idx) => (
          <ScrollReveal key={project._id} delay={(idx % 3) * 80} className="flex">
            <article
              className="card-elevated-interactive flex w-full flex-col overflow-hidden rounded-2xl border border-transparent bg-white transition-all duration-200 hover:-translate-y-1 hover:border-transparent dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700"
            >
            <div className="relative h-48 w-full bg-zinc-100 dark:bg-zinc-800">
              {project.thumbnail ? (
                <Image
                  src={project.thumbnail}
                  alt={project.thumbnailAlt || project.title}
                  fill
                  preload={idx === 0}
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center">
                  <Layers className="h-12 w-12 text-zinc-400 dark:text-zinc-500" aria-hidden="true" />
                </div>
              )}
              <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-zinc-800 shadow-xs backdrop-blur dark:bg-zinc-900/90 dark:text-zinc-100">
                {project.category}
              </span>
            </div>

            <div className="flex flex-1 flex-col p-6 wrap-anywhere">
              {project.clientName && (
                <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                  {project.clientName}
                </p>
              )}
              <h2 className="mt-1 text-xl font-bold text-zinc-900 dark:text-white">
                <Link href={`/portfolio/${project.slug}`} className="transition-colors hover:text-zinc-600 dark:hover:text-zinc-300">
                  {project.title}
                </Link>
              </h2>
              <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                {project.summary}
              </p>

              {project.impactMetrics.length > 0 && (
                <ul className="mt-4 space-y-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  {project.impactMetrics.slice(0, 2).map((metric) => (
                    <li key={metric}>• {metric}</li>
                  ))}
                </ul>
              )}

              {project.techStack.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {project.techStack.slice(0, 5).map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-6 flex items-center justify-between gap-3 border-t border-zinc-100 pt-4 dark:border-zinc-800">
                <Link
                  href={`/portfolio/${project.slug}`}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                >
                  <span>Case Study</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
                  >
                    <span>Live Preview</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
            </article>
          </ScrollReveal>
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="mt-10 rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-700">
          No projects published in this category yet.
        </p>
      )}

      <div className="mt-14 rounded-2xl border border-transparent bg-slate-50 p-8 text-center dark:border-slate-800 dark:bg-slate-900/60">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
          Want Similar Results for Your Brand?
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-sm text-slate-600 dark:text-slate-300">
          Share your goals and timeline to receive a tailored technical architecture proposal.
        </p>
        <div className="mt-5 flex justify-center">
          <QuoteModalButton
            label="Start a Similar Project"
            inquiryType="quote"
            referenceId="portfolio-inquiry"
            referenceTitle="Custom Project Inquiry"
          />
        </div>
      </div>
    </div>
  );
}

export default function PortfolioPage(props: PageProps<"/portfolio">) {
  return (
    // Fallback is the unfiltered list from cache, so the first HTML carries real content, not a loading message.
    <Suspense fallback={<PortfolioContent sp={{}} isFallback />}>
      {props.searchParams.then((sp) => <PortfolioContent sp={sp} />)}
    </Suspense>
  );
}
