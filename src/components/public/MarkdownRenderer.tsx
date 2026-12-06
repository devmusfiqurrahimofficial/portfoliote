import React from "react";
import { extractMarkdownHeadings } from "@/lib/markdown-headings";

function renderInline(text: string): React.ReactNode[] {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={idx}
          className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-[0.875em] text-zinc-900 dark:bg-zinc-800 dark:text-zinc-200"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={idx} className="font-semibold text-slate-900 dark:text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part;
  });
}

/**
 * Safe, zero-dependency Markdown renderer preserving strict h2 -> h3 heading hierarchy
 * inside article detail pages (where h1 is the article title).
 */
export function MarkdownRenderer({ content }: { content: string }) {
  const blocks = content.split(/\n{2,}/);
  const headingByBlock = new Map(
    extractMarkdownHeadings(content).map((h) => [h.blockIndex, h])
  );

  return (
    <div className="space-y-5 text-base leading-relaxed text-zinc-700 dark:text-zinc-300">
      {blocks.map((rawBlock, index) => {
        const block = rawBlock.trim();
        if (!block) return null;

        if (block.startsWith("```")) {
          const lines = block.split("\n");
          const codeBody = lines.slice(1, lines[lines.length - 1]?.startsWith("```") ? -1 : undefined).join("\n");
          return (
            <pre
              key={index}
              className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono text-sm text-slate-100"
            >
              <code>{codeBody}</code>
            </pre>
          );
        }

        if (block.startsWith("### ")) {
          const headingId = headingByBlock.get(index)?.id;
          return (
            <h3
              key={index}
              id={headingId}
              className="scroll-mt-24 pt-2 text-xl font-bold tracking-tight text-slate-900 dark:text-white"
            >
              {renderInline(block.slice(4))}
            </h3>
          );
        }

        if (block.startsWith("## ")) {
          const headingId = headingByBlock.get(index)?.id;
          return (
            <h2
              key={index}
              id={headingId}
              className="scroll-mt-24 pt-4 text-2xl font-bold tracking-tight text-slate-900 dark:text-white"
            >
              {renderInline(block.slice(3))}
            </h2>
          );
        }

        if (block.startsWith("# ")) {
          const headingId = headingByBlock.get(index)?.id;
          return (
            <h2
              key={index}
              id={headingId}
              className="scroll-mt-24 pt-4 text-2xl font-bold tracking-tight text-slate-900 dark:text-white"
            >
              {renderInline(block.slice(2))}
            </h2>
          );
        }

        const lines = block.split("\n");
        if (lines.every((l) => l.trim().startsWith("- ") || l.trim().startsWith("* "))) {
          return (
            <ul key={index} className="list-disc space-y-2 pl-6">
              {lines.map((line, liIdx) => (
                <li key={liIdx}>{renderInline(line.trim().slice(2))}</li>
              ))}
            </ul>
          );
        }

        return <p key={index}>{renderInline(block.replace(/\n/g, " "))}</p>;
      })}
    </div>
  );
}
