export type InlineToken =
  | { type: "text"; text: string }
  | { type: "bold"; text: string }
  | { type: "italic"; text: string }
  | { type: "code"; text: string };

export type Block =
  | { type: "heading"; level: 1 | 2 | 3; text: string; line: number }
  | { type: "bullet"; text: string; line: number }
  | { type: "check"; checked: boolean; text: string; line: number }
  | { type: "callout"; text: string; line: number }
  | { type: "paragraph"; text: string; line: number }
  | { type: "spacer"; line: number };

const CHECK_RE = /^\s*(?:[-*]\s+)?\[( |x|X)?\]\s?(.*)$/;

export function parseBlocks(md: string): Block[] {
  return md.split("\n").map((raw, line): Block => {
    const l = raw.trimEnd();
    if (!l.trim()) return { type: "spacer", line };
    const h = /^(#{1,3})\s+(.*)$/.exec(l);
    if (h) return { type: "heading", level: (h[1] ?? "#").length as 1 | 2 | 3, text: h[2] ?? "", line };
    const c = CHECK_RE.exec(l);
    if (c) return { type: "check", checked: (c[1] ?? "").toLowerCase() === "x", text: c[2] ?? "", line };
    const b = /^\s*[-*]\s+(.*)$/.exec(l);
    if (b) return { type: "bullet", text: b[1] ?? "", line };
    const q = /^>\s?(.*)$/.exec(l);
    if (q) return { type: "callout", text: q[1] ?? "", line };
    return { type: "paragraph", text: l, line };
  });
}

export function parseInline(text: string): InlineToken[] {
  const out: InlineToken[] = [];
  const re = /(\*\*[^*]+\*\*|__[^_]+__|`[^`]+`|\*[^*]+\*|_[^_]+_)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push({ type: "text", text: text.slice(last, m.index) });
    const tok = m[0];
    if (tok.startsWith("**") || tok.startsWith("__")) out.push({ type: "bold", text: tok.slice(2, -2) });
    else if (tok.startsWith("`")) out.push({ type: "code", text: tok.slice(1, -1) });
    else out.push({ type: "italic", text: tok.slice(1, -1) });
    last = m.index + tok.length;
  }
  if (last < text.length) out.push({ type: "text", text: text.slice(last) });
  return out;
}

/** Flip the checkbox on one line of the source, keeping its original prefix style. */
export function toggleCheckLine(md: string, line: number): string {
  const lines = md.split("\n");
  const l = lines[line];
  if (l === undefined) return md;
  lines[line] = l.replace(/\[( |x|X)?\]/, (m) => (/x/i.test(m) ? "[ ]" : "[x]"));
  return lines.join("\n");
}
