'use strict';
const L = require('./_lib');
const Tools = require('./_david-tools');
// Public Earthling profile: GET /api/profile?u=username
// Returns only public fields (never email or password data).
module.exports = async (req, res) => {
  if (!L.methodGuard(req, res, ['GET'])) return;
  const db = L.requireDb(res); if (!db) return;
  try {
    const url = new URL(req.url, 'http://localhost');
    const u = L.cleanStr(url.searchParams.get('u') || '', 32);
    if (!L.USERNAME_RE.test(u)) return L.send(res, 400, { error: 'Invalid username.' });
    await Tools.ensureSocial(db);
    const { rows } = await db.query(
      `SELECT u.username, u.first_name, u.last_name, u.created_at,
              p.display_name, p.bio, p.city, p.home_region, p.country, p.sky_status,
              (SELECT COUNT(*) FROM users u2 WHERE u2.id <= u.id) AS earthling_no
         FROM users u LEFT JOIN profiles p ON p.user_id = u.id
        WHERE lower(u.username) = lower($1) AND u.is_active = TRUE LIMIT 1`, [u]);
    if (!rows.length) return L.send(res, 404, { error: 'Earthling not found.' });
    const r = rows[0];
    L.send(res, 200, { profile: {
      username: r.username,
      first_name: r.first_name || '',
      last_name: r.last_name || '',
      display_name: r.display_name || '',
      bio: r.bio || '',
      city: r.city || '',
      home_region: r.home_region || '',
      country: r.country || '',
      sky_status: r.sky_status || '',
      cosmic_address: r.city && r.home_region && r.country
        ? [r.city, r.home_region, r.country, 'Earth', 'Sol', 'Milkyway Galaxy'].join(', ') : '',
      joined: r.created_at,
      earthling_no: Number(r.earthling_no),
    }});
  } catch (e) { L.fail(res, e); }
};
