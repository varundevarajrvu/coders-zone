import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProblem, problems } from "@/lib/problems";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return problems.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const problem = getProblem((await params).slug);
  return problem ? { title: `${problem.title} - Coder's Zone`, description: problem.blurb } : {};
}

export default async function ProblemPage({ params }: Props) {
  const problem = getProblem((await params).slug);
  if (!problem) notFound();
  return (
    <main>
      <h1>{problem.title}</h1>
      <p>{problem.statement}</p>
    </main>
  );
}
