import { getCachedSiteSettings } from "@/services/public-data.service";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";

export default async function PublicLayout({ children }: LayoutProps<"/">) {
  const settings = await getCachedSiteSettings();

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader brandName={settings.brandName} navLinks={settings.navLinks} />
      <main className="flex-1">{children}</main>
      <SiteFooter settings={settings} />
    </div>
  );
}
