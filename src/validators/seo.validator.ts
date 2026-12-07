import { z } from "zod";

// Must run before any schema is built (Zod reads it at construction). This module is the first
// validator evaluated, so it lives here. It skips Zod's `new Function` JIT probe, which the
// production CSP (no 'unsafe-eval') blocks and reports as a violation.
z.config({ jitless: true });

export const SeoFaqItemSchema = z.object({
  question: z.string().trim().min(1, "Question is required").max(240),
  answer: z.string().trim().min(1, "Answer is required").max(2000),
});

export const SeoInputSchema = z.object({
  metaTitle: z.string().trim().max(70, "Meta title must be 70 characters or fewer").default(""),
  metaDescription: z
    .string()
    .trim()
    .max(165, "Meta description must be 165 characters or fewer")
    .default(""),
  focusKeyword: z.string().trim().max(100).default(""),
  secondaryKeywords: z.array(z.string().trim().max(80)).default([]),
  canonicalUrl: z.string().trim().max(500).default(""),
  ogImage: z.string().trim().max(500).default(""),
  noIndex: z.boolean().default(false),
  tldrSummary: z.string().trim().max(600, "TL;DR summary must be 600 characters or fewer").default(""),
  faqs: z.array(SeoFaqItemSchema).default([]),
});

export type SeoInput = z.infer<typeof SeoInputSchema>;
