"use client";

import { type RefObject, useLayoutEffect, useRef } from "react";
import { minimalSetup } from "codemirror";
import { indentWithTab } from "@codemirror/commands";
import { python } from "@codemirror/lang-python";
import { bracketMatching, HighlightStyle, indentOnInput, indentUnit, syntaxHighlighting } from "@codemirror/language";
import { EditorState, Prec } from "@codemirror/state";
import { EditorView, keymap, lineNumbers } from "@codemirror/view";
import { tags as t } from "@lezer/highlight";

type Props = {
  source: string;
  /** Put the cursor at the end of this line and take focus. */
  focusLine: number | null;
  /** Where the code is scrolled to. The read-only view takes over from the same place. */
  scrollRef: RefObject<number>;
  onChange: (source: string) => void;
  onSubmit: () => void;
};

// The same colours as `.code` in globals.css.
const colours = HighlightStyle.define([
  { tag: [t.keyword, t.operatorKeyword, t.controlKeyword, t.definitionKeyword, t.moduleKeyword, t.bool, t.null], color: "#A9BCFF" },
  { tag: [t.string, t.special(t.string), t.number], color: "#FFB9A8" },
  { tag: t.comment, color: "var(--mute)" },
]);

/** Mounted fresh each time editing starts. The caller keeps the source. */
export default function Editor(props: Props) {
  const host = useRef<HTMLDivElement>(null);
  const latest = useRef(props);
  useLayoutEffect(() => {
    latest.current = props;
  });

  useLayoutEffect(() => {
    const { source, focusLine, scrollRef } = latest.current;
    const submit = () => {
      latest.current.onSubmit();
      return true;
    };
    const state = EditorState.create({
      doc: source,
      extensions: [
        Prec.highest(
          keymap.of([
            { key: "Ctrl-Enter", run: submit },
            { key: "Mod-Enter", run: submit },
          ]),
        ),
        minimalSetup,
        lineNumbers(),
        python(),
        indentUnit.of("    "),
        indentOnInput(),
        bracketMatching(),
        syntaxHighlighting(colours),
        keymap.of([indentWithTab]), // Escape then Tab leaves the editor, CodeMirror does that itself
        EditorView.contentAttributes.of({ "aria-label": "Your Python code. Press Escape, then Tab, to leave the editor." }),
        EditorView.updateListener.of((u) => {
          if (u.docChanged) latest.current.onChange(u.state.doc.toString());
        }),
      ],
    });
    const editor = new EditorView({ state, parent: host.current! });
    editor.coordsAtPos(0); // measures now, or the line numbers are the wrong height for a frame
    editor.scrollDOM.scrollTop = scrollRef.current;
    editor.scrollDOM.addEventListener("scroll", () => (scrollRef.current = editor.scrollDOM.scrollTop));
    if (focusLine !== null) {
      const line = editor.state.doc.line(Math.min(Math.max(1, focusLine), editor.state.doc.lines));
      editor.focus();
      editor.dispatch({ selection: { anchor: line.to }, scrollIntoView: true });
    }
    return () => editor.destroy();
  }, []);

  return <div className="editor" ref={host} />;
}
