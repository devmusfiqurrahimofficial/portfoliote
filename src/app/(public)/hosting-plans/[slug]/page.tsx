import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCachedDiscoveryBundle, staticSlugParams } from "@/services/discovery.service";
import { CheckCircle2 } from "lucide-react";
import {
  getCachedHostingPlanBySlug,
  getCachedHostingPlans,
  getCachedSiteSettings,
} from "@/services/public-data.service";
import { buildMetadata } from "@/lib/seo/metadata";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildHostingPlanJsonLd,
} from "@/lib/seo/json-ld";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { TldrBox } from "@/components/seo/TldrBox";
import { FaqAccordion } from "@/components/seo/FaqAccordion";
import { AuthorBioCard } from "@/components/seo/AuthorBioCard";
import { QuoteModalButton } from "@/components/public/QuoteModalButton";
import { formatPrice } from "@/lib/utils";

export async function generateMetadata(
  props: PageProps<"/hosting-plans/[slug]">
): Promise<Metadata> {
  const { slug } = await props.params;
  const [settings, plan] = await Promise.all([
    getCachedSiteSettings(),
    getCachedHostingPlanBySlug(slug),
  ]);
  if (!plan) {
    return buildMetadata({ settings, title: "Hosting Plan Not Found", path: `/hosting-plans/${slug}` });
  }
  return buildMetadata({
    settings,
    title: plan.name,
    description: plan.tagline || plan.seo?.tldrSummary,
    path: `/hosting-plans/${plan.slug}`,
    seo: plan.seo,
  });
}

async function HostingDetailContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [settings, plan, allPlans] = await Promise.all([
    getCachedSiteSettings(),
    getCachedHostingPlanBySlug(slug),
    getCachedHostingPlans(),
  ]);

  if (!plan) notFound();

  const related = allPlans.filter((p) => p.slug !== plan.slug).slice(0, 2);
  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Hosting Plans", path: "/hosting-plans" },
    { name: plan.name, path: `/hosting-plans/${plan.slug}` },
  ];
  const faqSchema = buildFaqJsonLd(plan.seo?.faqs ?? []);

  return (
    <article className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <JsonLd data={buildHostingPlanJsonLd(settings, plan)} />
      <JsonLd data={buildBreadcrumbJsonLd(settings, breadcrumbs)} />
      {faqSchema && <JsonLd data={faqSchema} />}

      <Breadcrumbs items={breadcrumbs} />

      <div className="animate-fade-up card-elevated rounded-3xl border border-transparent bg-white p-8 dark:border-zinc-800 dark:bg-zinc-900">
        <span className="inline-flex rounded-full bg-zinc-100 px-3 py-1 text-xs font-semibold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
          {plan.tier} Tier
        </span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white sm:text-4xl">
          {plan.name}
        </h1>
        <p className="mt-2 text-lg text-zinc-600 dark:text-zinc-400">{plan.tagline}</p>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-y border-zinc-100 py-5 dark:border-zinc-800">
          <div>
            <span className="block text-xs uppercase text-zinc-500">Annual Billing</span>
            <span className="text-3xl font-extrabold text-zinc-900 dark:text-white">
              {formatPrice(plan.priceYearly, plan.currency)}
            </span>{" "}
            <span className="text-sm text-zinc-500">/ year</span>
          </div>
          <QuoteModalButton
            label="Order Hosting Plan"
            inquiryType="hosting"
            referenceId={plan.slug}
            referenceTitle={plan.name}
          />
        </div>

        <div className="mt-6">
          <TldrBox summary={plan.seo?.tldrSummary} />
        </div>

        <section aria-labelledby="hw-specs" className="mt-8">
          <h2 id="hw-specs" className="text-2xl font-bold text-slate-900 dark:text-white">
            Hardware &amp; Security Specifications
          </h2>
          <dl className="mt-4 grid gap-3 sm:grid-cols-3">
            {Object.entries(plan.specs).map(([k, v]) => (
              <div
                key={k}
                className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950"
              >
                <dt className="text-xs font-medium uppercase text-slate-500">{k}</dt>
                <dd className="mt-1 text-sm font-bold text-slate-900 dark:text-white">{v}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="plan-features" className="mt-8">
          <h2 id="plan-features" className="text-2xl font-bold text-slate-900 dark:text-white">
            Included Managed Benefits
          </h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {plan.features.map((feat) => (
              <li key={feat} className="flex items-start gap-2.5 text-sm">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <FaqAccordion faqs={plan.seo?.faqs} />
      <AuthorBioCard settings={settings} />

      {related.length > 0 && (
        <section aria-labelledby="other-plans" className="mt-14">
          <h2 id="other-plans" className="mb-4 text-2xl font-bold text-slate-900 dark:text-white">
            Other Hosting Plans
          </h2>
          <div className="grid gap-5 sm:grid-cols-2">
            {related.map((item) => (
              <Link
                key={item._id}
                href={`/hosting-plans/${item.slug}`}
                className="card-elevated-interactive rounded-2xl border border-transparent bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-transparent dark:border-zinc-800 dark:bg-zinc-900"
              >
                <h3 className="font-bold text-zinc-900 dark:text-white">{item.name}</h3>
                <p className="mt-1 text-sm text-zinc-500">{item.specs.cpu} • {item.specs.ram}</p>
                <p className="mt-2 text-base font-bold text-zinc-900 dark:text-zinc-100">
                  {formatPrice(item.priceYearly, item.currency)} / yr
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
  return staticSlugParams((await getCachedDiscoveryBundle()).hostingPlans);
}

// Rendered without a loading boundary: content, price, FAQ and JSON-LD prerender into the first HTML, and unknown slugs get a real 404.
export default function HostingDetailPage(props: PageProps<"/hosting-plans/[slug]">) {
  return <HostingDetailContent params={props.params} />;
}
