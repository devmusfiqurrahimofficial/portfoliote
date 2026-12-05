import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock } from "lucide-react";
import { getCachedPackages, getCachedSiteSettings } from "@/services/public-data.service";
import { buildMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd } from "@/lib/seo/json-ld";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { formatPrice } from "@/lib/utils";
import { QuoteModalButton } from "@/components/public/QuoteModalButton";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getCachedSiteSettings();
  return buildMetadata({
    settings,
    title: "Web Development Packages",
    description:
      "Transparent, fixed-scope Next.js, WordPress, E-Commerce, and SaaS MVP development packages built for 95+ Core Web Vitals and SEO/GEO.",
    path: "/web-development",
  });
}

async function PackagesContent({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const sp = await searchParams;
  const activeCategory = sp.category || "All";
  const [settings, allPackages] = await Promise.all([
    getCachedSiteSettings(),
    getCachedPackages(),
  ]);

  const categories = ["All", ...Array.from(new Set(allPackages.map((p) => p.category)))];
  const filtered =
    activeCategory === "All"
      ? allPackages
      : allPackages.filter((p) => p.category === activeCategory);

  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Web Development Packages", path: "/web-development" },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <JsonLd data={buildBreadcrumbJsonLd(settings, breadcrumbs)} />
      <Breadcrumbs items={breadcrumbs} />

      <header className="max-w-3xl">
        <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Web Development Packages
        </h1>
        <p className="mt-3 text-lg text-slate-600 dark:text-slate-300">
          Fixed-scope engineering sprints engineered for sub-second speed, strict security, and
          Google + AI search authority.
        </p>
      </header>

      {/* Category Filter Tabs */}
      <div className="mt-8 flex flex-wrap gap-2" role="navigation" aria-label="Package categories">
        {categories.map((cat) => {
          const isActive = cat === activeCategory;
          const href =
            cat === "All"
              ? "/web-development"
              : `/web-development?category=${encodeURIComponent(cat)}`;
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
      </div>

      {/* Package Cards */}
      <div className="mt-10 grid gap-6 lg:grid-cols-3">
        {filtered.map((pkg) => (
          <article
            key={pkg._id}
            className={`flex flex-col rounded-2xl border p-7 shadow-sm ${
              pkg.isPopular
                ? "border-sky-500 bg-sky-50/30 ring-1 ring-sky-500/30 dark:border-sky-400 dark:bg-sky-950/20"
                : "border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                {pkg.category}
              </span>
              {pkg.isPopular && (
                <span className="rounded-full bg-sky-600 px-3 py-0.5 text-xs font-semibold text-white">
                  Popular
                </span>
              )}
            </div>
            <h2 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
              <Link href={`/web-development/${pkg.slug}`} className="hover:underline">
                {pkg.title}
              </Link>
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{pkg.subtitle}</p>
            <div className="mt-5 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-slate-900 dark:text-white">
                {formatPrice(pkg.price, pkg.currency)}
              </span>
              <span className="text-xs text-slate-500">/ {pkg.billingCycle}</span>
            </div>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {pkg.deliveryDays} days delivery
            </p>
            <ul className="mt-6 flex-1 space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
              {pkg.features.map((feat) => (
                <li key={feat} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
            <div className="mt-7 flex flex-col gap-2.5">
              <QuoteModalButton
                label="Order Package"
                inquiryType="package"
                referenceId={pkg.slug}
                referenceTitle={pkg.title}
              />
              <Link
                href={`/web-development/${pkg.slug}`}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Full Specifications <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </article>
        ))}
      </div>

      {/* Comparison Table */}
      {filtered.length > 0 && (
        <section aria-labelledby="compare-heading" className="mt-16">
          <h2
            id="compare-heading"
            className="mb-5 text-2xl font-bold tracking-tight text-slate-900 dark:text-white"
          >
            Package Comparison Matrix
          </h2>
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3.5">Package</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Investment</th>
                  <th className="px-5 py-3.5">Timeline</th>
                  <th className="px-5 py-3.5">Core Highlights</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {filtered.map((pkg) => (
                  <tr key={pkg._id}>
                    <td className="px-5 py-4 font-semibold text-slate-900 dark:text-white">
                      <Link href={`/web-development/${pkg.slug}`} className="hover:underline">
                        {pkg.title}
                      </Link>
                    </td>
                    <td className="px-5 py-4 text-slate-600 dark:text-slate-300">
                      {pkg.category}
                    </td>
                    <td className="px-5 py-4 font-semibold">
                      {formatPrice(pkg.price, pkg.currency)}
                    </td>
                    <td className="px-5 py-4 text-slate-600 dark:text-slate-300">
                      {pkg.deliveryDays} days
                    </td>
                    <td className="px-5 py-4 text-slate-600 dark:text-slate-300">
                      {pkg.features.slice(0, 2).join(" • ")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}

export default function WebDevelopmentPage(props: PageProps<"/web-development">) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-16 text-sm text-slate-500">
          Loading packages...
        </div>
      }
    >
      <PackagesContent searchParams={props.searchParams} />
    </Suspense>
  );
}
