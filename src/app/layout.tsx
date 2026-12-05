import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { getCachedSiteSettings } from "@/services/public-data.service";
import { buildMetadata } from "@/lib/seo/metadata";
import { buildGlobalKnowledgeGraph } from "@/lib/seo/json-ld";
import { JsonLd } from "@/components/seo/JsonLd";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getCachedSiteSettings();
  return buildMetadata({
    settings,
    title: `${settings.brandName} — ${settings.tagline}`,
    description: settings.geoSeo.description || settings.tagline,
    path: "/",
  });
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const settings = await getCachedSiteSettings();
  const globalGraph = buildGlobalKnowledgeGraph(settings);

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body
        suppressHydrationWarning
        className="min-h-full flex flex-col bg-[var(--background)] text-[var(--foreground)] selection:bg-sky-500/20 selection:text-sky-600 dark:selection:text-sky-300"
      >
        <JsonLd data={globalGraph} />
        {children}
      </body>
    </html>
  );
}
