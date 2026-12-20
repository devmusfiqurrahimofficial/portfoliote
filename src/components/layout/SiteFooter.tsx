import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import type { ISiteSettings } from "@/models";

export function SiteFooter({ settings }: { settings: ISiteSettings }) {
  const socials = [
    { label: "GitHub", href: settings.socialLinks.github },
    { label: "LinkedIn", href: settings.socialLinks.linkedin },
    { label: "X", href: settings.socialLinks.x },
    { label: "YouTube", href: settings.socialLinks.youtube },
  ].filter((s) => Boolean(s.href));

  return (
    <footer className="mt-auto border-t border-zinc-200/80 bg-white/75 backdrop-blur-sm dark:border-zinc-800 dark:bg-zinc-950/80">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Link href="/" className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white">
              {settings.brandName}
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              {settings.geoSeo.description || settings.tagline}
            </p>
            <div className="mt-5 space-y-2 text-sm text-zinc-600 dark:text-zinc-400">
              {settings.email && (
                <p className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-zinc-700 dark:text-zinc-300" aria-hidden="true" />
                  <a href={`mailto:${settings.email}`} className="hover:text-zinc-950 hover:underline dark:hover:text-white">
                    {settings.email}
                  </a>
                </p>
              )}
              {settings.phone && (
                <p className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-zinc-700 dark:text-zinc-300" aria-hidden="true" />
                  <span>{settings.phone}</span>
                </p>
              )}
              {settings.address && (
                <p className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-zinc-700 dark:text-zinc-300" aria-hidden="true" />
                  <span>{settings.address}</span>
                </p>
              )}
            </div>
          </div>

          <div
            className={`grid gap-8 lg:col-span-8 ${
              settings.footerLinks.length <= 2 ? "sm:grid-cols-2" : "sm:grid-cols-3"
            }`}
          >
            {settings.footerLinks.map((group) => (
              <div key={group.group}>
                <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-900 dark:text-zinc-100">
                  {group.group}
                </h2>
                <ul className="mt-4 space-y-2.5 text-sm">
                  {group.items.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="text-zinc-600 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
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

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-zinc-200/80 pt-8 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400 sm:flex-row sm:items-center">
          <p>
            {settings.footerCopyright}{" "}
            <a href="/llms.txt" className="ml-2 font-medium hover:text-zinc-950 dark:hover:text-white">
              llms.txt
            </a>
          </p>
          {socials.length > 0 && (
            <div className="flex flex-wrap items-center gap-4">
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium hover:text-zinc-950 dark:hover:text-white"
                >
                  {s.label}
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </footer>
  );
}
