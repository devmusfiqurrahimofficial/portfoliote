import Link from "next/link";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import type { ISiteSettings } from "@/models";

export function SiteFooter({ settings }: { settings: ISiteSettings }) {
  const socials = [
    { label: "GitHub", href: settings.socialLinks.github },
    { label: "LinkedIn", href: settings.socialLinks.linkedin },
    { label: "X", href: settings.socialLinks.x },
    { label: "YouTube", href: settings.socialLinks.youtube },
  ].filter((s) => Boolean(s.href));

  return (
    <footer className="mt-auto border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Link href="/" className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              {settings.brandName}
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              {settings.geoSeo.description || settings.tagline}
            </p>
            <div className="mt-5 space-y-2 text-sm text-slate-600 dark:text-slate-400">
              {settings.email && (
                <p className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                  <a href={`mailto:${settings.email}`} className="hover:underline">
                    {settings.email}
                  </a>
                </p>
              )}
              {settings.phone && (
                <p className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                  <span>{settings.phone}</span>
                </p>
              )}
              {settings.address && (
                <p className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                  <span>{settings.address}</span>
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-8 sm:grid-cols-3 lg:col-span-8">
            {settings.footerLinks.map((group) => (
              <div key={group.group}>
                <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-100">
                  {group.group}
                </h2>
                <ul className="mt-4 space-y-2.5 text-sm">
                  {group.items.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="text-slate-600 transition-colors hover:text-sky-600 dark:text-slate-400 dark:hover:text-sky-400"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-slate-200 pt-8 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400 sm:flex-row sm:items-center">
          <p>{settings.footerCopyright}</p>
          <div className="flex flex-wrap items-center gap-4">
            {socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium hover:text-sky-600 dark:hover:text-sky-400"
              >
                {s.label}
              </a>
            ))}
            <Link href="/admin" className="font-medium hover:text-sky-600 dark:hover:text-sky-400">
              Admin CMS
            </Link>
          </div>
        </div>
      </div>

      {settings.whatsapp && (
        <a
          href={settings.whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
          className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-2 rounded-full bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-emerald-500"
        >
          <MessageCircle className="h-5 w-5" aria-hidden="true" />
          <span className="hidden sm:inline">WhatsApp</span>
        </a>
      )}
    </footer>
  );
}
