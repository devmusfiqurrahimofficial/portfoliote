"use client";

import type { ZodType } from "zod";
import { ResourceCrudManager } from "@/components/admin/ResourceCrudManager";
import { createEmptySeo } from "@/components/admin/SeoGeoFormSection";
import { ServiceInputSchema } from "@/validators/cms.validator";

export default function AdminServicesPage() {
  return (
    <ResourceCrudManager
      resource="services"
      title="Agency Services"
      subtitle="Manage specialized engineering, UI/UX, and Technical SEO/GEO services."
      previewBasePath="/services"
      titleField="title"
      subtitleField="tagline"
      schema={ServiceInputSchema as unknown as ZodType<Record<string, unknown>>}
      defaultValues={() => ({
        title: "",
        slug: "",
        tagline: "",
        icon: "Code2",
        price: 890,
        currency: "USD",
        summary: "",
        deliverables: [],
        processSteps: [],
        isFeatured: false,
        isPublished: true,
        sortOrder: 0,
        seo: createEmptySeo(),
      })}
      fields={[
        { name: "title", label: "Service Title", type: "text", required: true },
        { name: "slug", label: "URL Slug", type: "text", required: true },
        { name: "tagline", label: "Tagline", type: "text" },
        { name: "icon", label: "Icon Name (Lucide)", type: "text" },
        { name: "price", label: "Starting Price", type: "number", required: true },
        { name: "currency", label: "Currency", type: "text", required: true },
        { name: "sortOrder", label: "Sort Order", type: "number" },
        { name: "isFeatured", label: "Featured on Homepage", type: "boolean" },
        { name: "isPublished", label: "Published", type: "boolean" },
        { name: "summary", label: "Summary", type: "textarea", required: true, colSpan2: true },
        { name: "deliverables", label: "Deliverables", type: "lines", colSpan2: true },
      ]}
    />
  );
}
