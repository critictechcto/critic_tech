// Minimal static server for previewing the exported site: node scripts/serve-static.mjs <dir> <port>
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
const [dir = "out", port = "4173"] = process.argv.slice(2);
const root = path.resolve(dir);
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".ico": "image/x-icon", ".woff2": "font/woff2", ".txt": "text/plain", ".json": "application/json" };
const handler = (req, res) => {
  let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let f = path.join(root, p);
  if (!f.startsWith(root)) { res.writeHead(403); return res.end(); }
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html");
  if (!fs.existsSync(f)) { const nf = path.join(root, "404.html"); res.writeHead(404, { "content-type": types[".html"] }); return fs.existsSync(nf) ? fs.createReadStream(nf).pipe(res) : res.end("not found"); } // like GitHub Pages
  res.writeHead(200, { "content-type": types[path.extname(f)] || "application/octet-stream" });
  fs.createReadStream(f).pipe(res);
};
// both loopbacks so "localhost" resolves instantly (IPv6 first on Windows); not reachable from the network
for (const host of ["127.0.0.1", "::1"]) http.createServer(handler).listen(+port, host);
console.log(`serving ${root} on http://localhost:${port}`);
