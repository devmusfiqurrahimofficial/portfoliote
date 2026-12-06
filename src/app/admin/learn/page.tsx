"use client";

import type { ZodType } from "zod";
import { ResourceCrudManager } from "@/components/admin/ResourceCrudManager";
import { createEmptySeo } from "@/components/admin/SeoGeoFormSection";
import { CourseInputSchema } from "@/validators/cms.validator";

export default function AdminLearnPage() {
  return (
    <ResourceCrudManager
      resource="courses"
      title="Learning Center"
      subtitle="Manage courses, free tutorials, and live workshops with Course JSON-LD."
      previewBasePath="/learn"
      titleField="title"
      subtitleField="type"
      schema={CourseInputSchema as unknown as ZodType<Record<string, unknown>>}
      defaultValues={() => ({
        title: "",
        slug: "",
        type: "course",
        level: "Intermediate",
        duration: "4 Hours",
        thumbnail: "",
        summary: "",
        price: 0,
        currency: "USD",
        isFree: true,
        enrollUrl: "",
        modules: [],
        isPublished: true,
        sortOrder: 0,
        seo: createEmptySeo(),
      })}
      fields={[
        { name: "title", label: "Course Title", type: "text", required: true },
        { name: "slug", label: "URL Slug", type: "text", required: true },
        {
          name: "type",
          label: "Format",
          type: "select",
          options: [
            { label: "Course", value: "course" },
            { label: "Tutorial", value: "tutorial" },
            { label: "Live Workshop", value: "live" },
          ],
        },
        {
          name: "level",
          label: "Level",
          type: "select",
          options: [
            { label: "Beginner", value: "Beginner" },
            { label: "Intermediate", value: "Intermediate" },
            { label: "Advanced", value: "Advanced" },
          ],
        },
        { name: "duration", label: "Duration", type: "text" },
        { name: "thumbnail", label: "Course Thumbnail Image", type: "image", colSpan2: true },
        { name: "price", label: "Price", type: "number" },
        { name: "currency", label: "Currency", type: "text" },
        { name: "sortOrder", label: "Sort Order", type: "number" },
        { name: "isFree", label: "Free Access", type: "boolean" },
        { name: "isPublished", label: "Published", type: "boolean" },
        { name: "summary", label: "Summary", type: "textarea", colSpan2: true },
      ]}
    />
  );
}
