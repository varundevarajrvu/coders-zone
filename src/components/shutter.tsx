"use client";

import { type CSSProperties, type ReactNode, useRef } from "react";

/** While it is shut, the CSS hides what is behind it from the keyboard and screen readers too. */
export function Shutter({ open, onSkip, children }: { open: boolean; onSkip: () => void; children: ReactNode }) {
  const section = useRef<HTMLElement>(null);

  function skip() {
    onSkip();
    // The button is about to go, so take keyboard users to what it uncovered.
    requestAnimationFrame(() => section.current?.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true }));
  }

  return (
    <section className="why" ref={section} data-open={open ? "" : undefined} aria-label="Why it works">
      <div>{children}</div>
      <div className="shut">
        {Array.from({ length: 10 }, (_, n) => (
          <i key={n} style={{ "--n": n } as CSSProperties} />
        ))}
        <div>
          <strong>The why opens after your first attempt.</strong>
          <p>Right or wrong, it counts.</p>
          <button type="button" className="quiet" onClick={skip}>
            Skip the attempt
          </button>
        </div>
      </div>
    </section>
  );
}
