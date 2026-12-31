"use client";

import { type KeyboardEvent, useState } from "react";
import type { Lang } from "@/lib/problems";

export function Solutions({ items }: { items: { key: Lang; label: string; code: string }[] }) {
  const [at, setAt] = useState(0);

  function move(e: KeyboardEvent<HTMLDivElement>) {
    const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: items.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const next = (to + items.length) % items.length;
    setAt(next);
    e.currentTarget.querySelectorAll<HTMLElement>("button")[next].focus();
  }

  return (
    <div>
      <div className="tabs" role="tablist" aria-label="Solution language" onKeyDown={move}>
        {items.map(({ key, label }, i) => (
          <button
            key={key}
            type="button"
            role="tab"
            id={`tab-${key}`}
            aria-selected={i === at}
            aria-controls="solution"
            tabIndex={i === at ? 0 : -1}
            onClick={() => setAt(i)}
          >
            {label}
          </button>
        ))}
      </div>
      <pre id="solution" role="tabpanel" aria-labelledby={`tab-${items[at].key}`} tabIndex={0}>
        {items[at].code}
      </pre>
    </div>
  );
}
