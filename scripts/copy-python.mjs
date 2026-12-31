// Puts Python for the browser in public/py/<version>/, so the site serves it itself.
import { cp, mkdir, readFile } from "node:fs/promises";

const from = new URL("../node_modules/pyodide/", import.meta.url);
const { version } = JSON.parse(await readFile(new URL("package.json", from), "utf8"));
const to = new URL(`../public/py/${version}/`, import.meta.url);

const worker = await readFile(new URL("../public/run.worker.js", import.meta.url), "utf8");
if (!worker.includes(`/py/${version}/`)) throw new Error(`public/run.worker.js does not load Pyodide ${version}.`);

await mkdir(to, { recursive: true });
for (const file of ["pyodide.mjs", "pyodide.asm.mjs", "pyodide.asm.wasm", "python_stdlib.zip", "pyodide-lock.json"])
  await cp(new URL(file, from), new URL(file, to));
