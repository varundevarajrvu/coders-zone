// Runs visitors' Python, in their own browser and off the page's thread.
// A plain module worker, so the bundler never touches Pyodide.
import { loadPyodide } from "/py/314.0.8/pyodide.mjs";

const quiet = () => {};

async function load() {
  const [py, runner] = await Promise.all([
    loadPyodide({ indexURL: "/py/314.0.8/", stdout: quiet, stderr: quiet }),
    fetch("/runner.py").then((r) => (r.ok ? r.text() : Promise.reject(new Error("runner.py did not load")))),
  ]);
  py.FS.writeFile("runner.py", runner);
  return py.runPython(`
import json, sys
sys.path.insert(0, ".")
import runner
lambda source, stdin, trace, stop: json.dumps(runner.attempt(source, stdin, trace=trace, stop=stop))
`);
}

try {
  const attempt = await load();
  self.onmessage = ({ data }) => {
    try {
      const { source, stdin, trace, stop } = data;
      self.postMessage({ id: data.id, result: attempt(source, stdin, trace, stop) });
    } catch (error) {
      self.postMessage({ id: data.id, crash: String(error) });
    }
  };
  self.postMessage({ ready: true });
} catch (error) {
  self.postMessage({ failed: String(error) });
}
