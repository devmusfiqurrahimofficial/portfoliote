"use client";

import { ArrowDown, ArrowUp, Globe, Plus, Trash2 } from "lucide-react";
import type { SeoMetaData } from "@/types";

interface SeoGeoFormSectionProps {
  value: SeoMetaData;
  onChange: (next: SeoMetaData) => void;
  previewSlug?: string;
  previewBasePath?: string;
  fallbackTitle?: string;
  fallbackDescription?: string;
}

export function createEmptySeo(): SeoMetaData {
  return {
    metaTitle: "",
    metaDescription: "",
    focusKeyword: "",
    secondaryKeywords: [],
    canonicalUrl: "",
    ogImage: "",
    noIndex: false,
    tldrSummary: "",
    faqs: [],
  };
}

function getCountColor(len: number, idealMin: number, idealMax: number, hardMax: number): string {
  if (len === 0) return "bg-slate-300 dark:bg-slate-700";
  if (len > hardMax) return "bg-rose-500";
  if (len >= idealMin && len <= idealMax) return "bg-emerald-500";
  return "bg-amber-500";
}

export function SeoGeoFormSection({
  value,
  onChange,
  previewSlug = "sample-slug",
  previewBasePath = "",
  fallbackTitle = "Page Title Preview",
  fallbackDescription = "Concise page meta description optimized for Google Search and AI engines.",
}: SeoGeoFormSectionProps) {
  const titleLen = value.metaTitle.length;
  const descLen = value.metaDescription.length;

  const updateField = <K extends keyof SeoMetaData>(key: K, val: SeoMetaData[K]) => {
    onChange({ ...value, [key]: val });
  };

  const addFaq = () => {
    updateField("faqs", [...value.faqs, { question: "", answer: "" }]);
  };

  const updateFaq = (index: number, field: "question" | "answer", val: string) => {
    const next = value.faqs.map((item, idx) =>
      idx === index ? { ...item, [field]: val } : item
    );
    updateField("faqs", next);
  };

  const removeFaq = (index: number) => {
    updateField(
      "faqs",
      value.faqs.filter((_, idx) => idx !== index)
    );
  };

  const moveFaq = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= value.faqs.length) return;
    const copy = [...value.faqs];
    const [removed] = copy.splice(index, 1);
    if (!removed) return;
    copy.splice(target, 0, removed);
    updateField("faqs", copy);
  };

  const displayTitle = value.metaTitle.trim() || fallbackTitle;
  const displayDesc = value.metaDescription.trim() || fallbackDescription;
  const displayPath = `${previewBasePath}/${previewSlug}`.replace(/\/+/g, "/");

  return (
    <div className="space-y-5 rounded-2xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-950/60">
      <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            SEO &amp; GEO Citation Settings
          </h3>
          <p className="text-xs text-slate-500">
            Controls Google SERP snippet, canonicals, AI TL;DR summary, and FAQPage JSON-LD.
          </p>
        </div>
        <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
          <input
            type="checkbox"
            checked={value.noIndex}
            onChange={(e) => updateField("noIndex", e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-sky-600 focus:ring-sky-500"
          />
          <span>noindex (Exclude from Sitemap &amp; Search)</span>
        </label>
      </div>

      {/* Live Google SERP Preview */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          <Globe className="h-3.5 w-3.5" />
          <span>Live Google SERP Preview</span>
        </div>
        <p className="truncate text-xs text-emerald-700 dark:text-emerald-400">
          https://yourdomain.com{displayPath}
        </p>
        <p className="mt-0.5 truncate text-lg font-medium text-sky-700 dark:text-sky-400">
          {displayTitle}
        </p>
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
          {displayDesc}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <div className="flex items-center justify-between text-xs font-semibold">
            <label className="text-slate-700 dark:text-slate-200">
              Meta Title (50–60 ideal / 70 max)
            </label>
            <span className={titleLen > 70 ? "text-rose-600" : "text-slate-500"}>
              {titleLen}/70
            </span>
          </div>
          <input
            type="text"
            maxLength={70}
            value={value.metaTitle}
            onChange={(e) => updateField("metaTitle", e.target.value)}
            placeholder={fallbackTitle}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
          />
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div
              className={`h-full transition-all ${getCountColor(titleLen, 45, 60, 70)}`}
              style={{ width: `${Math.min(100, (titleLen / 70) * 100)}%` }}
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
            Focus Keyword
          </label>
          <input
            type="text"
            value={value.focusKeyword}
            onChange={(e) => updateField("focusKeyword", e.target.value)}
            placeholder="e.g., Next.js development package"
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
          />
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between text-xs font-semibold">
          <label className="text-slate-700 dark:text-slate-200">
            Meta Description (140–160 ideal / 165 max)
          </label>
          <span className={descLen > 165 ? "text-rose-600" : "text-slate-500"}>
            {descLen}/165
          </span>
        </div>
        <textarea
          rows={2}
          maxLength={165}
          value={value.metaDescription}
          onChange={(e) => updateField("metaDescription", e.target.value)}
          placeholder={fallbackDescription}
          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
        />
        <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
          <div
            className={`h-full transition-all ${getCountColor(descLen, 130, 160, 165)}`}
            style={{ width: `${Math.min(100, (descLen / 165) * 100)}%` }}
          />
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between text-xs font-semibold">
          <label className="text-slate-700 dark:text-slate-200">
            Answer-First TL;DR Summary (GEO / AI Citation Box)
          </label>
          <span className="text-slate-500">{value.tldrSummary.length}/600</span>
        </div>
        <textarea
          rows={2}
          maxLength={600}
          value={value.tldrSummary}
          onChange={(e) => updateField("tldrSummary", e.target.value)}
          placeholder="2–3 direct sentences summarizing what this offer/article delivers and who it is for."
          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
            Secondary Keywords (comma-separated)
          </label>
          <input
            type="text"
            value={value.secondaryKeywords.join(", ")}
            onChange={(e) =>
              updateField(
                "secondaryKeywords",
                e.target.value
                  .split(",")
                  .map((s) => s.trim())
                  .filter(Boolean)
              )
            }
            placeholder="next.js seo, agency"
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
            Canonical URL Override
          </label>
          <input
            type="text"
            value={value.canonicalUrl}
            onChange={(e) => updateField("canonicalUrl", e.target.value)}
            placeholder="Leave blank for auto-canonical"
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
            Custom OG Image URL
          </label>
          <input
            type="text"
            value={value.ogImage}
            onChange={(e) => updateField("ogImage", e.target.value)}
            placeholder="/opengraph-image or https://..."
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
          />
        </div>
      </div>

      {/* Dynamic FAQ Builder */}
      <div className="space-y-3 border-t border-slate-200 pt-4 dark:border-slate-800">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
              FAQ Builder ({value.faqs.length})
            </p>
            <p className="text-xs text-slate-500">
              Automatically generates semantic &lt;details&gt; UI and FAQPage JSON-LD.
            </p>
          </div>
          <button
            type="button"
            onClick={addFaq}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-700 dark:bg-sky-600 dark:hover:bg-sky-500"
          >
            <Plus className="h-3.5 w-3.5" /> Add FAQ
          </button>
        </div>

        {value.faqs.map((faq, idx) => (
          <div
            key={idx}
            className="space-y-2 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-500">FAQ #{idx + 1}</span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => moveFaq(idx, -1)}
                  disabled={idx === 0}
                  aria-label="Move FAQ up"
                  className="rounded p-1 text-slate-500 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-800"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => moveFaq(idx, 1)}
                  disabled={idx === value.faqs.length - 1}
                  aria-label="Move FAQ down"
                  className="rounded p-1 text-slate-500 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-800"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => removeFaq(idx)}
                  aria-label="Remove FAQ"
                  className="rounded p-1 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
            <input
              type="text"
              value={faq.question}
              onChange={(e) => updateFaq(idx, "question", e.target.value)}
              placeholder="Question..."
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
            <textarea
              rows={2}
              value={faq.answer}
              onChange={(e) => updateFaq(idx, "answer", e.target.value)}
              placeholder="Direct, citation-ready answer..."
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
