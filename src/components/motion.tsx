"use client";

import { useEffect, useSyncExternalStore } from "react";
import { still } from "@/lib/still";

const clamp = (x: number) => Math.min(1, Math.max(0, x));

/** The page's one scroll listener. Everything tied to scroll reads the `--p` it sets, from 0 to 1. */
export function Motion() {
  useEffect(() => {
    const parts = [...document.querySelectorAll<HTMLElement>("[data-p]")];
    const train = document.querySelector(".hero .train");
    let [frame, last, rush] = [0, scrollY, 0];

    function tick() {
      frame = 0;
      const vh = innerHeight;
      for (const el of parts) {
        const { top, height } = el.getBoundingClientRect();
        if (top > 2 * vh || top + height < -vh) continue;
        const p = el.dataset.p === "out" ? -top / height : el.dataset.p === "pin" ? -top / (height - vh) : (vh - top) / Math.min(height, vh);
        el.style.setProperty("--p", clamp(p).toFixed(4));
      }
      // The train hurries while the page is scrolled, then slows down again.
      const ride = train?.getAnimations()[0];
      if (ride) {
        rush = Math.max(rush * 0.92, Math.min(9, Math.abs(scrollY - last) / 14));
        ride.playbackRate = 1 + rush;
        if (rush > 0.05) queue();
      }
      last = scrollY;
      dispatchEvent(new Event("ride"));
    }
    const queue = () => (frame ||= requestAnimationFrame(tick));

    // Scenes play while they are on screen. Doors open once, when their card arrives.
    const scenes = new IntersectionObserver((all) => all.forEach((e) => e.target.classList.toggle("idle", !e.isIntersecting)));
    document.querySelectorAll(".scene").forEach((el) => scenes.observe(el));
    const doors = new IntersectionObserver((all) => all.forEach((e) => e.isIntersecting && e.target.classList.add("in")), { threshold: 0.45 });
    document.querySelectorAll(".pic").forEach((el) => doors.observe(el));

    // A card leans towards the pointer.
    const lean = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || still()) return;
      const card = (e.target as Element).closest<HTMLElement>(".stop");
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - 0.5) * 14}deg`);
      card.style.setProperty("--rx", `${(0.5 - (e.clientY - r.top) / r.height) * 14}deg`);
    };

    // Tabbing to a carriage brings it to the front of the train. The CSS holds the train while it has focus.
    const board = (e: FocusEvent) => {
      const car = e.target as HTMLElement;
      const train = car.closest<HTMLElement>("nav.train");
      const ride = train?.getAnimations()[0];
      if (!train || !ride || !car.matches(".car:focus-visible")) return;
      const { duration } = ride.effect!.getComputedTiming();
      ride.currentTime = (Math.max(0, car.offsetLeft - 24) / (train.offsetWidth / 2)) * Number(duration);
    };

    addEventListener("focusin", board);
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    addEventListener("pointermove", lean, { passive: true });
    queue();
    return () => {
      cancelAnimationFrame(frame);
      scenes.disconnect();
      doors.disconnect();
      removeEventListener("focusin", board);
      removeEventListener("scroll", queue);
      removeEventListener("resize", queue);
      removeEventListener("pointermove", lean);
    };
  }, []);
  return null;
}

const watch = (changed: () => void) => {
  addEventListener("motionchange", changed);
  return () => removeEventListener("motionchange", changed);
};

export function MotionButton() {
  const off = useSyncExternalStore(watch, still, () => false);
  function press() {
    document.documentElement.toggleAttribute("data-still", !off);
    try {
      localStorage.setItem("coders-zone:motion", off ? "on" : "off");
    } catch {}
    dispatchEvent(new Event("motionchange"));
    dispatchEvent(new Event("resize"));
  }
  return (
    <button type="button" onClick={press}>
      Motion {off ? "off" : "on"}
    </button>
  );
}
