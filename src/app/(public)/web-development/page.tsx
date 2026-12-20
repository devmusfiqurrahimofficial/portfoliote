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
import { ScrollReveal } from "@/components/public/ScrollReveal";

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

async function PackagesContent({ sp, isFallback = false }: { sp: { category?: string }; isFallback?: boolean }) {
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
      {/* The fallback copy is replaced by the streamed one; only one should carry JSON-LD. */}
      {!isFallback && <JsonLd data={buildBreadcrumbJsonLd(settings, breadcrumbs)} />}
      <Breadcrumbs items={breadcrumbs} />

      <header className="animate-fade-up max-w-3xl">
        <h1 className="text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
          Web Development Packages
        </h1>
        <p className="mt-3 text-lg text-zinc-600 dark:text-zinc-400">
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
      </div>

      {/* Package Cards */}
      <div className="mt-10 grid gap-6 lg:grid-cols-3">
        {filtered.map((pkg, idx) => (
          <ScrollReveal key={pkg._id} delay={(idx % 3) * 80} className="flex">
            <article
              className={`card-elevated-interactive flex w-full flex-col rounded-2xl border p-7 transition-all duration-200 hover:-translate-y-1 ${
              pkg.isPopular
                ? "border-indigo-600/80 bg-white ring-1 ring-indigo-600/20 dark:border-indigo-400/70 dark:bg-zinc-900 dark:ring-indigo-400/20"
                : "border-transparent bg-white hover:border-transparent dark:border-zinc-800 dark:bg-zinc-900"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                {pkg.category}
              </span>
              {pkg.isPopular && (
                <span className="rounded-full bg-indigo-600 px-3 py-0.5 text-xs font-semibold text-white dark:bg-indigo-500">
                  Popular
                </span>
              )}
            </div>
            <h2 className="mt-2 text-2xl font-bold text-zinc-900 dark:text-white">
              <Link href={`/web-development/${pkg.slug}`} className="hover:underline">
                {pkg.title}
              </Link>
            </h2>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">{pkg.subtitle}</p>
            <div className="mt-5 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-zinc-900 dark:text-white">
                {formatPrice(pkg.price, pkg.currency)}
              </span>
              <span className="text-xs text-zinc-500">/ {pkg.billingCycle}</span>
            </div>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-zinc-500">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {pkg.deliveryDays} days delivery
            </p>
            <ul className="mt-6 flex-1 space-y-2.5 text-sm text-zinc-700 dark:text-zinc-300">
              {pkg.features.map((feat) => (
                <li key={feat} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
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
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-800 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-zinc-300 hover:bg-zinc-50 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                Full Specifications <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            </article>
          </ScrollReveal>
        ))}
      </div>

      {/* Comparison Table */}
      {filtered.length > 0 && (
        <ScrollReveal>
          <section aria-labelledby="compare-heading" className="mt-16">
            <h2
              id="compare-heading"
              className="mb-5 text-2xl font-bold tracking-tight text-zinc-900 dark:text-white"
            >
              Package Comparison Matrix
            </h2>
            <div className="card-elevated overflow-x-auto rounded-2xl border border-transparent bg-white dark:border-zinc-800 dark:bg-zinc-900">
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
        </ScrollReveal>
      )}
    </div>
  );
}

export default function WebDevelopmentPage(props: PageProps<"/web-development">) {
  return (
    // Fallback is the unfiltered list from cache, so the first HTML carries real content, not a loading message.
    <Suspense fallback={<PackagesContent sp={{}} isFallback />}>
      {props.searchParams.then((sp) => <PackagesContent sp={sp} />)}
    </Suspense>
  );
}
