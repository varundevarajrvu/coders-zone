// Runs every solution and starter against every test. `npm run check`.
import { execFile } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { availableParallelism, tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { loadPyodide } from "pyodide";
import { same } from "../src/lib/compare.ts";
import { problems } from "../src/lib/problems.ts";

const root = fileURLToPath(new URL("..", import.meta.url));
const failures = [];
const fail = (message) => failures.push(message);

/** Runs a program with `stdin`. Never throws. */
const run = (command, args, stdin = "") =>
  new Promise((done) => {
    const child = execFile(command, args, { timeout: 60_000 }, (error, stdout, stderr) =>
      done({ missing: error?.code === "ENOENT", failed: Boolean(error), stdout, stderr }),
    );
    child.stdin.on("error", () => {}); // a program may exit before it reads everything
    child.stdin.end(stdin);
  });

const tally = {};
const judge = (language, problem, i, output, error) => {
  tally[language] = (tally[language] ?? 0) + 1;
  const { expected } = problem.tests[i];
  if (error) fail(`${problem.slug} ${language} test ${i + 1}: ${error}`);
  else if (!same(output, expected))
    fail(`${problem.slug} ${language} test ${i + 1}: wanted ${JSON.stringify(expected)}, got ${JSON.stringify(output)}`);
};

// The data itself
const slugs = problems.map((p) => p.slug);
if (new Set(slugs).size !== slugs.length) fail("Two problems share a slug.");
for (const p of problems) {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.slug)) fail(`${p.slug}: use small letters, digits and hyphens in a slug.`);
  if (p.tests.length < 5) fail(`${p.slug}: has ${p.tests.length} tests, needs at least 5.`);
}

const work = await mkdtemp(join(tmpdir(), "coders-zone-"));
const compilers = {
  python: { source: "main.py", version: "python3", run: (dir) => ["python3", [join(dir, "main.py")]] },
  c: {
    source: "main.c",
    version: "gcc",
    build: (dir) => ["gcc", ["-std=c17", "-Wall", "-o", join(dir, "main_c"), join(dir, "main.c")]],
    run: (dir) => [join(dir, "main_c"), []],
  },
  cpp: {
    source: "main.cpp",
    version: "g++",
    build: (dir) => ["g++", ["-std=c++20", "-Wall", "-o", join(dir, "main_cpp"), join(dir, "main.cpp")]],
    run: (dir) => [join(dir, "main_cpp"), []],
  },
  java: {
    source: "Main.java",
    version: "javac",
    build: (dir) => ["javac", ["-d", dir, join(dir, "Main.java")]],
    run: (dir) => ["java", ["-cp", dir, "Main"]],
  },
};

for (const [language, tool] of Object.entries(compilers)) {
  if ((await run(tool.version, ["--version"])).missing) {
    fail(`${tool.version} is not installed, so the ${language} solutions were not checked.`);
    delete compilers[language];
  }
}

async function checkNative(problem, language) {
  const tool = compilers[language];
  const dir = join(work, problem.slug, language);
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, tool.source), problem.solution[language]);
  if (tool.build) {
    const built = await run(...tool.build(dir));
    // The JVM reports options it took from the environment. That is not a warning about the code.
    const warnings = built.stderr.replace(/^Picked up .*$/gm, "").trim();
    if (built.failed || warnings) return fail(`${problem.slug} ${language} did not build cleanly:\n${warnings}`);
  }
  for (const [i, test] of problem.tests.entries()) {
    const result = await run(...tool.run(dir), test.stdin);
    judge(language, problem, i, result.stdout, result.failed && (result.stderr.trim() || "stopped with an error"));
  }
}

const jobs = problems.flatMap((p) => Object.keys(compilers).map((language) => () => checkNative(p, language)));
await Promise.all(
  Array.from({ length: availableParallelism() }, async () => {
    for (let job = jobs.shift(); job; job = jobs.shift()) await job();
  }),
);
await rm(work, { recursive: true, force: true });

// Python once more, in the same build and through the same runner that visitors use
const py = await loadPyodide();
py.FS.writeFile("runner.py", await readFile(join(root, "public/runner.py"), "utf8"));
const attempt = py.runPython(`
import json, sys
sys.path.insert(0, ".")
import runner
lambda source, stdin, trace: json.dumps(runner.attempt(source, stdin, trace))
`);
let starters = 0;
for (const p of problems) {
  for (const [i, test] of p.tests.entries()) {
    const plain = JSON.parse(attempt(p.solution.python, test.stdin, false));
    judge("python in Pyodide", p, i, plain.out, plain.error?.text);
    const traced = JSON.parse(attempt(p.solution.python, test.stdin, true));
    if (traced.out !== plain.out || !traced.steps.length) fail(`${p.slug} test ${i + 1}: recording changed the result.`);

    const starter = JSON.parse(attempt(p.starter, test.stdin, false));
    starters++;
    if (starter.error) fail(`${p.slug} starter, test ${i + 1}: ${starter.error.text}`);
    if (same(starter.out, test.expected)) fail(`${p.slug} starter passes test ${i + 1}. It must pass none.`);
  }
}

const tests = problems.reduce((sum, p) => sum + p.tests.length, 0);
console.log(`${problems.length} problems, ${tests} tests`);
for (const [language, count] of Object.entries(tally)) console.log(`  ${language}: ${count} runs`);
console.log(`  starters: ${starters} runs`);
if (failures.length) {
  console.error(`\n${failures.length} failed:\n${failures.map((f) => `- ${f}`).join("\n")}`);
  process.exit(1);
}
console.log("All passed.");
