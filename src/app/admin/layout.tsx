import { Suspense, type ReactNode } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/auth/server-session";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { ToastProvider } from "@/components/admin/ToastProvider";

export const metadata: Metadata = {
  title: "Admin CMS & SEO Control Center",
  robots: { index: false, follow: false },
};

async function AdminGuard({ children }: { children: ReactNode }) {
  const session = await getServerSession();
  if (!session) {
    redirect("/login?next=/admin");
  }
  if (session.role !== "admin") {
    redirect("/login?error=forbidden");
  }

  return (
    <ToastProvider>
      <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-slate-950 lg:flex-row">
        <AdminSidebar userEmail={session.email} />
        <main className="flex-1 overflow-y-auto p-4 sm:p-8">{children}</main>
      </div>
    </ToastProvider>
  );
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-500 dark:bg-slate-950">
          Loading Admin Control Center...
        </div>
      }
    >
      <AdminGuard>{children}</AdminGuard>
    </Suspense>
  );
}
