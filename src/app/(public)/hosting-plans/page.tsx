import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Server } from "lucide-react";
import { getCachedHostingPlans, getCachedSiteSettings } from "@/services/public-data.service";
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
    title: "Managed NVMe Cloud Hosting Plans",
    description:
      "High-speed managed NVMe cloud hosting with daily backups, wildcard SSL, and zero-downtime migrations for Next.js and WordPress.",
    path: "/hosting-plans",
  });
}

export default async function HostingPlansPage() {
  const [settings, plans] = await Promise.all([
    getCachedSiteSettings(),
    getCachedHostingPlans(),
  ]);

  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Hosting Plans", path: "/hosting-plans" },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <JsonLd data={buildBreadcrumbJsonLd(settings, breadcrumbs)} />
      <Breadcrumbs items={breadcrumbs} />

      <header className="max-w-3xl">
        <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Managed Cloud Hosting Plans
        </h1>
        <p className="mt-3 text-lg text-slate-600 dark:text-slate-300">
          Yearly Gen4 NVMe cloud infrastructure tuned for sub-second TTFB, HTTP/3 edge caching,
          and automated daily backups.
        </p>
      </header>

      <div className="mt-10 grid gap-6 lg:grid-cols-3">
        {plans.map((plan) => (
          <article
            key={plan._id}
            className={`flex flex-col rounded-2xl border p-7 shadow-sm ${
              plan.isPopular
                ? "border-sky-500 bg-sky-50/30 ring-1 ring-sky-500/30 dark:border-sky-400 dark:bg-sky-950/20"
                : "border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                {plan.tier}
              </span>
              <Server className="h-5 w-5 text-sky-600 dark:text-sky-400" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">
              <Link href={`/hosting-plans/${plan.slug}`} className="hover:underline">
                {plan.name}
              </Link>
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{plan.tagline}</p>
            <p className="mt-5 text-3xl font-extrabold text-slate-900 dark:text-white">
              {formatPrice(plan.priceYearly, plan.currency)}
              <span className="text-sm font-normal text-slate-500"> / year</span>
            </p>

            <dl className="mt-6 space-y-2 rounded-xl bg-slate-50 p-4 text-xs dark:bg-slate-950">
              <div className="flex justify-between">
                <dt className="text-slate-500">CPU</dt>
                <dd className="font-semibold">{plan.specs.cpu}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">RAM</dt>
                <dd className="font-semibold">{plan.specs.ram}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">NVMe Storage</dt>
                <dd className="font-semibold">{plan.specs.disk}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Bandwidth</dt>
                <dd className="font-semibold">{plan.specs.bandwidth}</dd>
              </div>
            </dl>

            <ul className="mt-6 flex-1 space-y-2 text-sm text-slate-700 dark:text-slate-300">
              {plan.features.map((feat) => (
                <li key={feat} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>

            <div className="mt-7 flex flex-col gap-2.5">
              <QuoteModalButton
                label="Provision Plan"
                inquiryType="hosting"
                referenceId={plan.slug}
                referenceTitle={plan.name}
              />
              <Link
                href={`/hosting-plans/${plan.slug}`}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Full Spec Sheet <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </article>
        ))}
      </div>

      {/* Spec Comparison Matrix */}
      {plans.length > 0 && (
        <section aria-labelledby="specs-table" className="mt-16">
          <h2 id="specs-table" className="mb-5 text-2xl font-bold text-slate-900 dark:text-white">
            Infrastructure Spec Comparison
          </h2>
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3.5">Plan</th>
                  <th className="px-5 py-3.5">CPU</th>
                  <th className="px-5 py-3.5">RAM</th>
                  <th className="px-5 py-3.5">Storage</th>
                  <th className="px-5 py-3.5">Websites</th>
                  <th className="px-5 py-3.5">Backups</th>
                  <th className="px-5 py-3.5">Yearly Price</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {plans.map((p) => (
                  <tr key={p._id}>
                    <td className="px-5 py-4 font-semibold">{p.name}</td>
                    <td className="px-5 py-4">{p.specs.cpu}</td>
                    <td className="px-5 py-4">{p.specs.ram}</td>
                    <td className="px-5 py-4">{p.specs.disk}</td>
                    <td className="px-5 py-4">{p.specs.sitesAllowed}</td>
                    <td className="px-5 py-4">{p.specs.backups}</td>
                    <td className="px-5 py-4 font-bold">{formatPrice(p.priceYearly, p.currency)}</td>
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
