/* Server uji lokal: file statis + Functions dengan penyimpanan di memori. PIN: 123456 */
import http from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { setStoreFactory } from "../netlify/lib/store.mjs";
import { createMockFactory } from "./mock-store.mjs";

process.env.ADMIN_PIN ||= "123456";
setStoreFactory(createMockFactory());

const root = join(fileURLToPath(import.meta.url), "..", "..");
const fnDir = join(root, "netlify", "functions");
const routes = [];
for (const f of ["login", "data", "photo", "presence"]) {
  const mod = await import(pathToFileURL(join(fnDir, f + ".mjs")).href);
  for (const p of [].concat(mod.config.path)) routes.push({ p, h: mod.default });
}
const match = (path) => routes.find((r) => (r.p.endsWith("/*") ? path.startsWith(r.p.slice(0, -1)) : path === r.p));
const types = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".png": "image/png" };

http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost:8888");
  const r = match(url.pathname);
  if (r) {
    const chunks = []; for await (const c of req) chunks.push(c);
    const body = ["GET", "HEAD"].includes(req.method) ? undefined : Buffer.concat(chunks);
    const out = await r.h(new Request(url, { method: req.method, headers: req.headers, body }));
    res.writeHead(out.status, Object.fromEntries(out.headers));
    return res.end(Buffer.from(await out.arrayBuffer()));
  }
  try {
    const rel = normalize(url.pathname === "/" ? "/index.html" : url.pathname).replace(/^(\.\.[/\\])+/, "");
    const buf = await readFile(join(root, "public", rel));
    res.writeHead(200, { "content-type": types[extname(rel)] || "application/octet-stream" });
    res.end(buf);
  } catch { res.writeHead(404); res.end("Not found"); }
}).listen(8888, () => console.log("http://localhost:8888  (PIN 123456, data hilang saat server mati)"));
