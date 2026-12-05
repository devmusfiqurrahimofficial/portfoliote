"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import {
  BookOpen,
  ExternalLink,
  FileText,
  FolderKanban,
  Globe,
  LayoutDashboard,
  LogOut,
  Mail,
  Package,
  Server,
  Settings,
  Wrench,
} from "lucide-react";
import { getFirebaseAuth, isFirebaseClientConfigured } from "@/lib/auth/firebase-client";

const NAV_ITEMS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/settings", label: "Site Settings", icon: Settings },
  { href: "/admin/packages", label: "Web Packages", icon: Package },
  { href: "/admin/hosting", label: "Hosting Plans", icon: Server },
  { href: "/admin/services", label: "Services", icon: Wrench },
  { href: "/admin/portfolio", label: "Portfolio", icon: FolderKanban },
  { href: "/admin/learn", label: "Learning Center", icon: BookOpen },
  { href: "/admin/posts", label: "Blog / Insights", icon: FileText },
  { href: "/admin/seo", label: "SEO & GEO Center", icon: Globe },
  { href: "/admin/inquiries", label: "Inquiries & Leads", icon: Mail },
];

export function AdminSidebar({ userEmail }: { userEmail: string }) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      if (isFirebaseClientConfigured()) {
        await signOut(getFirebaseAuth()).catch(() => undefined);
      }
    } finally {
      router.push("/login");
      router.refresh();
    }
  }

  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 lg:w-64 lg:border-b-0 lg:border-r">
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
        <div>
          <Link href="/admin" className="text-base font-extrabold tracking-tight text-slate-900 dark:text-white">
            Agency CMS
          </Link>
          <p className="truncate text-xs text-slate-500">{userEmail}</p>
        </div>
        <Link
          href="/"
          target="_blank"
          title="View Live Site"
          className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <ExternalLink className="h-4 w-4" />
        </Link>
      </div>

      <nav aria-label="Admin navigation" className="flex flex-1 gap-1 overflow-x-auto p-3 lg:flex-col">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition ${
                active
                  ? "bg-sky-600 text-white shadow-sm"
                  : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-slate-200 p-3 dark:border-slate-800">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
