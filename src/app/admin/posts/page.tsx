"use client";

import type { ZodType } from "zod";
import { ResourceCrudManager } from "@/components/admin/ResourceCrudManager";
import { createEmptySeo } from "@/components/admin/SeoGeoFormSection";
import { PostInputSchema } from "@/validators/cms.validator";

export default function AdminPostsPage() {
  return (
    <ResourceCrudManager
      resource="posts"
      title="Blog / Insights"
      subtitle="Publish technical articles with custom thumbnail, custom published date, featured insights toggle, BlogPosting JSON-LD, and RSS syndication."
      previewBasePath="/posts"
      titleField="title"
      subtitleField="category"
      hasSortOrder={false}
      schema={PostInputSchema as unknown as ZodType<Record<string, unknown>>}
      defaultValues={() => ({
        title: "",
        slug: "",
        excerpt: "",
        content: "",
        coverImage: "",
        coverImageAlt: "",
        category: "SEO & GEO",
        tags: [],
        authorName: "Towhidul Islam",
        authorRole: "Principal Full-Stack Engineer",
        publishedAt: new Date().toISOString().slice(0, 10) + "T00:00:00.000Z",
        isFeatured: false,
        isPublished: true,
        seo: createEmptySeo(),
      })}
      fields={[
        { name: "title", label: "Article Title", type: "text", required: true },
        { name: "slug", label: "URL Slug", type: "text", required: true },
        { name: "category", label: "Category", type: "text", required: true },
        { name: "publishedAt", label: "Published Date", type: "date" },
        { name: "tags", label: "Tags", type: "comma" },
        { name: "authorName", label: "Author Name", type: "text" },
        { name: "authorRole", label: "Author Role", type: "text", colSpan2: true },
        { name: "coverImage", label: "Thumbnail / Cover Image", type: "image", altField: "coverImageAlt", colSpan2: true },
        { name: "excerpt", label: "Excerpt", type: "textarea", colSpan2: true },
        { name: "content", label: "Markdown Content", type: "markdown", required: true, colSpan2: true },
        { name: "isFeatured", label: "Featured Insight (Keep Reading section)", type: "boolean" },
        { name: "isPublished", label: "Published", type: "boolean" },
      ]}
    />
  );
}
