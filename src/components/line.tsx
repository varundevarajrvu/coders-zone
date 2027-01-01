"use client";

import { useEffect, useRef } from "react";
import { still } from "@/lib/still";

/** Joins the middle of every card, so it only shows in the gaps. A cab runs along it as the page is scrolled. */
export function Line() {
  const svg = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const el = svg.current!;
    const net = el.parentElement!;
    const [bed, done] = el.querySelectorAll("path");
    const cab = el.querySelector("g")!;
    const draw = () => {
      const d = [...net.querySelectorAll<HTMLElement>(".stop")].map((s, i) => `${i ? "L" : "M"}${s.offsetLeft + s.offsetWidth / 2} ${s.offsetTop + s.offsetHeight / 2}`).join("");
      bed.setAttribute("d", d);
      done.setAttribute("d", d);
      move();
    };
    const move = () => {
      if (!done.getAttribute("d")) return; // a scroll can come before the first draw
      const { top, height } = net.getBoundingClientRect();
      const at = still() ? 1 : Math.min(1, Math.max(0, (innerHeight * 0.72 - top) / height));
      const far = at * done.getTotalLength();
      const [a, b] = [done.getPointAtLength(far), done.getPointAtLength(Math.max(0, far - 2))];
      net.style.setProperty("--q", String(at));
      cab.setAttribute("transform", `translate(${a.x} ${a.y}) rotate(${(Math.atan2(a.y - b.y, a.x - b.x) * 180) / Math.PI})`);
    };
    const size = new ResizeObserver(draw);
    size.observe(net);
    addEventListener("ride", move);
    return () => {
      size.disconnect();
      removeEventListener("ride", move);
    };
  }, []);
  return (
    <svg ref={svg} aria-hidden="true">
      <path className="bed" />
      <path className="done" pathLength="1" />
      <g className="cab">
        <rect x="-34" y="-19" width="68" height="38" rx="11" />
        <rect x="-22" y="-8" width="13" height="13" rx="3" />
        <rect x="-3" y="-8" width="13" height="13" rx="3" />
      </g>
    </svg>
  );
}
