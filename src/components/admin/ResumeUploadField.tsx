"use client";

import { useId, useState, type ChangeEvent, type DragEvent } from "react";
import { ExternalLink, FileText, Loader2, Trash2, Upload } from "lucide-react";
import { adminUploadFile } from "@/lib/api/admin-client";
import { useToast } from "@/components/admin/ToastProvider";

interface ResumeUploadFieldProps {
  label?: string;
  value: string;
  onChange: (nextUrl: string) => void;
  className?: string;
}

export function ResumeUploadField({
  label = "Founder / Personal Resume (PDF or Image)",
  value,
  onChange,
  className = "",
}: ResumeUploadFieldProps) {
  const inputId = useId();
  const { notify } = useToast();
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  async function processFile(file: File) {
    setUploading(true);
    try {
      const uploaded = await adminUploadFile(file, "document");
      onChange(uploaded.url);
      notify(`Uploaded resume "${uploaded.filename}" successfully.`);
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : "Resume upload failed.", "error");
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
        accept="application/pdf,image/png,image/jpeg,image/webp"
        onChange={handleFileChange}
        disabled={uploading}
        className="sr-only"
      />

      {value ? (
        <div className="mt-1.5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-950">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300">
              <FileText className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                Resume uploaded
              </p>
              <a
                href={value}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-medium text-sky-600 hover:underline dark:text-sky-400"
              >
                <span>View Resume</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label
              htmlFor={inputId}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {uploading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Upload className="h-3.5 w-3.5" />
              )}
              <span>{uploading ? "Uploading..." : "Replace Resume"}</span>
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
            <FileText className="h-6 w-6 text-sky-600 dark:text-sky-400" />
          )}
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
            {uploading ? "Uploading resume..." : "Click to upload resume PDF or drag & drop"}
          </span>
          <span className="text-[11px] text-slate-500">
            Supports PDF, PNG, JPG, or WebP (max 8 MB).
          </span>
        </label>
      )}
    </div>
  );
}
