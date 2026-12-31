// Records the wrong attempt on the home page, with the same runner and tests visitors use.
import { readFile, writeFile } from "node:fs/promises";
import { loadPyodide } from "pyodide";
import { same } from "../src/lib/compare.ts";
import { getProblem } from "../src/lib/problems.ts";

const source = `n, limit = map(int, input().split())
noise = list(map(int, input().split()))
best = start = run = 0
for i in range(n):
    if noise[i] <= limit:
        run += 1
    else:
        if run > best:
            best, start = run, i - run + 1
        run = 0
print(start, best)
`;

const py = await loadPyodide();
py.FS.writeFile("runner.py", await readFile(new URL("../public/runner.py", import.meta.url), "utf8"));
const attempt = py.runPython(`
import json, sys
sys.path.insert(0, ".")
import runner
lambda source, stdin, trace: json.dumps(runner.attempt(source, stdin, trace))
`);

const { slug, tests } = getProblem("quiet-hours");
const passed = tests.map((t) => same(JSON.parse(attempt(source, t.stdin, false)).out, t.expected));
const { out, steps } = JSON.parse(attempt(source, tests[0].stdin, true));

// The page says these things about the attempt, so they have to stay true.
const facts = [steps.length, out.trim(), passed.map(Number).join("")].join(" | ");
if (facts !== "32 | 2 2 | 011100") throw new Error(`The hero's attempt changed: ${facts}`);

await writeFile(new URL("../src/lib/hero.json", import.meta.url), JSON.stringify({ slug, source, out, passed, steps }) + "\n");
