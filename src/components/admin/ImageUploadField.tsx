"use client";

import { useId, useState, type ChangeEvent, type DragEvent } from "react";
import Image from "next/image";
import { ImagePlus, Loader2, Trash2, Upload } from "lucide-react";
import { adminUploadImage } from "@/lib/api/admin-client";
import { useToast } from "@/components/admin/ToastProvider";

interface ImageUploadFieldProps {
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  helperText?: string;
  previewDark?: boolean;
  className?: string;
  /** With onAltChange: shows an alt text input that is required while an image is set. */
  alt?: string;
  onAltChange?: (nextAlt: string) => void;
}

export function ImageUploadField({
  label,
  value,
  onChange,
  helperText = "Import PNG, JPG, WebP, AVIF, GIF, or ICO (max 8 MB).",
  previewDark = false,
  className = "",
  alt = "",
  onAltChange,
}: ImageUploadFieldProps) {
  const inputId = useId();
  const altId = useId();
  const { notify } = useToast();
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  async function processFile(file: File) {
    setUploading(true);
    try {
      const uploaded = await adminUploadImage(file);
      onChange(uploaded.url);
      notify(`Imported "${uploaded.filename}" successfully.`);
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : "Image upload failed.", "error");
    } finally {
      setUploading(false);
    }
  }

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (file) {
      void processFile(file);
    }
  }

  function handleDrop(e: DragEvent<HTMLLabelElement>) {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void processFile(file);
    }
  }

  return (
    <div className={className}>
      <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
        {label}
      </span>

      <input
        id={inputId}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif,image/avif,image/x-icon"
        onChange={handleFileChange}
        disabled={uploading}
        className="sr-only"
      />

      {value ? (
        <div className="mt-1.5 flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-2.5 dark:border-slate-700 dark:bg-slate-950">
          <Image
            src={value}
            alt={label}
            width={96}
            height={64}
            unoptimized
            className={`h-16 w-24 shrink-0 rounded-lg border object-contain p-1 ${
              previewDark
                ? "border-slate-700 bg-slate-900"
                : "border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900"
            }`}
          />
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
            <label
              htmlFor={inputId}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {uploading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Upload className="h-3.5 w-3.5" />
              )}
              <span>{uploading ? "Importing..." : "Replace Image"}</span>
            </label>
            <button
              type="button"
              onClick={() => onChange("")}
              disabled={uploading}
              className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:hover:bg-rose-950"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Remove</span>
            </button>
          </div>
        </div>
      ) : (
        <label
          htmlFor={inputId}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          className={`mt-1.5 flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed px-4 py-5 text-center transition ${
            dragOver
              ? "border-sky-500 bg-sky-50/70 dark:bg-sky-950/30"
              : "border-slate-300 bg-white hover:border-sky-400 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:hover:bg-slate-900"
          }`}
        >
          {uploading ? (
            <Loader2 className="h-6 w-6 animate-spin text-sky-600" />
          ) : (
            <ImagePlus className="h-6 w-6 text-sky-600 dark:text-sky-400" />
          )}
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
            {uploading ? "Importing image..." : "Click to import image or drag & drop"}
          </span>
          <span className="text-[11px] text-slate-500">{helperText}</span>
        </label>
      )}

      {value && onAltChange && (
        <div className="mt-2">
          <label htmlFor={altId} className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
            Alt text *
          </label>
          <input
            id={altId}
            type="text"
            required
            maxLength={200}
            value={alt}
            onChange={(e) => onAltChange(e.target.value)}
            placeholder="Describe what the image shows, e.g. Dreekk CRM dashboard on a laptop"
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </div>
      )}
    </div>
  );
}
