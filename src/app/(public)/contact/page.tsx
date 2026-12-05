import { Suspense } from "react";
import type { Metadata } from "next";
import { Clock, Mail, MapPin, MessageSquare, Phone } from "lucide-react";
import { getCachedSiteSettings } from "@/services/public-data.service";
import { buildMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd } from "@/lib/seo/json-ld";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { InquiryForm } from "@/components/public/InquiryForm";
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

async function ContactContent({
  searchParams,
}: {
  searchParams: Promise<{ inquiry?: string; ref?: string; title?: string }>;
}) {
  const sp = await searchParams;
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
      <JsonLd data={buildBreadcrumbJsonLd(settings, breadcrumbs)} />
      <Breadcrumbs items={breadcrumbs} />

      <header className="max-w-3xl">
        <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Start Your Project or Request a Quote
        </h1>
        <p className="mt-3 text-lg text-slate-600 dark:text-slate-300">
          Share your goals, timeline, and technical requirements. We respond with an actionable
          proposal within 24 business hours.
        </p>
      </header>

      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Direct Contact Channels
            </h2>
            <dl className="mt-5 space-y-4 text-sm">
              {settings.email && (
                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-5 w-5 shrink-0 text-sky-600" aria-hidden="true" />
                  <div>
                    <dt className="text-xs font-semibold uppercase text-slate-500">Email</dt>
                    <dd>
                      <a
                        href={`mailto:${settings.email}`}
                        className="font-medium text-slate-900 hover:text-sky-600 dark:text-white"
                      >
                        {settings.email}
                      </a>
                    </dd>
                  </div>
                </div>
              )}
              {settings.phone && (
                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-5 w-5 shrink-0 text-sky-600" aria-hidden="true" />
                  <div>
                    <dt className="text-xs font-semibold uppercase text-slate-500">Phone</dt>
                    <dd className="font-medium text-slate-900 dark:text-white">{settings.phone}</dd>
                  </div>
                </div>
              )}
              {settings.address && (
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-sky-600" aria-hidden="true" />
                  <div>
                    <dt className="text-xs font-semibold uppercase text-slate-500">Studio</dt>
                    <dd className="text-slate-700 dark:text-slate-300">{settings.address}</dd>
                  </div>
                </div>
              )}
              {settings.workingHours && (
                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-sky-600" aria-hidden="true" />
                  <div>
                    <dt className="text-xs font-semibold uppercase text-slate-500">Hours</dt>
                    <dd className="text-slate-700 dark:text-slate-300">{settings.workingHours}</dd>
                  </div>
                </div>
              )}
            </dl>

            {settings.whatsapp && (
              <a
                href={settings.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-500"
              >
                <MessageSquare className="h-4 w-4" aria-hidden="true" />
                <span>Chat Instantly on WhatsApp</span>
              </a>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8 lg:col-span-7">
          <h2 className="mb-5 text-xl font-bold text-slate-900 dark:text-white">
            Project Scope &amp; Inquiry Form
          </h2>
          <InquiryForm
            defaultType={defaultType}
            referenceId={referenceId}
            referenceTitle={referenceTitle}
          />
        </div>
      </div>
    </div>
  );
}

export default function ContactPage(props: PageProps<"/contact">) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-16 text-sm text-slate-500">
          Loading contact page...
        </div>
      }
    >
      <ContactContent searchParams={props.searchParams} />
    </Suspense>
  );
}
