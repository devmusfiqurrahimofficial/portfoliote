"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2, Mail, Trash2 } from "lucide-react";
import { adminFetch } from "@/lib/api/admin-client";
import { useToast } from "@/components/admin/ToastProvider";
import type { IInquiry, InquiryStatus } from "@/models/Inquiry";

export default function AdminInquiriesPage() {
  const { notify } = useToast();
  const [inquiries, setInquiries] = useState<IInquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<"all" | InquiryStatus>("all");

  const load = useCallback(async () => {
    try {
      const data = await adminFetch<IInquiry[]>("/api/admin/inquiries?limit=100");
      setInquiries(data);
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : "Failed to load inquiries.", "error");
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    let active = true;
    adminFetch<IInquiry[]>("/api/admin/inquiries?limit=100")
      .then((data) => {
        if (active) setInquiries(data);
      })
      .catch((err: unknown) => {
        if (active) notify(err instanceof Error ? err.message : "Failed to load inquiries.", "error");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [notify]);

  async function updateStatus(id: string, status: InquiryStatus) {
    setInquiries((prev) => prev.map((row) => (row._id === id ? { ...row, status } : row)));
    try {
      await adminFetch(`/api/admin/inquiries/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      notify(`Lead marked as ${status.replace("_", " ")}.`);
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : "Failed to update status.", "error");
      await load();
    }
  }

  async function updateNotes(id: string, notes: string) {
    try {
      await adminFetch(`/api/admin/inquiries/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ notes }),
      });
      notify("Notes saved.");
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : "Failed to save notes.", "error");
    }
  }

  async function deleteInquiry(id: string) {
    if (!window.confirm("Delete this inquiry permanently?")) return;
    try {
      await adminFetch(`/api/admin/inquiries/${id}`, { method: "DELETE" });
      setInquiries((prev) => prev.filter((row) => row._id !== id));
      notify("Inquiry deleted.");
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : "Failed to delete.", "error");
    }
  }

  const filtered =
    statusFilter === "all"
      ? inquiries
      : inquiries.filter((inq) => inq.status === statusFilter);

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            Inquiries &amp; Lead Pipeline
          </h1>
          <p className="text-sm text-slate-500">
            Track incoming project quotes, package requests, and consultation leads.
          </p>
        </div>

        <div className="flex gap-2">
          {(["all", "new", "in_progress", "closed"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition ${
                statusFilter === tab
                  ? "bg-sky-600 text-white"
                  : "border border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
              }`}
            >
              {tab.replace("_", " ")}
            </button>
          ))}
        </div>
      </header>

      {loading ? (
        <div className="flex items-center gap-2 py-12 text-sm text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading leads...
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((inq) => (
            <article
              key={inq._id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-xs font-semibold uppercase text-sky-700 dark:bg-sky-500/20 dark:text-sky-300">
                      {inq.type}
                    </span>
                    {inq.referenceTitle && (
                      <span className="text-xs font-semibold text-slate-500">
                        Ref: {inq.referenceTitle}
                      </span>
                    )}
                    <span className="text-xs text-slate-400">
                      {new Date(inq.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <h2 className="mt-2 text-lg font-bold text-slate-900 dark:text-white">
                    {inq.name}{" "}
                    {inq.company && (
                      <span className="text-sm font-normal text-slate-500">({inq.company})</span>
                    )}
                  </h2>
                  <p className="mt-0.5 flex flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-400">
                    <a href={`mailto:${inq.email}`} className="inline-flex items-center gap-1 text-sky-600 hover:underline">
                      <Mail className="h-3.5 w-3.5" /> {inq.email}
                    </a>
                    {inq.phone && <span>• {inq.phone}</span>}
                    {inq.budget && <span>• Budget: {inq.budget}</span>}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={inq.status}
                    onChange={(e) => updateStatus(inq._id, e.target.value as InquiryStatus)}
                    aria-label="Inquiry status"
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold dark:border-slate-700 dark:bg-slate-950"
                  >
                    <option value="new">New</option>
                    <option value="in_progress">In Progress</option>
                    <option value="closed">Closed</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => deleteInquiry(inq._id)}
                    aria-label="Delete inquiry"
                    className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:hover:bg-rose-950"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <p className="mt-4 whitespace-pre-line rounded-xl bg-slate-50 p-4 text-sm text-slate-700 dark:bg-slate-950 dark:text-slate-300">
                {inq.message}
              </p>

              <div className="mt-4">
                <label className="block text-xs font-semibold text-slate-500">
                  Internal Team Notes (auto-saves on blur)
                </label>
                <input
                  type="text"
                  defaultValue={inq.notes}
                  onBlur={(e) => {
                    if (e.target.value !== inq.notes) {
                      void updateNotes(inq._id, e.target.value);
                    }
                  }}
                  placeholder="Add follow-up notes..."
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm dark:border-slate-800 dark:bg-slate-950"
                />
              </div>
            </article>
          ))}

          {filtered.length === 0 && (
            <p className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-700">
              No inquiries in this view.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
