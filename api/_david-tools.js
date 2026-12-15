'use strict';

const dns = require('dns').promises;
const net = require('net');
const L = require('./_lib');

const SITE_PAGES = [
  { path: '/', title: 'I\'m From Earth Home', description: 'Mission Control home, Overview Effect, Earth by the Numbers, Pale Blue Dot, accounts, videos, and the cosmic zoom-out.', keywords: 'home mission control overview effect pale blue dot earth numbers accounts' },
  { path: '/david', title: 'David Agent', description: 'David :-: AI Agent with Groq full brain, The Davids crew routing, memory, plans, and website tools.', keywords: 'david agent ai groq brain tools mission crew' },
  { path: '/davids', title: 'The Davids', description: 'Six AIs, six jobs, one Designer: David, Demon David, Demolition David, Dumb David, Data Driven David, and David Does.', keywords: 'davids crew demon demolition dumb data driven does ai' },
  { path: '/missions', title: 'Missions', description: 'Active missions, including getting the word out about ImFrom.Earth with free advertising and ImFrom.Dev as the main link.', keywords: 'missions advertise advertising free launch product hunt peerlist uneed growth popular' },
  { path: '/council', title: 'Six Davids Council', description: 'All six Davids debate a mission with Groq brains and website tools, then David gives the verdict.', keywords: 'council six davids chat debate verdict crew meeting' },
  { path: '/davidai', title: 'Davidai', description: 'Davidai !:■:! — Artificial Intelligence that pushes all other AIs to their limits. Doctrine: Push, Prove, Expand. Forges a Limit Brief to hand to any AI.', keywords: 'davidai push prove expand limit brief ai limits above reproach' },
  { path: '/mmorpg', title: 'The ImFromEarth 2D MMORPG Game', description: 'A free asset: a universe equal to World of Warcraft in 2D, Pokemon style. Walk Dawnmeadow Vale, battle in tall grass, capture creatures, forge heroes, zones, creatures and quests. 8 classes, MMORPG Creator Space, Creator Studio, World Atlas, 24-milestone Roadmap.', keywords: 'mmorpg 2d game pokemon warcraft free asset dawnmeadow vale classes paladin druid warrior priest capture creatures creator space creator studio world atlas roadmap milestones raid' },
  { path: '/lab', title: 'Creative Laboratory & AI Studio', description: 'Log creative experiments, then forge AI handoff briefs for Muse, ChatGPT, or Davidai with mission, free-mode rules, exact symbols, and live links.', keywords: 'lab laboratory creative ai studio experiments handoff brief chatgpt muse davidai forge' },
  { path: '/mission-log-001', title: 'Mission Log #001 — Launch Day', description: 'Launch day log for I\'m From Earth going public, with systems check and captain\'s note.', keywords: 'mission log launch day 001 captain systems check' },
  { path: '/worlds', title: 'Worlds', description: 'Travel as an atom to Game Planets and the aiDavid Galaxy; every game is its own world.', keywords: 'worlds game planets atom galaxy travel play aidavid' },
  { path: '/studio', title: "DavidsDesigns.Studio", description: "David's Designs Studio: all projects from Designer David Lee Moyer Jr and his AI, departments, crew, symbols, domain map, timeline, principles, and the AI Studio Handoff proof board. Free design for the free people of Earth.", keywords: 'davidsdesigns studio davids designs designer projects handoff proof departments crew symbols timeline principles shop' },
  { path: '/shop', title: 'Studio Shop — Free Assets', description: "David's Designs Studio Shop: every asset $0 — free games, posters, AI crew, launch kit, logo pack, episodes.", keywords: 'shop store free assets download posters games $0' },
  { path: '/atom-universe', title: 'Atom Universe', description: 'Fly as an atom to 5 playable Game Planets and earn Cosmic Stamps: Earth Dash, Orbital Friends, GeoGuess Live, Quantum Dodge, Dawnmeadow.', keywords: 'atom universe game planets stamps earth dash orbital friends geoguess quantum dawnmeadow' },
  { path: '/atom', title: 'Atom Traveler', description: 'Play as an atom travelling through the I\'m From Earth game universe.', keywords: 'atom traveler game play planet' },
  { path: '/earthfeed', title: 'Earthfeed', description: 'Public posts from Earthlings, with cosmic location lines and sky photos.', keywords: 'earthfeed feed posts social earthlings sky' },
  { path: '/profiles', title: 'Earthling Profiles', description: 'Every Earthling gets their own webpage and cosmic address.', keywords: 'profiles earthling webpage username cosmic address' },
  { path: '/cosmic-address', title: 'Cosmic Address Builder', description: 'Build a City, Region, Country, Planet, Star, Galaxy address and zoom out to the Milkyway.', keywords: 'cosmic address city region country planet star galaxy location' },
  { path: '/images', title: 'Images', description: 'Posters and artwork from David\'s Designs, the crew, Computer Planets, AI Planets, and Mission Control.', keywords: 'images posters gallery art computer planets ai planets crew' },
  { path: '/videos', title: 'Videos', description: 'Crew Adventure on Earth episodes and I\'m From Earth videos.', keywords: 'videos episodes animation adventure earth crew' },
  { path: '/podcast', title: 'Studio Podcast — I\'m From Earth', description: 'The I\'m From Earth podcast: Muse and Jordan, 6 episodes, all published: I\'m From Earth, Earth After Dark, Earthrise, The Goldilocks Planet, Computer Planets, The Longest Night, RSS feed.', keywords: 'podcast studio listen episodes feed rss muse jordan computer planets longest night earthrise goldilocks earth after dark audio' },
  { path: '/games', title: 'Games', description: 'Play the ImFromEarth 2D MMORPG Game and Atom Traveler; game worlds and playable planets in the I\'m From Earth universe.', keywords: 'games play mmorpg 2d creator space worlds planets atom' },
  { path: '/explore', title: 'Explore', description: 'Explore I\'m From Earth pages, worlds, people, and missions.', keywords: 'explore discover pages worlds missions' },
  { path: '/about', title: 'About', description: 'About I\'m From Earth, David\'s Designs, and Designer David Lee Moyer Jr.', keywords: 'about mission designer founder david designs' },
  { path: '/founding-developers', title: 'Founding Developers', description: 'ImFrom.Dev for civilian developers building the free Earth platform.', keywords: 'founding developers imfrom dev builders code' },
  { path: '/earth-pass', title: 'Earth Pass', description: 'Future Earth Pass for Earthlings; free first.', keywords: 'earth pass membership subscription free' },
  { path: '/contact', title: 'Contact', description: 'Contact David\'s Designs and I\'m From Earth.', keywords: 'contact email message designer' },
  { path: '/ui', title: 'Mission Control UI', description: 'The navy, black, and gold Mission Control interface.', keywords: 'mission control ui interface design navy gold' },
  { path: '/invite', title: 'Earthling Invite', description: 'Shareable invite: Earthling #2 your number is waiting, join free.', keywords: 'invite join earthling number share' },
  { path: '/join', title: 'Join the Earthlings', description: 'Create your free Earthling account.', keywords: 'join register account sign up earthling' },
  { path: '/ticker', title: 'Mission Control Ticker', description: 'Fullscreen scrolling ticker for the bar monitor.', keywords: 'ticker bar monitor mission control scroll' },
  { path: '/ventures', title: 'Ventures', description: 'Live now vs concept ventures from davidsdesigns.io.', keywords: 'ventures bitverse ienergy nexus crypto 3ducation glyph fontfactory' },
  { path: '/3d-ui', title: '3D Game UI — Mission Control HUD', description: 'A playable 3D video game user interface: fly as an atom around Earth and the Game Planets, collect Cosmic Orbs, command the paladin, druid, warrior and priest crew, and open inventory, character, map and quest panels.', keywords: '3d game ui hud interface video game playable atom planets inventory character map quests hotbar minimap party frames' }
];

const TOOL_META = {
  get_site_status: { label: 'Check site status', description: 'Live Earthling count, latest Earthfeed activity, page count, and mission time.', approval: false, signIn: false },
  search_site: { label: 'Search I\'m From Earth', description: 'Find the right page, world, crew member, or mission section.', approval: false, signIn: false },
  get_earthling_profile: { label: 'Read Earthling profile', description: 'Read a public Earthling profile by username.', approval: false, signIn: false },
  get_latest_earthfeed: { label: 'Read Earthfeed', description: 'Read the latest public Earthfeed posts.', approval: false, signIn: false },
  build_cosmic_address: { label: 'Build cosmic address', description: 'Build City, Region, Country, Planet, Star, Galaxy.', approval: false, signIn: false },
  calculate: { label: 'Calculate', description: 'Safe arithmetic with Data Driven David.', approval: false, signIn: false },
  get_current_time: { label: 'Check time', description: 'Current date and time in a timezone.', approval: false, signIn: false },
  search_wikipedia: { label: 'Search Wikipedia', description: 'Checked public reference results with source links.', approval: false, signIn: false },
  read_public_page: { label: 'Read public web page', description: 'Read a public page and return its title and text excerpt.', approval: false, signIn: false },
  propose_earthfeed_post: { label: 'Post to Earthfeed', description: 'Prepare a post; the signed-in Earthling approves before it publishes.', approval: true, signIn: true },
  propose_delete_earthfeed_post: { label: 'Delete own Earthfeed post', description: 'Prepare deletion of your own post; approval required.', approval: true, signIn: true },
  propose_profile_update: { label: 'Update my profile', description: 'Prepare public profile and cosmic-address fields; approval required.', approval: true, signIn: true },
  propose_navigation: { label: 'Open a site page', description: 'Prepare a one-tap trip to an I\'m From Earth page.', approval: true, signIn: false },
  get_weather: { label: 'Check weather', description: 'Current weather for a city (free Open-Meteo).', approval: false, signIn: false },
  get_earth_fact: { label: 'Earth fact', description: 'A checked Earth fact from the crew vault.', approval: false, signIn: false },
  propose_remember: { label: 'Remember in this browser', description: 'Prepare a David Memory entry; approval required.', approval: true, signIn: false }
};

function toolDefinition(name, description, properties, required) {
  return {
    type: 'function',
    function: {
      name,
      description,
      parameters: {
        type: 'object',
        properties,
        required: required || [],
        additionalProperties: false
      }
    }
  };
}

const TOOL_DEFINITIONS = [
  toolDefinition('get_site_status', 'Get live I\'m From Earth status: registered Earthling count, public post count, latest post time, site page count, and current Eastern time. Use for current site facts.', {}),
  toolDefinition('search_site', 'Search the I\'m From Earth site index for pages and worlds matching a query. Use before recommending or opening a site page.', {
    query: { type: 'string', description: 'What to find on the site.' }
  }, ['query']),
  toolDefinition('get_earthling_profile', 'Read a public Earthling profile by exact username. Returns only public profile fields.', {
    username: { type: 'string', description: 'Earthling username, for example DavidLeeMoyerJr.' }
  }, ['username']),
  toolDefinition('get_latest_earthfeed', 'Read latest public Earthfeed posts.', {
    limit: { type: 'integer', minimum: 1, maximum: 10, description: 'Number of posts, 1 to 10.' }
  }),
  toolDefinition('build_cosmic_address', 'Build a cosmic address in David\'s format: City, Region, Country, Planet, Star, Galaxy.', {
    city: { type: 'string' }, region: { type: 'string' }, country: { type: 'string' },
    planet: { type: 'string' }, star: { type: 'string' }, galaxy: { type: 'string' }
  }, ['city', 'region', 'country']),
  toolDefinition('calculate', 'Calculate an arithmetic expression safely. Supports + - * / parentheses, percent, and powers with ^ or **.', {
    expression: { type: 'string' }
  }, ['expression']),
  toolDefinition('get_current_time', 'Get the current date and time in an IANA timezone.', {
    timezone: { type: 'string', description: 'IANA timezone such as America/New_York.' }
  }),
  toolDefinition('search_wikipedia', 'Search Wikipedia for public reference information and source links. Use for factual background, not live prices or availability.', {
    query: { type: 'string' }
  }, ['query']),
  toolDefinition('read_public_page', 'Read a public http or https web page and return title, final URL, and a text excerpt. Private/local addresses are blocked.', {
    url: { type: 'string', description: 'Full public URL supplied by the user or found in a tool result.' }
  }, ['url']),
  toolDefinition('propose_earthfeed_post', 'Prepare an Earthfeed post for the signed-in user. This does NOT publish; the user must approve the exact post in the page. Use only when the user asks to post or clearly wants a post prepared.', {
    body: { type: 'string', description: 'Exact post text, maximum 1000 characters.' },
    location: { type: 'string', description: 'Optional cosmic location line.' }
  }, ['body']),
  toolDefinition('propose_delete_earthfeed_post', 'Prepare deletion of one of the signed-in user\'s own Earthfeed posts. This does NOT delete; approval is required.', {
    post_id: { type: 'integer', minimum: 1 }
  }, ['post_id']),
  toolDefinition('propose_profile_update', 'Prepare an update to the signed-in user\'s public profile. This does NOT save; approval is required. Include only fields the user asked to change.', {
    display_name: { type: 'string' }, bio: { type: 'string' }, city: { type: 'string' },
    home_region: { type: 'string' }, country: { type: 'string' }, sky_status: { type: 'string' }
  }),
  toolDefinition('propose_navigation', 'Prepare a one-tap button to open an I\'m From Earth page. Use a path returned by search_site or a known site path.', {
    path: { type: 'string', description: 'Site path beginning with /.' },
    label: { type: 'string' }
  }, ['path']),
  toolDefinition('get_weather', 'Get current weather for a city using free Open-Meteo. Use for weather questions.', { city: { type: 'string', description: 'City name, e.g. Bethlehem' } }, ['city']),
  toolDefinition('get_earth_fact', 'Get an Earth fact from the crew vault. Use for Earth trivia or inspiration.', {}),
  toolDefinition('propose_remember', 'Prepare a memory to save in David Memory in this browser. This does NOT save; approval is required.', {
    memory: { type: 'string' }
  }, ['memory'])
];

function clean(value, max) {
  return typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, max || 500) : '';
}
function cleanMultiline(value, max) {
  return typeof value === 'string' ? value.replace(/\r\n/g, '\n').trim().slice(0, max || 1000) : '';
}
function result(tool, summary, data, extra) {
  return Object.assign({ ok: true, tool, label: TOOL_META[tool].label, summary, data: data || {} }, extra || {});
}
function failure(tool, summary, code) {
  return { ok: false, tool, label: TOOL_META[tool] ? TOOL_META[tool].label : tool, summary, code: code || 'tool_failed', data: {} };
}

let socialEnsured = false;
async function ensureSocial(db) {
  if (!db || socialEnsured) return;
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
  socialEnsured = true;
}

function easternNow() {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York', dateStyle: 'full', timeStyle: 'long'
  }).format(new Date());
}

async function getSiteStatus() {
  const db = L.getPool();
  const data = {
    site: 'I\'m From Earth',
    home: 'https://imfrom.dev',
    pagesIndexed: SITE_PAGES.length,
    easternTime: easternNow(),
    database: db ? 'connected route available' : 'not configured'
  };
  if (db) {
    await ensureSocial(db);
    const counts = await db.query(`SELECT
      (SELECT COUNT(*) FROM users WHERE is_active = TRUE) AS earthlings,
      (SELECT COUNT(*) FROM posts WHERE visibility = 'public') AS public_posts,
      (SELECT MAX(created_at) FROM posts WHERE visibility = 'public') AS latest_post_at`);
    data.registeredEarthlings = Number(counts.rows[0].earthlings);
    data.publicEarthfeedPosts = Number(counts.rows[0].public_posts);
    data.latestEarthfeedPostAt = counts.rows[0].latest_post_at || null;
  }
  return result('get_site_status',
    'Site status checked: ' + (data.registeredEarthlings == null ? 'database count unavailable' : data.registeredEarthlings + ' registered Earthling(s)') + ', ' + data.pagesIndexed + ' pages indexed.',
    data);
}

function searchSite(args) {
  const query = clean(args.query, 200).toLowerCase();
  if (!query) return failure('search_site', 'Give David something to search for.', 'missing_query');
  const terms = query.split(/[^a-z0-9]+/).filter((term) => term.length > 2);
  const matches = SITE_PAGES.map((page) => {
    const haystack = (page.title + ' ' + page.description + ' ' + page.keywords + ' ' + page.path).toLowerCase();
    let score = haystack.includes(query) ? 8 : 0;
    terms.forEach((term) => { if (haystack.includes(term)) score += 2; });
    return { page, score };
  }).filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 6)
    .map((item) => item.page);
  return result('search_site',
    matches.length ? 'Found ' + matches.length + ' matching site page(s): ' + matches.map((p) => p.title).join(', ') + '.' : 'No matching site page found.',
    { query, matches });
}

async function getProfile(args) {
  const username = clean(args.username, 32);
  if (!L.USERNAME_RE.test(username)) return failure('get_earthling_profile', 'That username is not valid.', 'invalid_username');
  const db = L.getPool();
  if (!db) return failure('get_earthling_profile', 'The Earthling database is not configured.', 'database_unavailable');
  await ensureSocial(db);
  const { rows } = await db.query(
    `SELECT u.username, u.first_name, u.last_name, u.created_at,
            p.display_name, p.bio, p.city, p.home_region, p.country, p.sky_status,
            (SELECT COUNT(*) FROM users u2 WHERE u2.id <= u.id) AS earthling_no
       FROM users u LEFT JOIN profiles p ON p.user_id = u.id
      WHERE lower(u.username) = lower($1) AND u.is_active = TRUE LIMIT 1`, [username]);
  if (!rows.length) return failure('get_earthling_profile', 'Earthling @' + username + ' was not found.', 'profile_not_found');
  const r = rows[0];
  const profile = {
    username: r.username,
    displayName: r.display_name || [r.first_name, r.last_name].filter(Boolean).join(' ') || r.username,
    earthlingNo: Number(r.earthling_no),
    joined: r.created_at,
    bio: r.bio || '',
    city: r.city || '',
    homeRegion: r.home_region || '',
    country: r.country || '',
    skyStatus: r.sky_status || '',
    cosmicAddress: r.city && r.home_region && r.country
      ? [r.city, r.home_region, r.country, 'Earth', 'Sol', 'Milkyway Galaxy'].join(', ') : '',
    url: 'https://imfrom.dev/' + encodeURIComponent(r.username)
  };
  return result('get_earthling_profile', 'Read public profile for @' + profile.username + ', Earthling #' + profile.earthlingNo + '.', { profile });
}

async function getLatestEarthfeed(args) {
  const limit = Math.min(10, Math.max(1, parseInt(args.limit, 10) || 5));
  const db = L.getPool();
  if (!db) return failure('get_latest_earthfeed', 'The Earthfeed database is not configured.', 'database_unavailable');
  await ensureSocial(db);
  const { rows } = await db.query(
    `SELECT p.id, p.body, p.location, p.created_at, u.username, u.first_name, u.last_name
       FROM posts p JOIN users u ON u.id = p.author_id
      WHERE p.visibility = 'public' AND u.is_active = TRUE
      ORDER BY p.created_at DESC LIMIT $1`, [limit]);
  const posts = rows.map((r) => ({
    id: Number(r.id), body: r.body, location: r.location || '', createdAt: r.created_at,
    username: r.username,
    displayName: [r.first_name, r.last_name].filter(Boolean).join(' ') || r.username
  }));
  return result('get_latest_earthfeed', 'Read ' + posts.length + ' latest public Earthfeed post(s).', { posts });
}

function buildCosmicAddress(args) {
  const parts = {
    city: clean(args.city, 80), region: clean(args.region, 80), country: clean(args.country, 80),
    planet: clean(args.planet, 80) || 'Earth', star: clean(args.star, 80) || 'Sol',
    galaxy: clean(args.galaxy, 100) || 'Milkyway Galaxy'
  };
  if (!parts.city || !parts.region || !parts.country) return failure('build_cosmic_address', 'City, region, and country are required.', 'missing_address_parts');
  const cosmicAddress = [parts.city, parts.region, parts.country, parts.planet, parts.star, parts.galaxy].join(', ');
  return result('build_cosmic_address', 'Cosmic address built: ' + cosmicAddress + '.', { parts, cosmicAddress });
}

function calculate(args) {
  const expression = clean(args.expression, 200)
    .replace(/[?=]+$/g, '').replace(/,/g, '')
    .replace(/×/g, '*').replace(/÷/g, '/').replace(/\^/g, '**');
  if (!expression || !/^[0-9+\-*/().\s%*]+$/.test(expression)) {
    return failure('calculate', 'That is not a safe arithmetic expression.', 'invalid_expression');
  }
  const tokens = expression.match(/\d+(?:\.\d+)?|\*\*|[+\-*/()%]/g);
  if (!tokens || tokens.join('') !== expression.replace(/\s/g, '')) {
    return failure('calculate', 'That is not a safe arithmetic expression.', 'invalid_expression');
  }
  let position = 0;
  const peek = () => tokens[position];
  const take = (expected) => peek() === expected ? (position += 1, true) : false;
  function parseExpression() {
    let value = parseTerm();
    while (peek() === '+' || peek() === '-') {
      const op = tokens[position++]; const right = parseTerm();
      value = op === '+' ? value + right : value - right;
    }
    return value;
  }
  function parseTerm() {
    let value = parsePower();
    while (peek() === '*' || peek() === '/') {
      const op = tokens[position++]; const right = parsePower();
      if (op === '/' && right === 0) throw new Error('Division by zero');
      value = op === '*' ? value * right : value / right;
    }
    return value;
  }
  function parsePower() {
    const value = parseUnary();
    return take('**') ? Math.pow(value, parsePower()) : value;
  }
  function parseUnary() {
    if (take('+')) return parseUnary();
    if (take('-')) return -parseUnary();
    return parsePercent();
  }
  function parsePercent() {
    let value = parsePrimary();
    while (take('%')) value /= 100;
    return value;
  }
  function parsePrimary() {
    if (take('(')) {
      const value = parseExpression();
      if (!take(')')) throw new Error('Missing closing parenthesis');
      return value;
    }
    const value = Number(tokens[position++]);
    if (!Number.isFinite(value)) throw new Error('Expected a number');
    return value;
  }
  try {
    const raw = parseExpression();
    if (position !== tokens.length || !Number.isFinite(raw)) throw new Error('Invalid expression');
    const value = Math.round(raw * 10000000000) / 10000000000;
    return result('calculate', expression + ' = ' + value + '.', { expression, value });
  } catch (_) {
    return failure('calculate', 'David could not calculate that expression.', 'calculation_failed');
  }
}

function getCurrentTime(args) {
  const timezone = clean(args.timezone, 80) || 'America/New_York';
  try {
    const now = new Date();
    const formatted = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone, dateStyle: 'full', timeStyle: 'long'
    }).format(now);
    return result('get_current_time', 'Current time in ' + timezone + ': ' + formatted + '.', {
      timezone, formatted, iso: now.toISOString()
    });
  } catch (_) {
    return failure('get_current_time', 'That timezone was not recognized.', 'invalid_timezone');
  }
}

async function fetchWithTimeout(url, options, timeoutMs) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs || 12000);
  try {
    return await fetch(url, Object.assign({}, options || {}, { signal: controller.signal }));
  } finally {
    clearTimeout(timeout);
  }
}

function stripHtml(html) {
  return String(html || '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ').replace(/&amp;/gi, '&').replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>').replace(/&quot;/gi, '"').replace(/&#39;|&apos;/gi, "'")
    .replace(/\s+/g, ' ').trim();
}

async function searchWikipedia(args) {
  const query = clean(args.query, 200);
  if (!query) return failure('search_wikipedia', 'Give David a Wikipedia search.', 'missing_query');
  const url = 'https://en.wikipedia.org/w/api.php?action=query&list=search&format=json&srlimit=5&srsearch=' + encodeURIComponent(query);
  const response = await fetchWithTimeout(url, { headers: { 'User-Agent': 'ImFromEarth David Agent (https://imfrom.dev/david)' } });
  if (!response.ok) return failure('search_wikipedia', 'Wikipedia did not answer cleanly.', 'wikipedia_unavailable');
  const data = await response.json();
  const results = ((data.query && data.query.search) || []).map((item) => ({
    title: item.title,
    snippet: stripHtml(item.snippet).slice(0, 500),
    url: 'https://en.wikipedia.org/wiki/' + encodeURIComponent(item.title.replace(/ /g, '_'))
  }));
  return result('search_wikipedia',
    results.length ? 'Wikipedia returned ' + results.length + ' result(s), led by “' + results[0].title + '.”' : 'Wikipedia found no results.',
    { query, results });
}

function isPrivateIp(address) {
  if (net.isIPv4(address)) {
    const p = address.split('.').map(Number);
    return p[0] === 10 || p[0] === 127 || p[0] === 0 ||
      (p[0] === 169 && p[1] === 254) ||
      (p[0] === 172 && p[1] >= 16 && p[1] <= 31) ||
      (p[0] === 192 && p[1] === 168) ||
      (p[0] === 100 && p[1] >= 64 && p[1] <= 127) ||
      p[0] >= 224;
  }
  if (net.isIPv6(address)) {
    const a = address.toLowerCase();
    return a === '::1' || a === '::' || a.startsWith('fe80:') || a.startsWith('fc') || a.startsWith('fd') || a.startsWith('ff');
  }
  return true;
}

async function validatePublicUrl(value) {
  let url;
  try { url = new URL(clean(value, 1000)); } catch (_) { throw new Error('invalid_url'); }
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) throw new Error('invalid_url');
  if (url.port && !((url.protocol === 'http:' && url.port === '80') || (url.protocol === 'https:' && url.port === '443'))) {
    throw new Error('blocked_port');
  }
  const host = url.hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (host === 'localhost' || host.endsWith('.local') || host.endsWith('.internal') || host.endsWith('.lan')) {
    throw new Error('private_host');
  }
  if (net.isIP(host)) {
    if (isPrivateIp(host)) throw new Error('private_host');
  } else {
    const records = await dns.lookup(host, { all: true, verbatim: true });
    if (!records.length || records.some((record) => isPrivateIp(record.address))) throw new Error('private_host');
  }
  return url;
}

async function readPublicPage(args) {
  let url;
  try {
    url = await validatePublicUrl(args.url);
  } catch (_) {
    return failure('read_public_page', 'That URL is not a public page David may read.', 'blocked_url');
  }
  for (let redirect = 0; redirect <= 3; redirect += 1) {
    const response = await fetchWithTimeout(url.toString(), {
      redirect: 'manual',
      headers: {
        'User-Agent': 'ImFromEarth David Agent (https://imfrom.dev/david)',
        Accept: 'text/html,application/xhtml+xml,text/plain,application/json;q=0.8'
      }
    }, 15000);
    if ([301, 302, 303, 307, 308].includes(response.status)) {
      const location = response.headers.get('location');
      if (!location || redirect === 3) return failure('read_public_page', 'That page redirected too many times.', 'too_many_redirects');
      try { url = await validatePublicUrl(new URL(location, url).toString()); }
      catch (_) { return failure('read_public_page', 'That page redirected to a blocked address.', 'blocked_redirect'); }
      continue;
    }
    if (!response.ok) return failure('read_public_page', 'That page returned HTTP ' + response.status + '.', 'page_unavailable');
    const contentType = response.headers.get('content-type') || '';
    if (!/(text\/html|text\/plain|application\/xhtml\+xml|application\/json)/i.test(contentType)) {
      return failure('read_public_page', 'That page is not readable text.', 'unsupported_content');
    }
    const reader = response.body && response.body.getReader ? response.body.getReader() : null;
    let bytes = 0;
    const chunks = [];
    if (reader) {
      while (true) {
        const part = await reader.read();
        if (part.done) break;
        bytes += part.value.length;
        if (bytes > 300000) { await reader.cancel(); break; }
        chunks.push(Buffer.from(part.value));
      }
    } else {
      chunks.push(Buffer.from(await response.text()));
    }
    const raw = Buffer.concat(chunks).toString('utf8');
    const titleMatch = raw.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const title = titleMatch ? stripHtml(titleMatch[1]).slice(0, 200) : url.hostname;
    const text = stripHtml(raw).slice(0, 6000);
    return result('read_public_page', 'Read public page “' + title + '.”', {
      url: url.toString(), title, excerpt: text, truncated: bytes > 300000
    });
  }
  return failure('read_public_page', 'That page could not be read.', 'page_unavailable');
}

function approvalResult(tool, args, title, description, actionType) {
  const meta = TOOL_META[tool];
  return result(tool, 'Prepared for approval: ' + title + '. Nothing has happened yet.', {}, {
    approvalRequired: true,
    action: {
      tool,
      args,
      title,
      description,
      actionType: actionType || 'server',
      requiresSignIn: meta.signIn
    }
  });
}

async function currentSignedInUser(req) {
  const db = L.getPool();
  if (!db) return { db: null, user: null };
  await ensureSocial(db);
  return { db, user: req ? await L.currentUser(req, db) : null };
}

async function proposeOrPost(args, context) {
  const body = cleanMultiline(args.body, 1000);
  const location = clean(args.location, 160);
  if (!body) return failure('propose_earthfeed_post', 'The Earthfeed post is empty.', 'missing_post_body');
  const cleanArgs = { body, location };
  if (!context.approved) {
    return approvalResult('propose_earthfeed_post', cleanArgs, 'Post to Earthfeed',
      'Publish this exact post' + (location ? ' with location “' + location + '”' : '') + ': “' + body + '”');
  }
  const { db, user } = await currentSignedInUser(context.req);
  if (!db) return failure('propose_earthfeed_post', 'The Earthfeed database is not configured.', 'database_unavailable');
  if (!user) return failure('propose_earthfeed_post', 'Sign in to I\'m From Earth before approving this post.', 'sign_in_required');
  const inserted = await db.query(
    `INSERT INTO posts (author_id, body, location) VALUES ($1, $2, $3)
     RETURNING id, body, location, created_at`, [user.id, body, location || null]);
  const id = Number(inserted.rows[0].id);
  const verified = await db.query('SELECT id FROM posts WHERE id = $1 AND author_id = $2', [id, user.id]);
  if (!verified.rows.length) return failure('propose_earthfeed_post', 'The post could not be verified after publishing.', 'verification_failed');
  return result('propose_earthfeed_post', 'Posted to Earthfeed as @' + user.username + ' and verified post #' + id + '.', {
    post: { id, body, location, username: user.username, createdAt: inserted.rows[0].created_at },
    url: 'https://imfrom.dev/earthfeed'
  });
}

async function proposeOrDeletePost(args, context) {
  const postId = parseInt(args.post_id, 10);
  if (!Number.isInteger(postId) || postId <= 0) return failure('propose_delete_earthfeed_post', 'A valid post ID is required.', 'invalid_post_id');
  const cleanArgs = { post_id: postId };
  if (!context.approved) {
    return approvalResult('propose_delete_earthfeed_post', cleanArgs, 'Delete Earthfeed post #' + postId,
      'Permanently delete your own Earthfeed post #' + postId + '.');
  }
  const { db, user } = await currentSignedInUser(context.req);
  if (!db) return failure('propose_delete_earthfeed_post', 'The Earthfeed database is not configured.', 'database_unavailable');
  if (!user) return failure('propose_delete_earthfeed_post', 'Sign in before approving this deletion.', 'sign_in_required');
  const deleted = await db.query('DELETE FROM posts WHERE id = $1 AND author_id = $2', [postId, user.id]);
  if (!deleted.rowCount) return failure('propose_delete_earthfeed_post', 'That post was not found or is not yours.', 'post_not_found');
  return result('propose_delete_earthfeed_post', 'Deleted your Earthfeed post #' + postId + ' and verified the delete.', {
    postId, url: 'https://imfrom.dev/earthfeed'
  });
}

async function proposeOrUpdateProfile(args, context) {
  const fields = {
    display_name: 80, bio: 500, city: 80, home_region: 80, country: 80, sky_status: 160
  };
  const cleanArgs = {};
  Object.keys(fields).forEach((field) => {
    if (Object.prototype.hasOwnProperty.call(args, field)) cleanArgs[field] = clean(args[field], fields[field]);
  });
  if (!Object.keys(cleanArgs).length) return failure('propose_profile_update', 'No profile fields were supplied.', 'missing_profile_fields');
  if (!context.approved) {
    const description = Object.entries(cleanArgs)
      .map(([field, value]) => field.replace(/_/g, ' ') + ': “' + (value || '(clear)') + '”').join('; ');
    return approvalResult('propose_profile_update', cleanArgs, 'Update my public profile', 'Save these exact profile fields: ' + description + '.');
  }
  const { db, user } = await currentSignedInUser(context.req);
  if (!db) return failure('propose_profile_update', 'The profile database is not configured.', 'database_unavailable');
  if (!user) return failure('propose_profile_update', 'Sign in before approving this profile update.', 'sign_in_required');
  await db.query('INSERT INTO profiles (user_id) VALUES ($1) ON CONFLICT (user_id) DO NOTHING', [user.id]);
  const entries = Object.entries(cleanArgs);
  const assignments = entries.map(([field], index) => field + ' = $' + (index + 2));
  const values = [user.id].concat(entries.map(([, value]) => value || null));
  const updated = await db.query(
    'UPDATE profiles SET ' + assignments.join(', ') + ', updated_at = NOW() WHERE user_id = $1 ' +
    'RETURNING display_name, bio, city, home_region, country, sky_status, updated_at', values);
  const r = updated.rows[0];
  return result('propose_profile_update', 'Updated and verified @' + user.username + '\'s public profile.', {
    profile: {
      username: user.username, displayName: r.display_name || '', bio: r.bio || '',
      city: r.city || '', homeRegion: r.home_region || '', country: r.country || '',
      skyStatus: r.sky_status || '', updatedAt: r.updated_at
    },
    url: 'https://imfrom.dev/' + encodeURIComponent(user.username)
  });
}

function proposeNavigation(args) {
  const path = clean(args.path, 200);
  const page = SITE_PAGES.find((item) => item.path === path) ||
    (/^\/[A-Za-z0-9_.-]{3,32}$/.test(path) ? { path, title: 'Earthling profile' } : null);
  if (!page) return failure('propose_navigation', 'That is not an approved I\'m From Earth page path.', 'invalid_path');
  const label = clean(args.label, 80) || ('Open ' + page.title);
  return approvalResult('propose_navigation', { path, label }, label,
    'Open https://imfrom.dev' + path + ' in this tab.', 'client');
}

async function getWeather(args) {
  const city = clean(args.city, 80) || 'Bethlehem';
  try {
    const g = await fetchWithTimeout('https://geocoding-api.open-meteo.com/v1/search?name=' + encodeURIComponent(city) + '&count=5', {}, 6000);
    const gj = await g.json(); const results = gj.results || []; const place = results.find(r => r.country_code === 'US') || results[0];
    if (!place) return failure('get_weather', 'City not found: ' + city, 'not_found');
    const w = await fetchWithTimeout('https://api.open-meteo.com/v1/forecast?latitude=' + place.latitude + '&longitude=' + place.longitude + '&current=temperature_2m,weather_code,wind_speed_10m&temperature_unit=fahrenheit&wind_speed_unit=mph', {}, 6000);
    const wj = await w.json(); const c = wj.current || {};
    return result('get_weather', place.name + ': ' + c.temperature_2m + '°F, wind ' + c.wind_speed_10m + ' mph', { city: place.name, country: place.country, tempF: c.temperature_2m, windMph: c.wind_speed_10m, weatherCode: c.weather_code, time: c.time });
  } catch (e) { return failure('get_weather', 'Weather check failed.', 'fetch_failed'); }
}
function getEarthFact() {
  const facts = [
    'Earth is the only known planet with liquid-water oceans on its surface.',
    'The Overview Effect: seeing Earth from space shifts astronauts toward unity.',
    'Earth orbits Sol at about 67,000 mph — we are all travelling together.',
    'The Pale Blue Dot: every human ever lived on a mote of dust in a sunbeam.',
    'Earth\'s axis tilts 23.5 degrees, giving us the seasons.',
    'About 71% of Earth\'s surface is covered by water.',
    'The Moon drifts about 1.5 inches farther from Earth each year.',
    'Earth is in the Goldilocks zone — just right for liquid water and life.'
  ];
  const fact = facts[Math.floor(Math.random() * facts.length)];
  return result('get_earth_fact', fact, { fact });
}
function proposeRemember(args) {
  const memory = clean(args.memory, 300);
  if (!memory) return failure('propose_remember', 'The memory is empty.', 'missing_memory');
  return approvalResult('propose_remember', { memory }, 'Remember in this browser',
    'Save this exact David Memory on this device: “' + memory + '”', 'client');
}

async function executeTool(name, rawArgs, context) {
  const args = rawArgs && typeof rawArgs === 'object' && !Array.isArray(rawArgs) ? rawArgs : {};
  const ctx = context || {};
  if (!TOOL_META[name]) return failure(name || 'unknown', 'David does not have that tool.', 'unknown_tool');
  try {
    switch (name) {
      case 'get_site_status': return await getSiteStatus();
      case 'search_site': return searchSite(args);
      case 'get_earthling_profile': return await getProfile(args);
      case 'get_latest_earthfeed': return await getLatestEarthfeed(args);
      case 'build_cosmic_address': return buildCosmicAddress(args);
      case 'calculate': return calculate(args);
      case 'get_current_time': return getCurrentTime(args);
      case 'search_wikipedia': return await searchWikipedia(args);
      case 'read_public_page': return await readPublicPage(args);
      case 'propose_earthfeed_post': return await proposeOrPost(args, ctx);
      case 'propose_delete_earthfeed_post': return await proposeOrDeletePost(args, ctx);
      case 'propose_profile_update': return await proposeOrUpdateProfile(args, ctx);
      case 'propose_navigation': return proposeNavigation(args);
      case 'get_weather': return await getWeather(args);
      case 'get_earth_fact': return getEarthFact();
      case 'propose_remember': return proposeRemember(args);
      default: return failure(name, 'David does not have that tool.', 'unknown_tool');
    }
  } catch (error) {
    console.error('David tool failed', name, error && error.name ? error.name : 'unknown');
    return failure(name, 'That tool could not finish. David did not pretend it worked.', 'tool_unavailable');
  }
}

function publicToolList() {
  return Object.entries(TOOL_META).map(([name, meta]) => ({
    name, label: meta.label, description: meta.description,
    requiresApproval: meta.approval, requiresSignIn: meta.signIn
  }));
}

module.exports = {
  SITE_PAGES,
  TOOL_META,
  TOOL_DEFINITIONS,
  executeTool,
  publicToolList,
  ensureSocial,
  _test: { searchSite, buildCosmicAddress, calculate, getCurrentTime, isPrivateIp }
};
