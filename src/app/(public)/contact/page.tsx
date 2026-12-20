import { Suspense } from "react";
import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { WhatsAppIcon } from "@/components/public/WhatsAppIcon";
import { resolveWhatsAppHref } from "@/lib/utils";
import { getCachedSiteSettings } from "@/services/public-data.service";
import { buildMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd } from "@/lib/seo/json-ld";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { InquiryForm } from "@/components/public/InquiryForm";
import { ScrollReveal } from "@/components/public/ScrollReveal";
import type { InquiryType } from "@/models/Inquiry";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getCachedSiteSettings();
  return buildMetadata({
    settings,
    title: "Contact & Request a Quote",
    description: `Get in touch with ${settings.brandName} for custom Next.js engineering, managed cloud hosting, or enterprise SEO & GEO audits.`,
    path: "/contact",
  });
}

const VALID_INQUIRY_TYPES: InquiryType[] = [
  "general",
  "package",
  "hosting",
  "service",
  "course",
  "quote",
];

async function ContactContent({ sp, isFallback = false }: { sp: { inquiry?: string; ref?: string; title?: string }; isFallback?: boolean }) {
  const settings = await getCachedSiteSettings();

  const rawType = sp.inquiry as InquiryType | undefined;
  const defaultType: InquiryType =
    rawType && VALID_INQUIRY_TYPES.includes(rawType) ? rawType : "general";
  const referenceId = sp.ref || "";
  const referenceTitle = sp.title || sp.ref || "";

  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Contact", path: "/contact" },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* The fallback copy is replaced by the streamed one; only one should carry JSON-LD. */}
      {!isFallback && <JsonLd data={buildBreadcrumbJsonLd(settings, breadcrumbs)} />}
      <Breadcrumbs items={breadcrumbs} />

      <header className="animate-fade-up max-w-3xl">
        <h1 className="text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
          Start Your Project or Request a Quote
        </h1>
        <p className="mt-3 text-lg text-zinc-600 dark:text-zinc-400">
          Share your goals, timeline, and technical requirements. We respond with an actionable
          proposal within 24 business hours.
        </p>
      </header>

      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        <ScrollReveal className="space-y-6 lg:col-span-5">
          <div className="card-elevated rounded-2xl border border-transparent bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
            <h2 className="text-lg font-bold text-zinc-900 dark:text-white">
              Direct Contact Channels
            </h2>
            <div className="mt-5 space-y-4 text-sm">
              {settings.email && (
                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-5 w-5 shrink-0 text-zinc-500 dark:text-zinc-400" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase text-zinc-500">Email</p>
                    <p>
                      <a
                        href={`mailto:${settings.email}`}
                        className="break-all font-medium text-zinc-900 hover:underline dark:text-white"
                      >
                        {settings.email}
                      </a>
                    </p>
                  </div>
                </div>
              )}
              {settings.phone && (
                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-5 w-5 shrink-0 text-zinc-500 dark:text-zinc-400" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase text-zinc-500">Phone</p>
                    <p className="font-medium text-zinc-900 dark:text-white">{settings.phone}</p>
                  </div>
                </div>
              )}
              {settings.address && (
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-zinc-500 dark:text-zinc-400" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase text-zinc-500">Studio</p>
                    <p className="text-zinc-700 dark:text-zinc-300">{settings.address}</p>
                  </div>
                </div>
              )}
              {settings.workingHours && (
                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-zinc-500 dark:text-zinc-400" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase text-zinc-500">Hours</p>
                    <p className="text-zinc-700 dark:text-zinc-300">{settings.workingHours}</p>
                  </div>
                </div>
              )}
            </div>

            <a
              href={resolveWhatsAppHref(settings.whatsapp)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-5 py-3 text-sm font-semibold text-zinc-950 shadow-sm shadow-emerald-600/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#1ebe5d] hover:shadow-md hover:shadow-emerald-500/30 active:translate-y-0"
            >
              <WhatsAppIcon className="h-4 w-4" />
              <span>Chat Instantly on WhatsApp</span>
            </a>
          </div>
        </ScrollReveal>

        <ScrollReveal delay={100} className="lg:col-span-7">
          <div className="card-elevated rounded-2xl border border-transparent bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900 sm:p-8">
            <h2 className="mb-5 text-xl font-bold text-zinc-900 dark:text-white">
              Project Scope &amp; Inquiry Form
            </h2>
            <InquiryForm
              defaultType={defaultType}
              referenceId={referenceId}
              referenceTitle={referenceTitle}
            />
          </div>
        </ScrollReveal>
      </div>
    </div>
  );
}

export default function ContactPage(props: PageProps<"/contact">) {
  return (
    // Fallback is the unfiltered list from cache, so the first HTML carries real content, not a loading message.
    <Suspense fallback={<ContactContent sp={{}} isFallback />}>
      {props.searchParams.then((sp) => <ContactContent sp={sp} />)}
    </Suspense>
  );
}
