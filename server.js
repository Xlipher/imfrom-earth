'use strict';
// Local dev server only. On Vercel, public/ is served statically and api/*.js
// run as serverless functions, so this file is not used in production.
const http = require('http');
const fs = require('fs');
const path = require('path');

// Minimal .env loader for local dev (no dependency)
try {
  for (const line of fs.readFileSync(path.join(__dirname, '.env'), 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
} catch { /* no .env — fine */ }

const API = {
  '/api/register': require('./api/register'),
  '/api/login': require('./api/login'),
  '/api/logout': require('./api/logout'),
  '/api/me': require('./api/me'),
  '/api/count': require('./api/count'),
  '/api/accounts': require('./api/accounts'),
  '/api/posts': require('./api/posts'),
  '/api/profile': require('./api/profile'),
  '/api/david-brain': require('./api/david-brain'),
  '/api/david-council': require('./api/david-council'),
  '/api/david-tools': require('./api/david-tools'),
};
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript',
  '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.ico': 'image/x-icon' };
const PUBLIC = path.join(__dirname, 'public');

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const handler = API[url.pathname];
  if (handler) {
    try { await handler(req, res); }
    catch (e) { console.error(e); if (!res.headersSent) { res.statusCode = 500; res.end('{"error":"Server error"}'); } }
    return;
  }
  let file = url.pathname === '/' ? '/index.html' : url.pathname;
  let full = path.normalize(path.join(PUBLIC, file));
  if (!full.startsWith(PUBLIC)) { res.statusCode = 403; return res.end('Forbidden'); }
  if (!path.extname(full) && !fs.existsSync(full)) {
    const htmlCandidate = full + '.html';
    if (fs.existsSync(htmlCandidate)) full = htmlCandidate;
    else if (/^\/(earthling\/[^/]+|[^/]+)$/.test(url.pathname)) {
      const profileHtml = path.join(PUBLIC, 'earthling.html');
      if (fs.existsSync(profileHtml)) full = profileHtml;
    }
  }
  fs.readFile(full, (err, data) => {
    if (err) { // SPA fallback
      return fs.readFile(path.join(PUBLIC, 'index.html'), (e2, html) => {
        if (e2) { res.statusCode = 404; return res.end('Not found'); }
        res.setHeader('Content-Type', TYPES['.html']); res.end(html);
      });
    }
    res.setHeader('Content-Type', TYPES[path.extname(full)] || 'application/octet-stream');
    res.end(data);
  });
});
const port = process.env.PORT || 3000;
server.listen(port, () => console.log(`I'm From Earth local server: http://localhost:${port}`));
