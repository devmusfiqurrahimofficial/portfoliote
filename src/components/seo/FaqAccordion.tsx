import { ChevronDown } from "lucide-react";
import type { SeoFaqItem } from "@/types";

interface FaqAccordionProps {
  faqs?: SeoFaqItem[];
  heading?: string;
}

/**
 * Semantic HTML FAQ Accordion using native `<details>` and `<summary>` for
 * zero-JS execution and clean crawler/LLM extraction.
 */
export function FaqAccordion({
  faqs,
  heading = "Frequently Asked Questions",
}: FaqAccordionProps) {
  const valid = (faqs ?? []).filter((f) => f.question.trim() && f.answer.trim());
  if (valid.length === 0) return null;

  return (
    <section aria-labelledby="faq-heading" className="mt-12">
      <h2
        id="faq-heading"
        className="mb-5 text-2xl font-bold tracking-tight text-slate-900 dark:text-white"
      >
        {heading}
      </h2>
      <div className="space-y-3">
        {valid.map((item, index) => (
          <details
            key={`${item.question}-${index}`}
            className="group rounded-xl border border-slate-200 bg-white p-5 transition-colors open:border-sky-300 dark:border-slate-800 dark:bg-slate-900/70 dark:open:border-sky-500/40"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-semibold text-slate-900 dark:text-slate-100">
              <span>{item.question}</span>
              <ChevronDown
                className="h-4 w-4 shrink-0 text-slate-500 transition-transform group-open:rotate-180"
                aria-hidden="true"
              />
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
              {item.answer}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
