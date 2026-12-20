"use client";

import type { ZodType } from "zod";
import { ResourceCrudManager } from "@/components/admin/ResourceCrudManager";
import { createEmptySeo } from "@/components/admin/SeoGeoFormSection";
import { ProjectInputSchema } from "@/validators/cms.validator";

export default function AdminPortfolioPage() {
  return (
    <ResourceCrudManager
      resource="projects"
      title="Portfolio & Case Studies"
      subtitle="Manage client projects, tech stacks, impact metrics, and SoftwareApplication schema."
      previewBasePath="/portfolio"
      titleField="title"
      subtitleField="category"
      schema={ProjectInputSchema as unknown as ZodType<Record<string, unknown>>}
      defaultValues={() => ({
        title: "",
        slug: "",
        category: "SaaS",
        clientName: "",
        liveUrl: "",
        repoUrl: "",
        thumbnail: "",
        thumbnailAlt: "",
        gallery: [],
        summary: "",
        challenge: "",
        solution: "",
        impactMetrics: [],
        techStack: [],
        isFeatured: false,
        isPublished: true,
        sortOrder: 0,
        seo: createEmptySeo(),
      })}
      fields={[
        { name: "title", label: "Project Title", type: "text", required: true },
        { name: "slug", label: "URL Slug", type: "text", required: true },
        { name: "category", label: "Category", type: "text", required: true, placeholder: "SaaS / E-Commerce / Web App" },
        { name: "clientName", label: "Client Name", type: "text" },
        { name: "liveUrl", label: "Live URL", type: "text" },
        { name: "thumbnail", label: "Project Thumbnail Image", type: "image", altField: "thumbnailAlt", colSpan2: true },
        { name: "techStack", label: "Tech Stack", type: "comma", colSpan2: true },
        { name: "summary", label: "Project Summary", type: "textarea", colSpan2: true },
        { name: "challenge", label: "Engineering Challenge", type: "textarea", colSpan2: true },
        { name: "solution", label: "Architecture & Solution", type: "textarea", colSpan2: true },
        { name: "impactMetrics", label: "Impact Metrics", type: "lines", colSpan2: true },
        { name: "sortOrder", label: "Sort Order", type: "number" },
        { name: "isFeatured", label: "Featured on Homepage", type: "boolean" },
        { name: "isPublished", label: "Published", type: "boolean" },
      ]}
    />
  );
}
