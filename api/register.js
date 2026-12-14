'use strict';
const L = require('./_lib');
module.exports = async (req, res) => {
  if (!L.methodGuard(req, res, ['POST'])) return;
  const db = L.requireDb(res); if (!db) return;
  try {
    const b = await L.readBody(req);
    const email = L.cleanStr(b.email, 254).toLowerCase();
    const username = L.cleanStr(b.username, 32);
    const password = typeof b.password === 'string' ? b.password : '';
    const first = L.cleanStr(b.first_name, 80) || null;
    const last = L.cleanStr(b.last_name, 80) || null;
    if (!L.EMAIL_RE.test(email)) return L.send(res, 400, { error: 'Enter a valid email address.' });
    if (!L.USERNAME_RE.test(username)) return L.send(res, 400, { error: 'Username must be 3-32 characters: letters, numbers, _ . -' });
    if (password.length < 8 || password.length > 200) return L.send(res, 400, { error: 'Password must be at least 8 characters.' });
    const { rows } = await db.query(
      `INSERT INTO users (email, username, password_hash, first_name, last_name)
       VALUES ($1,$2,$3,$4,$5)
       RETURNING id,email,username,first_name,last_name,created_at`,
      [email, username, L.hashPassword(password), first, last]);
    const token = await L.createSession(db, rows[0].id);
    L.setSessionCookie(res, token);
    L.send(res, 201, { user: L.publicUser(rows[0]) });
  } catch (e) {
    if (e && e.code === '23505') return L.send(res, 409, { error: 'That email or username is already registered. Try signing in.' });
    L.fail(res, e);
  }
};
