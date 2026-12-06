import { slugify } from "@/lib/utils";

export interface MarkdownHeading {
  id: string;
  text: string;
  level: 2 | 3;
  blockIndex: number;
}

function stripInlineMarkdown(raw: string): string {
  return raw
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .trim();
}

/**
 * Extracts h2/h3 headings from Markdown blocks matching MarkdownRenderer block splitting,
 * generating deterministic unique anchor IDs for each heading block.
 */
export function extractMarkdownHeadings(content: string): MarkdownHeading[] {
  const blocks = content.split(/\n{2,}/);
  const headings: MarkdownHeading[] = [];
  const usedIds = new Map<string, number>();

  blocks.forEach((rawBlock, blockIndex) => {
    const block = rawBlock.trim();
    if (!block || block.startsWith("```")) return;

    let level: 2 | 3 | null = null;
    let rawHeading = "";

    if (block.startsWith("### ")) {
      level = 3;
      rawHeading = block.slice(4);
    } else if (block.startsWith("## ")) {
      level = 2;
      rawHeading = block.slice(3);
    } else if (block.startsWith("# ")) {
      level = 2;
      rawHeading = block.slice(2);
    }

    if (!level) return;

    const text = stripInlineMarkdown(rawHeading);
    if (!text) return;

    const baseId = slugify(text) || `section-${blockIndex}`;
    const count = (usedIds.get(baseId) ?? 0) + 1;
    usedIds.set(baseId, count);
    const id = count === 1 ? baseId : `${baseId}-${count}`;

    headings.push({ id, text, level, blockIndex });
  });

  return headings;
}
