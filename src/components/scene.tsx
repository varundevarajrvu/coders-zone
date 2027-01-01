import { scenes } from "@/lib/scenes";

/** `idle` is taken off by motion.tsx while the scene is on screen. */
export function Scene({ slug }: { slug: string }) {
  return (
    <span className="scene idle" aria-hidden="true">
      <svg viewBox="0 0 200 125" dangerouslySetInnerHTML={{ __html: scenes[slug] ?? "" }} />
    </span>
  );
}
