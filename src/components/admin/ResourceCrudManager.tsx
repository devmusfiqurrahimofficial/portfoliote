"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { ZodType } from "zod";
import {
  ArrowDown,
  ArrowUp,
  Edit3,
  Loader2,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { adminFetch } from "@/lib/api/admin-client";
import { useToast } from "@/components/admin/ToastProvider";
import {
  createEmptySeo,
  SeoGeoFormSection,
} from "@/components/admin/SeoGeoFormSection";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import { slugify } from "@/lib/utils";
import type { SeoMetaData } from "@/types";

export interface FieldDefinition {
  name: string;
  label: string;
  type: "text" | "textarea" | "markdown" | "number" | "boolean" | "select" | "lines" | "comma" | "image" | "date";
  required?: boolean;
  placeholder?: string;
  options?: { label: string; value: string }[];
  colSpan2?: boolean;
  /** For type "image": field holding the alt text, which becomes required once an image is set. */
  altField?: string;
}

interface ResourceCrudManagerProps {
  resource: string;
  title: string;
  subtitle: string;
  previewBasePath: string;
  titleField: string;
  subtitleField?: string;
  hasSortOrder?: boolean;
  hasSeo?: boolean;
  schema: ZodType<Record<string, unknown>>;
  defaultValues: () => Record<string, unknown>;
  fields: FieldDefinition[];
}

function getNestedValue(obj: Record<string, unknown>, path: string): unknown {
  return path.split(".").reduce<unknown>((acc, key) => {
    if (acc && typeof acc === "object" && key in (acc as Record<string, unknown>)) {
      return (acc as Record<string, unknown>)[key];
    }
    return undefined;
  }, obj);
}

function setNestedValue(
  obj: Record<string, unknown>,
  path: string,
  val: unknown
): Record<string, unknown> {
  const parts = path.split(".");
  if (parts.length === 1) {
    return { ...obj, [path]: val };
  }
  const [head, ...rest] = parts;
  if (!head) return obj;
  const currentChild =
    obj[head] && typeof obj[head] === "object" ? (obj[head] as Record<string, unknown>) : {};
  return {
    ...obj,
    [head]: setNestedValue(currentChild, rest.join("."), val),
  };
}

export function ResourceCrudManager({
  resource,
  title,
  subtitle,
  previewBasePath,
  titleField,
  subtitleField,
  hasSortOrder = true,
  hasSeo = true,
  schema,
  defaultValues,
  fields,
}: ResourceCrudManagerProps) {
  const { notify } = useToast();
  const [items, setItems] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formState, setFormState] = useState<Record<string, unknown>>(defaultValues);
  const [saving, setSaving] = useState(false);

  const loadItems = useCallback(async () => {
    try {
      const data = await adminFetch<Record<string, unknown>[]>(`/api/admin/${resource}?limit=100`);
      setItems(data);
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : `Failed to load ${title}.`, "error");
    } finally {
      setLoading(false);
    }
  }, [resource, title, notify]);

  useEffect(() => {
    let active = true;
    adminFetch<Record<string, unknown>[]>(`/api/admin/${resource}?limit=100`)
      .then((data) => {
        if (active) setItems(data);
      })
      .catch((err: unknown) => {
        if (active) notify(err instanceof Error ? err.message : `Failed to load ${title}.`, "error");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [resource, title, notify]);

  async function openCreate() {
    setEditingId(null);
    setFormState(defaultValues());
    setIsModalOpen(true);
  }

  async function openEdit(id: string) {
    try {
      const full = await adminFetch<Record<string, unknown>>(`/api/admin/${resource}/${id}`);
      setEditingId(id);
      setFormState({
        ...defaultValues(),
        ...full,
        seo: full.seo ?? createEmptySeo(),
      });
      setIsModalOpen(true);
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : "Failed to load item.", "error");
    }
  }

  async function handleTogglePublish(item: Record<string, unknown>) {
    const id = String(item._id);
    const nextVal = !Boolean(item.isPublished);
    setItems((prev) =>
      prev.map((row) => (String(row._id) === id ? { ...row, isPublished: nextVal } : row))
    );
    try {
      await adminFetch(`/api/admin/${resource}/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ isPublished: nextVal }),
      });
      notify(nextVal ? "Published & cache revalidated." : "Moved to Draft.");
    } catch (err: unknown) {
      setItems((prev) =>
        prev.map((row) => (String(row._id) === id ? { ...row, isPublished: !nextVal } : row))
      );
      notify(err instanceof Error ? err.message : "Failed to toggle status.", "error");
    }
  }

  async function handleSortStep(item: Record<string, unknown>, delta: number) {
    const id = String(item._id);
    const currentOrder = Number(item.sortOrder ?? 0);
    const nextOrder = currentOrder + delta;
    try {
      await adminFetch(`/api/admin/${resource}/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ sortOrder: nextOrder }),
      });
      notify("Sort order updated.");
      await loadItems();
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : "Sort update failed.", "error");
    }
  }

  async function handleDelete(id: string, label: string) {
    if (!window.confirm(`Delete "${label}" permanently?`)) return;
    try {
      await adminFetch(`/api/admin/${resource}/${id}`, { method: "DELETE" });
      setItems((prev) => prev.filter((row) => String(row._id) !== id));
      notify("Deleted & cache revalidated.");
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : "Delete failed.", "error");
    }
  }

  async function handleSave(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const parsed = schema.safeParse(formState);
    if (!parsed.success) {
      const first = parsed.error.issues[0];
      notify(
        first ? `${first.path.join(".")}: ${first.message}` : "Validation failed.",
        "error"
      );
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        await adminFetch(`/api/admin/${resource}/${editingId}`, {
          method: "PATCH",
          body: JSON.stringify(parsed.data),
        });
        notify("Updated & cache revalidated.");
      } else {
        await adminFetch(`/api/admin/${resource}`, {
          method: "POST",
          body: JSON.stringify(parsed.data),
        });
        notify("Created & cache revalidated.");
      }
      setIsModalOpen(false);
      await loadItems();
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : "Save failed.", "error");
    } finally {
      setSaving(false);
    }
  }

  const filtered = items.filter((item) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    const t = String(item[titleField] ?? "").toLowerCase();
    const s = String(item.slug ?? "").toLowerCase();
    return t.includes(q) || s.includes(q);
  });

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">{title}</h1>
          <p className="text-sm text-slate-500">{subtitle}</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-500"
        >
          <Plus className="h-4 w-4" />
          <span>Create New</span>
        </button>
      </header>

      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by title or slug..."
          className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm dark:border-slate-800 dark:bg-slate-900"
        />
      </div>

      {loading ? (
        <div className="flex items-center gap-2 py-12 text-sm text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading {title}...
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-950">
                <th className="px-4 py-3">Item</th>
                <th className="px-4 py-3">Slug</th>
                {hasSortOrder && <th className="px-4 py-3">Order</th>}
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map((item) => {
                const id = String(item._id);
                const label = String(item[titleField] ?? item.slug ?? id);
                const subVal = subtitleField ? String(item[subtitleField] ?? "") : "";
                const published = Boolean(item.isPublished);

                return (
                  <tr key={id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900 dark:text-white">{label}</p>
                      {subVal && <p className="text-xs text-slate-500">{subVal}</p>}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-500">
                      {String(item.slug ?? "")}
                    </td>
                    {hasSortOrder && (
                      <td className="px-4 py-3">
                        <div className="inline-flex items-center gap-1">
                          <span className="w-6 text-xs font-semibold">
                            {Number(item.sortOrder ?? 0)}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleSortStep(item, -1)}
                            aria-label="Move up"
                            className="rounded p-1 hover:bg-slate-200 dark:hover:bg-slate-700"
                          >
                            <ArrowUp className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSortStep(item, 1)}
                            aria-label="Move down"
                            className="rounded p-1 hover:bg-slate-200 dark:hover:bg-slate-700"
                          >
                            <ArrowDown className="h-3 w-3" />
                          </button>
                        </div>
                      </td>
                    )}
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => handleTogglePublish(item)}
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          published
                            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
                            : "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                        }`}
                      >
                        {published ? "Published" : "Draft"}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(id)}
                          aria-label={`Edit ${label}`}
                          className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(id, label)}
                          aria-label={`Delete ${label}`}
                          className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:hover:bg-rose-950"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={hasSortOrder ? 5 : 4} className="px-4 py-8 text-center text-slate-500">
                    No records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal Editor */}
      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/75 p-4 backdrop-blur-sm"
        >
          <form
            onSubmit={handleSave}
            className="my-6 w-full max-w-4xl space-y-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900 sm:p-8"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-4 dark:border-slate-800">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                {editingId ? `Edit ${title}` : `Create ${title}`}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Close modal"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {fields.map((field) => {
                const val = getNestedValue(formState, field.name);
                const wrapperClass = field.colSpan2 ? "sm:col-span-2" : "";

                if (field.type === "image") {
                  return (
                    <ImageUploadField
                      key={field.name}
                      label={field.label}
                      value={String(val ?? "")}
                      onChange={(nextUrl) =>
                        setFormState((prev) => setNestedValue(prev, field.name, nextUrl))
                      }
                      {...(field.altField
                        ? {
                            alt: String(getNestedValue(formState, field.altField) ?? ""),
                            onAltChange: (nextAlt: string) =>
                              setFormState((prev) => setNestedValue(prev, field.altField!, nextAlt)),
                          }
                        : {})}
                      className={wrapperClass}
                    />
                  );
                }

                if (field.type === "boolean") {
                  return (
                    <label
                      key={field.name}
                      className={`inline-flex cursor-pointer items-center gap-2 pt-2 text-sm font-medium text-slate-700 dark:text-slate-200 ${wrapperClass}`}
                    >
                      <input
                        type="checkbox"
                        checked={Boolean(val)}
                        onChange={(e) =>
                          setFormState((prev) => setNestedValue(prev, field.name, e.target.checked))
                        }
                        className="h-4 w-4 rounded border-slate-300 text-sky-600"
                      />
                      <span>{field.label}</span>
                    </label>
                  );
                }

                if (field.type === "select") {
                  return (
                    <div key={field.name} className={wrapperClass}>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                        {field.label}
                      </label>
                      <select
                        value={String(val ?? "")}
                        onChange={(e) =>
                          setFormState((prev) => setNestedValue(prev, field.name, e.target.value))
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                      >
                        {(field.options ?? []).map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  );
                }

                if (field.type === "textarea" || field.type === "markdown") {
                  return (
                    <div key={field.name} className={wrapperClass}>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                        {field.label}
                      </label>
                      <textarea
                        rows={field.type === "markdown" ? 8 : 3}
                        required={field.required}
                        value={String(val ?? "")}
                        onChange={(e) =>
                          setFormState((prev) => setNestedValue(prev, field.name, e.target.value))
                        }
                        placeholder={field.placeholder}
                        className={`mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950 ${
                          field.type === "markdown" ? "font-mono text-xs" : ""
                        }`}
                      />
                    </div>
                  );
                }

                if (field.type === "lines") {
                  const arr = Array.isArray(val) ? (val as string[]) : [];

                  return (
                    <div key={field.name} className={wrapperClass}>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                        {field.label} (one item per line)
                      </label>
                      <textarea
                        rows={4}
                        value={arr.join("\n")}
                        onChange={(e) =>
                          setFormState((prev) =>
                            setNestedValue(
                              prev,
                              field.name,
                              e.target.value
                                .split("\n")
                                .map((s) => s.trim())
                                .filter(Boolean)
                            )
                          )
                        }
                        placeholder={field.placeholder}
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                      />
                    </div>
                  );
                }

                if (field.type === "comma") {
                  const arr = Array.isArray(val) ? (val as string[]) : [];

                  return (
                    <div key={field.name} className={wrapperClass}>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                        {field.label} (comma-separated)
                      </label>
                      <input
                        type="text"
                        value={arr.join(", ")}
                        onChange={(e) =>
                          setFormState((prev) =>
                            setNestedValue(
                              prev,
                              field.name,
                              e.target.value
                                .split(",")
                                .map((s) => s.trim())
                                .filter(Boolean)
                            )
                          )
                        }
                        placeholder={field.placeholder}
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                      />
                    </div>
                  );
                }

                if (field.type === "date") {
                  const strVal = typeof val === "string" ? val : "";
                  const dateInputVal = strVal ? strVal.slice(0, 10) : "";
                  return (
                    <div key={field.name} className={wrapperClass}>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                        {field.label} {field.required && "*"}
                      </label>
                      <input
                        type="date"
                        required={field.required}
                        value={dateInputVal}
                        onChange={(e) =>
                          setFormState((prev) =>
                            setNestedValue(
                              prev,
                              field.name,
                              e.target.value ? `${e.target.value}T00:00:00.000Z` : ""
                            )
                          )
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                      />
                    </div>
                  );
                }

                return (
                  <div key={field.name} className={wrapperClass}>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                      {field.label} {field.required && "*"}
                    </label>
                    <input
                      type={field.type === "number" ? "number" : "text"}
                      required={field.required}
                      value={
                        field.type === "number"
                          ? String(val ?? 0)
                          : String(val ?? "")
                      }
                      onChange={(e) => {
                        const rawVal =
                          field.type === "number" ? Number(e.target.value) : e.target.value;
                        setFormState((prev) => {
                          let next = setNestedValue(prev, field.name, rawVal);
                          if (
                            field.name === titleField &&
                            !editingId &&
                            !String(next.slug ?? "").trim()
                          ) {
                            next = { ...next, slug: slugify(String(rawVal)) };
                          }
                          return next;
                        });
                      }}
                      placeholder={field.placeholder}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                    />
                  </div>
                );
              })}
            </div>

            {hasSeo && (
              <SeoGeoFormSection
                value={(formState.seo as SeoMetaData) ?? createEmptySeo()}
                onChange={(nextSeo) => setFormState((prev) => ({ ...prev, seo: nextSeo }))}
                previewSlug={String(formState.slug ?? "item")}
                previewBasePath={previewBasePath}
                fallbackTitle={String(formState[titleField] ?? "")}
                fallbackDescription={String(
                  formState.summary ?? formState.excerpt ?? formState.subtitle ?? ""
                )}
              />
            )}

            <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-5 py-2 text-sm font-semibold text-white hover:bg-sky-500 disabled:opacity-60"
              >
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>{saving ? "Saving..." : editingId ? "Save Changes" : "Create Item"}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
