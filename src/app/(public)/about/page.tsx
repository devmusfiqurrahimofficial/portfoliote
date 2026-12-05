import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, CheckCircle2, Globe2, MapPin } from "lucide-react";
import { getCachedServices, getCachedSiteSettings } from "@/services/public-data.service";
import { buildMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd } from "@/lib/seo/json-ld";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { TldrBox } from "@/components/seo/TldrBox";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getCachedSiteSettings();
  return buildMetadata({
    settings,
    title: `About ${settings.brandName} & ${settings.founderName}`,
    description: settings.founderBio || settings.geoSeo.description,
    path: "/about",
  });
}

export default async function AboutPage() {
  const [settings, services] = await Promise.all([
    getCachedSiteSettings(),
    getCachedServices(),
  ]);

  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "About", path: "/about" },
  ];

  const initials = settings.founderName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <JsonLd data={buildBreadcrumbJsonLd(settings, breadcrumbs)} />
      <Breadcrumbs items={breadcrumbs} />

      <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          {settings.founderAvatar ? (
            <Image
              src={settings.founderAvatar}
              alt={settings.founderName}
              width={96}
              height={96}
              priority
              className="h-24 w-24 shrink-0 rounded-2xl object-cover"
            />
          ) : (
            <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 to-indigo-600 text-2xl font-extrabold text-white">
              {initials}
            </div>
          )}
          <div>
            <span className="inline-flex rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold text-sky-700 dark:bg-sky-500/15 dark:text-sky-300">
              Principal-Led Engineering Agency
            </span>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              About {settings.brandName}
            </h1>
            <p className="mt-1 text-base font-medium text-sky-600 dark:text-sky-400">
              Led by {settings.founderName} — {settings.founderTitle}
            </p>
          </div>
        </div>

        <p className="mt-6 text-base leading-relaxed text-slate-600 dark:text-slate-300">
          {settings.founderBio}
        </p>

        <div className="mt-6">
          <TldrBox
            label="Agency Mission & Credentials"
            summary={settings.geoSeo.llmsTxtCustomIntro || settings.geoSeo.description}
          />
        </div>

        {settings.stats.length > 0 && (
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {settings.stats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-center dark:border-slate-800 dark:bg-slate-950"
              >
                <p className="text-2xl font-extrabold text-slate-900 dark:text-white">
                  {stat.value}
                  <span className="text-sky-600 dark:text-sky-400">{stat.suffix}</span>
                </p>
                <p className="mt-1 text-xs font-medium text-slate-500">{stat.label}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
            <Globe2 className="h-5 w-5 text-sky-600" aria-hidden="true" />
            <span>Global Coverage &amp; Location</span>
          </h2>
          <p className="mt-3 flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
            <span>{settings.address}</span>
          </p>
          <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Primary Service Areas
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {settings.geoSeo.geoTarget.serviceAreas.map((area) => (
              <span
                key={area}
                className="rounded-lg bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                {area}
              </span>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Core Capabilities</h2>
          <ul className="mt-3 space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
            {services.map((s) => (
              <li key={s._id} className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" aria-hidden="true" />
                <Link href={`/services/${s.slug}`} className="font-medium hover:text-sky-600">
                  {s.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-sky-600 p-8 text-white">
        <div>
          <h2 className="text-2xl font-bold">Ready to Build Something Fast &amp; Authoritative?</h2>
          <p className="mt-1 text-sm text-sky-100">
            Let&apos;s discuss your Next.js application, migration, or SEO/GEO roadmap.
          </p>
        </div>
        <Link
          href="/contact"
          className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-sky-700 transition hover:bg-sky-50"
        >
          <span>Contact Our Team</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
