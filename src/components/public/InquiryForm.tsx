"use client";

import { useEffect, useState, type FormEvent } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { InquiryCreateSchema } from "@/validators/cms.validator";
import type { InquiryType } from "@/models/Inquiry";
import { BUDGET_OPTIONS, CHAT_PREFILL_EVENT, CHAT_PREFILL_KEY } from "@/lib/chat/shared";

interface InquiryFormProps {
  defaultType?: InquiryType;
  referenceId?: string;
  referenceTitle?: string;
  compact?: boolean;
  onSuccess?: () => void;
}

export function InquiryForm({
  defaultType = "general",
  referenceId = "",
  referenceTitle = "",
  compact = false,
  onSuccess,
}: InquiryFormProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [company, setCompany] = useState("");
  const [budget, setBudget] = useState("");
  const [message, setMessage] = useState(
    referenceTitle ? `Hi, I am interested in ${referenceTitle}. ` : ""
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedMsg, setSubmittedMsg] = useState<string | null>(null);

  // Chat assistant can fill (never submit) the form via sessionStorage + an event.
  useEffect(() => {
    function applyChatPrefill() {
      const raw = sessionStorage.getItem(CHAT_PREFILL_KEY);
      if (!raw) return;
      sessionStorage.removeItem(CHAT_PREFILL_KEY);
      try {
        const data = JSON.parse(raw) as Record<string, unknown>;
        if (typeof data.name === "string") setName(data.name);
        if (typeof data.email === "string") setEmail(data.email);
        if (typeof data.message === "string") setMessage(data.message);
        if (typeof data.phone === "string") setPhone(data.phone);
        if (typeof data.company === "string") setCompany(data.company);
        if (BUDGET_OPTIONS.some((o) => o.value === data.budget)) setBudget(data.budget as string);
        setSubmittedMsg(null);
      } catch {
        // ignore malformed prefill
      }
    }
    applyChatPrefill();
    window.addEventListener(CHAT_PREFILL_EVENT, applyChatPrefill);
    return () => window.removeEventListener(CHAT_PREFILL_EVENT, applyChatPrefill);
  }, []);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const parsed = InquiryCreateSchema.safeParse({
      type: defaultType,
      referenceId,
      referenceTitle,
      name,
      email,
      phone,
      company,
      budget,
      message,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Please check your form inputs.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const json = (await res.json()) as {
        success: boolean;
        data?: { message: string };
        error?: { message: string };
      };

      if (!res.ok || !json.success) {
        setError(json.error?.message ?? "Unable to submit inquiry.");
        return;
      }

      setSubmittedMsg(
        json.data?.message ?? "Thank you! Your inquiry has been received."
      );
      setName("");
      setEmail("");
      setPhone("");
      setCompany("");
      setBudget("");
      setMessage("");
      onSuccess?.();
    } catch {
      setError("Network error while sending inquiry. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submittedMsg) {
    return (
      <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-6 text-emerald-900 dark:border-emerald-500/30 dark:bg-emerald-950/30 dark:text-emerald-200">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <div>
            <p className="font-semibold">Inquiry Received</p>
            <p className="mt-1 text-sm opacity-90">{submittedMsg}</p>
            <button
              type="button"
              onClick={() => setSubmittedMsg(null)}
              className="mt-4 text-xs font-semibold underline"
            >
              Send another message
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {referenceTitle && (
        <div className="rounded-xl border border-sky-200 bg-sky-50 px-4 py-2.5 text-sm font-medium text-sky-900 dark:border-sky-500/30 dark:bg-sky-950/30 dark:text-sky-200">
          Selected: <span className="font-semibold">{referenceTitle}</span>
        </div>
      )}

      <div className={compact ? "grid gap-3 sm:grid-cols-2" : "grid gap-4 sm:grid-cols-2"}>
        <div>
          <label htmlFor="inq-name" className="mb-1.5 block text-sm font-medium">
            Full Name *
          </label>
          <input
            id="inq-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Alex Morgan"
            className="w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>
        <div>
          <label htmlFor="inq-email" className="mb-1.5 block text-sm font-medium">
            Work Email *
          </label>
          <input
            id="inq-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="alex@company.com"
            className="w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>
      </div>

      <div className={compact ? "grid gap-3 sm:grid-cols-2" : "grid gap-4 sm:grid-cols-3"}>
        <div>
          <label htmlFor="inq-phone" className="mb-1.5 block text-sm font-medium">
            Phone / WhatsApp
          </label>
          <input
            id="inq-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+1 415 555 0100"
            className="w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>
        {!compact && (
          <div>
            <label htmlFor="inq-company" className="mb-1.5 block text-sm font-medium">
              Company
            </label>
            <input
              id="inq-company"
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="Acme Corp"
              className="w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>
        )}
        <div>
          <label htmlFor="inq-budget" className="mb-1.5 block text-sm font-medium">
            Estimated Budget
          </label>
          <select
            id="inq-budget"
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            className="w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-700 dark:bg-zinc-950"
          >
            <option value="">Select range</option>
            {BUDGET_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="inq-message" className="mb-1.5 block text-sm font-medium">
          Project Details *
        </label>
        <textarea
          id="inq-message"
          rows={compact ? 3 : 5}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us about your goals, timeline, and technical requirements..."
          className="w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-700 dark:bg-zinc-950"
        />
      </div>

      {error && (
        <p role="alert" className="rounded-lg bg-rose-50 px-3.5 py-2 text-sm text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-indigo-500 hover:shadow-md hover:shadow-indigo-500/25 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-indigo-500 dark:hover:bg-indigo-400 sm:w-auto"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Sending...
          </>
        ) : (
          <>
            <Send className="h-4 w-4" />
            Submit Request
          </>
        )}
      </button>
    </form>
  );
}
