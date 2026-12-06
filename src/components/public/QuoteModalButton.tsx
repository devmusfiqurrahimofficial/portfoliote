"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { ArrowRight, X } from "lucide-react";
import type { InquiryType } from "@/models/Inquiry";

const LazyInquiryForm = dynamic(
  () => import("@/components/public/InquiryForm").then((mod) => mod.InquiryForm),
  {
    loading: () => (
      <div className="py-10 text-center text-sm text-slate-500">Loading quote form...</div>
    ),
    ssr: false,
  }
);

interface QuoteModalButtonProps {
  label?: string;
  inquiryType: InquiryType;
  referenceId: string;
  referenceTitle: string;
  variant?: "primary" | "outline";
  className?: string;
}

export function QuoteModalButton({
  label = "Get Quote",
  inquiryType,
  referenceId,
  referenceTitle,
  variant = "primary",
  className = "",
}: QuoteModalButtonProps) {
  const [open, setOpen] = useState(false);

  const baseClass =
    variant === "primary"
      ? "inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-indigo-500 hover:shadow-md hover:shadow-indigo-500/25 active:translate-y-0 dark:bg-indigo-500 dark:hover:bg-indigo-400 dark:shadow-indigo-500/25"
      : "inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-white px-5 py-2.5 text-sm font-semibold text-zinc-900 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-zinc-300 hover:bg-zinc-50 hover:shadow-md active:translate-y-0 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800";

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={`${baseClass} ${className}`}>
        <span>{label}</span>
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="quote-modal-title"
          className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
        >
          <div className="animate-modal-in relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-4 flex items-center justify-between gap-4">
              <div>
                <h2 id="quote-modal-title" className="text-xl font-bold">
                  Request Quote &amp; Kickoff
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Receive a tailored scope and timeline within 24 hours.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close modal"
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <LazyInquiryForm
              defaultType={inquiryType}
              referenceId={referenceId}
              referenceTitle={referenceTitle}
              compact
            />
          </div>
        </div>
      )}
    </>
  );
}
