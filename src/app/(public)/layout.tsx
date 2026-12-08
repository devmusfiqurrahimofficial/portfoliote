import { getCachedSiteSettings } from "@/services/public-data.service";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { WhatsAppIcon } from "@/components/public/WhatsAppIcon";
import { ChatWidget } from "@/components/public/ChatWidget";
import { MeshBackground } from "@/components/public/MeshBackground";
import { resolveWhatsAppHref } from "@/lib/utils";

export default async function PublicLayout({ children }: LayoutProps<"/">) {
  const settings = await getCachedSiteSettings();

  return (
    <div className="flex min-h-screen flex-col">
      <MeshBackground />
      <SiteHeader
        brandName={settings.brandName}
        logoUrl={settings.logoUrl}
        darkLogoUrl={settings.darkLogoUrl}
        navLinks={settings.navLinks}
      />
      <main className="flex-1">{children}</main>
      <SiteFooter settings={settings} />
      <ChatWidget resumeUrl={settings.resumeUrl} />
      <a
        href={resolveWhatsAppHref(settings.whatsapp)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        title="Chat on WhatsApp"
        className="animate-fade-in fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-3 text-sm font-semibold text-zinc-950 shadow-lg shadow-emerald-600/30 transition-all duration-200 hover:-translate-y-1 hover:bg-[#1ebe5d] hover:shadow-xl hover:shadow-emerald-500/40 active:translate-y-0"
      >
        <span className="relative flex items-center justify-center">
          <span className="animate-ping-gentle absolute inline-flex h-full w-full rounded-full bg-white/45" />
          <WhatsAppIcon className="relative h-5 w-5" />
        </span>
        <span className="hidden sm:inline">WhatsApp</span>
      </a>
    </div>
  );
}
