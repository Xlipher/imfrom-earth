'use strict';
const L = require('./_lib');
module.exports = async (req, res) => {
  if (!L.methodGuard(req, res, ['POST'])) return;
  const db = L.getPool();
  try {
    const token = L.parseCookies(req)[L.SESSION_COOKIE];
    if (db && token) await db.query('DELETE FROM sessions WHERE session_token=$1', [token]);
  } catch (e) { console.error(e); }
  L.clearSessionCookie(res);
  L.send(res, 200, { ok: true });
};
