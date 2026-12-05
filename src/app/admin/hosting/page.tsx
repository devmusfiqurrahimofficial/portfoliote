"use client";

import type { ZodType } from "zod";
import { ResourceCrudManager } from "@/components/admin/ResourceCrudManager";
import { createEmptySeo } from "@/components/admin/SeoGeoFormSection";
import { HostingPlanInputSchema } from "@/validators/cms.validator";

export default function AdminHostingPage() {
  return (
    <ResourceCrudManager
      resource="hosting-plans"
      title="Managed Hosting Plans"
      subtitle="Configure NVMe cloud specs, annual pricing, and hosting SEO metadata."
      previewBasePath="/hosting-plans"
      titleField="name"
      subtitleField="tier"
      schema={HostingPlanInputSchema as unknown as ZodType<Record<string, unknown>>}
      defaultValues={() => ({
        name: "",
        slug: "",
        tagline: "",
        tier: "Business",
        specs: {
          cpu: "4 vCPU AMD EPYC",
          ram: "8 GB DDR5 RAM",
          disk: "160 GB Gen4 NVMe",
          bandwidth: "10 TB Transfer",
          sitesAllowed: "Up to 15 Websites",
          ssl: "Free Wildcard SSL",
          backups: "Daily Automated",
        },
        priceYearly: 199,
        currency: "USD",
        features: [],
        isPopular: false,
        isPublished: true,
        sortOrder: 0,
        seo: createEmptySeo(),
      })}
      fields={[
        { name: "name", label: "Plan Name", type: "text", required: true },
        { name: "slug", label: "URL Slug", type: "text", required: true },
        { name: "tier", label: "Tier", type: "text", required: true },
        { name: "tagline", label: "Tagline", type: "text" },
        { name: "priceYearly", label: "Yearly Price", type: "number", required: true },
        { name: "currency", label: "Currency", type: "text", required: true },
        { name: "specs.cpu", label: "CPU Spec", type: "text", required: true },
        { name: "specs.ram", label: "RAM Spec", type: "text", required: true },
        { name: "specs.disk", label: "Disk Spec", type: "text", required: true },
        { name: "specs.bandwidth", label: "Bandwidth Spec", type: "text", required: true },
        { name: "specs.sitesAllowed", label: "Websites Allowed", type: "text" },
        { name: "specs.ssl", label: "SSL Spec", type: "text" },
        { name: "specs.backups", label: "Backup Policy", type: "text" },
        { name: "sortOrder", label: "Sort Order", type: "number" },
        { name: "isPopular", label: "Mark as Popular", type: "boolean" },
        { name: "isPublished", label: "Published", type: "boolean" },
        { name: "features", label: "Additional Features", type: "lines", colSpan2: true },
      ]}
    />
  );
}
