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
      ? "inline-flex items-center justify-center gap-2 rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-sky-500"
      : "inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-900 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800";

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
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
        >
          <div className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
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
