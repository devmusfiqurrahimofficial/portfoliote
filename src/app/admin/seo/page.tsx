"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Loader2,
  Plus,
  RefreshCw,
  Save,
  Trash2,
} from "lucide-react";
import { adminFetch } from "@/lib/api/admin-client";
import { useToast } from "@/components/admin/ToastProvider";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import { RedirectInputSchema, SiteSettingsUpdateSchema } from "@/validators/cms.validator";
import type { ISiteSettings } from "@/models/SiteSettings";
import type { IRedirect } from "@/models/Redirect";
import type { SeoHealthIssue } from "@/app/api/admin/seo-health/route";

interface SeoHealthPayload {
  totalChecked: number;
  issueCount: number;
  issues: SeoHealthIssue[];
}

export default function AdminSeoCenterPage() {
  const { notify } = useToast();
  const [settings, setSettings] = useState<ISiteSettings | null>(null);
  const [redirects, setRedirects] = useState<IRedirect[]>([]);
  const [health, setHealth] = useState<SeoHealthPayload | null>(null);
  const [savingGeo, setSavingGeo] = useState(false);
  const [newRedirect, setNewRedirect] = useState({
    fromPath: "",
    toPath: "",
    statusCode: 301 as 301 | 302,
    isActive: true,
  });

  const loadAll = useCallback(async () => {
    try {
      const [s, r, h] = await Promise.all([
        adminFetch<ISiteSettings>("/api/admin/settings"),
        adminFetch<IRedirect[]>("/api/admin/redirects?limit=100"),
        adminFetch<SeoHealthPayload>("/api/admin/seo-health"),
      ]);
      setSettings(s);
      setRedirects(r);
      setHealth(h);
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : "Failed to load SEO Control Center.", "error");
    }
  }, [notify]);

  useEffect(() => {
    let active = true;
    Promise.all([
      adminFetch<ISiteSettings>("/api/admin/settings"),
      adminFetch<IRedirect[]>("/api/admin/redirects?limit=100"),
      adminFetch<SeoHealthPayload>("/api/admin/seo-health"),
    ])
      .then(([s, r, h]) => {
        if (!active) return;
        setSettings(s);
        setRedirects(r);
        setHealth(h);
      })
      .catch((err: unknown) => {
        if (active) {
          notify(err instanceof Error ? err.message : "Failed to load SEO Control Center.", "error");
        }
      });
    return () => {
      active = false;
    };
  }, [notify]);

  async function handleSaveGeo(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!settings) return;
    const parsed = SiteSettingsUpdateSchema.safeParse(settings);
    if (!parsed.success) {
      notify(parsed.error.issues[0]?.message || "Validation error.", "error");
      return;
    }

    setSavingGeo(true);
    try {
      const updated = await adminFetch<ISiteSettings>("/api/admin/settings", {
        method: "PUT",
        body: JSON.stringify(parsed.data),
      });
      setSettings(updated);
      notify("Global SEO/GEO entity settings & llms.txt updated!");
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : "Save failed.", "error");
    } finally {
      setSavingGeo(false);
    }
  }

  async function handleAddRedirect(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const parsed = RedirectInputSchema.safeParse(newRedirect);
    if (!parsed.success) {
      notify(parsed.error.issues[0]?.message || "Invalid redirect rule.", "error");
      return;
    }
    try {
      const created = await adminFetch<IRedirect>("/api/admin/redirects", {
        method: "POST",
        body: JSON.stringify(parsed.data),
      });
      setRedirects((prev) => [created, ...prev]);
      setNewRedirect({ fromPath: "", toPath: "", statusCode: 301, isActive: true });
      notify("Redirect rule created.");
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : "Failed to create redirect.", "error");
    }
  }

  async function toggleRedirect(r: IRedirect) {
    try {
      const updated = await adminFetch<IRedirect>(`/api/admin/redirects/${r._id}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: !r.isActive }),
      });
      setRedirects((prev) => prev.map((row) => (row._id === r._id ? updated : row)));
      notify("Redirect status updated.");
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : "Update failed.", "error");
    }
  }

  async function deleteRedirect(id: string) {
    try {
      await adminFetch(`/api/admin/redirects/${id}`, { method: "DELETE" });
      setRedirects((prev) => prev.filter((row) => row._id !== id));
      notify("Redirect removed.");
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : "Delete failed.", "error");
    }
  }

  if (!settings) {
    return (
      <div className="flex items-center gap-2 py-16 text-sm text-slate-500">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading SEO &amp; GEO Control Center...
      </div>
    );
  }

  const geo = settings.geoSeo;
  const setGeo = (patch: Partial<ISiteSettings["geoSeo"]>) =>
    setSettings((prev) => (prev ? { ...prev, geoSeo: { ...prev.geoSeo, ...patch } } : prev));

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            Enterprise SEO &amp; GEO Control Center
          </h1>
          <p className="text-sm text-slate-500">
            Configure JSON-LD Knowledge Graph entities, Geo-Targeting, llms.txt, 301/302 Redirects,
            and audit AI citation readiness.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {["/llms.txt", "/llms-full.txt", "/sitemap.xml", "/rss.xml", "/robots.txt"].map((ep) => (
            <a
              key={ep}
              href={ep}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-mono text-xs font-medium text-slate-700 hover:border-sky-400 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
            >
              <span>{ep}</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          ))}
        </div>
      </header>

      {/* Global Entity & GEO Settings */}
      <form
        onSubmit={handleSaveGeo}
        className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-center justify-between border-b border-slate-200 pb-4 dark:border-slate-800">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Global Knowledge Graph, Geo-Targeting &amp; llms.txt
          </h2>
          <button
            type="submit"
            disabled={savingGeo}
            className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-500 disabled:opacity-60"
          >
            {savingGeo ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            <span>{savingGeo ? "Saving..." : "Save GEO Settings"}</span>
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold">Canonical Site URL *</label>
            <input
              type="text"
              required
              value={geo.siteUrl}
              onChange={(e) => setGeo({ siteUrl: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">Organization / Brand Name *</label>
            <input
              type="text"
              required
              value={geo.brandName}
              onChange={(e) => setGeo({ brandName: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">Legal Entity Name</label>
            <input
              type="text"
              value={geo.legalName}
              onChange={(e) => setGeo({ legalName: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">Founder Name (Person Schema)</label>
            <input
              type="text"
              value={geo.founderName}
              onChange={(e) => setGeo({ founderName: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">Founder Job Title</label>
            <input
              type="text"
              value={geo.jobTitle}
              onChange={(e) => setGeo({ jobTitle: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <ImageUploadField
            label="Default OG Image (Knowledge Graph & Fallbacks)"
            value={geo.defaultOgImage}
            onChange={(nextUrl) => setGeo({ defaultOgImage: nextUrl })}
            className="sm:col-span-2 lg:col-span-3"
          />
          <ImageUploadField
            label="Organization Schema Logo"
            value={geo.logoUrl}
            onChange={(nextUrl) => setGeo({ logoUrl: nextUrl })}
            className="sm:col-span-2 lg:col-span-3"
          />
          <div className="sm:col-span-2 lg:col-span-3">
            <label className="block text-xs font-semibold">Global SEO Meta Description</label>
            <textarea
              rows={2}
              value={geo.description}
              onChange={(e) => setGeo({ description: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <div className="sm:col-span-2 lg:col-span-3">
            <label className="block text-xs font-semibold">
              llms.txt Custom Brand Intro (Used at top of /llms.txt &amp; /llms-full.txt)
            </label>
            <textarea
              rows={2}
              value={geo.llmsTxtCustomIntro}
              onChange={(e) => setGeo({ llmsTxtCustomIntro: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold">
              sameAs Authority Profiles (comma-separated URLs)
            </label>
            <input
              type="text"
              value={geo.sameAs.join(", ")}
              onChange={(e) =>
                setGeo({
                  sameAs: e.target.value
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean),
                })
              }
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">
              Service Areas (comma-separated)
            </label>
            <input
              type="text"
              value={geo.geoTarget.serviceAreas.join(", ")}
              onChange={(e) =>
                setGeo({
                  geoTarget: {
                    ...geo.geoTarget,
                    serviceAreas: e.target.value
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean),
                  },
                })
              }
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">City</label>
            <input
              type="text"
              value={geo.geoTarget.city}
              onChange={(e) =>
                setGeo({ geoTarget: { ...geo.geoTarget, city: e.target.value } })
              }
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">Region / State</label>
            <input
              type="text"
              value={geo.geoTarget.region}
              onChange={(e) =>
                setGeo({ geoTarget: { ...geo.geoTarget, region: e.target.value } })
              }
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">Country Code (ISO)</label>
            <input
              type="text"
              value={geo.geoTarget.country}
              onChange={(e) =>
                setGeo({ geoTarget: { ...geo.geoTarget, country: e.target.value } })
              }
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          {/* LocalBusiness address and pin; must match Google Business Profile and Bing Places exactly. */}
          <div>
            <label className="block text-xs font-semibold">Postal Code</label>
            <input
              type="text"
              value={geo.geoTarget.postalCode}
              onChange={(e) =>
                setGeo({ geoTarget: { ...geo.geoTarget, postalCode: e.target.value } })
              }
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">Latitude</label>
            <input
              type="number"
              step="any"
              min={-90}
              max={90}
              value={geo.geoTarget.latitude}
              onChange={(e) =>
                setGeo({ geoTarget: { ...geo.geoTarget, latitude: Number(e.target.value) } })
              }
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">Longitude</label>
            <input
              type="number"
              step="any"
              min={-180}
              max={180}
              value={geo.geoTarget.longitude}
              onChange={(e) =>
                setGeo({ geoTarget: { ...geo.geoTarget, longitude: Number(e.target.value) } })
              }
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">Google Site Verification Token</label>
            <input
              type="text"
              value={geo.googleSiteVerification}
              onChange={(e) => setGeo({ googleSiteVerification: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">Bing Webmaster Verification Token</label>
            <input
              type="text"
              value={geo.bingSiteVerification}
              onChange={(e) => setGeo({ bingSiteVerification: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
        </div>
      </form>

      {/* Redirect Manager */}
      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          301 / 302 Redirect Manager
        </h2>
        <form onSubmit={handleAddRedirect} className="grid gap-3 sm:grid-cols-12">
          <input
            type="text"
            required
            placeholder="/old-path"
            value={newRedirect.fromPath}
            onChange={(e) => setNewRedirect((p) => ({ ...p, fromPath: e.target.value }))}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950 sm:col-span-4"
          />
          <input
            type="text"
            required
            placeholder="/new-destination"
            value={newRedirect.toPath}
            onChange={(e) => setNewRedirect((p) => ({ ...p, toPath: e.target.value }))}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950 sm:col-span-5"
          />
          <select
            value={newRedirect.statusCode}
            onChange={(e) =>
              setNewRedirect((p) => ({
                ...p,
                statusCode: Number(e.target.value) === 302 ? 302 : 301,
              }))
            }
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950 sm:col-span-2"
          >
            <option value={301}>301 Permanent</option>
            <option value={302}>302 Temporary</option>
          </select>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1 rounded-lg bg-sky-600 px-3 py-2 text-sm font-semibold text-white hover:bg-sky-500 sm:col-span-1"
          >
            <Plus className="h-4 w-4" />
            <span>Add</span>
          </button>
        </form>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-slate-800">
                <th className="py-2">From</th>
                <th className="py-2">To</th>
                <th className="py-2">Code</th>
                <th className="py-2">Status</th>
                <th className="py-2 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {redirects.map((r) => (
                <tr key={r._id}>
                  <td className="py-2.5 font-mono text-xs">{r.fromPath}</td>
                  <td className="py-2.5 font-mono text-xs text-sky-600">{r.toPath}</td>
                  <td className="py-2.5 text-xs font-semibold">{r.statusCode}</td>
                  <td className="py-2.5">
                    <button
                      type="button"
                      onClick={() => toggleRedirect(r)}
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        r.isActive
                          ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
                          : "bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                      }`}
                    >
                      {r.isActive ? "Active" : "Disabled"}
                    </button>
                  </td>
                  <td className="py-2.5 text-right">
                    <button
                      type="button"
                      onClick={() => deleteRedirect(r._id)}
                      aria-label="Delete redirect"
                      className="rounded p-1 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* SEO Health Checker */}
      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              SEO &amp; GEO Health Checker
            </h2>
            <p className="text-xs text-slate-500">
              Flags published pages missing metaDescription, tldrSummary, ogImage, or FAQs.
            </p>
          </div>
          <button
            type="button"
            onClick={() => loadAll()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Re-run Audit
          </button>
        </div>

        {health && health.issueCount === 0 ? (
          <div className="flex items-center gap-2 rounded-xl bg-emerald-50 p-4 text-sm font-medium text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-300">
            <CheckCircle2 className="h-5 w-5" />
            <span>All {health.totalChecked} published pages have complete SEO &amp; GEO fields!</span>
          </div>
        ) : (
          <div className="space-y-2">
            {(health?.issues ?? []).map((issue) => (
              <div
                key={`${issue.resource}-${issue.id}`}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-sm dark:border-amber-500/30 dark:bg-amber-950/30"
              >
                <div className="flex items-center gap-2.5">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">{issue.title}</p>
                    <p className="font-mono text-xs text-slate-500">{issue.url}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {issue.missingFields.map((field) => (
                    <span
                      key={field}
                      className="rounded-md bg-amber-200/80 px-2 py-0.5 text-xs font-semibold text-amber-900 dark:bg-amber-500/20 dark:text-amber-200"
                    >
                      Missing: {field}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
