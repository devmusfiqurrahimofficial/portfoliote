import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getCachedDiscoveryBundle, staticSlugParams } from "@/services/discovery.service";
import { CheckCircle2, ExternalLink } from "lucide-react";
import {
  getCachedProjectBySlug,
  getCachedProjects,
  getCachedSiteSettings,
} from "@/services/public-data.service";
import { buildMetadata } from "@/lib/seo/metadata";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildProjectJsonLd,
} from "@/lib/seo/json-ld";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { TldrBox } from "@/components/seo/TldrBox";
import { FaqAccordion } from "@/components/seo/FaqAccordion";
import { AuthorBioCard } from "@/components/seo/AuthorBioCard";
import { QuoteModalButton } from "@/components/public/QuoteModalButton";

export async function generateMetadata(
  props: PageProps<"/portfolio/[slug]">
): Promise<Metadata> {
  const { slug } = await props.params;
  const [settings, project] = await Promise.all([
    getCachedSiteSettings(),
    getCachedProjectBySlug(slug),
  ]);
  if (!project) {
    return buildMetadata({ settings, title: "Project Not Found", path: `/portfolio/${slug}` });
  }
  return buildMetadata({
    settings,
    title: project.title,
    description: project.summary || project.seo?.tldrSummary,
    path: `/portfolio/${project.slug}`,
    seo: project.seo,
    fallbackOgImage: project.thumbnail || undefined,
  });
}

async function ProjectDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [settings, project, allProjects] = await Promise.all([
    getCachedSiteSettings(),
    getCachedProjectBySlug(slug),
    getCachedProjects({ limit: 6 }),
  ]);

  if (!project) {
    notFound();
  }

  const related = allProjects.filter((p) => p.slug !== project.slug).slice(0, 3);
  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Portfolio", path: "/portfolio" },
    { name: project.title, path: `/portfolio/${project.slug}` },
  ];
  const faqSchema = buildFaqJsonLd(project.seo?.faqs ?? []);

  return (
    <article className="mx-auto max-w-5xl px-4 py-12 wrap-anywhere sm:px-6 lg:px-8">
      <JsonLd data={buildProjectJsonLd(settings, project)} />
      <JsonLd data={buildBreadcrumbJsonLd(settings, breadcrumbs)} />
      {faqSchema && <JsonLd data={faqSchema} />}

      <Breadcrumbs items={breadcrumbs} />

      <div className="animate-fade-up card-elevated rounded-3xl border border-transparent bg-white p-8 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex rounded-full bg-zinc-100 px-3 py-1 text-xs font-semibold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
            {project.category}
          </span>
          {project.clientName && (
            <span className="text-xs font-medium text-zinc-500">
              Client: {project.clientName}
            </span>
          )}
        </div>

        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white sm:text-4xl">
          {project.title}
        </h1>
        <p className="mt-3 text-lg text-zinc-600 dark:text-zinc-400">{project.summary}</p>

        {project.thumbnail && (
          <div className="relative mt-6 aspect-[16/9] w-full overflow-hidden rounded-2xl border border-transparent dark:border-slate-800">
            <Image
              src={project.thumbnail}
              alt={project.thumbnailAlt || project.title}
              fill
              preload
              sizes="(max-width: 1024px) 100vw, 960px"
              className="object-cover"
            />
          </div>
        )}

        <div className="mt-6 flex flex-wrap gap-3">
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-indigo-500 hover:shadow-md dark:bg-indigo-500 dark:hover:bg-indigo-400"
            >
              <span>Visit Live Site</span>
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          )}
          <QuoteModalButton
            label="Build Something Similar"
            inquiryType="quote"
            referenceId={project.slug}
            referenceTitle={`Similar to ${project.title}`}
            variant={project.liveUrl ? "outline" : "primary"}
          />
        </div>

        {project.seo?.tldrSummary && (
          <div className="mt-8">
            <TldrBox summary={project.seo.tldrSummary} />
          </div>
        )}

        {project.impactMetrics.length > 0 && (
          <section className="mt-8">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Measured Business Impact
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {project.impactMetrics.map((metric) => (
                <div
                  key={metric}
                  className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-sm font-semibold text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
                >
                  <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span>{metric}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {(project.challenge || project.solution) && (
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {project.challenge && (
              <section className="rounded-2xl border border-transparent p-6 dark:border-slate-800">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Engineering Challenge
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {project.challenge}
                </p>
              </section>
            )}
            {project.solution && (
              <section className="rounded-2xl border border-transparent p-6 dark:border-slate-800">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Architecture &amp; Solution
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {project.solution}
                </p>
              </section>
            )}
          </div>
        )}

        {project.techStack.length > 0 && (
          <section className="mt-8">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Technology Stack</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {project.techStack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  {tech}
                </span>
              ))}
            </div>
          </section>
        )}
      </div>

      <FaqAccordion faqs={project.seo?.faqs ?? []} />
      <AuthorBioCard settings={settings} />

      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            More Case Studies
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {related.map((item) => (
              <Link
                key={item._id}
                href={`/portfolio/${item.slug}`}
                className="card-elevated-interactive rounded-2xl border border-transparent bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-transparent dark:border-zinc-800 dark:bg-zinc-900"
              >
                <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                  {item.category}
                </span>
                <h3 className="mt-1 font-bold text-zinc-900 dark:text-white">{item.title}</h3>
              </Link>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}

export async function generateStaticParams() {
  return staticSlugParams((await getCachedDiscoveryBundle()).projects);
}

// Rendered without a loading boundary: content, price, FAQ and JSON-LD prerender into the first HTML, and unknown slugs get a real 404.
export default function ProjectDetailPage(props: PageProps<"/portfolio/[slug]">) {
  return <ProjectDetailContent params={props.params} />;
}
