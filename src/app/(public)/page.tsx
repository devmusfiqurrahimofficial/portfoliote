import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Code2,
  ExternalLink,
  Globe2,
  Layers,
  MapPin,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  getCachedPackages,
  getCachedPosts,
  getCachedProjects,
  getCachedServices,
  getCachedSiteSettings,
} from "@/services/public-data.service";
import { buildMetadata } from "@/lib/seo/metadata";
import { formatPrice } from "@/lib/utils";
import { TldrBox } from "@/components/seo/TldrBox";
import { InsightCard } from "@/components/public/InsightCard";
import { ResumeButton } from "@/components/public/ResumeButton";
import { ScrollReveal } from "@/components/public/ScrollReveal";
import { HeroBackgroundVideo } from "@/components/public/HeroBackgroundVideo";

function buildMarqueeConfig<T>(items: T[], minItems = 6) {
  const repeatCount =
    items.length > 0 && items.length < minItems ? Math.ceil(minItems / items.length) : 1;
  const group = Array.from({ length: repeatCount }, () => items).flat();
  const durationSeconds = Math.max(32, group.length * 8);
  return { group, durationSeconds };
}

function splitHeroHeadline(title: string, highlight?: string): { main: string; accent: string } {
  const cleanTitle = title.trim();
  const cleanHighlight = highlight?.trim() ?? "";
  if (cleanHighlight) {
    return { main: cleanTitle, accent: cleanHighlight };
  }
  const words = cleanTitle.split(/\s+/).filter(Boolean);
  if (words.length <= 3) {
    return { main: cleanTitle, accent: "" };
  }
  return {
    main: words.slice(0, -3).join(" "),
    accent: words.slice(-3).join(" "),
  };
}

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getCachedSiteSettings();
  return buildMetadata({
    settings,
    title: `${settings.brandName} — ${settings.heroTitle} ${settings.heroHighlight}`,
    description: settings.geoSeo.description || settings.heroSubtitle,
    path: "/",
  });
}

export default async function HomePage() {
  const [settings, packages, allServices, allProjects, postsResult] =
    await Promise.all([
      getCachedSiteSettings(),
      getCachedPackages(),
      getCachedServices(false),
      getCachedProjects(),
      getCachedPosts({ limit: 50 }),
    ]);

  const featuredPackages = packages.slice(0, 3);
  const featuredServices = [
    ...allServices.filter((s) => s.isFeatured),
    ...allServices.filter((s) => !s.isFeatured),
  ].slice(0, 3);
  const clientProjects = [
    ...allProjects.filter((p) => p.isFeatured),
    ...allProjects.filter((p) => !p.isFeatured),
  ];
  const { group: carouselGroup, durationSeconds: carouselDurationSeconds } =
    buildMarqueeConfig(clientProjects);
  const insightPosts = postsResult.items;
  const { group: insightCarouselGroup, durationSeconds: insightDurationSeconds } =
    buildMarqueeConfig(insightPosts);
  const founderInitials = (settings.founderName || settings.brandName)
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const { main: heroMainText, accent: heroAccentText } = splitHeroHeadline(
    settings.heroTitle,
    settings.heroHighlight
  );

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-x-clip border-b border-zinc-200/80 bg-transparent py-16 dark:border-zinc-800 dark:bg-zinc-950/20 sm:py-24">
        <HeroBackgroundVideo src="/hero-bg.mp4" poster={settings.heroImage || "/hero-bg.webp"} />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-4xl text-center">
            {settings.heroBadge && (
              <div className="animate-fade-up mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-indigo-50/70 px-4 py-1.5 text-xs font-semibold text-indigo-700 shadow-xs dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-300">
                <Sparkles className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
                <span>{settings.heroBadge}</span>
              </div>
            )}

            <h1 className="animate-fade-up animate-delay-100 text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-white sm:text-5xl lg:text-6xl">
              {heroMainText}
              {heroAccentText && (
                <>
                  {" "}
                  <span className="text-indigo-600 dark:text-indigo-400">
                    {heroAccentText}
                  </span>
                </>
              )}
            </h1>

            <p className="animate-fade-up animate-delay-200 mx-auto mt-6 max-w-2xl text-base leading-relaxed text-zinc-600 dark:text-zinc-400 sm:text-lg">
              {settings.heroSubtitle}
            </p>

            <div className="animate-fade-up animate-delay-300 mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link
                href={settings.heroPrimaryCtaHref || "/web-development"}
                className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 text-sm font-semibold text-white shadow-md shadow-indigo-600/25 transition-all duration-200 hover:-translate-y-0.5 hover:bg-indigo-500 hover:shadow-lg hover:shadow-indigo-500/30 active:translate-y-0 dark:bg-indigo-500 dark:hover:bg-indigo-400 dark:shadow-lg dark:shadow-indigo-500/30 sm:w-auto"
              >
                <span>{settings.heroPrimaryCtaLabel || "Explore Web Packages"}</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
              </Link>
              <Link
                href={settings.heroSecondaryCtaHref || "/contact"}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-white px-6 py-3.5 text-sm font-semibold text-zinc-900 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-zinc-300 hover:bg-zinc-50 hover:shadow-md active:translate-y-0 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800 sm:w-auto"
              >
                <span>{settings.heroSecondaryCtaLabel || "Book Strategy Call"}</span>
              </Link>
            </div>
          </div>

          {/* Trust Metrics */}
          {settings.stats.length > 0 && (
            <div className="animate-fade-up animate-delay-300 mt-14 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {settings.stats.map((stat) => (
                <div
                  key={stat.label}
                  className="card-elevated-interactive rounded-2xl border border-indigo-200/50 bg-white p-5 text-center transition-all duration-200 hover:-translate-y-1 hover:border-indigo-300 dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <p className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
                    {stat.value}
                    <span className="text-indigo-600 dark:text-indigo-400">{stat.suffix}</span>
                  </p>
                  <p className="mt-1 text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* Answer-First GEO Summary */}
          <div className="animate-fade-up animate-delay-400 mx-auto mt-10 max-w-4xl">
            <TldrBox
              label="Why Brands Choose Us"
              summary={settings.geoSeo.llmsTxtCustomIntro || settings.geoSeo.description}
            />
          </div>
        </div>
      </section>

      {/* Minimal Premium About Section */}
      <section
        aria-labelledby="home-about-heading"
        className="border-b border-zinc-200/80 bg-white/25 py-20 dark:border-zinc-800 dark:bg-zinc-950/35 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
            {/* Portrait Column */}
            <ScrollReveal className="lg:col-span-5">
              <div className="group relative mx-auto max-w-sm">
                <div className="overflow-hidden rounded-3xl border border-zinc-200/80 bg-zinc-100 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.12)] transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-[0_26px_60px_-14px_rgba(0,0,0,0.16)] dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-[0_20px_50px_-12px_rgba(0,0,0,0.65)]">
                  {settings.founderAvatar ? (
                    <div className="relative aspect-[4/4.5] w-full">
                      <Image
                        src={settings.founderAvatar}
                        alt={settings.founderName || settings.brandName}
                        fill
                        sizes="(max-width: 1024px) 100vw, 384px"
                        className="object-cover transition duration-500 group-hover:scale-[1.02]"
                      />
                    </div>
                  ) : (
                    <div className="flex aspect-[4/4.5] w-full items-center justify-center bg-zinc-900 text-6xl font-extrabold tracking-tight text-white dark:bg-zinc-800">
                      {founderInitials}
                    </div>
                  )}

                  <div className="flex items-center justify-between border-t border-zinc-200/80 bg-white/95 px-5 py-3.5 backdrop-blur-sm dark:border-zinc-800 dark:bg-zinc-900/95">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-zinc-900 dark:text-white">
                        {settings.founderName || settings.brandName}
                      </p>
                      <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                        {settings.brandName}
                      </p>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      Available
                    </span>
                  </div>
                </div>
              </div>
            </ScrollReveal>

            {/* Editorial Bio Column */}
            <ScrollReveal delay={120} className="lg:col-span-7">
              <div className="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-indigo-600 dark:text-indigo-400">
                <span className="h-px w-6 bg-indigo-600 dark:bg-indigo-400" aria-hidden="true" />
                <span>About Me</span>
              </div>

              <h2
                id="home-about-heading"
                className="mt-4 text-3xl font-bold tracking-tight text-zinc-900 dark:text-white sm:text-4xl"
              >
                {settings.founderName || settings.brandName}
              </h2>
              {settings.founderTitle && (
                <p className="mt-1.5 text-base font-medium text-zinc-500 dark:text-zinc-400">
                  {settings.founderTitle}
                </p>
              )}

              <p className="mt-5 max-w-2xl text-base leading-relaxed text-zinc-600 dark:text-zinc-300 sm:text-[17px]">
                {settings.founderBio || settings.tagline}
              </p>

              {/* Quiet Typographic Metadata Strip */}
              <dl className="my-8 grid grid-cols-1 gap-5 border-y border-zinc-200/80 py-5 dark:border-zinc-800 sm:grid-cols-2">
                {settings.geoSeo.geoTarget.city && (
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-zinc-200/80 bg-zinc-50 text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                      <MapPin className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <dt className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                        Base Location
                      </dt>
                      <dd className="mt-0.5 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                        {settings.geoSeo.geoTarget.city}, {settings.geoSeo.geoTarget.country}
                      </dd>
                    </div>
                  </div>
                )}

                {settings.geoSeo.geoTarget.serviceAreas.length > 0 && (
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-zinc-200/80 bg-zinc-50 text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                      <Globe2 className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <dt className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                        Client Reach
                      </dt>
                      <dd className="mt-0.5 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                        {settings.geoSeo.geoTarget.serviceAreas.slice(0, 3).join(" · ")}
                      </dd>
                    </div>
                  </div>
                )}
              </dl>

              <div className="flex flex-wrap items-center gap-3.5">
                <Link
                  href="/about"
                  className="inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-zinc-800 hover:shadow-md active:translate-y-0 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
                >
                  <span>More About Me</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <ResumeButton resumeUrl={settings.resumeUrl} />
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-1.5 px-2 py-2 text-sm font-semibold text-zinc-600 transition hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
                >
                  <span>Work With Us</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Featured Services */}
      {featuredServices.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <ScrollReveal>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <h2 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-white">
                  Core Engineering &amp; SEO Services
                </h2>
                <p className="mt-2 text-zinc-600 dark:text-zinc-400">
                  Production systems built for Core Web Vitals, security, and organic discovery.
                </p>
              </div>
              <Link
                href="/services"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-500 hover:underline dark:text-indigo-400 dark:hover:text-indigo-300"
              >
                More Services <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </ScrollReveal>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {featuredServices.map((service, idx) => (
              <ScrollReveal key={service._id} delay={idx * 90} className="flex">
                <article
                  className="card-elevated-interactive group flex w-full flex-col rounded-2xl border border-indigo-200/50 bg-white p-6 transition-all duration-200 hover:-translate-y-1 hover:border-indigo-300 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700"
                >
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
                  <Code2 className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="text-xl font-bold text-zinc-900 dark:text-white">
                  {service.title}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {service.summary}
                </p>
                <div className="mt-6 flex items-center justify-between border-t border-zinc-100 pt-4 dark:border-zinc-800">
                  <span className="text-sm font-bold text-zinc-900 dark:text-white">
                    From {formatPrice(service.price, service.currency)}
                  </span>
                  <Link
                    href={`/services/${service.slug}`}
                    className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 transition-colors hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300"
                  >
                    Details <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </div>
                </article>
              </ScrollReveal>
            ))}
          </div>

          <div className="mt-8 text-center">
            <Link
              href="/services"
              className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-5 py-2.5 text-sm font-semibold text-zinc-900 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-zinc-300 hover:bg-zinc-50 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
            >
              <span>Explore All Services</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      )}

      {/* Web Development Packages */}
      {featuredPackages.length > 0 && (
        <section className="border-y border-zinc-200/80 bg-white/20 py-16 dark:border-zinc-800 dark:bg-zinc-900/20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <ScrollReveal>
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <h2 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-white">
                    Transparent Web Development Packages
                  </h2>
                  <p className="mt-2 text-zinc-600 dark:text-zinc-400">
                    Fixed-scope engineering sprints for startups, e-commerce, and SaaS teams.
                  </p>
                </div>
                <Link
                  href="/web-development"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-500 hover:underline dark:text-indigo-400 dark:hover:text-indigo-300"
                >
                  Compare All Packages <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </ScrollReveal>

            <div className="mt-8 grid gap-6 lg:grid-cols-3">
              {featuredPackages.map((pkg, idx) => (
                <ScrollReveal key={pkg._id} delay={idx * 90} className="flex">
                  <article
                    className={`card-elevated-interactive relative flex w-full flex-col rounded-2xl border p-7 transition-all duration-200 hover:-translate-y-1 ${
                      pkg.isPopular
                        ? "border-indigo-600/80 bg-white ring-1 ring-indigo-600/20 dark:border-indigo-400/70 dark:bg-zinc-900 dark:ring-indigo-400/20"
                        : "border-indigo-200/50 bg-white hover:border-indigo-300 dark:border-zinc-800 dark:bg-zinc-900"
                    }`}
                  >
                  {pkg.isPopular && (
                    <span className="mb-3 inline-flex w-fit rounded-full bg-indigo-600 px-3 py-0.5 text-xs font-semibold text-white dark:bg-indigo-500">
                      Most Popular
                    </span>
                  )}
                  <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    {pkg.category}
                  </p>
                  <h3 className="mt-1 text-xl font-bold text-zinc-900 dark:text-white">
                    {pkg.title}
                  </h3>
                  <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                    {pkg.subtitle}
                  </p>
                  <div className="mt-5 flex items-baseline gap-2">
                    <span className="text-3xl font-extrabold text-zinc-900 dark:text-white">
                      {formatPrice(pkg.price, pkg.currency)}
                    </span>
                    <span className="text-xs text-zinc-500">/ {pkg.billingCycle}</span>
                  </div>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-zinc-500">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    Delivery in {pkg.deliveryDays} days
                  </p>
                  <ul className="mt-6 flex-1 space-y-2.5 text-sm text-zinc-700 dark:text-zinc-300">
                    {pkg.features.slice(0, 5).map((feat) => (
                      <li key={feat} className="flex items-start gap-2">
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                          aria-hidden="true"
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                  <Link
                    href={`/web-development/${pkg.slug}`}
                    className={`mt-7 inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 ${
                      pkg.isPopular
                        ? "bg-indigo-600 text-white shadow-indigo-600/20 hover:bg-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-400"
                        : "bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
                    }`}
                  >
                    View Package &amp; Order <ArrowRight className="h-4 w-4" />
                  </Link>
                  </article>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Client Projects Infinite Right-to-Left Carousel */}
      {clientProjects.length > 0 && (
        <section className="overflow-hidden border-b border-zinc-200/80 bg-transparent py-16 dark:border-zinc-800">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <ScrollReveal>
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <h2 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-white">
                    Client Projects
                  </h2>
                  <p className="mt-2 text-zinc-600 dark:text-zinc-400">
                    Real production platforms engineered for speed, reliability, and ROI.
                  </p>
                </div>
                <Link
                  href="/portfolio"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-500 hover:underline dark:text-indigo-400 dark:hover:text-indigo-300"
                >
                  Explore All Work <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </ScrollReveal>

            <div
              className="marquee-wrapper relative mt-4 w-full overflow-hidden py-8"
              style={{ ["--marquee-duration" as string]: `${carouselDurationSeconds}s` }}
            >
              <div className="marquee-rtl-track">
                {[0, 1].map((copyIdx) => (
                  <div
                    key={copyIdx}
                    aria-hidden={copyIdx === 1}
                    className="flex shrink-0"
                  >
                    {carouselGroup.map((project, itemIdx) => {
                      const isClone = copyIdx === 1 || itemIdx >= clientProjects.length;
                      return (
                        <article
                          key={`${copyIdx}-${itemIdx}-${project._id}`}
                          className="card-elevated-interactive mx-5 flex w-[290px] shrink-0 flex-col overflow-hidden rounded-2xl border border-indigo-200/50 bg-white transition-all duration-200 hover:-translate-y-1 hover:border-indigo-300 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700 sm:w-[320px]"
                        >
                        {project.thumbnail && (
                          <div className="relative h-40 w-full bg-zinc-100 dark:bg-zinc-800">
                            <Image
                              src={project.thumbnail}
                              alt={isClone ? "" : project.title}
                              fill
                              sizes="320px"
                              className="object-cover"
                            />
                          </div>
                        )}
                        <div className="flex flex-1 flex-col p-6">
                          <div className="flex items-center justify-between text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                            <span>{project.category}</span>
                            <Layers className="h-4 w-4" aria-hidden="true" />
                          </div>
                          <h3 className="mt-2 text-xl font-bold text-zinc-900 dark:text-white">
                            <Link
                              href={`/portfolio/${project.slug}`}
                              tabIndex={copyIdx === 1 ? -1 : undefined}
                              className="transition-colors hover:text-zinc-600 dark:hover:text-zinc-300"
                            >
                              {project.title}
                            </Link>
                          </h3>
                          {project.impactMetrics.length > 0 && (
                            <div className="mt-4 flex flex-wrap gap-1.5">
                              {project.impactMetrics.slice(0, 2).map((metric) => (
                                <span
                                  key={metric}
                                  className="rounded-md border border-zinc-200/70 bg-zinc-50 px-2.5 py-1 text-xs font-medium text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                                >
                                  {metric}
                                </span>
                              ))}
                            </div>
                          )}
                          <div className="mt-auto pt-5">
                            <div className="flex items-center justify-between border-t border-zinc-100 pt-4 dark:border-zinc-800">
                              <Link
                                href={`/portfolio/${project.slug}`}
                                tabIndex={copyIdx === 1 ? -1 : undefined}
                                className="text-sm font-semibold text-indigo-600 hover:text-indigo-500 hover:underline dark:text-indigo-400 dark:hover:text-indigo-300"
                              >
                                Read Case Study
                              </Link>
                              {project.liveUrl && (
                                <a
                                  href={project.liveUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  tabIndex={copyIdx === 1 ? -1 : undefined}
                                  className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500 hover:text-zinc-950 dark:hover:text-white"
                                >
                                  Live <ExternalLink className="h-3.5 w-3.5" />
                                </a>
                              )}
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Latest Insights Infinite Left-to-Right Carousel */}
      {insightPosts.length > 0 && (
        <section className="overflow-hidden py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <ScrollReveal>
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <h2 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-white">
                    Engineering &amp; SEO/GEO Insights
                  </h2>
                  <p className="mt-2 text-zinc-600 dark:text-zinc-400">
                    Deep-dive playbooks on Next.js, MongoDB, and AI answer engine optimization.
                  </p>
                </div>
                <Link
                  href="/posts"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-500 hover:underline dark:text-indigo-400 dark:hover:text-indigo-300"
                >
                  Read All Articles <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </ScrollReveal>

            <div
              className="marquee-wrapper relative mt-4 w-full overflow-hidden py-8"
              style={{ ["--marquee-duration" as string]: `${insightDurationSeconds}s` }}
            >
              <div className="marquee-ltr-track">
                {[0, 1].map((copyIdx) => (
                  <div
                    key={copyIdx}
                    aria-hidden={copyIdx === 1}
                    className="flex shrink-0"
                  >
                    {insightCarouselGroup.map((post, itemIdx) => (
                      <InsightCard
                        key={`${copyIdx}-${itemIdx}-${post._id}`}
                        post={post}
                        headingAs="h3"
                        className="mx-5 w-[320px] shrink-0 sm:w-[389px]"
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* CTA Banner */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <ScrollReveal>
          <div className="rounded-3xl border border-zinc-800 bg-zinc-900 p-8 text-white shadow-xl shadow-zinc-950/15 transition-shadow duration-300 hover:shadow-2xl sm:p-12">
            <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <div className="mb-3 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-400">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  <span>Ready to Ship?</span>
                </div>
                <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                  Let’s engineer your fastest, highest-ranking web platform.
                </h2>
                <p className="mt-3 text-sm text-zinc-300 sm:text-base">
                  Book a free 30-minute technical &amp; SEO/GEO architecture review with{" "}
                  {settings.founderName}.
                </p>
              </div>
              <Link
                href="/contact"
                className="group inline-flex shrink-0 items-center gap-2 rounded-xl bg-indigo-500 px-6 py-3.5 text-sm font-semibold text-white shadow-md shadow-indigo-500/25 transition-all duration-200 hover:-translate-y-0.5 hover:bg-indigo-400 hover:shadow-lg active:translate-y-0"
              >
                <span>Request Custom Proposal</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
}
