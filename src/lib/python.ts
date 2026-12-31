/** The page's side of public/run.worker.js. */

export type Value = string | string[];
/** Line number, what that line left behind, and how much was printed by then. */
export type Step = [line: number, values: Record<string, Value>, printed: number];
export type Attempt = {
  out: string;
  error: { line: number | null; text: string } | null;
  steps: Step[];
  more: boolean;
};
export type Job = { source: string; stdin: string; trace?: boolean; stop?: boolean };

export const LIMIT_MS = 4000;

let current: Promise<Worker> | null = null;
let jobs = 0;

/** Starts Python if it isn't running. Resolves when it can take a job. */
export function warm(): Promise<Worker> {
  if (current) return current;
  const mine = new Promise<Worker>((resolve, reject) => {
    const worker = new Worker("/run.worker.js", { type: "module" });
    const fail = () => {
      worker.terminate();
      if (current === mine) current = null; // so the next submit tries again
      reject(new Error("Python did not load"));
    };
    worker.addEventListener("error", fail, { once: true });
    worker.addEventListener("message", ({ data }) => (data.ready ? resolve(worker) : data.failed && fail()), { once: true });
  });
  mine.catch(() => {}); // whoever submits sees the failure; warming up early doesn't
  current = mine;
  return mine;
}

/**
 * Runs one attempt. An endless loop can't be interrupted from inside, so after the
 * limit the whole worker is thrown away, a new one starts, and this gives "stopped".
 */
export async function run(job: Job): Promise<Attempt | "stopped"> {
  const worker = await warm();
  const id = ++jobs;
  return new Promise((resolve) => {
    const finish = (result: Attempt | "stopped", restart: boolean) => {
      clearTimeout(timer);
      worker.removeEventListener("message", onMessage);
      worker.removeEventListener("error", onError);
      if (restart) {
        worker.terminate();
        current = null;
        void warm();
      }
      resolve(result);
    };
    const crashed = () =>
      finish({ out: "", error: { line: null, text: "a crash. Python has been restarted" }, steps: [], more: false }, true);
    const onError = () => crashed();
    const onMessage = ({ data }: MessageEvent) => {
      if (data.id !== id) return;
      if (typeof data.result === "string") finish(JSON.parse(data.result), false);
      else crashed();
    };
    const timer = setTimeout(() => finish("stopped", true), LIMIT_MS);
    worker.addEventListener("message", onMessage);
    worker.addEventListener("error", onError);
    worker.postMessage({ id, trace: false, stop: false, ...job });
  });
}
