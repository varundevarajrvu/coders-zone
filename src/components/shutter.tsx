"use client";

import { type ReactNode, useRef } from "react";

/** While it is shut, the CSS hides what is behind it from the keyboard and screen readers too. */
export function Shutter({ open, onSkip, colour, children }: { open: boolean; onSkip: () => void; colour: string; children: ReactNode }) {
  const section = useRef<HTMLElement>(null);

  function skip() {
    onSkip();
    // The button is about to go, so take keyboard users to what it uncovered.
    requestAnimationFrame(() => section.current?.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true }));
  }

  return (
    <section className={open ? "why in" : "why"} data-c={colour} ref={section} aria-label="Why it works">
      <div>{children}</div>
      <div className="doors">
        <div>
          <strong>The why opens after your first attempt.</strong>
          <button type="button" className="quiet" onClick={skip}>
            Open it now
          </button>
        </div>
      </div>
    </section>
  );
}
