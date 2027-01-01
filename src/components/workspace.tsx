"use client";

import { type ComponentType, type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { same } from "@/lib/compare";
import type { Line } from "@/lib/highlight";
import type { Problem } from "@/lib/problems";
import { type Attempt, run, warm } from "@/lib/python";
import { difference, firstLine } from "@/lib/said";
import { Bench, type Mark } from "./bench";
import type Editor from "./editor";
import { Shutter } from "./shutter";
import { showBench, useReplay } from "./use-replay";

const STAMP_MS = 110;
const pause = (ms: number) => new Promise((done) => setTimeout(done, ms));

type Tools = { Editor: ComponentType<Parameters<typeof Editor>[0]>; highlight: (source: string) => Line[] };
type Shown = { lines: Line[]; out: string; more: boolean; errorLine: number | null };

type Props = {
  problem: Pick<Problem, "slug" | "title" | "starter" | "tests">;
  starterLines: Line[];
  /** The statement, and the explanation behind the shutter. Both are rendered at build time. */
  children: ReactNode;
  why: ReactNode;
  scene: ReactNode;
  colour: string;
  /** Rushes past when every test passes. */
  express: ReactNode;
};

const draftKey = (slug: string) => `coders-zone:draft:${slug}`;

function loadDraft(slug: string) {
  try {
    return localStorage.getItem(draftKey(slug));
  } catch {
    return null; // storage can be switched off
  }
}

function saveDraft(slug: string, source: string) {
  try {
    localStorage.setItem(draftKey(slug), source);
  } catch {}
}

export function Workspace({ problem, starterLines, children, why, scene, colour, express }: Props) {
  const { slug, starter, tests } = problem;
  const replay = useReplay();
  const [tools, setTools] = useState<Tools | null>(null);
  const [source, setSource] = useState(starter);
  const [editing, setEditing] = useState(true);
  const [focusLine, setFocusLine] = useState<number | null>(null);
  const [fresh, setFresh] = useState(0); // remounts the editor when its text is replaced
  const [shown, setShown] = useState<Shown>({ lines: starterLines, out: "", more: false, errorLine: null });
  const [marks, setMarks] = useState<Mark[]>(() => tests.map(() => "idle"));
  const [status, setStatus] = useState(`${tests.length} tests, ready when you are.`);
  const [said, setSaid] = useState<ReactNode>(null);
  const [busy, setBusy] = useState<"loading" | "running" | null>(null);
  const [open, setOpen] = useState(false);
  const [solved, setSolved] = useState(0);
  const running = useRef(false);
  const code = useRef<HTMLDivElement>(null);
  const scroll = useRef(0);
  const keepFocus = useRef(false);

  useEffect(() => {
    let gone = false;
    void Promise.all([import("./editor"), import("@/lib/highlight")]).then(([{ default: Editor }, { highlight }]) => {
      if (gone) return;
      const draft = loadDraft(slug);
      if (draft !== null) setSource(draft);
      setTools({ Editor, highlight });
    });
    // Python is a big download, so it waits until the page has nothing else to do.
    const start = () => void warm().catch(() => {});
    const later = () => ("requestIdleCallback" in window ? requestIdleCallback(start, { timeout: 3000 }) : setTimeout(start, 600));
    if (document.readyState === "complete") later();
    else addEventListener("load", later, { once: true });
    return () => {
      gone = true;
      removeEventListener("load", later);
    };
  }, [slug]);

  const change = useCallback(
    (next: string) => {
      setSource(next);
      saveDraft(slug, next);
    },
    [slug],
  );

  function edit() {
    if (running.current || editing) return;
    scroll.current = code.current?.scrollTop ?? 0;
    setFocusLine(replay.steps[replay.at]?.[0] ?? shown.errorLine ?? 1);
    replay.clear();
    setShown((s) => ({ ...s, errorLine: null }));
    setEditing(true);
  }

  function startOver() {
    if (running.current) return;
    change(starter);
    scroll.current = 0;
    replay.clear();
    setFocusLine(starter.split("\n").length);
    setFresh((n) => n + 1);
    setMarks(tests.map(() => "idle"));
    setStatus(`${tests.length} tests, ready when you are.`);
    setSaid(null);
    setEditing(true);
  }

  async function submit() {
    if (running.current || !tools) return;
    running.current = true;
    showBench();
    keepFocus.current = document.activeElement?.closest(".editor") != null;
    replay.clear();
    setShown({ lines: tools.highlight(source), out: "", more: false, errorLine: null });
    setEditing(false);
    setSaid(null);
    setMarks(tests.map(() => "idle"));
    try {
      setBusy("loading");
      setStatus("Getting Python ready.");
      await warm();
      setBusy("running");
      await judge();
      setOpen(true);
    } catch {
      setStatus("Python didn't load. Check your connection, then submit again.");
    } finally {
      running.current = false;
      setBusy(null);
    }
  }

  async function judge() {
    const mark = (i: number, value: Mark) => setMarks((all) => all.map((old, k) => (k === i ? value : old)));
    let passed = 0;
    let wrong = -1; // the first test that failed
    let unfinished = -1;
    let first: Attempt | "stopped" | null = null;

    for (const [i, test] of tests.entries()) {
      mark(i, "run");
      setStatus(`Running test ${i + 1} of ${tests.length}.`);
      const [result] = await Promise.all([run({ source, stdin: test.stdin }), pause(STAMP_MS)]);
      const ok = result !== "stopped" && !result.error && same(result.out, test.expected);
      mark(i, ok ? "yes" : "no");
      if (ok) passed++;
      if (wrong < 0 && (!ok || i === 0)) first = result;
      if (wrong < 0 && !ok) wrong = i;
      // Every test left would hang or crash again, and the answer is already no.
      if (result === "stopped" || (result.error && result.error.line === null)) {
        unfinished = i;
        break;
      }
    }

    const shownTest = Math.max(0, wrong);
    const { stdin, expected } = tests[shownTest];
    const stopped = first === "stopped";
    if (stopped) setStatus("Recording what it did.");
    const traced = await run({ source, stdin, trace: true, stop: stopped });
    const record = traced === "stopped" ? null : traced;
    const steps = (record?.steps ?? []).filter(([line]) => line > 0); // an empty program reports a line 0
    const result = first === "stopped" ? null : first;

    if (unfinished >= 0) setStatus(`Test ${unfinished + 1} didn't finish${unfinished < tests.length - 1 ? ", so the rest weren't run" : ""}.`);
    else setStatus(passed === tests.length ? `All ${passed} tests pass.` : `${passed} of ${tests.length} tests pass.`);
    setShown((s) => ({ ...s, out: record?.out ?? "", more: record?.more ?? false, errorLine: result?.error?.line ?? null }));
    replay.start(steps);
    if (passed === tests.length) setSolved((n) => n + 1);

    if (!result) {
      setSaid(
        <p>
          {steps.length === 0
            ? "Stopped after 4 seconds, and it couldn't be recorded."
            : `Stopped after 4 seconds. These are its first ${steps.length} steps.`}
        </p>,
      );
    } else if (result.error) {
      const { line, text } = result.error;
      setSaid(
        <p>
          {line ? `Line ${line}` : "It"} stopped with <span className="bad">{text}</span>
          {/[.?!]$/.test(text) ? "" : "."}
        </p>,
      );
    } else if (wrong >= 0) {
      const { wanted, got, line } = difference(expected, result.out);
      setSaid(
        <p>
          Test {wrong + 1} wanted {wanted ? <code>{wanted}</code> : "nothing"} and got {got ? <code>{got}</code> : "nothing"}
          {line ? ` on line ${line} of the output` : ""}.
        </p>,
      );
    } else {
      const { text, more } = firstLine(result.out);
      setSaid(
        <p>
          Printed <code>{text}</code>
          {more ? ` and ${more} more ${more === 1 ? "line" : "lines"}` : ""}, which is right. Drag back to see how it got there.
        </p>,
      );
    }
  }

  // The read-only view takes over at the same scroll position the editor had.
  const attachCode = useCallback((el: HTMLDivElement | null) => {
    code.current = el;
    if (!el) return;
    el.scrollTop = scroll.current;
    if (keepFocus.current) el.focus({ preventScroll: true }); // submitted from the editor, which is now gone
    keepFocus.current = false;
  }, []);

  return (
    <>
      <div
        className="prob"
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.ctrlKey || e.metaKey) && !e.defaultPrevented) {
            e.preventDefault();
            void submit();
          }
        }}
      >
        <div className="ask">{children}</div>
        <Bench
          title="Your code"
          scene={scene}
          lines={shown.lines}
          out={shown.out}
          more={shown.more}
          errorLine={shown.errorLine}
          replay={replay}
          tests={marks}
          status={status}
          said={said}
          editing={editing && tools !== null}
          onEdit={tools ? edit : undefined}
          codeRef={attachCode}
          editor={
            editing && tools ? (
              <tools.Editor
                key={fresh}
                source={source}
                focusLine={focusLine}
                scrollRef={scroll}
                onChange={change}
                onSubmit={() => void submit()}
              />
            ) : undefined
          }
        />
        <div className="act">
          <button type="button" className="pill" aria-disabled={busy !== null || !tools} onClick={() => void submit()}>
            {busy === "loading" ? "Getting Python ready" : busy === "running" ? "Running" : "Submit"}
          </button>
          <button type="button" className="quiet" onClick={startOver}>
            Start over
          </button>
        </div>
      </div>
      <Shutter open={open} colour={colour} onSkip={() => setOpen(true)}>
        {why}
      </Shutter>
      {solved > 0 && (
        <div className="express" key={solved} aria-hidden="true">
          {express}
        </div>
      )}
    </>
  );
}
