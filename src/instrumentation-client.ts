/**
 * Pre-hydration client cleanup for third-party browser extension DOM mutations
 * (e.g., `bis_skin_checked`, `bis_register`, `__processed_*`) that run after SSR
 * HTML arrives and before React hydration starts.
 */
function stripExtensionAttributesFromElement(el: Element): void {
  if (el.hasAttribute("bis_skin_checked")) {
    el.removeAttribute("bis_skin_checked");
  }
  if (el.hasAttribute("bis_register")) {
    el.removeAttribute("bis_register");
  }
  if (el === document.body) {
    for (const attr of Array.from(el.attributes)) {
      if (attr.name.startsWith("__processed_")) {
        el.removeAttribute(attr.name);
      }
    }
  }
}

function stripExtensionAttributes(): void {
  if (typeof document === "undefined") return;

  const nodes = document.querySelectorAll("[bis_skin_checked], [bis_register]");
  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];
    if (node) {
      stripExtensionAttributesFromElement(node);
    }
  }

  if (document.body) {
    stripExtensionAttributesFromElement(document.body);
  }
}

try {
  // 1. Synchronous cleanup guaranteed to run before React hydration begins
  stripExtensionAttributes();

  // 2. Short-lived, bounded observer for streaming Suspense chunks during initial load
  if (typeof window !== "undefined" && typeof MutationObserver !== "undefined") {
    let cleanupCount = 0;
    const MAX_CLEANUPS = 250;

    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.type === "attributes" && mutation.target instanceof Element) {
          const attrName = mutation.attributeName;
          if (
            attrName === "bis_skin_checked" ||
            attrName === "bis_register" ||
            (attrName && attrName.startsWith("__processed_"))
          ) {
            if (mutation.target.hasAttribute(attrName)) {
              mutation.target.removeAttribute(attrName);
              cleanupCount++;
            }
          }
        } else if (mutation.type === "childList") {
          for (const added of mutation.addedNodes) {
            if (added instanceof Element) {
              stripExtensionAttributesFromElement(added);
              const nested = added.querySelectorAll("[bis_skin_checked], [bis_register]");
              for (let i = 0; i < nested.length; i++) {
                const n = nested[i];
                if (n) stripExtensionAttributesFromElement(n);
              }
            }
          }
        }
        if (cleanupCount >= MAX_CLEANUPS) {
          observer.disconnect();
          return;
        }
      }
    });

    observer.observe(document.documentElement, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["bis_skin_checked", "bis_register"],
    });

    window.setTimeout(() => observer.disconnect(), 1500);
  }
} catch {
  // Never block client bootstrap if browser environment restricts DOM access
}
