import type { CSSProperties } from "react";
import { Drive } from "@/components/drive";
import { Line } from "@/components/line";
import { Scene } from "@/components/scene";
import { Top } from "@/components/top";
import { City } from "@/components/train";
import { colour } from "@/lib/colours";
import hero from "@/lib/hero.json";
import { highlight } from "@/lib/highlight";
import { getProblem, problems } from "@/lib/problems";
import type { Step } from "@/lib/python";

const word = (n: number, text: string) => <i style={{ "--n": n } as CSSProperties}>{text}</i>;

export default function Home() {
  const first = getProblem(hero.slug)!;
  const href = `/problems/${first.slug}/`;
  return (
    <main>
      <section className="hero" data-p="out">
        <Top />
        <h1 aria-label="Every line is a stop.">
          <span aria-hidden="true">{word(0, "Every\u00a0")}{word(1, "line")}</span>
          <span aria-hidden="true">{word(2, "is\u00a0")}{word(3, "a\u00a0")}{word(4, "stop.")}</span>
        </h1>
        <div className="lead">
          <p>Write some Python and ride along while it runs. You see every line it stops at, and the one where it went wrong.</p>
          <a className="pill" href={href}>Start with {first.title}</a>
          <a className="quiet" href="#how">Drive a run first</a>
        </div>
        <City />
      </section>
      <Drive
        lines={highlight(hero.source)}
        steps={hero.steps as unknown as Step[]}
        out={hero.out}
        wanted={first.tests[0].expected}
        limit={Number(first.tests[0].stdin.split(/\s/)[1])}
        href={href}
      />
      <section className="map" id="problems">
        <h2>Get off anywhere.</h2>
        <div className="net">
          <Line />
          {problems.map((p) => (
            <a className="stop" key={p.slug} data-c={colour(p.slug)} href={`/problems/${p.slug}/`}>
              <div className="pic">
                <Scene slug={p.slug} />
                <div className="doors" />
              </div>
              <div>
                <strong>{p.title}</strong>
                <span>{p.difficulty}, {p.topic}</span>
                <em aria-hidden="true"><svg viewBox="0 0 18 18"><path d="M2 9h13M9 3l6 6-6 6" /></svg></em>
              </div>
            </a>
          ))}
        </div>
      </section>
      <footer className="last" data-p="in">
        <h2>Last stop.</h2>
        <nav aria-label="Footer">
          <a className="pill" href="#top">Go round again</a>
          <a href="#problems">All {problems.length} problems</a>
          <a href="https://github.com/varundevarajrvu/coders-zone">The code on GitHub</a>
          <span>Python runs in your browser. Your code stays there too.</span>
        </nav>
        <City only={["metro-card", "undo-redo", "next-bus"]} dressing />
      </footer>
    </main>
  );
}
