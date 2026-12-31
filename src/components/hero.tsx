"use client";

import { useRef, useState } from "react";
import type { Line } from "@/lib/highlight";
import type { Step } from "@/lib/python";
import { Bench, type Mark } from "./bench";
import { showBench, useReplay } from "./use-replay";

type Props = { title: string; href: string; lines: Line[]; steps: Step[]; out: string; passed: boolean[] };

const pause = (ms: number) => new Promise((done) => setTimeout(done, ms));

/** A real wrong attempt. Its results and its recording were made at build time by scripts/record-hero.mjs. */
export function Hero({ title, href, lines, steps, out, passed }: Props) {
  const replay = useReplay();
  const [marks, setMarks] = useState<Mark[]>(() => passed.map(() => "idle"));
  const [status, setStatus] = useState(`${passed.length} tests, not run yet.`);
  const [finished, setFinished] = useState(false);
  const started = useRef(false);

  // Once the replay has reached its end the button stays a link, even while someone drags back.
  if (replay.ended && !finished) setFinished(true);

  async function submit() {
    if (started.current) return;
    started.current = true;
    showBench();
    for (const [i, ok] of passed.entries()) {
      setMarks((all) => all.map((m, k) => (k === i ? "run" : m)));
      await pause(110);
      setMarks((all) => all.map((m, k) => (k === i ? (ok ? "yes" : "no") : m)));
    }
    setStatus(`${passed.filter(Boolean).length} of ${passed.length} tests pass.`);
    replay.start(steps);
  }

  return (
    <div className="hero">
      <div>
        <h1>Answers you can defend.</h1>
        <p>Try the problem first. Then see your own code run, line by line, and find out exactly where it went wrong.</p>
        {finished ? (
          <a
            className="pill"
            href={href}
            ref={(link) => {
              // Pressing the button and having it turn into a link shouldn't lose the keyboard's place.
              if (link && document.activeElement === document.body && started.current) link.focus({ preventScroll: true });
            }}
          >
            Open this problem
          </a>
        ) : (
          <button type="button" className="pill" onClick={() => void submit()} aria-disabled={marks.some((m) => m !== "idle")}>
            Submit this attempt
          </button>
        )}
      </div>
      <Bench
        title={title}
        lines={lines}
        out={out}
        room={steps}
        replay={replay}
        tests={marks}
        status={status}
        said={
          <p style={finished ? undefined : { visibility: "hidden" }}>
            Test 1 wanted <code>5 4</code> and got <code>2 2</code>. The list ended while <code>run</code> was 4, and nothing compared it
            with <code>best</code>.
          </p>
        }
      />
    </div>
  );
}
