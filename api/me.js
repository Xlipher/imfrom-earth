'use strict';
const L = require('./_lib');
module.exports = async (req, res) => {
  if (!L.methodGuard(req, res, ['GET'])) return;
  const db = L.requireDb(res); if (!db) return;
  try {
    const u = await L.currentUser(req, db);
    L.send(res, 200, { user: L.publicUser(u) });
  } catch (e) { L.fail(res, e); }
};
