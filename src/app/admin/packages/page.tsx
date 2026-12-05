"use client";

import type { ZodType } from "zod";
import { ResourceCrudManager } from "@/components/admin/ResourceCrudManager";
import { createEmptySeo } from "@/components/admin/SeoGeoFormSection";
import { PackageInputSchema } from "@/validators/cms.validator";

export default function AdminPackagesPage() {
  return (
    <ResourceCrudManager
      resource="packages"
      title="Web Development Packages"
      subtitle="Manage fixed-scope development packages, pricing tiers, and SEO/GEO metadata."
      previewBasePath="/web-development"
      titleField="title"
      subtitleField="category"
      schema={PackageInputSchema as unknown as ZodType<Record<string, unknown>>}
      defaultValues={() => ({
        title: "",
        slug: "",
        category: "Custom Next.js",
        subtitle: "",
        price: 1490,
        currency: "USD",
        billingCycle: "one-time",
        deliveryDays: 14,
        features: [],
        isPopular: false,
        isPublished: true,
        sortOrder: 0,
        seo: createEmptySeo(),
      })}
      fields={[
        { name: "title", label: "Package Title", type: "text", required: true },
        { name: "slug", label: "URL Slug", type: "text", required: true },
        { name: "category", label: "Category", type: "text", required: true, placeholder: "Custom Next.js / E-Commerce / WordPress / SaaS MVP" },
        { name: "subtitle", label: "Subtitle", type: "text" },
        { name: "price", label: "Price", type: "number", required: true },
        { name: "currency", label: "Currency", type: "text", required: true },
        {
          name: "billingCycle",
          label: "Billing Cycle",
          type: "select",
          options: [
            { label: "One-Time", value: "one-time" },
            { label: "Monthly", value: "monthly" },
            { label: "Project", value: "project" },
          ],
        },
        { name: "deliveryDays", label: "Delivery Days", type: "number", required: true },
        { name: "sortOrder", label: "Sort Order", type: "number" },
        { name: "isPopular", label: "Mark as Popular", type: "boolean" },
        { name: "isPublished", label: "Published", type: "boolean" },
        { name: "features", label: "Included Features", type: "lines", colSpan2: true },
      ]}
    />
  );
}
