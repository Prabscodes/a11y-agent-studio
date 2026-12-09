// Shared helpers: a tiny static file server and a browser launcher.
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

// An agent may pipe a tool into `head` or `grep -q`; a closed pipe should end the tool quietly, not with a stack trace.
process.stdout.on('error', (e) => { if (e.code === 'EPIPE') process.exit(0); else throw e; });

const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'application/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json' };

// Set A11Y_FILE_MODE=1 to load pages from file:// instead of a local web server
// (useful when an agent sandbox blocks opening a local port).
function serve(rootDir) {
  const root = path.resolve(rootDir);
  if (process.env.A11Y_FILE_MODE === '1') return Promise.resolve({ server: { close() {} }, base: 'file://' + root });
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      let p = decodeURIComponent(req.url.split('?')[0]);
      if (p.endsWith('/')) p += 'index.html';
      const file = path.join(root, p);
      if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end('not found'); }
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
      fs.createReadStream(file).pipe(res);
    });
    // If a sandbox forbids opening a local port, fall back to file:// automatically.
    server.on('error', (e) => { console.error(`(local server unavailable: ${e.code}; using file:// instead)`); resolve({ server: { close() {} }, base: 'file://' + root }); });
    server.listen(0, '127.0.0.1', () => resolve({ server, base: `http://127.0.0.1:${server.address().port}` }));
  });
}

async function launch() {
  try { return await chromium.launch(); }
  catch (e) {
    try { return await chromium.launch({ channel: 'chrome' }); }
    catch (e2) { console.error('Could not start a browser. Run: npx playwright install chromium'); throw e; }
  }
}

function pagesIn(siteDir) {
  return fs.readdirSync(siteDir).filter(f => f.endsWith('.html')).sort();
}

module.exports = { serve, launch, pagesIn };
