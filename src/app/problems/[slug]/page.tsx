import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Prose } from "@/components/prose";
import { Solutions } from "@/components/solutions";
import { Top } from "@/components/top";
import { Workspace } from "@/components/workspace";
import { highlight } from "@/lib/highlight";
import { getProblem, LANGUAGES, problems } from "@/lib/problems";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return problems.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const problem = getProblem((await params).slug);
  return problem ? { title: `${problem.title}: Coder's Zone`, description: problem.blurb } : {};
}

export default async function ProblemPage({ params }: Props) {
  const problem = getProblem((await params).slug);
  if (!problem) notFound();
  const { slug, title, starter, tests, solution, idea, trap, cost } = problem;

  return (
    <>
      <Top />
      <main>
        <Workspace
          problem={{ slug, title, starter, tests }}
          starterLines={highlight(starter)}
          why={
            <>
              <div>
                <h2 tabIndex={-1}>Why it works</h2>
                <h3>The idea</h3>
                <p>
                  <Prose text={idea} />
                </p>
                <h3>The trap</h3>
                <p>
                  <Prose text={trap} />
                </p>
                <h3>The cost</h3>
                <p>
                  <Prose text={cost} />
                </p>
              </div>
              <Solutions items={LANGUAGES.map((l) => ({ ...l, code: solution[l.key].trimEnd() }))} />
            </>
          }
        >
          <span className="kind">
            {problem.difficulty}, {problem.topic}
          </span>
          <h1 data-vt={`title-${slug}`} suppressHydrationWarning>
            {title}
          </h1>
          {problem.statement.split("\n\n").map((text, i) => (
            <p key={i}>
              <Prose text={text} />
            </p>
          ))}
          <div className="io">
            <div>
              <h3>Sample input</h3>
              <pre>{tests[0].stdin}</pre>
            </div>
            <div>
              <h3>Sample output</h3>
              <pre>{tests[0].expected}</pre>
            </div>
          </div>
        </Workspace>
      </main>
    </>
  );
}
