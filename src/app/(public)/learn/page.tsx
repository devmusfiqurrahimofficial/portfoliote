import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, Clock, GraduationCap } from "lucide-react";
import { getCachedCourses, getCachedSiteSettings } from "@/services/public-data.service";
import { buildMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd, buildCourseJsonLd } from "@/lib/seo/json-ld";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { QuoteModalButton } from "@/components/public/QuoteModalButton";
import { ScrollReveal } from "@/components/public/ScrollReveal";
import { formatPrice } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getCachedSiteSettings();
  return buildMetadata({
    settings,
    title: "Learning Center — Courses, Tutorials & Live Workshops",
    description:
      "Free and premium engineering courses covering Next.js 16 performance, MongoDB schema modeling, and Technical SEO/GEO.",
    path: "/learn",
  });
}

async function LearnContent({ sp, isFallback = false }: { sp: { pricing?: string; type?: string }; isFallback?: boolean }) {
  const pricing = sp.pricing || "all";
  const courseType = sp.type || "all";

  const isFree = pricing === "free" ? true : pricing === "paid" ? false : undefined;
  const [settings, courses] = await Promise.all([
    getCachedSiteSettings(),
    getCachedCourses({ type: courseType, isFree }),
  ]);

  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Learning Center", path: "/learn" },
  ];

  const pricingOptions = [
    { label: "All Programs", value: "all" },
    { label: "Free", value: "free" },
    { label: "Paid", value: "paid" },
  ];

  const typeOptions = [
    { label: "All Formats", value: "all" },
    { label: "Courses", value: "course" },
    { label: "Tutorials", value: "tutorial" },
    { label: "Live Workshops", value: "live" },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* The fallback copy is replaced by the streamed one; only one should carry JSON-LD. */}
      {!isFallback && <JsonLd data={buildBreadcrumbJsonLd(settings, breadcrumbs)} />}
      {!isFallback &&
        courses.map((course) => (
          <JsonLd key={`ld-${course._id}`} data={buildCourseJsonLd(settings, course)} />
        ))}
      <Breadcrumbs items={breadcrumbs} />

      <header className="animate-fade-up max-w-3xl">
        <h1 className="text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
          Engineering &amp; SEO Learning Center
        </h1>
        <p className="mt-3 text-lg text-zinc-600 dark:text-zinc-400">
          Practical tutorials, full-stack courses, and live architecture cohorts taught by
          practicing principal engineers.
        </p>
      </header>

      {/* Filters */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <nav aria-label="Pricing filter" className="flex flex-wrap gap-2">
          {pricingOptions.map((opt) => {
            const active = pricing === opt.value;
            const params = new URLSearchParams();
            if (opt.value !== "all") params.set("pricing", opt.value);
            if (courseType !== "all") params.set("type", courseType);
            const qs = params.toString();
            return (
              <Link
                key={opt.value}
                href={qs ? `/learn?${qs}` : "/learn"}
                className={`rounded-full px-4 py-2 text-sm font-medium transition-all duration-200 hover:-translate-y-0.5 ${
                  active
                    ? "bg-zinc-900 text-white shadow-sm dark:bg-zinc-100 dark:text-zinc-900"
                    : "border border-zinc-200 bg-white text-zinc-700 shadow-xs hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-950 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
                }`}
              >
                {opt.label}
              </Link>
            );
          })}
        </nav>

        <nav aria-label="Format filter" className="flex flex-wrap gap-2">
          {typeOptions.map((opt) => {
            const active = courseType === opt.value;
            const params = new URLSearchParams();
            if (pricing !== "all") params.set("pricing", pricing);
            if (opt.value !== "all") params.set("type", opt.value);
            const qs = params.toString();
            return (
              <Link
                key={opt.value}
                href={qs ? `/learn?${qs}` : "/learn"}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 hover:-translate-y-0.5 ${
                  active
                    ? "bg-zinc-900 text-white shadow-sm dark:bg-white dark:text-zinc-900"
                    : "border border-zinc-200 bg-white text-zinc-600 shadow-xs hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-950 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
                }`}
              >
                {opt.label}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Course Cards */}
      <div className="mt-10 grid gap-6 lg:grid-cols-3">
        {courses.map((course, idx) => (
          <ScrollReveal key={course._id} delay={(idx % 3) * 80} className="flex">
            <article
              className="card-elevated-interactive flex w-full flex-col rounded-2xl border border-transparent bg-white p-7 transition-all duration-200 hover:-translate-y-1 hover:border-transparent dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700"
            >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-3 py-1 text-xs font-semibold uppercase text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                {course.type}
              </span>
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  course.isFree
                    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
                    : "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                }`}
              >
                {course.isFree ? "Free" : formatPrice(course.price, course.currency)}
              </span>
            </div>

            <h2 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">
              {course.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {course.summary}
            </p>

            <div className="mt-4 flex items-center gap-4 text-xs font-medium text-slate-500">
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                {course.duration}
              </span>
              <span className="inline-flex items-center gap-1">
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                {course.level}
              </span>
            </div>

            {course.modules.length > 0 && (
              <div className="mt-5 space-y-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Curriculum Highlights
                </p>
                {course.modules.slice(0, 2).map((mod) => (
                  <div key={mod.title} className="text-xs text-slate-600 dark:text-slate-300">
                    <p className="font-semibold text-slate-800 dark:text-slate-100">
                      {mod.title}
                    </p>
                    <p className="text-slate-500">{mod.lessons.join(" • ")}</p>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-auto pt-6">
              <QuoteModalButton
                label={course.isFree ? "Access Free Program" : "Enroll / Request Seat"}
                inquiryType="course"
                referenceId={course.slug}
                referenceTitle={course.title}
                className="w-full"
              />
            </div>
            </article>
          </ScrollReveal>
        ))}
      </div>

      {courses.length === 0 && (
        <p className="mt-10 rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-700">
          No courses match the selected filter.
        </p>
      )}
    </div>
  );
}

export default function LearnPage(props: PageProps<"/learn">) {
  return (
    // Fallback is the unfiltered list from cache, so the first HTML carries real content, not a loading message.
    <Suspense fallback={<LearnContent sp={{}} isFallback />}>
      {props.searchParams.then((sp) => <LearnContent sp={sp} />)}
    </Suspense>
  );
}
