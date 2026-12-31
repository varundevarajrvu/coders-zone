import { original } from "./original.ts";
import { warmups } from "./warmups.ts";

export type Lang = "python" | "c" | "cpp" | "java";

export type TestCase = { stdin: string; expected: string };

export type Problem = {
  slug: string;
  title: string;
  difficulty: "Easy" | "Medium" | "Hard";
  topic: string;
  /** One sentence, used as the page description. */
  blurb: string;
  /** Paragraphs are split by a blank line. Text in `backticks` is shown as code. */
  statement: string;
  /** Python only: reads the input, says what to print, passes no test. */
  starter: string;
  solution: Record<Lang, string>;
  /** At least five. The first is the sample on the page. */
  tests: TestCase[];
  idea: string;
  trap: string;
  cost: string;
};

export const LANGUAGES: { key: Lang; label: string }[] = [
  { key: "python", label: "Python" },
  { key: "c", label: "C" },
  { key: "cpp", label: "C++" },
  { key: "java", label: "Java" },
];

export const problems: Problem[] = [...original, ...warmups];

export function getProblem(slug: string): Problem | undefined {
  return problems.find((p) => p.slug === slug);
}
