import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Code2 } from "lucide-react";
import { getCachedServices, getCachedSiteSettings } from "@/services/public-data.service";
import { buildMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd } from "@/lib/seo/json-ld";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { QuoteModalButton } from "@/components/public/QuoteModalButton";
import { formatPrice } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getCachedSiteSettings();
  return buildMetadata({
    settings,
    title: "Agency Services",
    description:
      "Specialized Next.js engineering, MongoDB architecture, Technical SEO & GEO optimization, and conversion UI/UX services.",
    path: "/services",
  });
}

export default async function ServicesPage() {
  const [settings, services] = await Promise.all([
    getCachedSiteSettings(),
    getCachedServices(),
  ]);

  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Services", path: "/services" },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <JsonLd data={buildBreadcrumbJsonLd(settings, breadcrumbs)} />
      <Breadcrumbs items={breadcrumbs} />

      <header className="max-w-3xl">
        <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Specialized Agency Services
        </h1>
        <p className="mt-3 text-lg text-slate-600 dark:text-slate-300">
          Targeted engineering and SEO/GEO retainers designed to upgrade speed, search authority,
          and product conversion.
        </p>
      </header>

      <div className="mt-10 grid gap-6 lg:grid-cols-3">
        {services.map((service) => (
          <article
            key={service._id}
            className="flex flex-col rounded-2xl border border-slate-200 bg-white p-7 shadow-sm transition hover:border-sky-400 dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300">
                <Code2 className="h-5 w-5" aria-hidden="true" />
              </div>
              <span className="text-sm font-semibold text-slate-500">
                From{" "}
                <strong className="text-lg text-slate-900 dark:text-white">
                  {formatPrice(service.price, service.currency)}
                </strong>
              </span>
            </div>

            <h2 className="mt-5 text-xl font-bold text-slate-900 dark:text-white">
              <Link href={`/services/${service.slug}`} className="hover:text-sky-600">
                {service.title}
              </Link>
            </h2>
            {service.tagline && (
              <p className="mt-1 text-sm font-medium text-sky-600 dark:text-sky-400">
                {service.tagline}
              </p>
            )}
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {service.summary}
            </p>

            {service.deliverables.length > 0 && (
              <ul className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-sm text-slate-700 dark:border-slate-800 dark:text-slate-300">
                {service.deliverables.slice(0, 4).map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-auto flex flex-col gap-2.5 pt-6">
              <QuoteModalButton
                label="Get Quote"
                inquiryType="service"
                referenceId={service.slug}
                referenceTitle={service.title}
              />
              <Link
                href={`/services/${service.slug}`}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <span>View Deliverables</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
