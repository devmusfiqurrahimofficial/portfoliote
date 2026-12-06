import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Server } from "lucide-react";
import { getCachedHostingPlans, getCachedSiteSettings } from "@/services/public-data.service";
import { buildMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd } from "@/lib/seo/json-ld";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { QuoteModalButton } from "@/components/public/QuoteModalButton";
import { ScrollReveal } from "@/components/public/ScrollReveal";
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

      <header className="animate-fade-up max-w-3xl">
        <h1 className="text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
          Managed Cloud Hosting Plans
        </h1>
        <p className="mt-3 text-lg text-zinc-600 dark:text-zinc-400">
          Yearly Gen4 NVMe cloud infrastructure tuned for sub-second TTFB, HTTP/3 edge caching,
          and automated daily backups.
        </p>
      </header>

      <div className="mt-10 grid gap-6 lg:grid-cols-3">
        {plans.map((plan, idx) => (
          <ScrollReveal key={plan._id} delay={(idx % 3) * 80} className="flex">
            <article
              className={`card-elevated-interactive flex w-full flex-col rounded-2xl border p-7 transition-all duration-200 hover:-translate-y-1 ${
              plan.isPopular
                ? "border-indigo-600/80 bg-white ring-1 ring-indigo-600/20 dark:border-indigo-400/70 dark:bg-zinc-900 dark:ring-indigo-400/20"
                : "border-indigo-200/50 bg-white hover:border-indigo-300 dark:border-zinc-800 dark:bg-zinc-900"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                {plan.tier}
              </span>
              <Server className="h-5 w-5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-2xl font-bold text-zinc-900 dark:text-white">
              <Link href={`/hosting-plans/${plan.slug}`} className="hover:underline">
                {plan.name}
              </Link>
            </h2>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">{plan.tagline}</p>
            <p className="mt-5 text-3xl font-extrabold text-zinc-900 dark:text-white">
              {formatPrice(plan.priceYearly, plan.currency)}
              <span className="text-sm font-normal text-zinc-500"> / year</span>
            </p>

            <dl className="mt-6 space-y-2 rounded-xl border border-zinc-100 bg-zinc-50 p-4 text-xs dark:border-zinc-800 dark:bg-zinc-950">
              <div className="flex justify-between">
                <dt className="text-zinc-500">CPU</dt>
                <dd className="font-semibold">{plan.specs.cpu}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-zinc-500">RAM</dt>
                <dd className="font-semibold">{plan.specs.ram}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-zinc-500">NVMe Storage</dt>
                <dd className="font-semibold">{plan.specs.disk}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-zinc-500">Bandwidth</dt>
                <dd className="font-semibold">{plan.specs.bandwidth}</dd>
              </div>
            </dl>

            <ul className="mt-6 flex-1 space-y-2 text-sm text-zinc-700 dark:text-zinc-300">
              {plan.features.map((feat) => (
                <li key={feat} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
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
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-800 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-zinc-300 hover:bg-zinc-50 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                Full Spec Sheet <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            </article>
          </ScrollReveal>
        ))}
      </div>

      {/* Spec Comparison Matrix */}
      {plans.length > 0 && (
        <ScrollReveal>
          <section aria-labelledby="specs-table" className="mt-16">
          <h2 id="specs-table" className="mb-5 text-2xl font-bold text-zinc-900 dark:text-white">
            Infrastructure Spec Comparison
          </h2>
          <div className="card-elevated overflow-x-auto rounded-2xl border border-indigo-200/50 bg-white dark:border-zinc-800 dark:bg-zinc-900">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-zinc-200 bg-zinc-50 text-xs uppercase text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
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
        </ScrollReveal>
      )}
    </div>
  );
}
