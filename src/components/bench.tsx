"use client";

import { type CSSProperties, type ReactNode, type Ref, useEffect, useMemo, useRef, useState } from "react";
import type { Line } from "@/lib/highlight";
import type { Step, Value } from "@/lib/python";
import type { Replay } from "./use-replay";

export type Mark = "idle" | "run" | "yes" | "no";

type Props = {
  /** Sits beside the title in the header. */
  scene?: ReactNode;
  title: string;
  lines: Line[];
  replay: Replay;
  /** Everything the attempt printed. Each step knows how much of it was there by then. */
  out: string;
  /** The recording stopped at its limit. */
  more?: boolean;
  /** Lights a line when there is no recording, as with a syntax error. */
  errorLine?: number | null;
  /** Steps to keep room for before they play, so the bench doesn't grow. */
  room?: Step[];
  tests: Mark[];
  status: string;
  said?: ReactNode;
  /** Shown in place of the read-only code while editing. */
  editor?: ReactNode;
  editing?: boolean;
  onEdit?: () => void;
  codeRef?: Ref<HTMLDivElement>;
};

export function Bench(p: Props) {
  const { replay } = p;
  const step = p.editing ? undefined : replay.steps[replay.at];
  const lit = step?.[0] ?? (p.editing ? null : p.errorLine) ?? null;
  const total = replay.steps.length;

  return (
    <section className="bench" data-lit={lit === null ? undefined : ""} aria-label="Code bench">
      <header>
        {p.scene}
        <strong>{p.title}</strong>
        {p.onEdit && (
          <button type="button" className="quiet" onClick={p.onEdit} style={p.editing ? { visibility: "hidden" } : undefined}>
            Edit
          </button>
        )}
      </header>
      {p.editor}
      {!p.editing && <Code lines={p.lines} lit={lit} seen={step && visited(replay.steps, replay.at)} onEdit={p.onEdit} codeRef={p.codeRef} />}
      <Values steps={replay.steps} at={step ? replay.at : -1} room={p.room ?? replay.steps} out={p.out} />
      <div className="scrub" style={step ? undefined : { visibility: "hidden" }}>
        <button type="button" onClick={replay.toggle} aria-label={replay.playing ? "Pause the replay" : "Play the replay"}>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d={replay.playing ? "M3 2h4v12H3zM9 2h4v12H9z" : "M4 2l10 6-10 6z"} />
          </svg>
        </button>
        <input
          type="range"
          min={0}
          max={Math.max(0, total - 1)}
          value={Math.max(0, replay.at)}
          onChange={(e) => replay.seek(e.target.valueAsNumber)}
          aria-label="Step of the replay"
          aria-valuetext={step ? `Step ${replay.at + 1} of ${total}, line ${step[0]}` : undefined}
        />
        <output>{p.more ? `First ${total} steps` : step ? `Step ${replay.at + 1} of ${total}` : ""}</output>
      </div>
      <div className="tests">
        {p.tests.map((mark, i) => (
          <b key={`${i}${mark}`} className={mark === "idle" ? undefined : mark} role="img" aria-label={`Test ${i + 1}${SPOKEN[mark]}`}>
            {i + 1}
          </b>
        ))}
        <p role="status">{p.status}</p>
      </div>
      <div className="said">{p.said}</div>
    </section>
  );
}

const SPOKEN = { idle: "", run: ", running", yes: ", passed", no: ", failed" };

/** The lines a run has stopped at by step `at`. */
export const visited = (steps: Step[], at: number) => new Set(steps.slice(0, at + 1).map(([line]) => line));

export function Code({ lines, lit, seen, onEdit, codeRef }: { lines: Line[]; lit: number | null; seen?: Set<number>; onEdit?: () => void; codeRef?: Ref<HTMLDivElement> }) {
  const box = useRef<HTMLDivElement>(null);

  // Keep the lit line in view when the program is taller than the panel.
  useEffect(() => {
    const line = lit && box.current?.querySelector<HTMLElement>(`p:nth-of-type(${lit})`);
    const scroller = box.current?.parentElement;
    if (!line || !scroller) return;
    const top = line.offsetTop;
    const bottom = top + line.offsetHeight * 2;
    if (top < scroller.scrollTop) scroller.scrollTop = top;
    else if (bottom > scroller.scrollTop + scroller.clientHeight) scroller.scrollTop = bottom - scroller.clientHeight;
  }, [lit]);

  return (
    <div
      className="code"
      ref={codeRef}
      tabIndex={0}
      role="group"
      aria-label="The code that ran"
      onKeyDown={(e) => {
        if (e.key === "Enter" && !e.ctrlKey && !e.metaKey && onEdit) {
          e.preventDefault(); // or the editor that takes over would get a new line
          onEdit();
        }
      }}
      onClick={() => {
        if (getSelection()?.isCollapsed ?? true) onEdit?.(); // don't take a selection away
      }}
    >
      <div ref={box}>
        <div className="light" style={{ "--at": (lit ?? 1) - 1 } as CSSProperties} />
        {lines.map((line, i) => (
          <p key={i} data-n={i + 1} className={lit === i + 1 ? "on seen" : seen?.has(i + 1) ? "seen" : undefined}>
            {line.map((token, k) => {
              if (typeof token === "string") return token;
              const [kind, text] = token;
              if (kind === "em") return <em key={k}>{text}</em>;
              if (kind === "i") return <i key={k}>{text}</i>;
              return (
                <span key={k} className="rem">
                  {text}
                </span>
              );
            })}
          </p>
        ))}
      </div>
    </div>
  );
}

type Changes = Record<string, number>;

/** For each step, the step at which every value (and every cell of a list) last changed. */
export function lastChanges(steps: Step[]): Changes[] {
  let before: Record<string, Value> = {};
  let changed: Changes = {};
  return steps.map(([, values], k) => {
    const next: Changes = {};
    for (const [name, value] of Object.entries(values)) {
      const old = before[name];
      if (Array.isArray(value)) value.forEach((cell, c) => (next[`${name}/${c}`] = old?.[c] === cell && Array.isArray(old) ? changed[`${name}/${c}`] : k));
      else next[name] = old === value ? changed[name] : k;
    }
    before = values;
    return (changed = next);
  });
}

function Values({ steps, at, room, out }: { steps: Step[]; at: number; room: Step[]; out: string }) {
  const changes = useMemo(() => lastChanges(steps), [steps]);
  const [height, setHeight] = useState(0);
  const sizer = useRef<HTMLDivElement>(null);

  // The fullest step decides the height, so nothing below jumps while the replay runs.
  const fullest = useMemo(
    () => room.reduce<Step | undefined>((best, s) => (!best || JSON.stringify(s[1]).length >= JSON.stringify(best[1]).length ? s : best), undefined),
    [room],
  );
  useEffect(() => {
    const el = sizer.current;
    if (!el) return;
    const watch = new ResizeObserver(() => setHeight(el.offsetHeight));
    watch.observe(el);
    return () => watch.disconnect();
  }, [fullest]);

  const printed = room.at(-1)?.[2] ? out : "";
  return (
    <div className="room">
      <div className="values" data-idle="The values ride along here once your code runs." style={height ? { minHeight: height } : undefined}>
        {at >= 0 && <Row step={steps[at]} changes={changes[at]} out={out} />}
      </div>
      {fullest && (
        <div className="values sizer" ref={sizer} aria-hidden="true">
          <Row step={[1, fullest[1], printed.length]} out={printed} />
        </div>
      )}
    </div>
  );
}

export function Row({ step: [, values, printed], changes, out }: { step: Step; changes?: Changes; out: string }) {
  const all = Object.entries(values);
  const lists = all.filter((v): v is [string, string[]] => Array.isArray(v[1]));
  const rest = all.filter((v): v is [string, string] => typeof v[1] === "string");
  const here = typeof values.i === "string" ? Number(values.i) : -1;
  // Remounting a value with a new key is what makes it flash.
  const flash = (name: string) => ({ key: changes?.[name] ?? "", className: changes ? "new" : undefined });
  const soFar = out.slice(0, printed).trimEnd().split("\n").at(-1);

  return (
    <>
      {lists.map(([name, cells]) => (
        <div className="val" key={name}>
          <small>{name}</small>
          <div className="cells">
            {cells.length === 0 && <b>empty</b>}
            {cells.map((cell, c) => {
              const { key, className } = flash(`${name}/${c}`);
              return (
                <b key={`${c}:${key}`} className={c === here ? "here" : className}>
                  {cell}
                </b>
              );
            })}
          </div>
        </div>
      ))}
      {rest.map(([name, value]) => {
        const { key, className } = flash(name);
        return (
          <div className="val" key={name}>
            <small>{name}</small>
            <b key={key} className={className}>
              {value}
            </b>
          </div>
        );
      })}
      {soFar && (
        <div className="val" key="printed so far">
          <small>last line printed</small>
          <b>{soFar.length > 40 ? `${soFar.slice(0, 40)}…` : soFar}</b>
        </div>
      )}
    </>
  );
}
