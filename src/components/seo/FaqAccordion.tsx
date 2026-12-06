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
        className="mb-5 text-2xl font-bold tracking-tight text-zinc-900 dark:text-white"
      >
        {heading}
      </h2>
      <div className="space-y-3">
        {valid.map((item, index) => (
          <details
            key={`${item.question}-${index}`}
            className="card-elevated-interactive group rounded-xl border border-indigo-200/50 bg-white p-5 transition-all duration-200 hover:border-indigo-300 open:border-indigo-300 dark:border-zinc-800 dark:bg-zinc-900 dark:open:border-zinc-700"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-semibold text-zinc-900 dark:text-zinc-100">
              <span>{item.question}</span>
              <ChevronDown
                className="h-4 w-4 shrink-0 text-zinc-500 transition-transform duration-300 group-open:rotate-180"
                aria-hidden="true"
              />
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400 sm:text-base">
              {item.answer}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
