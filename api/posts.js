'use strict';
const L = require('./_lib');

// Earthfeed posts. Table is created on first use (staged schema rollout).
let ensured = false;
async function ensure(db) {
  if (ensured) return;
  await db.query(`CREATE TABLE IF NOT EXISTS profiles (
    user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    display_name TEXT, bio TEXT, home_region TEXT, city TEXT, country TEXT,
    avatar_url TEXT, cover_url TEXT,
    theme TEXT NOT NULL DEFAULT 'mission-control',
    privacy TEXT NOT NULL DEFAULT 'public',
    sky_status TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`);
  await db.query(`CREATE TABLE IF NOT EXISTS posts (
    id BIGSERIAL PRIMARY KEY,
    author_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    body TEXT NOT NULL,
    visibility TEXT NOT NULL DEFAULT 'public',
    location TEXT,
    sky_photo BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`);
  await db.query(`CREATE INDEX IF NOT EXISTS idx_posts_time ON posts(created_at DESC)`);
  ensured = true;
}

module.exports = async (req, res) => {
  if (!L.methodGuard(req, res, ['GET', 'POST', 'DELETE'])) return;
  const db = L.requireDb(res); if (!db) return;
  try {
    await ensure(db);
    if (req.method === 'GET') {
      const url = new URL(req.url, 'http://localhost');
      const limit = Math.min(50, Math.max(1, parseInt(url.searchParams.get('limit') || '30', 10) || 30));
      const { rows } = await db.query(
        `SELECT p.id, p.body, p.location, p.created_at,
                u.username, u.first_name, u.last_name
           FROM posts p JOIN users u ON u.id = p.author_id
          WHERE p.visibility = 'public' AND u.is_active = TRUE
          ORDER BY p.created_at DESC LIMIT $1`, [limit]);
      return L.send(res, 200, { posts: rows.map(r => ({
        id: Number(r.id), body: r.body, location: r.location || '',
        created_at: r.created_at, username: r.username,
        display_name: [r.first_name, r.last_name].filter(Boolean).join(' ') || r.username,
      }))});
    }
    const me = await L.currentUser(req, db);
    if (!me) return L.send(res, 401, { error: 'Sign in to post to the Earthfeed.' });
    if (req.method === 'POST') {
      const body = await L.readBody(req);
      const text = L.cleanStr(body.body || '', 1000);
      const location = L.cleanStr(body.location || '', 120);
      if (!text) return L.send(res, 400, { error: 'Write something first, Earthling.' });
      const { rows } = await db.query(
        `INSERT INTO posts (author_id, body, location) VALUES ($1, $2, $3)
         RETURNING id, body, location, created_at`,
        [me.id, text, location || null]);
      const r = rows[0];
      return L.send(res, 201, { post: {
        id: Number(r.id), body: r.body, location: r.location || '',
        created_at: r.created_at, username: me.username,
        display_name: [me.first_name, me.last_name].filter(Boolean).join(' ') || me.username,
      }});
    }
    // DELETE own post: /api/posts?id=123
    const url = new URL(req.url, 'http://localhost');
    const id = parseInt(url.searchParams.get('id') || '', 10);
    if (!id) return L.send(res, 400, { error: 'Missing post id.' });
    const { rowCount } = await db.query(
      `DELETE FROM posts WHERE id = $1 AND author_id = $2`, [id, me.id]);
    if (!rowCount) return L.send(res, 404, { error: 'Post not found or not yours.' });
    return L.send(res, 200, { ok: true });
  } catch (e) { L.fail(res, e); }
};
