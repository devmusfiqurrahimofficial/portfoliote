// Shared by the /api/chat route (tool enums) and the browser widget (action allowlist).
// Plain module: no "use client", so server code gets the real values.

export const CHAT_ROUTES = {
  "/": "Home",
  "/about": "About",
  "/services": "Services",
  "/web-development": "Web Packages",
  "/hosting-plans": "Hosting Plans",
  "/portfolio": "Portfolio",
  "/posts": "Insights",
  "/learn": "Learn",
  "/contact": "Contact",
} as const;

export type ChatRoute = keyof typeof CHAT_ROUTES;

export const CHAT_MAX_CHARS = 500;
export const CHAT_MAX_MESSAGES = 10;

export const CHAT_PREFILL_KEY = "chat-prefill-contact";
export const CHAT_PREFILL_EVENT = "chat-prefill-contact";

// Detail pages the assistant may open: /<prefix>/<slug>. Must match folders under src/app/(public).
const DETAIL_PATH = /^\/(services|web-development|hosting-plans|portfolio|posts)\/[a-z0-9-]{1,120}$/;

export function isChatPath(path: unknown): path is string {
  return typeof path === "string" && (Object.hasOwn(CHAT_ROUTES, path) || DETAIL_PATH.test(path));
}

// The inquiry form's budget <select> options; the assistant may only pick one of these.
export const BUDGET_OPTIONS = [
  { value: "Under $1,000", label: "Under $1,000" },
  { value: "$1,000 - $3,000", label: "$1,000 – $3,000" },
  { value: "$3,000 - $7,500", label: "$3,000 – $7,500" },
  { value: "$7,500+", label: "$7,500+" },
] as const;
