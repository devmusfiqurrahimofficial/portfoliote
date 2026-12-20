import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCachedDiscoveryBundle, staticSlugParams } from "@/services/discovery.service";
import { CheckCircle2 } from "lucide-react";
import {
  getCachedServiceBySlug,
  getCachedServices,
  getCachedSiteSettings,
} from "@/services/public-data.service";
import { buildMetadata } from "@/lib/seo/metadata";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildServiceJsonLd,
} from "@/lib/seo/json-ld";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { TldrBox } from "@/components/seo/TldrBox";
import { FaqAccordion } from "@/components/seo/FaqAccordion";
import { AuthorBioCard } from "@/components/seo/AuthorBioCard";
import { QuoteModalButton } from "@/components/public/QuoteModalButton";
import { formatPrice } from "@/lib/utils";

export async function generateMetadata(
  props: PageProps<"/services/[slug]">
): Promise<Metadata> {
  const { slug } = await props.params;
  const [settings, service] = await Promise.all([
    getCachedSiteSettings(),
    getCachedServiceBySlug(slug),
  ]);
  if (!service) {
    return buildMetadata({ settings, title: "Service Not Found", path: `/services/${slug}` });
  }
  return buildMetadata({
    settings,
    title: service.title,
    description: service.summary || service.seo?.tldrSummary,
    path: `/services/${service.slug}`,
    seo: service.seo,
  });
}

async function ServiceDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [settings, service, allServices] = await Promise.all([
    getCachedSiteSettings(),
    getCachedServiceBySlug(slug),
    getCachedServices(),
  ]);

  if (!service) {
    notFound();
  }

  const related = allServices.filter((s) => s.slug !== service.slug).slice(0, 3);
  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Services", path: "/services" },
    { name: service.title, path: `/services/${service.slug}` },
  ];
  const faqSchema = buildFaqJsonLd(service.seo?.faqs ?? []);

  return (
    <article className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <JsonLd data={buildServiceJsonLd(settings, service)} />
      <JsonLd data={buildBreadcrumbJsonLd(settings, breadcrumbs)} />
      {faqSchema && <JsonLd data={faqSchema} />}

      <Breadcrumbs items={breadcrumbs} />

      <div className="animate-fade-up card-elevated rounded-3xl border border-transparent bg-white p-8 dark:border-zinc-800 dark:bg-zinc-900">
        <span className="inline-flex rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
          Agency Service
        </span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white sm:text-4xl">
          {service.title}
        </h1>
        {service.tagline && (
          <p className="mt-2 text-lg font-medium text-indigo-600 dark:text-indigo-400">
            {service.tagline}
          </p>
        )}
        <p className="mt-3 text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
          {service.summary}
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-y border-zinc-100 py-5 dark:border-zinc-800">
          <div>
            <span className="block text-xs uppercase text-zinc-500">Starting Investment</span>
            <span className="text-3xl font-extrabold text-zinc-900 dark:text-white">
              {formatPrice(service.price, service.currency)}
            </span>
          </div>
          <QuoteModalButton
            label="Request Service Quote"
            inquiryType="service"
            referenceId={service.slug}
            referenceTitle={service.title}
          />
        </div>

        {service.seo?.tldrSummary && (
          <div className="mt-6">
            <TldrBox summary={service.seo.tldrSummary} />
          </div>
        )}

        {service.deliverables.length > 0 && (
          <section className="mt-8">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Key Deliverables
            </h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {service.deliverables.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm">
                  <CheckCircle2
                    className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500"
                    aria-hidden="true"
                  />
                  <span className="text-slate-700 dark:text-slate-200">{item}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {service.processSteps.length > 0 && (
          <section className="mt-10">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Execution Process
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              {service.processSteps.map((step, idx) => (
                <div
                  key={step.title}
                  className="rounded-2xl border border-zinc-200/80 bg-zinc-50/50 p-5 dark:border-zinc-800 dark:bg-zinc-950/50"
                >
                  <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    Step 0{idx + 1}
                  </span>
                  <h3 className="mt-1 font-bold text-zinc-900 dark:text-white">{step.title}</h3>
                  <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      <FaqAccordion faqs={service.seo?.faqs ?? []} />
      <AuthorBioCard settings={settings} />

      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Related Services</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {related.map((item) => (
              <Link
                key={item._id}
                href={`/services/${item.slug}`}
                className="card-elevated-interactive rounded-2xl border border-transparent bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-transparent dark:border-zinc-800 dark:bg-zinc-900"
              >
                <h3 className="font-bold text-zinc-900 dark:text-white">{item.title}</h3>
                <p className="mt-2 text-sm font-semibold text-zinc-600 dark:text-zinc-300">
                  From {formatPrice(item.price, item.currency)}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}

export async function generateStaticParams() {
  return staticSlugParams((await getCachedDiscoveryBundle()).services);
}

// Rendered without a loading boundary: content, price, FAQ and JSON-LD prerender into the first HTML, and unknown slugs get a real 404.
export default function ServiceDetailPage(props: PageProps<"/services/[slug]">) {
  return <ServiceDetailContent params={props.params} />;
}
