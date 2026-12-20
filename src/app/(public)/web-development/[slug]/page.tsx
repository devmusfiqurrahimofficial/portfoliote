import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCachedDiscoveryBundle, staticSlugParams } from "@/services/discovery.service";
import { CheckCircle2, Clock } from "lucide-react";
import {
  getCachedPackageBySlug,
  getCachedPackages,
  getCachedSiteSettings,
} from "@/services/public-data.service";
import { buildMetadata } from "@/lib/seo/metadata";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildPackageJsonLd,
} from "@/lib/seo/json-ld";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { TldrBox } from "@/components/seo/TldrBox";
import { FaqAccordion } from "@/components/seo/FaqAccordion";
import { AuthorBioCard } from "@/components/seo/AuthorBioCard";
import { QuoteModalButton } from "@/components/public/QuoteModalButton";
import { formatPrice } from "@/lib/utils";

export async function generateMetadata(
  props: PageProps<"/web-development/[slug]">
): Promise<Metadata> {
  const { slug } = await props.params;
  const [settings, pkg] = await Promise.all([
    getCachedSiteSettings(),
    getCachedPackageBySlug(slug),
  ]);
  if (!pkg) {
    return buildMetadata({ settings, title: "Package Not Found", path: `/web-development/${slug}` });
  }
  return buildMetadata({
    settings,
    title: pkg.title,
    description: pkg.subtitle || pkg.seo?.tldrSummary,
    path: `/web-development/${pkg.slug}`,
    seo: pkg.seo,
  });
}

async function PackageDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [settings, pkg, allPackages] = await Promise.all([
    getCachedSiteSettings(),
    getCachedPackageBySlug(slug),
    getCachedPackages(),
  ]);

  if (!pkg) {
    notFound();
  }

  const related = allPackages.filter((p) => p.slug !== pkg.slug).slice(0, 3);
  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Web Development", path: "/web-development" },
    { name: pkg.title, path: `/web-development/${pkg.slug}` },
  ];
  const faqSchema = buildFaqJsonLd(pkg.seo?.faqs ?? []);

  return (
    <article className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <JsonLd data={buildPackageJsonLd(settings, pkg)} />
      <JsonLd data={buildBreadcrumbJsonLd(settings, breadcrumbs)} />
      {faqSchema && <JsonLd data={faqSchema} />}

      <Breadcrumbs items={breadcrumbs} />

      <div className="animate-fade-up card-elevated rounded-3xl border border-transparent bg-white p-8 dark:border-zinc-800 dark:bg-zinc-900">
        <span className="inline-flex rounded-full bg-zinc-100 px-3 py-1 text-xs font-semibold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
          {pkg.category}
        </span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white sm:text-4xl">
          {pkg.title}
        </h1>
        <p className="mt-3 text-lg text-zinc-600 dark:text-zinc-400">{pkg.subtitle}</p>

        <div className="mt-6 flex flex-wrap items-center gap-6 border-y border-zinc-100 py-5 dark:border-zinc-800">
          <div>
            <span className="block text-xs uppercase text-zinc-500">Investment</span>
            <span className="text-3xl font-extrabold text-zinc-900 dark:text-white">
              {formatPrice(pkg.price, pkg.currency)}
            </span>{" "}
            <span className="text-xs text-zinc-500">/ {pkg.billingCycle}</span>
          </div>
          <div>
            <span className="block text-xs uppercase text-zinc-500">Turnaround</span>
            <span className="inline-flex items-center gap-1.5 text-base font-semibold text-zinc-900 dark:text-white">
              <Clock className="h-4 w-4 text-zinc-500 dark:text-zinc-400" aria-hidden="true" />
              {pkg.deliveryDays} Days
            </span>
          </div>
          <div className="sm:ml-auto">
            <QuoteModalButton
              label="Start This Package"
              inquiryType="package"
              referenceId={pkg.slug}
              referenceTitle={pkg.title}
            />
          </div>
        </div>

        <div className="mt-6">
          <TldrBox summary={pkg.seo?.tldrSummary} />
        </div>

        <section aria-labelledby="features-heading" className="mt-8">
          <h2
            id="features-heading"
            className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white"
          >
            What’s Included in This Package
          </h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {pkg.features.map((feat) => (
              <li
                key={feat}
                className="flex items-start gap-2.5 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 text-sm text-slate-800 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-200"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <FaqAccordion faqs={pkg.seo?.faqs} />
      <AuthorBioCard settings={settings} />

      {related.length > 0 && (
        <section aria-labelledby="related-packages" className="mt-14">
          <h2 id="related-packages" className="mb-5 text-2xl font-bold text-slate-900 dark:text-white">
            Related Web Development Packages
          </h2>
          <div className="grid gap-5 md:grid-cols-3">
            {related.map((item) => (
              <Link
                key={item._id}
                href={`/web-development/${item.slug}`}
                className="card-elevated-interactive rounded-2xl border border-transparent bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-transparent dark:border-zinc-800 dark:bg-zinc-900"
              >
                <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">{item.category}</p>
                <h3 className="mt-1 font-bold text-zinc-900 dark:text-white">{item.title}</h3>
                <p className="mt-2 text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                  {formatPrice(item.price, item.currency)}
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
  return staticSlugParams((await getCachedDiscoveryBundle()).packages);
}

// Rendered without a loading boundary: content, price, FAQ and JSON-LD prerender into the first HTML, and unknown slugs get a real 404.
export default function PackageDetailPage(props: PageProps<"/web-development/[slug]">) {
  return <PackageDetailContent params={props.params} />;
}
