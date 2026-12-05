import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Code2,
  ExternalLink,
  Layers,
  Server,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  getCachedHostingPlans,
  getCachedPackages,
  getCachedPosts,
  getCachedProjects,
  getCachedServices,
  getCachedSiteSettings,
} from "@/services/public-data.service";
import { buildMetadata } from "@/lib/seo/metadata";
import { formatPrice } from "@/lib/utils";
import { TldrBox } from "@/components/seo/TldrBox";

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
  const [settings, packages, hostingPlans, services, projects, postsResult] =
    await Promise.all([
      getCachedSiteSettings(),
      getCachedPackages(),
      getCachedHostingPlans(),
      getCachedServices(true),
      getCachedProjects({ featuredOnly: true, limit: 3 }),
      getCachedPosts({ limit: 3 }),
    ]);

  const featuredPackages = packages.slice(0, 3);
  const featuredHosting = hostingPlans.slice(0, 3);
  const featuredServices = services.slice(0, 3);
  const latestPosts = postsResult.items.slice(0, 3);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-b from-white via-sky-50/40 to-slate-50 py-16 dark:border-slate-800 dark:from-slate-950 dark:via-slate-900/60 dark:to-slate-950 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-4xl text-center">
            {settings.heroBadge && (
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-sky-200 bg-sky-50 px-4 py-1.5 text-xs font-semibold text-sky-700 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-300">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{settings.heroBadge}</span>
              </div>
            )}

            <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl lg:text-6xl">
              {settings.heroTitle}{" "}
              <span className="bg-gradient-to-r from-sky-600 to-indigo-600 bg-clip-text text-transparent dark:from-sky-400 dark:to-indigo-400">
                {settings.heroHighlight}
              </span>
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
              {settings.heroSubtitle}
            </p>

            <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link
                href={settings.heroPrimaryCtaHref || "/web-development"}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-sky-600 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-sky-500 sm:w-auto"
              >
                <span>{settings.heroPrimaryCtaLabel || "Explore Web Packages"}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href={settings.heroSecondaryCtaHref || "/contact"}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-slate-900 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 sm:w-auto"
              >
                <span>{settings.heroSecondaryCtaLabel || "Book Strategy Call"}</span>
              </Link>
            </div>
          </div>

          {/* Trust Metrics */}
          {settings.stats.length > 0 && (
            <div className="mt-14 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {settings.stats.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-slate-200/90 bg-white/90 p-5 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900/80"
                >
                  <p className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                    {stat.value}
                    <span className="text-sky-600 dark:text-sky-400">{stat.suffix}</span>
                  </p>
                  <p className="mt-1 text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* Answer-First GEO Summary */}
          <div className="mx-auto mt-10 max-w-4xl">
            <TldrBox
              label="Why Brands Choose Us"
              summary={settings.geoSeo.llmsTxtCustomIntro || settings.geoSeo.description}
            />
          </div>
        </div>
      </section>

      {/* Featured Services */}
      {featuredServices.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                Core Engineering &amp; SEO Services
              </h2>
              <p className="mt-2 text-slate-600 dark:text-slate-400">
                Production systems built for Core Web Vitals, security, and organic discovery.
              </p>
            </div>
            <Link
              href="/services"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-600 hover:underline dark:text-sky-400"
            >
              All Services <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {featuredServices.map((service) => (
              <article
                key={service._id}
                className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-sky-300 dark:border-slate-800 dark:bg-slate-900/80 dark:hover:border-sky-500/40"
              >
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300">
                  <Code2 className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                  {service.title}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {service.summary}
                </p>
                <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
                  <span className="text-sm font-bold text-slate-900 dark:text-white">
                    From {formatPrice(service.price, service.currency)}
                  </span>
                  <Link
                    href={`/services/${service.slug}`}
                    className="inline-flex items-center gap-1 text-sm font-semibold text-sky-600 hover:underline dark:text-sky-400"
                  >
                    Details <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Web Development Packages */}
      {featuredPackages.length > 0 && (
        <section className="border-y border-slate-200 bg-white py-16 dark:border-slate-800 dark:bg-slate-900/40">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                  Transparent Web Development Packages
                </h2>
                <p className="mt-2 text-slate-600 dark:text-slate-400">
                  Fixed-scope engineering sprints for startups, e-commerce, and SaaS teams.
                </p>
              </div>
              <Link
                href="/web-development"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-600 hover:underline dark:text-sky-400"
              >
                Compare All Packages <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-8 grid gap-6 lg:grid-cols-3">
              {featuredPackages.map((pkg) => (
                <article
                  key={pkg._id}
                  className={`relative flex flex-col rounded-2xl border p-7 shadow-sm ${
                    pkg.isPopular
                      ? "border-sky-500 bg-sky-50/30 ring-1 ring-sky-500/30 dark:border-sky-400 dark:bg-sky-950/20"
                      : "border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
                  }`}
                >
                  {pkg.isPopular && (
                    <span className="mb-3 inline-flex w-fit rounded-full bg-sky-600 px-3 py-0.5 text-xs font-semibold text-white">
                      Most Popular
                    </span>
                  )}
                  <p className="text-xs font-semibold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                    {pkg.category}
                  </p>
                  <h3 className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
                    {pkg.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                    {pkg.subtitle}
                  </p>
                  <div className="mt-5 flex items-baseline gap-2">
                    <span className="text-3xl font-extrabold text-slate-900 dark:text-white">
                      {formatPrice(pkg.price, pkg.currency)}
                    </span>
                    <span className="text-xs text-slate-500">/ {pkg.billingCycle}</span>
                  </div>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    Delivery in {pkg.deliveryDays} days
                  </p>
                  <ul className="mt-6 flex-1 space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
                    {pkg.features.slice(0, 5).map((feat) => (
                      <li key={feat} className="flex items-start gap-2">
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500"
                          aria-hidden="true"
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                  <Link
                    href={`/web-development/${pkg.slug}`}
                    className="mt-7 inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 dark:bg-sky-600 dark:hover:bg-sky-500"
                  >
                    View Package &amp; Order <ArrowRight className="h-4 w-4" />
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Managed Hosting Preview */}
      {featuredHosting.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                Managed NVMe Cloud Hosting
              </h2>
              <p className="mt-2 text-slate-600 dark:text-slate-400">
                High-availability infrastructure with daily automated backups and free SSL.
              </p>
            </div>
            <Link
              href="/hosting-plans"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-600 hover:underline dark:text-sky-400"
            >
              Compare Server Specs <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {featuredHosting.map((plan) => (
              <article
                key={plan._id}
                className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    {plan.tier}
                  </span>
                  <Server className="h-5 w-5 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">
                  {plan.name}
                </h3>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                  {plan.tagline}
                </p>
                <p className="mt-4 text-2xl font-extrabold text-slate-900 dark:text-white">
                  {formatPrice(plan.priceYearly, plan.currency)}
                  <span className="text-sm font-normal text-slate-500"> / year</span>
                </p>
                <dl className="mt-5 grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-950">
                  <div>
                    <dt className="text-slate-500">CPU</dt>
                    <dd className="font-semibold text-slate-900 dark:text-slate-100">{plan.specs.cpu}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">RAM</dt>
                    <dd className="font-semibold text-slate-900 dark:text-slate-100">{plan.specs.ram}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Storage</dt>
                    <dd className="font-semibold text-slate-900 dark:text-slate-100">{plan.specs.disk}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Bandwidth</dt>
                    <dd className="font-semibold text-slate-900 dark:text-slate-100">{plan.specs.bandwidth}</dd>
                  </div>
                </dl>
                <Link
                  href={`/hosting-plans/${plan.slug}`}
                  className="mt-6 inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-900 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-100 dark:hover:bg-slate-800"
                >
                  Inspect Plan <ArrowRight className="h-4 w-4" />
                </Link>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Featured Portfolio */}
      {projects.length > 0 && (
        <section className="border-t border-slate-200 bg-white py-16 dark:border-slate-800 dark:bg-slate-900/40">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                  Featured Case Studies
                </h2>
                <p className="mt-2 text-slate-600 dark:text-slate-400">
                  Real production platforms engineered for speed, reliability, and ROI.
                </p>
              </div>
              <Link
                href="/portfolio"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-600 hover:underline dark:text-sky-400"
              >
                Explore All Work <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {projects.map((project) => (
                <article
                  key={project._id}
                  className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex items-center justify-between text-xs font-semibold text-sky-600 dark:text-sky-400">
                    <span>{project.category}</span>
                    <Layers className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <h3 className="mt-2 text-xl font-bold text-slate-900 dark:text-white">
                    <Link href={`/portfolio/${project.slug}`} className="hover:underline">
                      {project.title}
                    </Link>
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {project.summary}
                  </p>
                  {project.impactMetrics.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {project.impactMetrics.slice(0, 2).map((metric) => (
                        <span
                          key={metric}
                          className="rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"
                        >
                          {metric}
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
                    <Link
                      href={`/portfolio/${project.slug}`}
                      className="text-sm font-semibold text-sky-600 hover:underline dark:text-sky-400"
                    >
                      Read Case Study
                    </Link>
                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white"
                      >
                        Live <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Latest Insights */}
      {latestPosts.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                Engineering &amp; SEO/GEO Insights
              </h2>
              <p className="mt-2 text-slate-600 dark:text-slate-400">
                Deep-dive playbooks on Next.js, MongoDB, and AI answer engine optimization.
              </p>
            </div>
            <Link
              href="/posts"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-600 hover:underline dark:text-sky-400"
            >
              Read All Articles <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {latestPosts.map((post) => (
              <article
                key={post._id}
                className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="font-semibold text-sky-600 dark:text-sky-400">
                    {post.category}
                  </span>
                  <span>{post.readingTimeMinutes} min read</span>
                </div>
                <h3 className="mt-2 text-lg font-bold leading-snug text-slate-900 dark:text-white">
                  <Link href={`/posts/${post.slug}`} className="hover:underline">
                    {post.title}
                  </Link>
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {post.excerpt}
                </p>
                <Link
                  href={`/posts/${post.slug}`}
                  className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-sky-600 hover:underline dark:text-sky-400"
                >
                  Read Article <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* CTA Banner */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-sky-950 to-indigo-950 p-8 text-white shadow-xl sm:p-12">
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="mb-3 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-300">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>Ready to Ship?</span>
              </div>
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Let’s engineer your fastest, highest-ranking web platform.
              </h2>
              <p className="mt-3 text-sm text-slate-300 sm:text-base">
                Book a free 30-minute technical &amp; SEO/GEO architecture review with{" "}
                {settings.founderName}.
              </p>
            </div>
            <Link
              href="/contact"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-sky-500 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-sky-400"
            >
              Request Custom Proposal <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
