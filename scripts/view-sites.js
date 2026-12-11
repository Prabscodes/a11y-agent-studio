#!/usr/bin/env node
// Opens the bakery sites in your browser from a tiny local web server (no install beyond Node).
// Usage: npm run sites        then open the links it prints; Ctrl+C to stop.
const http = require('http'); const fs = require('fs'); const path = require('path');
const root = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'application/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.md': 'text/plain; charset=utf-8' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  const file = path.join(root, p);
  if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end('not found'); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' }); fs.createReadStream(file).pipe(res);
});
const sites = [
  ['Agent team, final (the deliverable)', 'evaluation/live-run-2026-12-10/team/final-site/'],
  ['Single prompt, for comparison', 'evaluation/live-run-2026-12-10/baseline/site/'],
  ['Original client site (before, with the planted barriers)', 'studio/client-site/'],
];
function start(port) {
  server.once('error', (e) => { if (e.code === 'EADDRINUSE' && port) start(0); else throw e; });
  server.listen(port, '127.0.0.1', () => {
    const base = `http://127.0.0.1:${server.address().port}/`;
    console.log('Bakery sites are being served. Open in your browser:\n');
    for (const [name, p] of sites) console.log(`  ${name}\n    ${base}${p}\n`);
    console.log('Each site shares one cart in your browser, so reload after switching. Press Ctrl+C to stop.');
  });
}
start(Number(process.env.PORT) || 8080);
