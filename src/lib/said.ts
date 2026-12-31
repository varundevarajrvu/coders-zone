import { norm } from "./compare.ts";

const WIDE = 60;

function clip(text: string, from = 0) {
  const start = from > WIDE - 10 ? from - 20 : 0;
  const part = text.slice(start, start + WIDE);
  return (start ? "…" : "") + part + (start + WIDE < text.length ? "…" : "");
}

/** What was wanted and what was printed, cut to the first line that differs. */
export function difference(wanted: string, got: string) {
  const [a, b] = [norm(wanted).split("\n"), norm(got).split("\n")];
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  const [x, y] = [a[i] ?? "", b[i] ?? ""];
  let c = 0;
  while (c < x.length && x[c] === y[c]) c++;
  return { wanted: clip(x, c), got: clip(y, c), line: a.length > 1 || b.length > 1 ? i + 1 : null };
}

/** The first line of an output, and how many follow it. */
export function firstLine(out: string) {
  const lines = norm(out).split("\n");
  return { text: clip(lines[0]), more: lines.length - 1 };
}
