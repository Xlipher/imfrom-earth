'use strict';

const L = require('./_lib');
const Tools = require('./_david-tools');

const rateBuckets = new Map();

function allowedOrigin(req) {
  const origin = req.headers && req.headers.origin;
  const referer = req.headers && req.headers.referer;
  const host = req.headers && req.headers.host;
  const allowedHosts = new Set([
    host, 'imfrom.dev', 'www.imfrom.dev', 'imfrom.earth', 'www.imfrom.earth',
    'imfrom-earth.vercel.app', 'localhost:3000', '127.0.0.1:3000'
  ].filter(Boolean));
  for (const value of [origin, referer]) {
    if (!value) continue;
    try {
      if (allowedHosts.has(new URL(value).host)) return true;
    } catch (_) {
      return false;
    }
  }
  return !process.env.VERCEL;
}

function clientIp(req) {
  const forwarded = req.headers && req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) return forwarded.split(',')[0].trim().slice(0, 80);
  return (req.socket && req.socket.remoteAddress) || 'unknown';
}

function checkRateLimit(req) {
  const ip = clientIp(req);
  const now = Date.now();
  const recent = (rateBuckets.get(ip) || []).filter((time) => now - time < 10 * 60 * 1000);
  if (recent.length >= 60) {
    rateBuckets.set(ip, recent);
    return false;
  }
  recent.push(now);
  rateBuckets.set(ip, recent);
  return true;
}

async function handler(req, res) {
  if (!L.methodGuard(req, res, ['GET', 'POST'])) return;

  if (req.method === 'GET') {
    let signedInAs = null;
    const db = L.getPool();
    if (db) {
      try {
        await Tools.ensureSocial(db);
        const user = await L.currentUser(req, db);
        signedInAs = user ? user.username : null;
      } catch (_) {
        signedInAs = null;
      }
    }
    L.send(res, 200, {
      online: true,
      tools: Tools.publicToolList(),
      signedInAs,
      approvalRule: 'Read tools run directly. Posts, deletions, profile changes, navigation, and browser memories require approval.'
    });
    return;
  }

  if (!allowedOrigin(req)) {
    L.send(res, 403, { error: 'David tools only answer from the I\'m From Earth site.', code: 'origin_not_allowed' });
    return;
  }
  if (!checkRateLimit(req)) {
    L.send(res, 429, { error: 'David tools need a short breather. Try again in a few minutes.', code: 'site_rate_limited' });
    return;
  }

  let body;
  try {
    body = await L.readBody(req);
  } catch (_) {
    L.send(res, 413, { error: 'Tool request is too large.', code: 'body_too_large' });
    return;
  }
  const tool = typeof body.tool === 'string' ? body.tool.slice(0, 80) : '';
  const args = body.args && typeof body.args === 'object' && !Array.isArray(body.args) ? body.args : {};
  const approved = body.approved === true;
  const toolResult = await Tools.executeTool(tool, args, { req, approved, direct: true });
  L.send(res, toolResult.ok ? 200 : (toolResult.code === 'sign_in_required' ? 401 : 400), toolResult);
}

handler.config = { maxDuration: 60 };
module.exports = handler;
