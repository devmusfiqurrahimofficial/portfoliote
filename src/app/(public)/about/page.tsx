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
import { ResumeButton } from "@/components/public/ResumeButton";
import { ScrollReveal } from "@/components/public/ScrollReveal";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getCachedSiteSettings();
  return buildMetadata({
    settings,
    // e.g. "About Musfiqur Rahim | MERN Stack Developer in Dhaka" (brand and founder are the same name here).
    title: [
      `About ${settings.founderName || settings.brandName}`,
      [settings.founderTitle, settings.geoSeo.geoTarget.city].filter(Boolean).join(" in "),
    ]
      .filter(Boolean)
      .join(" | "),
    // Distinct from the home description (both used geoSeo.description); buildMetadata clamps it to 155 chars.
    description: `About ${settings.founderName || settings.brandName}${
      settings.founderTitle ? `, ${settings.founderTitle}` : ""
    }${settings.geoSeo.geoTarget.city ? ` in ${settings.geoSeo.geoTarget.city}` : ""}: background, tech stack, how projects run and the client work behind the portfolio.`,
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

      <section className="animate-fade-up card-elevated rounded-3xl border border-transparent bg-white p-8 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          {settings.founderAvatar ? (
            <Image
              src={settings.founderAvatar}
              alt={settings.founderName}
              width={96}
              height={96}
              preload
              className="h-24 w-24 shrink-0 rounded-2xl object-cover"
            />
          ) : (
            <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl bg-zinc-900 text-2xl font-extrabold text-white dark:bg-zinc-100 dark:text-zinc-900">
              {initials}
            </div>
          )}
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white sm:text-4xl">
              About {settings.brandName}
            </h1>
            <p className="mt-1 text-base font-medium text-zinc-600 dark:text-zinc-400">
              Led by {settings.founderName} — {settings.founderTitle}
            </p>
          </div>
        </div>

        <p className="mt-6 text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
          {settings.founderBio}
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <ResumeButton resumeUrl={settings.resumeUrl} />
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-indigo-500 hover:shadow-md active:translate-y-0 dark:bg-indigo-500 dark:hover:bg-indigo-400"
          >
            <span>Start a Project</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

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
                className="card-elevated-interactive rounded-2xl border border-transparent bg-zinc-50/70 p-4 text-center transition-all duration-200 hover:-translate-y-0.5 hover:border-transparent hover:bg-white dark:border-zinc-800 dark:bg-zinc-950"
              >
                <p className="text-2xl font-extrabold text-zinc-900 dark:text-white">
                  {stat.value}
                  <span className="text-indigo-600 dark:text-indigo-400">{stat.suffix}</span>
                </p>
                <p className="mt-1 text-xs font-medium text-zinc-500">{stat.label}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      <ScrollReveal>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <section className="card-elevated-interactive rounded-2xl border border-transparent bg-white p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-transparent dark:border-zinc-800 dark:bg-zinc-900">
            <h2 className="flex items-center gap-2 text-lg font-bold text-zinc-900 dark:text-white">
              <Globe2 className="h-5 w-5 text-zinc-600 dark:text-zinc-400" aria-hidden="true" />
              <span>Global Coverage &amp; Location</span>
            </h2>
            <p className="mt-3 flex items-start gap-2 text-sm text-zinc-600 dark:text-zinc-400">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
              <span>{settings.address}</span>
            </p>
            <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Primary Service Areas
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {settings.geoSeo.geoTarget.serviceAreas.map((area) => (
                <span
                  key={area}
                  className="rounded-lg bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
                >
                  {area}
                </span>
              ))}
            </div>
          </section>

          <section className="card-elevated-interactive rounded-2xl border border-transparent bg-white p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-transparent dark:border-zinc-800 dark:bg-zinc-900">
            <h2 className="text-lg font-bold text-zinc-900 dark:text-white">Core Capabilities</h2>
            <ul className="mt-3 space-y-2.5 text-sm text-zinc-600 dark:text-zinc-300">
              {services.map((s) => (
                <li key={s._id} className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  <Link href={`/services/${s.slug}`} className="font-medium hover:text-zinc-950 hover:underline dark:hover:text-white">
                    {s.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </ScrollReveal>

      <ScrollReveal delay={100}>
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-zinc-800 bg-zinc-900 p-8 text-white shadow-lg shadow-zinc-950/10">
          <div>
            <h2 className="text-2xl font-bold">Ready to Build Something Fast &amp; Authoritative?</h2>
            <p className="mt-1 text-sm text-zinc-300">
              Let&apos;s discuss your Next.js application, migration, or SEO/GEO roadmap.
            </p>
          </div>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-500 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-500/25 transition-all duration-200 hover:-translate-y-0.5 hover:bg-indigo-400 hover:shadow-lg active:translate-y-0"
          >
            <span>Contact Me</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </ScrollReveal>
    </div>
  );
}
