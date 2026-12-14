'use strict';
const L = require('./_lib');
module.exports = async (req, res) => {
  if (!L.methodGuard(req, res, ['POST'])) return;
  const db = L.requireDb(res); if (!db) return;
  try {
    const b = await L.readBody(req);
    const id = L.cleanStr(b.identifier || b.email || b.username, 254);
    const password = typeof b.password === 'string' ? b.password : '';
    if (!id || !password) return L.send(res, 400, { error: 'Enter your email/username and password.' });
    const { rows } = await db.query(
      `SELECT id,email,username,password_hash,first_name,last_name,created_at,is_active
         FROM users WHERE lower(email)=lower($1) OR lower(username)=lower($1) LIMIT 1`, [id]);
    const u = rows[0];
    if (!u || !u.is_active || !L.verifyPassword(password, u.password_hash))
      return L.send(res, 401, { error: 'Invalid credentials.' });
    const token = await L.createSession(db, u.id);
    L.setSessionCookie(res, token);
    L.send(res, 200, { user: L.publicUser(u) });
  } catch (e) { L.fail(res, e); }
};
