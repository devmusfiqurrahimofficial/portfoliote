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

async function PortfolioContent({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const sp = await searchParams;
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
      <JsonLd data={buildBreadcrumbJsonLd(settings, breadcrumbs)} />
      <Breadcrumbs items={breadcrumbs} />

      <header className="max-w-3xl">
        <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Portfolio &amp; Case Studies
        </h1>
        <p className="mt-3 text-lg text-slate-600 dark:text-slate-300">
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
              className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                isActive
                  ? "bg-sky-600 text-white"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
              }`}
            >
              {cat}
            </Link>
          );
        })}
      </nav>

      {/* Project Grid */}
      <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((project) => (
          <article
            key={project._id}
            className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="relative h-48 w-full bg-gradient-to-br from-slate-100 to-sky-50 dark:from-slate-800 dark:to-slate-950">
              {project.thumbnail ? (
                <Image
                  src={project.thumbnail}
                  alt={project.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center">
                  <Layers className="h-12 w-12 text-sky-600/40 dark:text-sky-400/40" aria-hidden="true" />
                </div>
              )}
              <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-slate-800 shadow-sm backdrop-blur dark:bg-slate-900/90 dark:text-slate-100">
                {project.category}
              </span>
            </div>

            <div className="flex flex-1 flex-col p-6">
              {project.clientName && (
                <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                  {project.clientName}
                </p>
              )}
              <h2 className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
                <Link href={`/portfolio/${project.slug}`} className="hover:text-sky-600">
                  {project.title}
                </Link>
              </h2>
              <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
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
                      className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-6 flex items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                <Link
                  href={`/portfolio/${project.slug}`}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-600 hover:underline dark:text-sky-400"
                >
                  <span>Case Study</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                  >
                    <span>Live Preview</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="mt-10 rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-700">
          No projects published in this category yet.
        </p>
      )}

      <div className="mt-14 rounded-2xl border border-slate-200 bg-slate-50 p-8 text-center dark:border-slate-800 dark:bg-slate-900/60">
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
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-16 text-sm text-slate-500">
          Loading portfolio...
        </div>
      }
    >
      <PortfolioContent searchParams={props.searchParams} />
    </Suspense>
  );
}
