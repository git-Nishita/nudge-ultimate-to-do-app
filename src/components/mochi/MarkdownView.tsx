import { Fragment } from "react";
import { parseBlocks, parseInline } from "@/lib/mochi/markdown";
import { cn } from "@/lib/utils";

function Inline({ text }: { text: string }) {
  return (
    <>
      {parseInline(text).map((t, i) => {
        if (t.type === "bold") return <strong key={i} className="font-bold">{t.text}</strong>;
        if (t.type === "italic") return <em key={i}>{t.text}</em>;
        if (t.type === "code")
          return (
            <code key={i} className="rounded-md bg-muted px-1.5 py-0.5 text-[0.85em]">
              {t.text}
            </code>
          );
        return <Fragment key={i}>{t.text}</Fragment>;
      })}
    </>
  );
}

export function MarkdownView({ source, onToggleCheck }: { source: string; onToggleCheck: (line: number) => void }) {
  const blocks = parseBlocks(source);
  return (
    <div className="space-y-1 text-[0.92rem] leading-relaxed">
      {blocks.map((b) => {
        switch (b.type) {
          case "heading":
            return (
              <div
                key={b.line}
                className={cn(
                  "font-display font-bold text-foreground",
                  b.level === 1 && "pt-2 text-xl",
                  b.level === 2 && "pt-1.5 text-lg",
                  b.level === 3 && "pt-1 text-base",
                )}
              >
                <Inline text={b.text} />
              </div>
            );
          case "bullet":
            return (
              <div key={b.line} className="flex gap-2 pl-1">
                <span className="mt-[0.55em] size-1.5 shrink-0 rounded-full bg-primary" />
                <span><Inline text={b.text} /></span>
              </div>
            );
          case "check":
            return (
              <label key={b.line} className="flex cursor-pointer items-start gap-2 pl-0.5" onClick={(e) => e.stopPropagation()}>
                <input
                  type="checkbox"
                  checked={b.checked}
                  onChange={() => onToggleCheck(b.line)}
                  className="mt-1 size-4 cursor-pointer accent-primary"
                />
                <span className={cn(b.checked && "text-muted-foreground line-through")}>
                  <Inline text={b.text} />
                </span>
              </label>
            );
          case "callout":
            return (
              <div key={b.line} className="flex gap-2 rounded-xl bg-butter px-3 py-2 text-butter-foreground">
                <span>💡</span>
                <span><Inline text={b.text} /></span>
              </div>
            );
          case "spacer":
            return <div key={b.line} className="h-2" />;
          default:
            return (
              <p key={b.line}>
                <Inline text={b.text} />
              </p>
            );
        }
      })}
    </div>
  );
}
