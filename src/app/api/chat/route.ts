import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { ApiError, jsonOk, RateLimitError, ValidationError, withApiHandler } from "@/lib/api/handler";
import { checkRateLimit } from "@/lib/api/rate-limit";
import { BUDGET_OPTIONS, CHAT_MAX_CHARS, CHAT_MAX_MESSAGES, CHAT_ROUTES } from "@/lib/chat/shared";
import { getSiteUrl } from "@/lib/env";
import { generateLlmsFullText, getCachedDiscoveryBundle } from "@/services/discovery.service";

const MessagesSchema = z.object({
  messages: z
    .array(
      z.discriminatedUnion("role", [
        z.object({
          role: z.literal("user"),
          content: z
            .string()
            .trim()
            .min(1, "Message is empty.")
            .max(CHAT_MAX_CHARS, `Messages can be at most ${CHAT_MAX_CHARS} characters.`),
        }),
        z.object({ role: z.literal("assistant"), content: z.string().max(2000) }),
      ])
    )
    .min(1)
    .max(50),
  // Where the visitor is, so "open this", "go back" or "dark mode" (when already dark) make sense.
  page: z.string().max(200).regex(/^\/[\w\-/]*$/).optional(),
  theme: z.enum(["light", "dark"]).optional(),
});

function allowedOrigins(): string[] {
  const list = [getSiteUrl(), ...(process.env.CORS_ORIGIN ?? "").split(",")];
  return list.map((o) => o.trim().replace(/\/+$/, "")).filter(Boolean);
}

function isAllowedOrigin(origin: string, host: string | null): boolean {
  // Same-site requests (any domain this app is served on) are always allowed; browsers set Host truthfully.
  if (host && origin.replace(/^https?:\/\//, "") === host) return true;
  return /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin) || allowedOrigins().includes(origin);
}

function corsHeaders(origin: string): Record<string, string> {
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    Vary: "Origin",
  };
}

let knowledgeFile: Promise<string> | null = null;

async function buildSystemPrompt() {
  knowledgeFile ??= readFile(path.join(process.cwd(), "src/lib/chat/site-knowledge.md"), "utf8");
  const [knowledge, full, { settings, services, packages, hostingPlans, projects, posts }] = await Promise.all([
    knowledgeFile,
    generateLlmsFullText(),
    getCachedDiscoveryBundle(),
  ]);
  // Drop the long blog-post summaries to stay under free-tier token limits; posts are listed with tags below.
  const cms = full.split("\n## Engineering & SEO/GEO Insights")[0];
  const socials = Object.entries(settings.socialLinks ?? {}).filter(([, url]) => url);

  // Every page the assistant may open or link to: path -> title. Also the server-side allowlist for actions.
  const pages = new Map<string, string>(Object.entries(CHAT_ROUTES));
  for (const s of services) pages.set(`/services/${s.slug}`, s.title);
  for (const p of packages) pages.set(`/web-development/${p.slug}`, p.title);
  for (const h of hostingPlans) pages.set(`/hosting-plans/${h.slug}`, h.name);
  for (const p of projects) pages.set(`/portfolio/${p.slug}`, p.title);
  for (const p of posts) pages.set(`/posts/${p.slug}`, p.title);

  const prompt = [
    knowledge,
    "# Live site content (from the CMS)",
    cms,
    "## Links",
    ...socials.map(([name, url]) => `- ${name}: ${url}`),
    `- Resume: ${settings.resumeUrl ? "available (use the download_resume tool)" : "not uploaded yet"}`,
    "## Insights blog posts (path — title — tags)",
    ...posts.map((p) => `- /posts/${p.slug} — ${p.title} — ${[p.category, ...(p.tags ?? [])].filter(Boolean).join(", ")}`),
    "# Pages you can open or link to (path — title)",
    ...[...pages].map(([p, title]) => `- ${p} — ${title}`),
  ].join("\n");

  return { prompt, pages, hasResume: Boolean(settings.resumeUrl) };
}

function buildTools(paths: string[], hasResume: boolean) {
  const fn = (name: string, description: string, properties: Record<string, unknown> = {}, required: string[] = []) => ({
    type: "function",
    function: { name, description, parameters: { type: "object", properties, required } },
  });
  const pathEnum = { type: "string", enum: paths };
  return [
    fn(
      "open_page",
      "Navigate the visitor to one page: a section (e.g. /portfolio) or a single project, service, package, hosting plan or Insights post. Use when they ask to go to, open, show or see ONE specific page.",
      { path: pathEnum },
      ["path"]
    ),
    fn(
      "show_links",
      "Show clickable links in the chat to several matching pages, e.g. projects, posts, services or packages related to what the visitor asked about. Use for 'find', 'any related', 'similar', 'which ones' requests. Best match first, at most 6.",
      { paths: { type: "array", items: pathEnum } },
      ["paths"]
    ),
    fn("toggle_theme", "Switch the site between light and dark mode.", { mode: { type: "string", enum: ["light", "dark"] } }, ["mode"]),
    ...(hasResume ? [fn("download_resume", "Open Musfiqur's resume.")] : []),
    fn(
      "fill_form",
      "Fill the inquiry form (the quote popup if open, otherwise the Contact page) with details the visitor gave in this chat. Never submits; the visitor reviews and presses Submit Request. Only include fields the visitor actually provided; write 'message' as a clear first-person summary of their needs.",
      {
        name: { type: "string" },
        email: { type: "string" },
        phone: { type: "string" },
        company: { type: "string" },
        budget: { type: "string", enum: BUDGET_OPTIONS.map((o) => o.value) },
        message: { type: "string" },
      }
    ),
  ];
}

// Re-checks the model's tool calls against real pages and attaches titles for the chat confirmation.
function normalizeAction(name: string, args: Record<string, unknown>, pages: Map<string, string>) {
  if (name === "open_page") {
    return typeof args.path === "string" && pages.has(args.path)
      ? { name, args: { path: args.path, label: pages.get(args.path) } }
      : null;
  }
  if (name === "show_links") {
    const links = (Array.isArray(args.paths) ? args.paths : [])
      .filter((p): p is string => typeof p === "string" && pages.has(p))
      .filter((p, i, all) => all.indexOf(p) === i)
      .slice(0, 6)
      .map((p) => ({ path: p, label: pages.get(p) }));
    return links.length ? { name, args: { links } } : null;
  }
  return { name, args };
}

interface ProviderResponse {
  choices?: {
    message?: {
      content?: string | null;
      tool_calls?: { function?: { name?: string; arguments?: string } }[];
    };
  }[];
}

const UNAVAILABLE = "The assistant is unavailable right now. Please try again later, or use the Contact page.";

const handleChat = withApiHandler(async (request) => {
  if (!checkRateLimit(request, "chat", 20, 10 * 60_000).allowed) {
    throw new RateLimitError("You're sending messages too quickly. Please wait a few minutes and try again.");
  }

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    throw new ValidationError("Malformed JSON request body.");
  }
  const parsed = MessagesSchema.safeParse(raw);
  if (!parsed.success) {
    throw new ValidationError(parsed.error.issues[0]?.message ?? "Invalid chat request.");
  }

  const { LLM_BASE_URL, LLM_API_KEY, LLM_MODEL } = process.env;
  if (!LLM_BASE_URL || !LLM_API_KEY || !LLM_MODEL) {
    console.error("[chat] LLM_BASE_URL, LLM_API_KEY or LLM_MODEL is not set");
    throw new ApiError(503, "LLM_UNAVAILABLE", UNAVAILABLE);
  }

  const { prompt, pages, hasResume } = await buildSystemPrompt();
  const { messages, page, theme } = parsed.data;
  const context = `\n\n# Visitor context\n- Current page: ${page ?? "unknown"}\n- Current theme: ${theme ?? "unknown"}`;

  let res: Response;
  try {
    res = await fetch(`${LLM_BASE_URL.replace(/\/+$/, "")}/chat/completions`, {
      method: "POST",
      headers: { Authorization: `Bearer ${LLM_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: LLM_MODEL,
        messages: [{ role: "system", content: prompt + context }, ...messages.slice(-CHAT_MAX_MESSAGES)],
        tools: buildTools([...pages.keys()], hasResume),
        tool_choice: "auto",
        temperature: 0.3,
        // Room for "thinking" models' hidden reasoning plus the visible reply.
        max_tokens: 1500,
      }),
      signal: AbortSignal.timeout(25_000),
    });
  } catch (error) {
    console.error("[chat] provider request failed", error);
    throw new ApiError(503, "LLM_UNAVAILABLE", UNAVAILABLE);
  }

  if (!res.ok) {
    console.error("[chat] provider error", res.status, (await res.text()).slice(0, 500));
    if (res.status === 429) {
      throw new ApiError(503, "LLM_QUOTA", "The assistant has reached its usage limit for now. Please try again later, or use the Contact page.");
    }
    throw new ApiError(503, "LLM_UNAVAILABLE", UNAVAILABLE);
  }

  const message = ((await res.json()) as ProviderResponse).choices?.[0]?.message;
  const actions = (message?.tool_calls ?? []).flatMap((call) => {
    const name = call.function?.name;
    if (!name) return [];
    try {
      const args: unknown = JSON.parse(call.function?.arguments || "{}");
      const action = normalizeAction(name, args && typeof args === "object" && !Array.isArray(args) ? (args as Record<string, unknown>) : {}, pages);
      return action ? [action] : [];
    } catch {
      return [];
    }
  });

  const reply = message?.content?.trim() ?? "";
  // Lighter models often name matching pages without calling show_links; link the ones the reply mentions.
  if (!actions.some((a) => a.name === "open_page" || a.name === "show_links")) {
    // "&" vs "and", dashes and punctuation differ between titles and replies.
    const norm = (t: string) => ` ${t.toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, " ").trim()} `;
    const text = norm(reply);
    const mentioned = [...pages]
      .filter(([p, title]) => p.split("/").length > 2 && title.length >= 6 && text.includes(norm(title)))
      .slice(0, 6)
      .map(([p, label]) => ({ path: p, label }));
    if (mentioned.length) actions.push({ name: "show_links", args: { links: mentioned } });
  }

  return jsonOk({ reply, actions });
});

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (origin && !isAllowedOrigin(origin, request.headers.get("host"))) {
    return NextResponse.json(
      { success: false, error: { code: "FORBIDDEN", message: "Origin not allowed." } },
      { status: 403 }
    );
  }
  const response = await handleChat(request, undefined);
  if (origin) {
    for (const [key, value] of Object.entries(corsHeaders(origin))) response.headers.set(key, value);
  }
  return response;
}

export function OPTIONS(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (!origin || !isAllowedOrigin(origin, request.headers.get("host"))) return new NextResponse(null, { status: 403 });
  return new NextResponse(null, { status: 204, headers: corsHeaders(origin) });
}
