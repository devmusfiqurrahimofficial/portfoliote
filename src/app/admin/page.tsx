"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Eye,
  FileText,
  FolderKanban,
  Globe,
  Loader2,
  Mail,
  Package,
  Server,
  Wrench,
} from "lucide-react";
import { adminFetch } from "@/lib/api/admin-client";

interface AdminStats {
  packages: number;
  hostingPlans: number;
  services: number;
  projects: number;
  posts: number;
  courses: number;
  redirects: number;
  inquiriesTotal: number;
  inquiriesNew: number;
  totalPostViews: number;
}

interface SeoHealthResponse {
  totalChecked: number;
  issueCount: number;
}

export default function AdminOverviewPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [seoHealth, setSeoHealth] = useState<SeoHealthResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      adminFetch<AdminStats>("/api/admin/stats"),
      adminFetch<SeoHealthResponse>("/api/admin/seo-health"),
    ])
      .then(([s, h]) => {
        setStats(s);
        setSeoHealth(h);
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : "Failed to load dashboard telemetry.");
      });
  }, []);

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-950/40 dark:text-rose-300">
        {error}
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="flex items-center gap-2 py-16 text-sm text-slate-500">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading real-time MongoDB telemetry...
      </div>
    );
  }

  const cards = [
    { label: "New Leads", value: stats.inquiriesNew, sub: `${stats.inquiriesTotal} total inquiries`, href: "/admin/inquiries", icon: Mail, accent: "text-emerald-600" },
    { label: "Total Post Views", value: stats.totalPostViews.toLocaleString(), sub: `${stats.posts} blog posts`, href: "/admin/posts", icon: Eye, accent: "text-sky-600" },
    { label: "Web Packages", value: stats.packages, sub: "Active tiers", href: "/admin/packages", icon: Package, accent: "text-indigo-600" },
    { label: "Hosting Plans", value: stats.hostingPlans, sub: "NVMe plans", href: "/admin/hosting", icon: Server, accent: "text-cyan-600" },
    { label: "Services", value: stats.services, sub: "Agency capabilities", href: "/admin/services", icon: Wrench, accent: "text-violet-600" },
    { label: "Portfolio Projects", value: stats.projects, sub: "Case studies", href: "/admin/portfolio", icon: FolderKanban, accent: "text-amber-600" },
    { label: "Learning Center", value: stats.courses, sub: "Courses & tutorials", href: "/admin/learn", icon: BookOpen, accent: "text-pink-600" },
    { label: "Active Redirects", value: stats.redirects, sub: "301/302 rules", href: "/admin/seo", icon: Globe, accent: "text-teal-600" },
  ];

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            CMS &amp; SEO/GEO Overview
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Every edit invalidates Next.js cache tags, sitemap.xml, and llms.txt automatically.
          </p>
        </div>
        <Link
          href="/admin/settings"
          className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-500"
        >
          <span>Edit Site &amp; Hero</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-sky-400 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {card.label}
                </span>
                <Icon className={`h-4 w-4 ${card.accent}`} />
              </div>
              <p className="mt-3 text-3xl font-extrabold text-slate-900 dark:text-white">
                {card.value}
              </p>
              <p className="mt-1 text-xs text-slate-500">{card.sub}</p>
            </Link>
          );
        })}
      </div>

      {/* SEO & GEO Health Banner */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              SEO &amp; AI Citation Health
            </h2>
            <Link href="/admin/seo" className="text-xs font-semibold text-sky-600 hover:underline">
              Open Control Center →
            </Link>
          </div>
          {seoHealth && (
            <div className="mt-4 flex items-center gap-4">
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-xl ${
                  seoHealth.issueCount > 0
                    ? "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300"
                    : "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
                }`}
              >
                <AlertTriangle className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  {seoHealth.issueCount === 0
                    ? `All ${seoHealth.totalChecked} published pages pass SEO & GEO checks.`
                    : `${seoHealth.issueCount} of ${seoHealth.totalChecked} published pages have missing SEO/GEO fields.`}
                </p>
                <p className="text-xs text-slate-500">
                  Checks metaDescription, tldrSummary, ogImage, and FAQs across all collections.
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Live Discovery Endpoints
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Verify live search engine and AI crawler outputs anytime.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {["/llms.txt", "/llms-full.txt", "/sitemap.xml", "/robots.txt", "/rss.xml"].map(
              (endpoint) => (
                <a
                  key={endpoint}
                  href={endpoint}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono text-xs font-medium text-slate-700 hover:border-sky-400 hover:text-sky-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <FileText className="h-3.5 w-3.5" />
                  <span>{endpoint}</span>
                </a>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
