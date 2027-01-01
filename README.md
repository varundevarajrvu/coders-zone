# Coder's Zone

Practice problems where you ride along while your own Python runs, line by line, right in the browser. The solution stays behind train doors until you've tried.

![A wrong attempt at Quiet hours is submitted. Three of six tests pass, then a yellow train runs down the code, one line at a time, while the values change below it.](docs/replay.gif)

**Try it:** https://coders-zone.vercel.app

## How it works

- **Python runs in your browser.** [`public/run.worker.js`](public/run.worker.js) loads Pyodide in a web worker. There is no server code.
- **A trace hook records each line.** [`public/runner.py`](public/runner.py) notes which line ran and the values it left behind. [`bench.tsx`](src/components/bench.tsx) plays that back.
- **A hanging program is stopped.** A loop can't be interrupted from inside, so [`src/lib/python.ts`](src/lib/python.ts) ends the worker after 4 seconds, starts a new one and records the first 400 steps.
- **Your code can't reach other sites.** The content rule in [`vercel.json`](vercel.json) only allows connections to the site itself.

## Run it

You need Node 22.18 or newer. The check also needs `python3`, `gcc`, `g++` and a JDK.

```bash
npm ci
```

```bash
npm run dev
```

```bash
npm run check
```

`npm run check` runs every solution, in all four languages, against every test. It runs the Python ones again in the same Pyodide build that visitors get.

To try the built site with the same headers as the live one, use `npm run build`, then `npm run serve`.

## Add a problem

Add an object to [`src/lib/original.ts`](src/lib/original.ts):

| Field | What it holds |
|---|---|
| `slug`, `title`, `difficulty`, `topic` | The address, and what the list shows |
| `blurb` | One sentence for search results |
| `statement` | Paragraphs split by a blank line, with code in backticks |
| `starter` | Python that reads the input, has one comment saying what to print, and passes no test |
| `solution` | Python, C, C++ and Java |
| `tests` | At least five. The first is shown as the sample |
| `idea`, `trap`, `cost` | One or two sentences each |

Then draw it a small moving picture in [`src/lib/scenes.ts`](src/lib/scenes.ts), under the same slug. Its colour comes by itself.

`npm run check` must pass. Write your own problems, and don't copy them from other sites.

## Known limits

- Only Python runs. C, C++ and Java are there to read.
- A replay stops at 400 steps.
- The first problem you open downloads about 6 MB of Python. The home page doesn't.

## Licence

[MIT](LICENSE). Built with [Pyodide](https://pyodide.org) (MPL-2.0), [CodeMirror](https://codemirror.net) (MIT), and the fonts Anybody, Hanken Grotesk and IBM Plex Mono (all SIL Open Font License 1.1).
