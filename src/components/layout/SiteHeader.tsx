"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Terminal } from "lucide-react";
import { Suspense, useState } from "react";
import type { NavLinkItem } from "@/models/SiteSettings";
import { ThemeToggle } from "./ThemeToggle";

interface SiteHeaderProps {
  brandName: string;
  logoUrl?: string;
  darkLogoUrl?: string;
  navLinks: NavLinkItem[];
}

function isPathActive(pathname: string | null, href: string): boolean {
  if (!pathname) return false;
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavItems({
  navLinks,
  mobile = false,
  onSelect,
}: {
  navLinks: NavLinkItem[];
  mobile?: boolean;
  onSelect?: () => void;
}) {
  const pathname = usePathname();

  return (
    <>
      {navLinks.map((item) => {
        const active = isPathActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            onClick={onSelect}
            className={
              mobile
                ? `rounded-lg px-3 py-2.5 text-sm ${
                    active
                      ? "bg-indigo-50/80 font-semibold text-[var(--color-indigo-600)] dark:bg-indigo-500/15 dark:text-[var(--color-indigo-600)]"
                      : "font-medium text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-900"
                  }`
                : `rounded-lg px-3 py-2 text-sm transition-all duration-150 ${
                    active
                      ? "bg-indigo-50/80 font-semibold text-[var(--color-indigo-600)] dark:bg-indigo-500/15 dark:text-[var(--color-indigo-600)]"
                      : "font-medium text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-900 dark:hover:text-white"
                  }`
            }
          >
            {item.label}
          </Link>
        );
      })}
    </>
  );
}

function NavItemsFallback({
  navLinks,
  mobile = false,
  onSelect,
}: {
  navLinks: NavLinkItem[];
  mobile?: boolean;
  onSelect?: () => void;
}) {
  return (
    <>
      {navLinks.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          onClick={onSelect}
          className={
            mobile
              ? "rounded-lg px-3 py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-900"
              : "rounded-lg px-3 py-2 text-sm font-medium text-zinc-600 transition-all duration-150 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-900 dark:hover:text-white"
          }
        >
          {item.label}
        </Link>
      ))}
    </>
  );
}

export function SiteHeader({
  brandName,
  logoUrl,
  darkLogoUrl,
  navLinks,
}: SiteHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const validLight = logoUrl && logoUrl !== "/logo.svg" ? logoUrl : "";
  const validDark = darkLogoUrl && darkLogoUrl !== "/logo.svg" ? darkLogoUrl : "";
  const lightSrc = validLight || validDark;
  const darkSrc = validDark || validLight;
  const hasAnyLogo = Boolean(lightSrc || darkSrc);

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/70 bg-white/75 shadow-[0_1px_12px_-4px_rgba(0,0,0,0.05)] backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-950/80 dark:shadow-none">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-base font-bold tracking-tight text-zinc-900 dark:text-white"
        >
          {hasAnyLogo ? (
            <>
              {lightSrc && (
                <Image
                  src={lightSrc}
                  alt={brandName}
                  width={160}
                  height={40}
                  priority
                  className={`h-10 w-auto max-w-[160px] rounded-lg object-contain ${
                    darkSrc && darkSrc !== lightSrc ? "logo-light" : ""
                  }`}
                />
              )}
              {darkSrc && darkSrc !== lightSrc && (
                <Image
                  src={darkSrc}
                  alt={brandName}
                  width={160}
                  height={40}
                  priority
                  className="logo-dark h-10 w-auto max-w-[160px] rounded-lg object-contain"
                />
              )}
            </>
          ) : (
            <>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-900 text-white shadow-sm dark:bg-zinc-100 dark:text-zinc-900">
                <Terminal className="h-4 w-4" aria-hidden="true" />
              </span>
              <span>{brandName}</span>
            </>
          )}
        </Link>

        <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
          <Suspense fallback={<NavItemsFallback navLinks={navLinks} />}>
            <NavItems navLinks={navLinks} />
          </Suspense>
        </nav>

        <div className="flex items-center gap-2.5">
          <ThemeToggle />
          <Link
            href="/contact"
            className="hidden rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-indigo-600/25 transition-all duration-200 hover:-translate-y-0.5 hover:bg-indigo-500 hover:shadow-md hover:shadow-indigo-500/30 active:translate-y-0 dark:bg-indigo-500 dark:hover:bg-indigo-400 dark:shadow-indigo-500/25 sm:inline-flex"
          >
            Get a Quote
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-700 shadow-xs transition-all duration-200 hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-950 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-zinc-200 bg-white px-4 py-4 dark:border-zinc-800 dark:bg-zinc-950 lg:hidden"
        >
          <div className="flex flex-col space-y-1">
            <Suspense
              fallback={
                <NavItemsFallback
                  navLinks={navLinks}
                  mobile
                  onSelect={() => setMobileOpen(false)}
                />
              }
            >
              <NavItems
                navLinks={navLinks}
                mobile
                onSelect={() => setMobileOpen(false)}
              />
            </Suspense>
            <Link
              href="/contact"
              onClick={() => setMobileOpen(false)}
              className="mt-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-center text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-400"
            >
              Get a Quote
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
