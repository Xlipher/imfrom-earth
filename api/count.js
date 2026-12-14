'use strict';
const L = require('./_lib');
module.exports = async (req, res) => {
  if (!L.methodGuard(req, res, ['GET'])) return;
  const db = L.requireDb(res); if (!db) return;
  try {
    const { rows } = await db.query('SELECT COUNT(*)::int AS count FROM users WHERE is_active=TRUE');
    L.send(res, 200, { count: rows[0].count });
  } catch (e) { L.fail(res, e); }
};
