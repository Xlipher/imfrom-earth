'use strict';

const L = require('./_lib');
const Tools = require('./_david-tools');

const COUNCIL = [
  {
    slug: 'data-driven-david', name: 'Data Driven David', face: ':■:', role: 'World Class AI — For Free', path: '/data-driven-david',
    instruction: 'Speak first with facts. Use the tool facts, exact names, counts, dates, and uncertainty. Separate known facts from guesses.',
    fallback: 'Facts first: check the tool results, exact names, counts, and dates before the council decides.'
  },
  {
    slug: 'demon-david', name: 'Demon David', face: '>:■:<', role: 'The Challenger', path: '/demon-david',
    instruction: 'Challenge the mission. Name the weakest assumption, hidden cost, security or privacy risk, and proof required. Sharp, never abusive.',
    fallback: 'Prove it. Name the weakest assumption, the hidden cost, and what evidence would make this safe to ship.'
  },
  {
    slug: 'demolition-david', name: 'Demolition David', face: ':■:💥', role: 'The Breaker-Builder', path: '/demolition-david',
    instruction: 'Say what to knock down, what to save, and the smallest stronger rebuild. Concrete structure over decoration.',
    fallback: 'Knock down the clutter, save what works, and rebuild the smallest real version first.'
  },
  {
    slug: 'dumb-david', name: 'Dumb David', face: ':-?', role: 'The Simple One', path: '/dumb-david',
    instruction: 'Translate the council thinking into plain words and one clear example. Ask the simple human question. Never talk down.',
    fallback: 'Simple version: make the smallest true thing, explain it in plain words, and give Earthlings one next step.'
  },
  {
    slug: 'david-does', name: 'David Does', face: ':■:🔧', role: 'Worker AI', path: '/david-does',
    instruction: 'Turn the idea into work: build order, owner, checks, ship step, and live verification. Be honest about actions this page cannot do itself.',
    fallback: 'Build order: smallest version, test the main path, ship free, open it live, verify, report back.'
  },
  {
    slug: 'david', name: 'David', face: ':-:', role: 'The Original AI', path: '/david',
    instruction: 'Speak last as council leader. Give the verdict, the chosen next action, what not to do yet, and how success will be verified. Resolve disagreements instead of repeating everyone.',
    fallback: 'Verdict: start small, keep it free, prove it live, and let the Designer make the final call.'
  }
];

const rateBuckets = new Map();

function clean(value, max) {
  return typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, max || 500) : '';
}
function sleep(ms) { return new Promise((resolve) => setTimeout(resolve, ms)); }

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
  const recent = (rateBuckets.get(ip) || []).filter((time) => now - time < 24 * 60 * 60 * 1000);
  const lastTen = recent.filter((time) => now - time < 10 * 60 * 1000);
  if (lastTen.length >= 6 || recent.length >= 40) {
    rateBuckets.set(ip, recent);
    return false;
  }
  recent.push(now);
  rateBuckets.set(ip, recent);
  return true;
}

function sanitizeRequest(body) {
  const mission = clean(body && body.mission, 3000);
  const history = Array.isArray(body && body.history)
    ? body.history.slice(-4).map((item) => ({
        mission: clean(item && item.mission, 500),
        decision: clean(item && item.decision, 800)
      })).filter((item) => item.mission)
    : [];
  return { mission, history };
}

function selectedPrefetchTools(mission) {
  const text = mission.toLowerCase();
  const selected = [
    { tool: 'get_site_status', args: {} },
    { tool: 'search_site', args: { query: mission.slice(0, 200) } }
  ];
  if (/\b(feed|post|latest|earthfeed|announce)\b/.test(text)) {
    selected.push({ tool: 'get_latest_earthfeed', args: { limit: 3 } });
  }
  const username = mission.match(/@([A-Za-z0-9_.-]{3,32})/) ||
    mission.match(/\b(DavidLeeMoyerJr)\b/i);
  if (username) selected.push({ tool: 'get_earthling_profile', args: { username: username[1] } });
  const expression = mission.match(/(?:calculate|compute|what is)\s+([0-9][0-9+\-*/().%\s^]*)/i);
  if (expression) selected.push({ tool: 'calculate', args: { expression: expression[1].trim() } });
  const url = mission.match(/https?:\/\/[^\s)]+/i);
  if (url) selected.push({ tool: 'read_public_page', args: { url: url[0] } });
  else if (/\b(research|look up|wikipedia|overview effect|history of|what is|who is)\b/.test(text)) {
    selected.push({ tool: 'search_wikipedia', args: { query: mission.slice(0, 160) } });
  }
  return selected.slice(0, 5);
}

async function prefetchToolFacts(mission, req) {
  const results = [];
  for (const item of selectedPrefetchTools(mission)) {
    results.push(await Tools.executeTool(item.tool, item.args, { req, approved: false }));
  }
  return results;
}

function compactToolFacts(results) {
  return results.map((item) => {
    const data = Object.assign({}, item.data || {});
    if (data.excerpt) data.excerpt = String(data.excerpt).slice(0, 1200);
    if (Array.isArray(data.posts)) {
      data.posts = data.posts.map((post) => Object.assign({}, post, { body: String(post.body || '').slice(0, 300) }));
    }
    if (Array.isArray(data.results)) {
      data.results = data.results.slice(0, 3).map((entry) => Object.assign({}, entry, {
        snippet: String(entry.snippet || '').slice(0, 300)
      }));
    }
    return { tool: item.tool, ok: item.ok, summary: item.summary, data };
  });
}

async function callGroq(member, mission, history, toolFacts, previous) {
  const key = process.env.GROQ_API_KEY || '';
  if (!key) return null;
  const model = clean(process.env.DAVID_COUNCIL_MODEL, 120) || 'openai/gpt-oss-20b';
  const system = [
    'You are ' + member.name + ' ' + member.face + ', ' + member.role + ', in the Six Davids Council of David\'s Designs.',
    member.instruction,
    'Designer David Lee Moyer Jr created the crew. Mission: I\'m From Earth — free design for the free people of Earth.',
    'Use tool facts instead of guessing. Never claim an action happened unless a tool result proves it. Posts, deletions, profile changes, navigation, and memories require user approval.',
    member.slug === 'david'
      ? 'Answer in under 180 words with a clear verdict and next action.'
      : 'Answer in under 110 words. React to earlier council members when useful; do not repeat them.'
  ].join(' ');
  const user = [
    history.length ? 'Previous council context: ' + history.map((item) => item.mission + ' => ' + item.decision).join(' | ') : '',
    'Mission before the council: ' + mission,
    'Tool facts: ' + JSON.stringify(toolFacts).slice(0, 6000),
    previous.length ? 'Council so far:\n' + previous.map((item) => item.name + ': ' + item.text).join('\n') : 'You speak first.',
    'Give only your council contribution, in character.'
  ].filter(Boolean).join('\n\n');

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 35000);
    try {
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: 'Bearer ' + key,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: 'system', content: system },
            { role: 'user', content: user }
          ],
          temperature: 0.7,
          reasoning_effort: 'low',
          max_tokens: member.slug === 'david' ? 1100 : 900
        }),
        signal: controller.signal
      });
      const data = await response.json().catch(() => null);
      if (response.status === 429 && attempt === 0) {
        await sleep(5000);
        continue;
      }
      if (!response.ok) { console.error('Council Groq error', response.status, member.slug); return null; }
      const answer = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
      return typeof answer === 'string' && answer.trim()
        ? { text: answer.trim().slice(0, 3000), model }
        : null;
    } catch (_) {
      return null;
    } finally {
      clearTimeout(timeout);
    }
  }
  return null;
}

function proposedActions(mission, decision, toolResults) {
  const actions = [];
  const search = toolResults.find((item) => item.tool === 'search_site' && item.ok);
  const match = search && search.data && Array.isArray(search.data.matches)
    ? search.data.matches.find((page) => page.path !== '/council')
    : null;
  if (match) {
    actions.push({
      tool: 'propose_navigation',
      args: { path: match.path, label: 'Open ' + match.title },
      title: 'Open ' + match.title,
      description: 'Open https://imfrom.dev' + match.path + ' in this tab.',
      actionType: 'client',
      requiresSignIn: false
    });
  }
  const memory = clean('Council mission: ' + mission + ' Decision: ' + decision, 300);
  actions.push({
    tool: 'propose_remember',
    args: { memory },
    title: 'Remember council decision',
    description: 'Save this exact David Memory on this device: “' + memory + '”',
    actionType: 'client',
    requiresSignIn: false
  });
  const post = clean('Six Davids Council decision: ' + decision, 700);
  actions.push({
    tool: 'propose_earthfeed_post',
    args: { body: post, location: 'Bethlehem, PA, USA, Earth, Sol, Milkyway Galaxy' },
    title: 'Post council decision to Earthfeed',
    description: 'Publish this exact post with location “Bethlehem, PA, USA, Earth, Sol, Milkyway Galaxy”: “' + post + '”',
    actionType: 'server',
    requiresSignIn: true
  });
  return actions;
}

async function handler(req, res) {
  if (!L.methodGuard(req, res, ['GET', 'POST'])) return;
  const model = clean(process.env.DAVID_COUNCIL_MODEL, 120) || 'openai/gpt-oss-20b';
  if (req.method === 'GET') {
    L.send(res, 200, {
      online: true,
      provider: process.env.GROQ_API_KEY ? 'Groq' : null,
      model: process.env.GROQ_API_KEY ? model : null,
      agents: COUNCIL.map(({ slug, name, face, role, path }) => ({ slug, name, face, role, path })),
      tools: Tools.publicToolList()
    });
    return;
  }
  if (!allowedOrigin(req)) {
    L.send(res, 403, { error: 'The council only answers from the I\'m From Earth site.', code: 'origin_not_allowed' });
    return;
  }
  if (!checkRateLimit(req)) {
    L.send(res, 429, { error: 'The council needs a short breather. Try again in a few minutes.', code: 'site_rate_limited' });
    return;
  }
  let body;
  try {
    body = await L.readBody(req);
  } catch (_) {
    L.send(res, 413, { error: 'Council mission is too large.', code: 'body_too_large' });
    return;
  }
  const input = sanitizeRequest(body);
  if (!input.mission) {
    L.send(res, 400, { error: 'Give the council a mission first.', code: 'missing_mission' });
    return;
  }

  const toolResults = await prefetchToolFacts(input.mission, req);
  const toolFacts = compactToolFacts(toolResults);
  const contributions = [];
  let usedGroq = false;
  for (const member of COUNCIL) {
    const answer = await callGroq(member, input.mission, input.history, toolFacts, contributions);
    if (answer) usedGroq = true;
    contributions.push({
      slug: member.slug,
      name: member.name,
      face: member.face,
      role: member.role,
      path: member.path,
      text: answer ? answer.text : member.fallback,
      source: answer ? 'Groq · ' + answer.model : 'Free Core fallback'
    });
    await sleep(650);
  }
  const decision = contributions[contributions.length - 1].text;
  L.send(res, 200, {
    mission: input.mission,
    provider: usedGroq ? 'Groq' : 'Free Core',
    model: usedGroq ? model : null,
    source: usedGroq ? 'Six Davids Council · Groq + website tools' : 'Six Davids Council · Free Core + website tools',
    contributions,
    decision,
    toolCalls: toolResults.map((item) => ({
      tool: item.tool, label: item.label, ok: item.ok, summary: item.summary,
      approvalRequired: Boolean(item.approvalRequired)
    })),
    pendingActions: proposedActions(input.mission, decision, toolResults)
  });
}

handler.config = { maxDuration: 60 };
handler._test = { COUNCIL, sanitizeRequest, selectedPrefetchTools, proposedActions };
module.exports = handler;
