import { useCallback, useEffect, useRef, useState } from "react";
import type { Step } from "@/lib/python";

const CAP = 12_000;
const EDGE = 4;

/** How long step `k` of `n` stays lit: slow at both ends, and never over 12 seconds in all. */
export function hold(k: number, n: number) {
  if (k >= n - EDGE) return 300;
  if (k < EDGE) return 260;
  return Math.min(125, (CAP - EDGE * (260 + 300)) / (n - 2 * EDGE));
}

const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** On a phone the bench can be off screen when Submit is pressed. Does nothing if it is all in view. */
export function showBench() {
  document.querySelector(".bench")?.scrollIntoView({ block: "nearest", behavior: still() ? "auto" : "smooth" });
}

export function useReplay() {
  const [steps, setSteps] = useState<Step[]>([]);
  const [at, setAt] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const due = useRef(0);
  const last = steps.length - 1;

  useEffect(() => {
    if (!playing) return;
    const wait = Math.max(0, due.current - performance.now());
    const timer = setTimeout(() => {
      if (at >= last) return setPlaying(false);
      due.current += hold(at + 1, last + 1);
      setAt(at + 1);
    }, wait);
    return () => clearTimeout(timer);
  }, [playing, at, last]);

  const playFrom = useCallback((k: number, n: number) => {
    if (still()) {
      setAt(n - 1);
      setPlaying(false);
      return;
    }
    due.current = performance.now() + hold(k, n);
    setAt(k);
    setPlaying(n > 1);
  }, []);

  const start = useCallback(
    (next: Step[]) => {
      setSteps(next);
      if (next.length) playFrom(0, next.length);
      else {
        setAt(-1);
        setPlaying(false);
      }
    },
    [playFrom],
  );
  const clear = useCallback(() => start([]), [start]);
  const toggle = useCallback(() => {
    if (playing) setPlaying(false);
    else playFrom(at >= last ? 0 : at, last + 1);
  }, [playing, at, last, playFrom]);
  const seek = useCallback((k: number) => {
    setPlaying(false);
    setAt(k);
  }, []);

  return { steps, at, playing, ended: last >= 0 && at === last && !playing, start, clear, toggle, seek };
}

export type Replay = ReturnType<typeof useReplay>;
