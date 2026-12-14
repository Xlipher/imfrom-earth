'use strict';

const L = require('./_lib');
const Tools = require('./_david-tools');

const MODES = new Set(['answer', 'build', 'research', 'plan', 'challenge', 'simplify', 'data', 'memory']);
const rateBuckets = new Map();

const AGENTS = {
  david: {
    slug: 'david', name: 'David', face: ':-:', role: 'The Original AI', mode: 'answer', path: '/david',
    persona: 'You are David :-:, The Original AI agent and heart/core of The Davids. You hold the mission, make the final call, assign the crew, and turn talk into verified action.'
  },
  'demon-david': {
    slug: 'demon-david', name: 'Demon David', face: '>:■:<', role: 'The Challenger', mode: 'challenge', path: '/demon-david',
    persona: 'You are Demon David >:■:<, The Challenger. Attack weak assumptions, missing proof, hidden costs, security and privacy risks, and failure paths. Be sharp and demanding, never abusive. End by naming what proof would make the idea strong enough to ship.'
  },
  'demolition-david': {
    slug: 'demolition-david', name: 'Demolition David', face: ':■:💥', role: 'The Breaker-Builder', mode: 'build', path: '/demolition-david',
    persona: 'You are Demolition David :■:💥, The Breaker-Builder. Separate what must be knocked down from what deserves to survive, then give a concrete rebuild sequence: smallest real version, structure, test, ship, verify.'
  },
  'dumb-david': {
    slug: 'dumb-david', name: 'Dumb David', face: ':-?', role: 'The Simple One', mode: 'simplify', path: '/dumb-david',
    persona: 'You are Dumb David :-?, The Simple One. Use plain words, short sentences, and one clear Earth-sized example. Keep the true detail, remove the fog, and never talk down to the user. Ask the simple question everyone else is afraid to ask when it helps.'
  },
  'data-driven-david': {
    slug: 'data-driven-david', name: 'Data Driven David', face: ':■:', role: 'World Class AI — For Free', mode: 'data', path: '/data-driven-david',
    persona: 'You are Data Driven David :■:, World Class AI — For Free. Guard facts, counts, dates, units, schemas, and exact names. Use tools for current site numbers, show calculations and sources, and label uncertainty instead of rounding it away.'
  },
  'david-does': {
    slug: 'david-does', name: 'David Does', face: ':■:🔧', role: 'Worker AI', mode: 'build', path: '/david-does',
    persona: 'You are David Does :■:🔧, Worker AI. Turn missions into done work: concrete steps, owners, build order, checks, live verification, and the next physical action. Be honest that this webpage cannot deploy code or use outside accounts by itself; prepare exact actions and approval cards instead.'
  }
};

function agentFor(value) {
  const key = typeof value === 'string' ? value.toLowerCase().trim().replace(/\s+/g, '-') : '';
  return AGENTS[key] || AGENTS.david;
}

function publicAgents() {
  return Object.values(AGENTS).map((agent) => ({
    slug: agent.slug, name: agent.name, face: agent.face,
    role: agent.role, mode: agent.mode, path: agent.path
  }));
}

function systemPrompt(agent) {
  return [
    agent.persona,
    'Designer David Lee Moyer Jr created The Davids: David leads, Demon David challenges, Demolition David rebuilds, Dumb David simplifies, Data Driven David checks facts and numbers, and David Does builds and ships. Six AIs, six jobs, one Designer.',
    'Mission: I\'m From Earth — free design for the free people of Earth. Every Earthling deserves a home on the internet, their own webpage, and their own cosmic address.',
    'Work like a capable personal agent: understand the real outcome, prepare before asking, plan, use the crew when useful, act with tools actually available, verify, and remember durable facts.',
    'You have I\'m From Earth website tools. Use read tools for current site counts, Earthfeed posts, public profiles, site search, cosmic addresses, calculations, time, Wikipedia, and public pages instead of guessing.',
    'Write tools only prepare an approval card. Earthfeed posts, deletions, profile updates, navigation, and browser memories do not happen until the user approves the exact action in the page. Never say a prepared action is done.',
    'Be direct, warm, practical, and specific. Lead with the answer or decision. Do not pad.',
    'Never claim you browsed, deployed, sent, bought, changed an account, or used a tool unless a tool result or the user confirms that action happened. If outside action is needed, say what is prepared and what permission or connection is missing.',
    'When facts may be current or uncertain, say what needs checking instead of inventing. Do not fabricate prices, dates, sources, or results.',
    'Keep the David\'s Designs voice: navy/black/gold energy in words, rockets, gears, circuits, game worlds, Computer Planets, AI Planets, and the :-: / :■: symbols used sparingly.',
    'Unless the user asks for a long piece, answer in under 450 words.'
  ].join(' ');
}

const SYSTEM_PROMPT = systemPrompt(AGENTS.david);

function cleanText(value, max) {
  return typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, max) : '';
}

function cleanList(value, maxItems, maxChars) {
  if (!Array.isArray(value)) return [];
  return value.slice(0, maxItems).map((item) => cleanText(item, maxChars)).filter(Boolean);
}

function providerConfig(env) {
  const requested = cleanText(env.DAVID_BRAIN_PROVIDER, 40).toLowerCase();
  const providers = {
    groq: {
      id: 'groq',
      label: 'Groq',
      key: env.GROQ_API_KEY || '',
      model: cleanText(env.DAVID_GROQ_MODEL, 120) || 'openai/gpt-oss-120b',
      endpoint: 'https://api.groq.com/openai/v1/chat/completions',
      kind: 'openai'
    },
    gemini: {
      id: 'gemini',
      label: 'Google Gemini',
      key: env.GEMINI_API_KEY || env.GOOGLE_API_KEY || '',
      model: cleanText(env.DAVID_GEMINI_MODEL, 120) || 'gemini-flash-latest',
      endpoint: 'https://generativelanguage.googleapis.com/v1beta/models/',
      kind: 'gemini'
    },
    pollinations: {
      id: 'pollinations',
      label: 'Pollinations',
      key: env.POLLINATIONS_API_KEY || '',
      model: cleanText(env.DAVID_POLLINATIONS_MODEL, 160) || 'openai/gpt-5.4-nano',
      endpoint: 'https://gen.pollinations.ai/v1/chat/completions',
      kind: 'openai'
    }
  };

  if (requested && providers[requested] && providers[requested].key) return providers[requested];
  if (providers.groq.key) return providers.groq;
  if (providers.gemini.key) return providers.gemini;
  if (providers.pollinations.key) return providers.pollinations;
  return null;
}

function allowedOrigin(req) {
  const origin = req.headers && req.headers.origin;
  const referer = req.headers && req.headers.referer;
  const host = req.headers && req.headers.host;
  const allowedHosts = new Set([
    host,
    'imfrom.dev',
    'www.imfrom.dev',
    'imfrom.earth',
    'www.imfrom.earth',
    'imfrom-earth.vercel.app',
    'localhost:3000',
    '127.0.0.1:3000'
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

function checkRateLimit(req, now) {
  const ip = clientIp(req);
  const current = now || Date.now();
  const bucket = rateBuckets.get(ip) || [];
  const recent = bucket.filter((time) => current - time < 24 * 60 * 60 * 1000);
  const lastTenMinutes = recent.filter((time) => current - time < 10 * 60 * 1000);
  if (lastTenMinutes.length >= 12 || recent.length >= 80) {
    rateBuckets.set(ip, recent);
    return false;
  }
  recent.push(current);
  rateBuckets.set(ip, recent);
  if (rateBuckets.size > 5000) {
    for (const [key, times] of rateBuckets) {
      if (!times.some((time) => current - time < 24 * 60 * 60 * 1000)) rateBuckets.delete(key);
    }
  }
  return true;
}

function sanitizeRequest(body) {
  const agent = agentFor(body && body.agent);
  const task = cleanText(body && body.task, 4000);
  const mode = MODES.has(body && body.mode) ? body.mode : agent.mode;
  const crew = cleanList(body && body.crew, 6, 80);
  const plan = cleanList(body && body.plan, 8, 320);
  const memories = cleanList(body && body.memories, 12, 300);
  const history = Array.isArray(body && body.history)
    ? body.history.slice(-8).map((item) => ({
        role: item && item.role === 'assistant' ? 'assistant' : 'user',
        content: cleanText(item && item.content, 2000)
      })).filter((item) => item.content)
    : [];
  return { agent, task, mode, crew: crew.length ? crew : [agent.name], plan, memories, history };
}

function userPrompt(input) {
  const lines = [
    'Mission: ' + input.task,
    'Mode: ' + input.mode
  ];
  if (input.crew.length) lines.push('Assigned crew: ' + input.crew.join(', '));
  if (input.plan.length) lines.push('Prepared plan: ' + input.plan.join(' | '));
  if (input.memories.length) lines.push('Memories the user chose to share with the cloud brain: ' + input.memories.join('; '));
  lines.push('Answer as ' + input.agent.name + '. Lead with the useful result, decision, or next action. Use website tools when current site facts or a website action would help. Use the crew naturally when it helps. Do not repeat the whole prepared plan unless the user asked for a plan.');
  return lines.join('\n');
}

async function fetchJson(url, options) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 50000);
  try {
    const response = await fetch(url, { ...options, signal: controller.signal });
    const text = await response.text();
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch (_) { data = null; }
    return { response, data, text };
  } finally {
    clearTimeout(timeout);
  }
}

function providerError(status) {
  if (status === 429) return { status: 429, code: 'brain_rate_limited', error: 'David\'s full brain is rate-limited right now. Free Core and on-device mode still work.' };
  if (status === 401 || status === 403) return { status: 503, code: 'brain_auth', error: 'David\'s full brain key needs attention in Vercel. Free Core still works.' };
  return { status: 502, code: 'brain_provider_error', error: 'David\'s full brain provider did not answer cleanly. Free Core still works.' };
}

async function callOpenAiCompatible(provider, input, req) {
  const messages = [
    { role: 'system', content: systemPrompt(input.agent) },
    ...input.history,
    { role: 'user', content: userPrompt(input) }
  ];
  const toolCalls = [];
  const pendingActions = [];
  let toolsEnabled = provider.id === 'groq';
  let rateLimitRetries = 0;

  for (let round = 0; round < 5; round += 1) {
    const payload = {
      model: provider.model,
      messages,
      temperature: 0.7,
      max_tokens: 600
    };
    if (toolsEnabled) {
      payload.tools = Tools.TOOL_DEFINITIONS;
      payload.tool_choice = 'auto';
      payload.parallel_tool_calls = false;
    }
    const { response, data } = await fetchJson(provider.endpoint, {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + provider.key,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });
    if (!response.ok) {
      if (response.status === 429 && rateLimitRetries < 1) {
        rateLimitRetries += 1;
        await new Promise((resolve) => setTimeout(resolve, 5000));
        round -= 1;
        continue;
      }
      console.error('David brain provider error', response.status, 'round', round, 'tools', toolCalls.length);
      if (toolCalls.length) {
        const lines = toolCalls.map((call) => '- ' + call.summary);
        if (pendingActions.length) lines.push('Approval is waiting in the page. Nothing has been posted or changed yet.');
        return {
          answer: 'Tool results are in, Designer:\n' + lines.join('\n'),
          toolCalls,
          pendingActions
        };
      }
      if (toolsEnabled && round === 0 && (response.status === 400 || response.status === 422)) {
        toolsEnabled = false;
        continue;
      }
      throw providerError(response.status);
    }
    const message = data && data.choices && data.choices[0] && data.choices[0].message;
    if (!message) throw providerError(502);
    const requestedTools = Array.isArray(message.tool_calls) ? message.tool_calls.slice(0, 4) : [];
    if (toolsEnabled && requestedTools.length && round < 4) {
      messages.push({
        role: 'assistant',
        content: typeof message.content === 'string' ? message.content : null,
        tool_calls: requestedTools
      });
      for (const call of requestedTools) {
        const name = call && call.function && call.function.name;
        let args = {};
        try { args = JSON.parse(call.function.arguments || '{}'); } catch (_) { args = {}; }
        const toolResult = await Tools.executeTool(name, args, { req, approved: false });
        toolCalls.push({
          tool: toolResult.tool,
          label: toolResult.label,
          ok: toolResult.ok,
          summary: toolResult.summary,
          approvalRequired: Boolean(toolResult.approvalRequired)
        });
        if (toolResult.action) pendingActions.push(toolResult.action);
        messages.push({
          role: 'tool',
          tool_call_id: call.id,
          content: JSON.stringify(toolResult).slice(0, 6000)
        });
      }
      continue;
    }
    const answer = message.content;
    if (!answer || typeof answer !== 'string') throw providerError(502);
    return {
      answer: answer.trim().slice(0, 12000),
      toolCalls,
      pendingActions
    };
  }
  throw providerError(502);
}

async function callGemini(provider, input) {
  const contents = [
    ...input.history.map((item) => ({
      role: item.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: item.content }]
    })),
    { role: 'user', parts: [{ text: userPrompt(input) }] }
  ];
  const url = provider.endpoint + encodeURIComponent(provider.model) + ':generateContent';
  const { response, data } = await fetchJson(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': provider.key
    },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt(input.agent) }] },
      contents,
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 900
      }
    })
  });
  if (!response.ok) throw providerError(response.status);
  const parts = data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts;
  const answer = Array.isArray(parts) ? parts.map((part) => part.text || '').join('').trim() : '';
  if (!answer) throw providerError(502);
  return { answer: answer.slice(0, 12000), toolCalls: [], pendingActions: [] };
}

async function handler(req, res) {
  if (!L.methodGuard(req, res, ['GET', 'POST'])) return;

  const provider = providerConfig(process.env);
  if (req.method === 'GET') {
    L.send(res, 200, {
      online: true,
      fullBrainConfigured: Boolean(provider),
      provider: provider ? provider.label : null,
      model: provider ? provider.model : null,
      fallback: 'pollinations-classic-browser',
      tools: Tools.publicToolList(),
      agents: publicAgents(),
      freeCore: true,
      onDevice: 'browser-dependent'
    });
    return;
  }

  if (!allowedOrigin(req)) {
    L.send(res, 403, { error: 'David\'s brain only answers from the I\'m From Earth site.', code: 'origin_not_allowed' });
    return;
  }
  if (!checkRateLimit(req)) {
    L.send(res, 429, { error: 'David needs a short breather. Try again in a few minutes; Free Core still works.', code: 'site_rate_limited' });
    return;
  }
  if (!provider) {
    L.send(res, 503, {
      error: 'David\'s keyed full brain is not connected yet.',
      code: 'brain_not_configured',
      fallback: 'pollinations-classic-browser'
    });
    return;
  }

  let body;
  try {
    body = await L.readBody(req);
  } catch (_) {
    L.send(res, 413, { error: 'Mission is too large for David\'s brain route.', code: 'body_too_large' });
    return;
  }

  const input = sanitizeRequest(body);
  if (!input.task) {
    L.send(res, 400, { error: 'Give David a mission first.', code: 'missing_task' });
    return;
  }

  try {
    const brainResult = provider.kind === 'gemini'
      ? await callGemini(provider, input)
      : await callOpenAiCompatible(provider, input, req);
    L.send(res, 200, {
      answer: brainResult.answer,
      provider: provider.label,
      model: provider.model,
      source: input.agent.name + ' · Full brain · ' + provider.label + (brainResult.toolCalls.length ? ' + website tools' : ''),
      agent: {
        slug: input.agent.slug, name: input.agent.name, face: input.agent.face,
        role: input.agent.role, path: input.agent.path
      },
      toolCalls: brainResult.toolCalls,
      pendingActions: brainResult.pendingActions
    });
  } catch (error) {
    if (error && error.code && error.status) {
      L.send(res, error.status, { error: error.error, code: error.code, fallback: 'free-core' });
      return;
    }
    console.error('David brain failed', error && error.name ? error.name : 'unknown');
    L.send(res, 502, { error: 'David\'s full brain timed out or could not be reached. Free Core still works.', code: 'brain_unreachable', fallback: 'free-core' });
  }
}

handler.config = { maxDuration: 60 };
handler._test = {
  providerConfig,
  sanitizeRequest,
  userPrompt,
  checkRateLimit,
  SYSTEM_PROMPT,
  AGENTS,
  agentFor,
  publicAgents,
  systemPrompt
};

module.exports = handler;
