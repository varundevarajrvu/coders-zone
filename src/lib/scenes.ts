/** One small moving picture for each problem. The markup is ours and fixed, never a visitor's. */
const [WHITE, INK, SUN, TOMATO, VIOLET] = ["#fff", "var(--ink)", "var(--sun)", "var(--tomato)", "var(--violet)"];
const SHAPE = "var(--shape,var(--ink))"; // ink on a card, the problem's colour in a carriage window

const a = (name: string, seconds: number, delay = 0, more = "") => `class="a" style="--k:${name};--t:${seconds}s;--d:${delay}s;${more}"`;
const rect = (x: number, y: number, w: number, h: number, fill: string, r = 4, more = "") =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${more}/>`;
const dot = (x: number, y: number, r: number, fill: string, more = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${more}/>`;
const tile = (x: number, y: number, s: number, letter: string, fill: string, more = "") =>
  `<g ${more}>${rect(x, y, s, s, fill, 6)}<text x="${x + s / 2}" y="${y + s / 2 + 8}">${letter}</text></g>`;
const ground = rect(-200, 110, 600, 90, SHAPE, 0);
const middle = "transform-origin:50% 50%";
const spring = "--e:var(--spring)";

export const scenes: Record<string, string> = {
  // The sample's eight hours. The loud ones stick out over the limit.
  "quiet-hours":
    [55, 38, 35, 62, 30, 28, 33, 39].map((v, i) => rect(17 + i * 21, 110 - v * 1.4, 16, v * 1.4, v > 40 ? TOMATO : WHITE, 4, a("grow", 5, i * 0.16))).join("") +
    `<path d="M8 53H192" stroke="${SUN}" stroke-width="3" stroke-dasharray="7 6"/>` + ground,
  // The card taps, the flaps open, someone walks through.
  "metro-card":
    dot(34, 74, 9, SUN, a("walk", 5)) + rect(27, 85, 14, 25, SUN, 6, a("walk", 5)) + rect(84, 52, 14, 58, SHAPE) + rect(136, 52, 14, 58, SHAPE) +
    rect(98, 62, 18, 40, WHITE, 3, a("gate", 5, 0, "transform-origin:0 50%")) + rect(118, 62, 18, 40, WHITE, 3, a("gate", 5, 0, "transform-origin:100% 50%")) +
    `<g ${a("tap", 5)}>${rect(70, 24, 40, 25, WHITE, 5)}${rect(70, 30, 40, 6, VIOLET, 0)}</g>` + ground,
  // Five chapters, as wide as their pages: 10 20 30 25 15. The cut moves until the beam is as level as it gets.
  "fair-split":
    [[20, 16], [36, 32], [68, 48], [116, 40], [156, 24]].map(([x, w], i) => rect(x + 1, 22, w - 2, 34, i % 2 ? SUN : WHITE)).join("") +
    `<g ${a("cut", 7, 0, spring)}>${rect(114, 12, 5, 54, INK, 2)}</g>` +
    `<g ${a("tilt", 7, 0, `${spring};${middle}`)}>${rect(30, 80, 140, 8, SHAPE)}${dot(42, 72, 9, WHITE)}${dot(158, 72, 9, WHITE)}</g><path d="M100 88l14 24H86z" fill="${SHAPE}"/>`,
  // One queue, two counters.
  "two-counters":
    [14, 70].map((y) => rect(118, y, 56, 42, SHAPE, 8) + rect(126, y + 8, 26, 26, SUN, 5)).join("") +
    [0, 1, 2, 3].map((i) => dot(18 + i * 20, 63, 8, i % 2 ? WHITE : TOMATO, i > 1 ? a("serve", 4, i % 2 ? 0 : -1.6, `--y:${i % 2 ? -28 : 28}px`) : a("hop", 4, i * 0.3))).join(""),
  // type a, type b, undo, type c, type d.
  "undo-redo":
    rect(14, 30, 172, 66, SHAPE, 12) + tile(28, 44, 38, "a", WHITE, a("type", 6)) + tile(74, 44, 38, "b", TOMATO, a("undo", 6)) +
    tile(74, 44, 38, "c", WHITE, a("later", 6)) + tile(120, 44, 38, "d", WHITE, a("last", 6)),
  "next-bus":
    rect(24, 30, 6, 80, SHAPE, 2) + dot(27, 28, 13, TOMATO) + dot(48, 82, 8, WHITE, a("hop", 5, 0.4)) + rect(41, 92, 14, 18, WHITE, 6, a("hop", 5, 0.4)) +
    `<g ${a("bus", 5)}>${rect(74, 46, 108, 56, VIOLET, 11)}${[84, 108, 132, 156].map((x) => rect(x, 56, 18, 18, WHITE)).join("")}${dot(98, 104, 10, INK)}${dot(158, 104, 10, INK)}</g>` + ground,
  // 2 and 3 meet.
  "sum-two-numbers":
    rect(42, 24, 116, 78, SHAPE, 39) + [[70, 50], [70, 76]].map(([x, y]) => dot(x, y, 11, SUN, a("meet", 4, 0, "--w:-62px"))).join("") +
    [[102, 50], [102, 76], [130, 63]].map(([x, y]) => dot(x, y, 11, WHITE, a("meet", 4, 0, "--w:62px"))).join(""),
  // 1 to 15. Threes are red, fives are yellow, and 15 is both.
  fizzbuzz: Array.from({ length: 15 }, (_, i) => {
    const [n, x, y] = [i + 1, 30 + (i % 5) * 35, 28 + Math.floor(i / 5) * 35];
    const half = n === 15 ? `<path d="M${x} ${y - 13}a13 13 0 0 1 0 26z" fill="${SUN}"/>` : "";
    return `<g ${a("blink", 4.5, +(i * 0.2).toFixed(1), middle)}>${dot(x, y, 13, n % 3 ? (n % 5 ? WHITE : SUN) : TOMATO)}${half}</g>`;
  }).join(""),
  // The crown moves on each time it meets a taller bar.
  "max-of-array":
    [3, 7, 2, 9, 4].map((v, i) => rect(22 + i * 33, 110 - v * 9, 25, v * 9, v === 9 ? SUN : WHITE, 5)).join("") +
    `<g ${a("crown", 5, 0, spring)}><path d="M125 6l5 7 4-9 4 9 5-7v15h-18z" fill="${TOMATO}"/></g>` + ground,
  "reverse-string": [..."hello"].map((c, i) => tile(10 + i * 37, 46, 32, c, i % 2 ? SUN : WHITE, a("swap", 5, 0, `--w:${(4 - 2 * i) * 37}px;--y:${[-40, -40, 0, 40, 40][i]}px`))).join(""),
  "count-vowels": [..."hello"].map((c, i) => tile(10 + i * 37, 62, 32, c, "eo".includes(c) ? SUN : WHITE, "eo".includes(c) ? a("hop", 2.6, i / 8) : "")).join("") + rect(0, 94, 200, 6, SHAPE, 0),
  factorial:
    [1, 2, 3, 4, 5].map((n) => Array.from({ length: n }, (_, k) => rect(18 + (n - 1) * 34, 92 - k * 19, 28, 16, n % 2 ? WHITE : SUN, 4, a("type", 6, +(n * 0.3 + k * 0.07).toFixed(2)))).join("")).join("") + ground,
};
