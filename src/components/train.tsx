import { colour } from "@/lib/colours";
import { problems } from "@/lib/problems";
import { Scene } from "./scene";

/** Every carriage is a link. The second half is a copy, so the loop has no gap. */
export function Train({ only, dressing }: { only?: string[]; dressing?: boolean }) {
  const cars = problems.filter((p) => !only || only.includes(p.slug));
  const half = (copy: boolean) =>
    cars.map(({ slug, title }) => (
      <a key={`${slug}${copy}`} className="car" data-c={colour(slug)} href={`/problems/${slug}/`} tabIndex={copy ? -1 : undefined} aria-hidden={copy || undefined}>
        <Scene slug={slug} />
        <strong>{title}</strong>
        <i />
        <i />
      </a>
    ));
  if (dressing) return <div className="train" aria-hidden="true">{half(true)}</div>;
  return (
    <nav className="train" aria-label="All problems">
      {half(false)}
      {half(true)}
    </nav>
  );
}

export function City(props: Parameters<typeof Train>[0]) {
  return (
    <div className="city">
      {!props.dressing && <div className="far" />}
      {!props.dressing && <div className="near" />}
      <Train {...props} />
      <div className="track" />
    </div>
  );
}
