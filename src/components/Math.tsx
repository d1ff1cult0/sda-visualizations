import katex from "katex";
import { cn } from "@/lib/utils";

/** Inline KaTeX. Renders server-side via renderToString (no client JS needed). */
export function M({ tex, className }: { tex: string; className?: string }) {
  const html = katex.renderToString(tex, {
    throwOnError: false,
    displayMode: false,
    output: "html",
  });
  return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}

/** Block / display KaTeX. */
export function MathBlock({ tex, className }: { tex: string; className?: string }) {
  const html = katex.renderToString(tex, {
    throwOnError: false,
    displayMode: true,
    output: "html",
  });
  return (
    <div
      className={cn("overflow-x-auto py-1 text-ink", className)}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
