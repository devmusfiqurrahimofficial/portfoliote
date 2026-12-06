"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Loader2, Plus, Save, Trash2 } from "lucide-react";
import { adminFetch } from "@/lib/api/admin-client";
import { useToast } from "@/components/admin/ToastProvider";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import { ResumeUploadField } from "@/components/admin/ResumeUploadField";
import { SiteSettingsUpdateSchema } from "@/validators/cms.validator";
import type { ISiteSettings } from "@/models/SiteSettings";

export default function AdminSettingsPage() {
  const { notify } = useToast();
  const [settings, setSettings] = useState<ISiteSettings | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminFetch<ISiteSettings>("/api/admin/settings")
      .then(setSettings)
      .catch((err: unknown) =>
        notify(err instanceof Error ? err.message : "Failed to load settings.", "error")
      );
  }, [notify]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!settings) return;

    const parsed = SiteSettingsUpdateSchema.safeParse(settings);
    if (!parsed.success) {
      notify(parsed.error.issues[0]?.message || "Validation failed.", "error");
      return;
    }

    setSaving(true);
    try {
      const updated = await adminFetch<ISiteSettings>("/api/admin/settings", {
        method: "PUT",
        body: JSON.stringify(parsed.data),
      });
      setSettings(updated);
      notify("Site settings saved & public pages revalidated!");
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : "Save failed.", "error");
    } finally {
      setSaving(false);
    }
  }

  if (!settings) {
    return (
      <div className="flex items-center gap-2 py-16 text-sm text-slate-500">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading site settings...
      </div>
    );
  }

  const update = <K extends keyof ISiteSettings>(key: K, value: ISiteSettings[K]) => {
    setSettings((prev) => (prev ? { ...prev, [key]: value } : prev));
  };

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-5xl space-y-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            Site Settings &amp; Hero Editor
          </h1>
          <p className="text-sm text-slate-500">
            100% CMS-driven copy, metrics, contact details, navigation, and social links.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-500 disabled:opacity-60"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          <span>{saving ? "Saving..." : "Save All Changes"}</span>
        </button>
      </header>

      {/* Brand & Founder */}
      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          Brand &amp; Founder Identity (E-E-A-T)
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold">Brand Name *</label>
            <input
              type="text"
              required
              value={settings.brandName}
              onChange={(e) => update("brandName", e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">Tagline</label>
            <input
              type="text"
              value={settings.tagline}
              onChange={(e) => update("tagline", e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">Founder Name</label>
            <input
              type="text"
              value={settings.founderName}
              onChange={(e) => update("founderName", e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">Founder Title</label>
            <input
              type="text"
              value={settings.founderTitle}
              onChange={(e) => update("founderTitle", e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold">Founder Bio</label>
            <textarea
              rows={3}
              value={settings.founderBio}
              onChange={(e) => update("founderBio", e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <ImageUploadField
            label="Founder Avatar"
            value={settings.founderAvatar}
            onChange={(nextUrl) => update("founderAvatar", nextUrl)}
          />
          <ImageUploadField
            label="Favicon"
            value={settings.faviconUrl}
            onChange={(nextUrl) => update("faviconUrl", nextUrl)}
          />
          <ImageUploadField
            label="Brand Logo (Light Mode)"
            value={settings.logoUrl}
            onChange={(nextUrl) => update("logoUrl", nextUrl)}
          />
          <ImageUploadField
            label="Brand Logo (Night / Dark Mode)"
            value={settings.darkLogoUrl ?? ""}
            onChange={(nextUrl) => update("darkLogoUrl", nextUrl)}
            previewDark
          />
          <ResumeUploadField
            label="My Resume (PDF / Image for About & Home)"
            value={settings.resumeUrl ?? ""}
            onChange={(nextUrl) => update("resumeUrl", nextUrl)}
            className="sm:col-span-2"
          />
        </div>
      </section>

      {/* Hero Section */}
      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Homepage Hero Copy</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold">Hero Badge</label>
            <input
              type="text"
              value={settings.heroBadge}
              onChange={(e) => update("heroBadge", e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">Hero Title *</label>
            <input
              type="text"
              required
              value={settings.heroTitle}
              onChange={(e) => update("heroTitle", e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">Hero Highlighted Phrase</label>
            <input
              type="text"
              value={settings.heroHighlight}
              onChange={(e) => update("heroHighlight", e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold">Hero Subtitle</label>
            <textarea
              rows={2}
              value={settings.heroSubtitle}
              onChange={(e) => update("heroSubtitle", e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">Primary CTA Label</label>
            <input
              type="text"
              value={settings.heroPrimaryCtaLabel}
              onChange={(e) => update("heroPrimaryCtaLabel", e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">Primary CTA Link</label>
            <input
              type="text"
              value={settings.heroPrimaryCtaHref}
              onChange={(e) => update("heroPrimaryCtaHref", e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">Secondary CTA Label</label>
            <input
              type="text"
              value={settings.heroSecondaryCtaLabel}
              onChange={(e) => update("heroSecondaryCtaLabel", e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">Secondary CTA Link</label>
            <input
              type="text"
              value={settings.heroSecondaryCtaHref}
              onChange={(e) => update("heroSecondaryCtaHref", e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <ImageUploadField
            label="Hero Showcase Image"
            value={settings.heroImage}
            onChange={(nextUrl) => update("heroImage", nextUrl)}
            className="sm:col-span-2"
          />
        </div>
      </section>

      {/* Trust Metrics */}
      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Trust Metrics</h2>
          <button
            type="button"
            onClick={() =>
              update("stats", [...settings.stats, { label: "New Metric", value: "100", suffix: "+" }])
            }
            className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white dark:bg-sky-600"
          >
            <Plus className="h-3.5 w-3.5" /> Add Metric
          </button>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {settings.stats.map((stat, idx) => (
            <div
              key={idx}
              className="flex items-center gap-2 rounded-xl border border-slate-200 p-3 dark:border-slate-800"
            >
              <input
                type="text"
                value={stat.value}
                onChange={(e) => {
                  const next = [...settings.stats];
                  next[idx] = { ...stat, value: e.target.value };
                  update("stats", next);
                }}
                placeholder="Value"
                className="w-20 rounded border border-slate-300 px-2 py-1 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
              <input
                type="text"
                value={stat.suffix}
                onChange={(e) => {
                  const next = [...settings.stats];
                  next[idx] = { ...stat, suffix: e.target.value };
                  update("stats", next);
                }}
                placeholder="+"
                className="w-16 rounded border border-slate-300 px-2 py-1 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
              <input
                type="text"
                value={stat.label}
                onChange={(e) => {
                  const next = [...settings.stats];
                  next[idx] = { ...stat, label: e.target.value };
                  update("stats", next);
                }}
                placeholder="Label"
                className="flex-1 rounded border border-slate-300 px-2 py-1 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
              <button
                type="button"
                onClick={() => update("stats", settings.stats.filter((_, i) => i !== idx))}
                aria-label="Remove metric"
                className="p-1 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Contact & Social */}
      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          Contact Information &amp; Social Profiles
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold">Email</label>
            <input
              type="email"
              value={settings.email}
              onChange={(e) => update("email", e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">Phone</label>
            <input
              type="text"
              value={settings.phone}
              onChange={(e) => update("phone", e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">WhatsApp Number or URL</label>
            <input
              type="text"
              placeholder="+8801632911828 or https://wa.me/8801632911828"
              value={settings.whatsapp}
              onChange={(e) => update("whatsapp", e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">Working Hours</label>
            <input
              type="text"
              value={settings.workingHours}
              onChange={(e) => update("workingHours", e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold">Studio Address</label>
            <input
              type="text"
              value={settings.address}
              onChange={(e) => update("address", e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          {(["github", "linkedin", "x", "youtube", "facebook", "instagram"] as const).map((net) => (
            <div key={net}>
              <label className="block text-xs font-semibold capitalize">{net} URL</label>
              <input
                type="text"
                value={settings.socialLinks[net]}
                onChange={(e) =>
                  update("socialLinks", { ...settings.socialLinks, [net]: e.target.value })
                }
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
          ))}
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold">Footer Copyright</label>
            <input
              type="text"
              value={settings.footerCopyright}
              onChange={(e) => update("footerCopyright", e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
        </div>
      </section>
    </form>
  );
}
