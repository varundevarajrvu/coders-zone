// Serves out/ the way Vercel will: same headers, trailing slashes, 404 page and compression.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { brotliCompress, constants } from "node:zlib";

const root = fileURLToPath(new URL("../out", import.meta.url));
const port = Number(process.argv[2] ?? 3000);
const { headers: rules } = JSON.parse(await readFile(new URL("../vercel.json", import.meta.url), "utf8"));
const brotli = promisify(brotliCompress);
const packed = new Map();

const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".txt": "text/plain; charset=utf-8",
  ".py": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".woff2": "font/woff2",
  ".wasm": "application/wasm",
  ".zip": "application/zip",
};
const compressible = new Set([".html", ".js", ".mjs", ".css", ".json", ".txt", ".py", ".svg", ".wasm"]);

const read = (path) => readFile(path).catch(() => null);

createServer(async (req, res) => {
  let path;
  try {
    path = normalize(decodeURIComponent(new URL(req.url, "http://localhost").pathname));
  } catch {
    return res.writeHead(400).end();
  }
  if (path.includes("..")) return res.writeHead(400).end();
  for (const { source, headers } of rules)
    if (new RegExp(`^${source}$`).test(path)) for (const { key, value } of headers) res.setHeader(key, value);

  let file = join(root, path.endsWith("/") ? `${path}index.html` : path);
  let body = await read(file);
  let status = 200;
  if (!body && !path.endsWith("/") && (await read(join(file, "index.html")))) return res.writeHead(308, { Location: `${path}/` }).end();
  if (!body) {
    file = join(root, "404.html");
    body = await read(file);
    status = 404;
  }
  const type = extname(file);
  res.setHeader("Content-Type", types[type] ?? "application/octet-stream");
  if (compressible.has(type) && /\bbr\b/.test(req.headers["accept-encoding"] ?? "")) {
    const key = `${file} ${(await stat(file)).mtimeMs}`; // a new build is served without a restart
    if (!packed.has(key)) packed.set(key, await brotli(body, { params: { [constants.BROTLI_PARAM_QUALITY]: 5 } }));
    body = packed.get(key);
    res.setHeader("Content-Encoding", "br");
  }
  res.setHeader("Content-Length", body.length);
  res.writeHead(status).end(req.method === "HEAD" ? undefined : body);
}).listen(port, () => console.log(`http://localhost:${port}`));
