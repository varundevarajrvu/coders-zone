import { Hero } from "@/components/hero";
import { Top } from "@/components/top";
import hero from "@/lib/hero.json";
import { highlight } from "@/lib/highlight";
import { getProblem, problems } from "@/lib/problems";
import type { Step } from "@/lib/python";

export default function Home() {
  return (
    <>
      <Top />
      <main>
        <Hero
          title={getProblem(hero.slug)!.title}
          href={`/problems/${hero.slug}/`}
          lines={highlight(hero.source)}
          steps={hero.steps as unknown as Step[]}
          out={hero.out}
          passed={hero.passed}
        />
        <section className="list" id="problems">
          <h2>{problems.length === 12 ? "Twelve" : problems.length} problems, no sign-up</h2>
          {problems.map((p) => (
            <a className="row" key={p.slug} href={`/problems/${p.slug}/`}>
              <strong data-vt={`title-${p.slug}`} suppressHydrationWarning>
                {p.title}
              </strong>
              <span>{p.topic}</span>
              <span>{p.difficulty}</span>
            </a>
          ))}
        </section>
        <section className="list" id="how">
          <h2>Your code never leaves your browser</h2>
          <p>
            Python itself is downloaded to your browser and runs there. No server sees your code, and there&apos;s no account.
          </p>
        </section>
      </main>
    </>
  );
}
