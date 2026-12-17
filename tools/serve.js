// Tiny static server for previewing the site locally (no dependencies).
// Usage: node tools/serve.js [port]   then open http://localhost:5173
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, "..");
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml",
  ".woff2": "font/woff2", ".png": "image/png", ".jpg": "image/jpeg", ".ico": "image/x-icon", ".json": "application/json" };
const port = require.main === module ? +(process.argv[2] || 5173) : 5173;
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (p.endsWith("/")) p += "index.html";
  const file = path.join(ROOT, p);
  if (!file.startsWith(ROOT) || file.includes(path.sep + "tools" + path.sep)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end("Not found"); }
    res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream" });
    res.end(data);
  });
});
server.on("error", (e) => { if (e.code === "EADDRINUSE") console.log(`Using the server already running on port ${port}`); else throw e; });
server.listen(port, () => console.log(`Nova site: http://localhost:${port}`));
module.exports = server;
