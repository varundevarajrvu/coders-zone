import { Fragment } from "react";

/** Text with `code` in backticks. Always text, never HTML. */
export function Prose({ text }: { text: string }) {
  return text.split("`").map((part, i) => (i % 2 ? <code key={i}>{part}</code> : <Fragment key={i}>{part}</Fragment>));
}
