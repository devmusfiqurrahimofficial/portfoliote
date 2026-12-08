"use client";

import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bot, CheckCircle2, Send, X } from "lucide-react";
import { setTheme } from "@/components/layout/ThemeToggle";
import {
  BUDGET_OPTIONS,
  CHAT_MAX_CHARS,
  CHAT_MAX_MESSAGES,
  CHAT_PREFILL_EVENT,
  CHAT_PREFILL_KEY,
  isChatPath,
} from "@/lib/chat/shared";

interface ChatMessage {
  role: "user" | "assistant" | "action";
  content: string;
  link?: string;
  links?: { path: string; label: string }[];
}

interface ChatResponse {
  success: boolean;
  data?: { reply: string; actions: { name: string; args: Record<string, unknown> }[] };
  error?: { message: string };
}

const STORAGE_KEY = "chat-history";
const STARTERS = ["Show projects", "Your tech stack?", "Contact you"];

const str = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : undefined);

export function ChatWidget({ resumeUrl }: { resumeUrl?: string }) {
  const router = useRouter();
  const panelId = useId();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[] | null>(null);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [messages, busy, open]);

  function openPanel() {
    if (messages === null) {
      try {
        setMessages(JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "[]") as ChatMessage[]);
      } catch {
        setMessages([]);
      }
    }
    setOpen(true);
  }

  function closePanel() {
    setOpen(false);
    buttonRef.current?.focus();
  }

  function save(next: ChatMessage[]) {
    const trimmed = next.slice(-50);
    setMessages(trimmed);
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
    } catch {
      // storage full or disabled: keep in memory only
    }
  }

  // Strict allowlist: the model can only trigger these, with validated arguments.
  const ACTIONS: Record<string, (args: Record<string, unknown>) => ChatMessage | null> = {
    open_page: ({ path, label }) => {
      if (!isChatPath(path)) return null;
      const title = str(label, 120) || path;
      if (window.location.pathname === path) return { role: "action", content: `You're already on ${title}` };
      router.push(path);
      return { role: "action", content: `Opened ${title}` };
    },
    show_links: ({ links }) => {
      const valid = (Array.isArray(links) ? links : [])
        .filter((l): l is { path: string; label: unknown } => isChatPath((l as { path?: unknown })?.path))
        .slice(0, 6)
        .map((l) => ({ path: l.path, label: str(l.label, 120) || l.path }));
      return valid.length ? { role: "action", content: "Matching pages:", links: valid } : null;
    },
    toggle_theme: ({ mode }) => {
      if (mode !== "light" && mode !== "dark") return null;
      if (document.documentElement.classList.contains("dark") === (mode === "dark")) {
        return { role: "action", content: `Already in ${mode} mode` };
      }
      setTheme(mode === "dark");
      return { role: "action", content: `Switched to ${mode} mode` };
    },
    download_resume: () => {
      if (!resumeUrl) return null;
      // Opened after an async reply, so popup blockers may stop it; the link in the chat is the fallback.
      window.open(resumeUrl, "_blank", "noopener,noreferrer");
      return { role: "action", content: "Resume ready", link: resumeUrl };
    },
    fill_form: (args) => {
      const data = {
        name: str(args.name, 100),
        email: str(args.email, 200),
        phone: str(args.phone, 40),
        company: str(args.company, 100),
        budget: BUDGET_OPTIONS.find((o) => o.value === args.budget)?.value,
        message: str(args.message, 1000),
      };
      sessionStorage.setItem(CHAT_PREFILL_KEY, JSON.stringify(data));
      // A form already on screen (Contact page or the quote popup) is filled in place; otherwise open Contact.
      const onScreen = Boolean(document.getElementById("inq-name"));
      if (onScreen) window.dispatchEvent(new Event(CHAT_PREFILL_EVENT));
      else router.push("/contact");
      if (!Object.values(data).some(Boolean)) {
        return { role: "action", content: "Opened the inquiry form. Tell me your name, email and what you need, and I'll fill it in." };
      }
      return {
        role: "action",
        content: `Filled the inquiry form${onScreen ? "" : " on the Contact page"}. Review it and press Submit Request to send.`,
      };
    },
  };

  async function send(text: string) {
    const content = text.trim();
    if (!content || busy) return;
    if (content.length > CHAT_MAX_CHARS) {
      setError(`Messages can be at most ${CHAT_MAX_CHARS} characters.`);
      return;
    }
    setError(null);
    const next: ChatMessage[] = [...(messages ?? []), { role: "user", content }];
    save(next);
    setInput("");
    setBusy(true);

    try {
      const history = next
        .slice(-CHAT_MAX_MESSAGES)
        .map((m) => ({ role: m.role === "user" ? "user" : "assistant", content:
            m.role === "action"
              ? `(Done: ${m.content}${m.links ? " " + m.links.map((l) => l.label).join(", ") : ""})`
              : m.content,
        }));
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: history,
          page: window.location.pathname,
          theme: document.documentElement.classList.contains("dark") ? "dark" : "light",
        }),
      });
      const json = (await res.json().catch(() => null)) as ChatResponse | null;
      if (!res.ok || !json?.success || !json.data) {
        setError(json?.error?.message ?? "Something went wrong. Please try again.");
        return;
      }

      const out: ChatMessage[] = [];
      if (json.data.reply) out.push({ role: "assistant", content: json.data.reply });
      for (const { name, args } of json.data.actions) {
        const result = Object.hasOwn(ACTIONS, name) ? ACTIONS[name](args ?? {}) : null;
        if (result) out.push(result);
      }
      save([...next, ...(out.length ? out : [{ role: "assistant" as const, content: "Sorry, I didn't quite get that. Could you rephrase it?" }])]);
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    void send(input);
  }

  function onInputKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void send(input);
    }
  }

  return (
    <>
      {open && (
        <div
          id={panelId}
          role="dialog"
          aria-label="Chat with the site assistant"
          onKeyDown={(e) => e.key === "Escape" && closePanel()}
          className="animate-fade-in fixed inset-x-3 bottom-36 z-50 flex max-h-[calc(100dvh-10rem)] flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white text-zinc-900 shadow-2xl shadow-zinc-900/10 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 sm:inset-x-auto sm:right-5 sm:w-96"
        >
          <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
            <div className="flex items-center gap-2">
              <Bot className="h-5 w-5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
              <p className="text-sm font-semibold">Ask about Musfiqur</p>
            </div>
            <button
              type="button"
              onClick={closePanel}
              aria-label="Close chat"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-900 dark:hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div ref={listRef} role="log" aria-live="polite" aria-relevant="additions" className="min-h-40 flex-1 space-y-3 overflow-y-auto px-4 py-4 text-sm">
            {messages?.length === 0 && (
              <p className="text-zinc-500 dark:text-zinc-400">
                Hi! Ask me about Musfiqur&apos;s work, services or projects. I can also move around the site for you.
              </p>
            )}
            {messages?.map((m, i) =>
              m.role === "action" ? (
                <div key={i} className="flex items-start gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <div className="min-w-0 flex-1">
                    {m.content}
                    {m.links && (
                      <span className="mt-1.5 flex flex-col gap-1">
                        {m.links.map((l) => (
                          <Link
                            key={l.path}
                            href={l.path}
                            className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm font-medium text-indigo-700 transition hover:border-indigo-300 hover:bg-indigo-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-indigo-300 dark:hover:border-indigo-500/50 dark:hover:bg-indigo-500/10"
                          >
                            {l.label}
                          </Link>
                        ))}
                      </span>
                    )}
                    {m.link && (
                      <>
                        {" — "}
                        <a href={m.link} target="_blank" rel="noopener noreferrer" className="underline">
                          open resume
                        </a>
                      </>
                    )}
                  </div>
                </div>
              ) : (
                <div key={i} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
                  <p
                    className={`max-w-[85%] whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2 ${
                      m.role === "user"
                        ? "bg-indigo-600 text-white dark:bg-indigo-500"
                        : "bg-zinc-100 text-zinc-900 dark:bg-zinc-900 dark:text-zinc-100"
                    }`}
                  >
                    <span className="sr-only">{m.role === "user" ? "You: " : "Assistant: "}</span>
                    {m.content}
                  </p>
                </div>
              )
            )}
            {busy && (
              <div className="flex gap-1 px-1 py-2" role="status" aria-label="Assistant is typing">
                {[0, 150, 300].map((delay) => (
                  <span
                    key={delay}
                    className="h-2 w-2 animate-bounce rounded-full bg-zinc-400 dark:bg-zinc-500"
                    style={{ animationDelay: `${delay}ms` }}
                  />
                ))}
              </div>
            )}
          </div>

          {messages?.length === 0 && (
            <div className="flex flex-wrap gap-2 px-4 pb-3">
              {STARTERS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => void send(s)}
                  className="rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition hover:border-indigo-300 hover:text-indigo-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-indigo-500/50 dark:hover:text-indigo-300"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          {error && (
            <p role="alert" className="mx-4 mb-2 rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
              {error}
            </p>
          )}

          <form onSubmit={onSubmit} className="flex items-end gap-2 border-t border-zinc-200 p-3 dark:border-zinc-800">
            <label htmlFor={`${panelId}-input`} className="sr-only">
              Your message
            </label>
            <textarea
              id={`${panelId}-input`}
              ref={inputRef}
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onInputKeyDown}
              placeholder="Ask a question…"
              className="max-h-28 min-h-10 flex-1 resize-none rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-700 dark:bg-zinc-950"
            />
            <button
              type="submit"
              disabled={busy || !input.trim()}
              aria-label="Send message"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-indigo-500 dark:hover:bg-indigo-400"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
          {input.length > CHAT_MAX_CHARS - 50 && (
            <p className={`px-4 pb-2 text-right text-xs ${input.length > CHAT_MAX_CHARS ? "text-rose-600" : "text-zinc-500"}`}>
              {input.length}/{CHAT_MAX_CHARS}
            </p>
          )}
        </div>
      )}

      <button
        ref={buttonRef}
        type="button"
        onClick={() => (open ? closePanel() : openPanel())}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        aria-label={open ? "Close chat assistant" : "Open chat assistant"}
        className="animate-fade-in fixed bottom-20 right-5 z-50 inline-flex h-12 w-12 items-center justify-center rounded-full bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 transition-all duration-200 hover:-translate-y-1 hover:bg-indigo-500 active:translate-y-0 dark:bg-indigo-500 dark:hover:bg-indigo-400"
      >
        {open ? <X className="h-5 w-5" /> : <Bot className="h-6 w-6" />}
      </button>

      {!open && (
        // Mouse/touch shortcut only; keyboard and screen-reader users use the labelled button above.
        <button
          type="button"
          tabIndex={-1}
          aria-hidden="true"
          onClick={openPanel}
          className="animate-fade-in fixed bottom-[140px] right-5 z-50 whitespace-nowrap rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-sm font-semibold text-zinc-900 shadow-lg shadow-zinc-900/10 transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-300 hover:text-indigo-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-indigo-500/50 dark:hover:text-indigo-300"
        >
          Ask about Musfiqur
          {/* Tail pointing down at the chat button's centre. */}
          <span className="absolute -bottom-1.5 right-[18px] h-3 w-3 rotate-45 border-b border-r border-inherit bg-inherit" />
        </button>
      )}
    </>
  );
}
