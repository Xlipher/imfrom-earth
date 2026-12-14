'use strict';
const L = require('./_lib');
module.exports = async (req, res) => {
  if (!L.methodGuard(req, res, ['GET', 'POST', 'DELETE'])) return;
  const db = L.requireDb(res); if (!db) return;
  try {
    const u = await L.currentUser(req, db);
    if (!u) return L.send(res, 401, { error: 'Sign in first.' });
    if (req.method === 'GET') {
      const { rows } = await db.query(
        `SELECT id,account_name,account_type,status,currency,balance,created_at,updated_at
           FROM accounts WHERE user_id=$1 ORDER BY created_at DESC, id DESC`, [u.id]);
      return L.send(res, 200, { accounts: rows });
    }
    if (req.method === 'DELETE') {
      const url = new URL(req.url, 'http://localhost');
      const id = parseInt(url.searchParams.get('id') || '', 10);
      if (!Number.isInteger(id) || id <= 0) return L.send(res, 400, { error: 'Valid account id required.' });
      const r = await db.query('DELETE FROM accounts WHERE id=$1 AND user_id=$2', [id, u.id]);
      if (!r.rowCount) return L.send(res, 404, { error: 'Account not found.' });
      return L.send(res, 200, { ok: true });
    }
    const b = await L.readBody(req);
    const name = L.cleanStr(b.account_name, 120);
    const type = L.cleanStr(b.account_type, 40) || 'standard';
    const status = L.cleanStr(b.status, 40) || 'active';
    const currency = (L.cleanStr(b.currency, 3) || 'USD').toUpperCase();
    const balance = Number(b.balance ?? 0);
    if (!name) return L.send(res, 400, { error: 'Account name is required.' });
    if (!/^[A-Z]{3}$/.test(currency)) return L.send(res, 400, { error: 'Currency must be a 3-letter code like USD.' });
    if (!Number.isFinite(balance) || Math.abs(balance) > 9999999999) return L.send(res, 400, { error: 'Balance must be a number.' });
    const { rows } = await db.query(
      `INSERT INTO accounts (user_id,account_name,account_type,status,currency,balance)
       VALUES ($1,$2,$3,$4,$5,$6)
       RETURNING id,account_name,account_type,status,currency,balance,created_at,updated_at`,
      [u.id, name, type, status, currency, balance.toFixed(2)]);
    L.send(res, 201, { account: rows[0] });
  } catch (e) { L.fail(res, e); }
};
