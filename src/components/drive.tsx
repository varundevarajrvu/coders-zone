"use client";

import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from "react";
import type { Line } from "@/lib/highlight";
import type { Step } from "@/lib/python";
import { Code, lastChanges, Row, visited } from "./bench";

type Props = { lines: Line[]; steps: Step[]; out: string; wanted: string; limit: number; href: string };

/** Scrolling moves a real recorded run forward and back. The slider does the same without scrolling. */
export function Drive({ lines, steps, out, wanted, limit, href }: Props) {
  const last = steps.length - 1;
  const [at, setAt] = useState(0);
  const box = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [changes] = useState(() => lastChanges(steps));

  const pinned = () => getComputedStyle(stage.current!).position === "sticky";
  const room = () => box.current!.offsetHeight - innerHeight;

  useEffect(() => {
    const move = () => {
      if (pinned()) setAt(Math.min(last, Math.max(0, Math.floor((-box.current!.getBoundingClientRect().top / room()) * steps.length))));
    };
    // With motion off nothing is pinned, so start from the end, where the bug shows.
    const settle = () => (pinned() ? move() : setAt(last));
    settle();
    addEventListener("ride", move);
    addEventListener("motionchange", settle);
    return () => {
      removeEventListener("ride", move);
      removeEventListener("motionchange", settle);
    };
  }, [last, steps.length]);

  function seek(k: number) {
    if (pinned()) scrollTo(0, box.current!.offsetTop + ((k + 0.5) / steps.length) * room());
    else setAt(k);
  }

  const [line, values] = steps[at];
  const end = at === last;
  const hour = "i" in values ? Number(values.i) : -1;
  const noise = (steps[last][1].noise as string[]).map(Number);

  return (
    <section className="drive" id="how" data-p="pin" ref={box}>
      <div className="stage" ref={stage} data-lit="">
        <h2>Scroll to drive.</h2>
        <p className="tell">{tell(end, hour, noise[hour], limit, line, values)}</p>
        <div className="noise" aria-hidden="true" data-limit={`limit ${limit}`}>
          {noise.map((v, i) => (
            <b key={i} style={{ "--v": v } as CSSProperties} className={i === hour && !end ? "now" : i > hour ? undefined : v > limit ? "loud" : "calm"}>
              {v}
            </b>
          ))}
        </div>
        <div className="ride">
          <Code lines={lines} lit={line} seen={visited(steps, at)} />
          <div className="values">
            <Row step={steps[at]} changes={changes[at]} out="" />
          </div>
          <div className="scrub">
            <input type="range" min={0} max={last} value={at} onChange={(e) => seek(e.target.valueAsNumber)} aria-label="Step of the run" aria-valuetext={`Step ${at + 1} of ${steps.length}, line ${line}`} />
            <output>
              Step {at + 1} of {steps.length}
            </output>
          </div>
          <div className="board">
            {end ? (
              <>
                <span>Wanted <Flaps text={wanted} kind="good" /></span>
                <span>Got <Flaps text={out.trim()} kind="bad" /></span>
                <a className="pill" href={href}>Fix it yourself</a>
              </>
            ) : (
              <span>Printed so far <Flaps text="- -" /></span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

const Flaps = ({ text, kind }: { text: string; kind?: string }) => (
  <span className={`flap ${kind ?? ""}`}>
    {[...text].map((c, i) => (
      <b key={i} style={{ animationDelay: `${i * 60}ms` }}>{c === " " ? "\u00a0" : c}</b>
    ))}
  </span>
);

/** Only true of this recording. record-hero.mjs stops the build if the recording changes. */
function tell(end: boolean, hour: number, level: number, limit: number, line: number, { run, best }: Step[1]): ReactNode {
  if (end) return <>The list ends while <b>run</b> is 4, and nothing compares it with <b>best</b>. That&apos;s the bug.</>;
  if (hour < 0) return "This attempt looks for the longest quiet stretch. Each line it runs is a stop, and its values ride along.";
  if (level > limit && run === "0" && best === "0") return <>Hour {hour + 1} is {level}. Too loud, so <b>run</b> stays at 0.</>;
  if (level > limit) return <>Hour {hour + 1} is {level}. Too loud, so the stretch is saved and <b>run</b> starts again.</>;
  return <>Hour {hour + 1} is {level}. Quiet{line === 6 ? <>, so <b>run</b> is now {run}</> : null}.</>;
}
