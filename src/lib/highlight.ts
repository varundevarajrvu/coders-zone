import { pythonLanguage } from "@codemirror/lang-python";
import { highlightTree, tagHighlighter, tags as t } from "@lezer/highlight";

export type Kind = "em" | "i" | "rem";
export type Token = string | [Kind, string];
export type Line = Token[];

const kinds = tagHighlighter([
  { tag: [t.keyword, t.operatorKeyword, t.controlKeyword, t.definitionKeyword, t.moduleKeyword, t.bool, t.null], class: "em" },
  { tag: [t.string, t.special(t.string), t.number], class: "i" },
  { tag: t.comment, class: "rem" },
]);

/** Python source as lines of tokens, for the read-only view. */
export function highlight(source: string): Line[] {
  const lines: Line[] = [[]];
  const push = (text: string, kind?: Kind) =>
    text.split("\n").forEach((part, i) => {
      if (i) lines.push([]);
      if (part) lines[lines.length - 1].push(kind ? [kind, part] : part);
    });
  let at = 0;
  highlightTree(pythonLanguage.parser.parse(source), kinds, (from, to, kind) => {
    push(source.slice(at, from));
    push(source.slice(from, to), kind as Kind);
    at = to;
  });
  push(source.slice(at));
  if (lines.length > 1 && !lines[lines.length - 1].length) lines.pop(); // the newline that ends the file
  return lines;
}
