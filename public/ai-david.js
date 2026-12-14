/*
 * Shared Groq brain + website tools for The Davids crew pages.
 * David's Designs — Free design for the free people of Earth.
 */
(function () {
  'use strict';

  var script = document.currentScript;
  var slug = script && script.getAttribute('data-agent');
  var AGENTS = {
    'demon-david': {
      name: 'Demon David', face: '>:■:<', role: 'The Challenger', mode: 'challenge', accent: '#ff7a59',
      plan: ['State the claim', 'Hunt weak spots and missing proof', 'Use tools to check facts', 'Name what would make it ship'],
      fallback: ['Prove it. Then prove it again.', 'If it survives me, it ships.', 'Weak spot found? Good. Now fix it.', 'Free does not mean flimsy.']
    },
    'demolition-david': {
      name: 'Demolition David', face: ':■:💥', role: 'The Breaker-Builder', mode: 'build', accent: '#ffb347',
      plan: ['Mark what must fall', 'Save what works', 'Rebuild the smallest real version', 'Test, ship, verify'],
      fallback: ['Knock it down. Build it better.', 'Clear the clutter. Keep the mission.', 'Small rebuild first. Then make it mighty.', 'Demolition is just design with courage.']
    },
    'dumb-david': {
      name: 'Dumb David', face: ':-?', role: 'The Simple One', mode: 'simplify', accent: '#7ee2a8',
      plan: ['Find the simple sentence', 'Use one clear example', 'Remove the fog', 'End with one next step'],
      fallback: ['Wait… why not just make it free?', 'Simple words. True answer.', 'If I get it, every Earthling gets it.', 'One step. Then the next step.']
    },
    'data-driven-david': {
      name: 'Data Driven David', face: ':■:', role: 'World Class AI — For Free', mode: 'data', accent: '#6fd3ff',
      plan: ['Define what to count', 'Use tools for current facts', 'Show the calculation or source', 'Record the exact result'],
      fallback: ['Earthlings: counted. Details: exact.', 'No naked numbers. Context included.', 'Check the source. Check the date.', 'World Class AI — For Free.']
    },
    'david-does': {
      name: 'David Does', face: ':■:🔧', role: 'Worker AI', mode: 'build', accent: '#57cc99',
      plan: ['Name the finished thing', 'Build the smallest real version', 'Use tools and approval cards', 'Verify live before calling it done'],
      fallback: ['Done. Live. Verified.', 'Less talk. More shipped.', 'Build it. Check it. Report back.', 'The hands of the studio are ready.']
    }
  };
  var agent = AGENTS[slug];
  if (!agent) return;

  var HISTORY_KEY = 'aidavid-' + slug + '-history';
  var history = [];
  try { history = JSON.parse(window.localStorage.getItem(HISTORY_KEY) || '[]').slice(-16); } catch (error) { history = []; }
  var fallbackIndex = 0;

  function clean(text) { return String(text || '').replace(/\s+/g, ' ').trim(); }
  function el(id) { return document.getElementById(id); }
  function make(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }
  function saveHistory() {
    try { window.localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(-16))); } catch (error) { /* private mode */ }
  }

  var style = document.createElement('style');
  style.textContent = [
    '.talk{--agent-accent:' + agent.accent + '}',
    '#reply{white-space:pre-wrap}',
    '.brain-status{font-weight:800;color:var(--agent-accent)}',
    '.brain-source{display:inline-block;border:1px solid var(--line);border-radius:999px;padding:.25rem .7rem;font-weight:850;margin:.4rem 0}',
    '.tool-log{line-height:1.55;padding-left:1.2rem;text-align:left}',
    '.approval-card{border:2px solid var(--agent-accent);border-radius:16px;padding:1rem;margin:.8rem 0;background:rgba(255,255,255,.05);text-align:left}',
    '.approval-card h3{border:0;padding:0;margin:.1rem 0 .5rem;color:#ffe08a}',
    '.approval-card p{line-height:1.55;white-space:pre-wrap}',
    '.approval-actions{display:flex;gap:.6rem;flex-wrap:wrap;margin-top:.8rem}',
    '.mini-button{cursor:pointer;border:1px solid var(--line);background:transparent;color:var(--ink);border-radius:999px;padding:.45rem .9rem;font-weight:800}',
    '.toolbelt{margin-top:1rem;border-top:1px solid var(--line);padding-top:.8rem;text-align:left}',
    '.toolbelt summary{cursor:pointer;font-weight:900;color:#ffe08a}',
    '.tool-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:.6rem;margin-top:.8rem}',
    '.tool-card{border:1px solid var(--line);border-radius:12px;padding:.7rem;background:rgba(0,0,0,.18)}',
    '.tool-card strong{display:block;color:var(--agent-accent)}',
    '.tool-card p{margin:.3rem 0;line-height:1.4}',
    '.ask textarea{flex:1;min-width:220px;font:inherit;resize:vertical}'
  ].join('\n');
  document.head.appendChild(style);

  var talk = document.querySelector('.talk');
  var reply = el('reply');
  var form = el('ask-form');
  var input = el('ask-input');
  if (!talk || !reply || !form || !input) return;

  var status = make('p', 'brain-status', 'Checking ' + agent.name + '’s Groq brain + tools…');
  status.id = 'brain-status';
  talk.insertBefore(status, reply);

  var resultBox = make('div', '');
  resultBox.id = 'agent-result';
  resultBox.setAttribute('aria-live', 'polite');
  form.insertAdjacentElement('afterend', resultBox);

  var toolbelt = make('details', 'toolbelt');
  var summary = make('summary', '', agent.name + '’s website tools');
  var toolStatus = make('p', 'note', 'Checking toolbelt…');
  var toolGrid = make('div', 'tool-grid');
  toolbelt.appendChild(summary);
  toolbelt.appendChild(toolStatus);
  toolbelt.appendChild(toolGrid);
  talk.appendChild(toolbelt);

  function fallbackAnswer(raw) {
    var q = clean(raw).toLowerCase();
    if (!q) return agent.fallback[0];
    if (/who are you|your name|your job|what do you do/.test(q)) {
      return 'I’m ' + agent.name + ' ' + agent.face + ', ' + agent.role + ' of The Davids. Six AIs, six jobs, one Designer.';
    }
    if (/free|cost|price/.test(q)) return 'Free design for the free people of Earth. Always.';
    if (/earth|where|home|address/.test(q)) return 'I’m from Earth. Bethlehem, PA, USA, Earth, Sol, Milkyway Galaxy.';
    if (/hello|hi\b|hey/.test(q)) return 'Hello, Earthling. I’m ' + agent.name + '. Give me a mission.';
    fallbackIndex = (fallbackIndex + 1) % agent.fallback.length;
    return agent.fallback[fallbackIndex];
  }

  async function checkBrainAndTools() {
    try {
      var brainResponse = await fetch('/api/david-brain', { headers: { Accept: 'application/json' } });
      var brain = await brainResponse.json();
      var listed = Array.isArray(brain.agents) && brain.agents.some(function (item) { return item.slug === slug; });
      status.textContent = brain.fullBrainConfigured && listed
        ? 'Groq brain online (' + brain.provider + ' · ' + brain.model + ') + website tools.'
        : 'Groq brain route ready; Free Core fallback standing by.';
    } catch (error) {
      status.textContent = 'Brain status could not be checked; Free Core fallback standing by.';
    }
    try {
      var toolsResponse = await fetch('/api/david-tools', { headers: { Accept: 'application/json' } });
      var toolsData = await toolsResponse.json();
      if (!toolsResponse.ok || !Array.isArray(toolsData.tools)) throw new Error('tools unavailable');
      toolStatus.textContent = toolsData.tools.length + ' tools online.' +
        (toolsData.signedInAs ? ' Signed in as @' + toolsData.signedInAs + '.' : ' Sign in on the homepage before approving posts or profile changes.') +
        ' Read tools run directly; changes require your approval.';
      toolGrid.textContent = '';
      toolsData.tools.forEach(function (tool) {
        var card = make('article', 'tool-card');
        card.appendChild(make('strong', '', tool.label));
        card.appendChild(make('p', '', tool.description));
        card.appendChild(make('span', 'note', tool.requiresApproval ? 'Approval required' : 'Read tool'));
        toolGrid.appendChild(card);
      });
    } catch (error) {
      toolStatus.textContent = 'Toolbelt could not be checked right now.';
    }
  }

  async function executeApprovedAction(action, statusNode, approve, decline) {
    approve.disabled = true;
    decline.disabled = true;
    statusNode.textContent = 'Working… ' + agent.name + ' is verifying the result.';
    try {
      if (action.actionType === 'client' && action.tool === 'propose_navigation') {
        statusNode.textContent = 'Approved. Opening ' + action.args.path + '…';
        window.location.assign(action.args.path);
        return;
      }
      if (action.actionType === 'client' && action.tool === 'propose_remember') {
        var saved = {};
        try { saved = JSON.parse(window.localStorage.getItem('david-agent-v1') || '{}'); } catch (error) { saved = {}; }
        saved.memories = Array.isArray(saved.memories) ? saved.memories : [];
        if (saved.memories.indexOf(action.args.memory) === -1) saved.memories.push(action.args.memory);
        window.localStorage.setItem('david-agent-v1', JSON.stringify(saved));
        statusNode.textContent = 'Approved and saved in shared David Memory in this browser ✓';
        return;
      }
      var response = await fetch('/api/david-tools', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ tool: action.tool, args: action.args, approved: true })
      });
      var data = await response.json().catch(function () { return null; });
      if (!response.ok || !data || !data.ok) {
        statusNode.textContent = data && data.summary ? data.summary : 'That action could not be completed.';
        if (data && data.code === 'sign_in_required') {
          var signIn = make('a', '', ' Sign in first →');
          signIn.href = '/#accounts';
          statusNode.appendChild(signIn);
        }
        approve.disabled = false;
        decline.disabled = false;
        return;
      }
      statusNode.textContent = data.summary + ' ✓';
      if (data.data && data.data.url) {
        var link = make('a', '', ' Open result →');
        link.href = data.data.url;
        statusNode.appendChild(link);
      }
      checkBrainAndTools();
    } catch (error) {
      statusNode.textContent = 'That action could not reach the tools. Nothing was claimed as done.';
      approve.disabled = false;
      decline.disabled = false;
    }
  }

  function renderApprovalAction(action) {
    var card = make('article', 'approval-card');
    card.appendChild(make('h3', '', 'Approval needed · ' + action.title));
    card.appendChild(make('p', '', action.description));
    if (action.requiresSignIn) {
      card.appendChild(make('p', 'note', 'Uses your signed-in I’m From Earth account only after you approve.'));
    }
    var actions = make('div', 'approval-actions');
    var approve = make('button', 'btn gold', 'Approve');
    approve.type = 'button';
    var decline = make('button', 'mini-button', 'Decline');
    decline.type = 'button';
    var actionStatus = make('p', '', 'Nothing has happened yet.');
    approve.addEventListener('click', function () {
      executeApprovedAction(action, actionStatus, approve, decline);
    });
    decline.addEventListener('click', function () {
      approve.disabled = true;
      decline.disabled = true;
      actionStatus.textContent = 'Declined. ' + agent.name + ' did not do it.';
    });
    actions.appendChild(approve);
    actions.appendChild(decline);
    card.appendChild(actions);
    card.appendChild(actionStatus);
    return card;
  }

  function renderResult(data) {
    resultBox.textContent = '';
    if (data.source) resultBox.appendChild(make('span', 'brain-source', data.source));
    if (Array.isArray(data.toolCalls) && data.toolCalls.length) {
      resultBox.appendChild(make('h3', '', 'Tools used'));
      var list = make('ul', 'tool-log');
      data.toolCalls.forEach(function (call) {
        list.appendChild(make('li', '', (call.ok ? '✓ ' : '⚠ ') + call.label + ' — ' + call.summary));
      });
      resultBox.appendChild(list);
    }
    if (Array.isArray(data.pendingActions) && data.pendingActions.length) {
      resultBox.appendChild(make('h3', '', 'Your approval'));
      data.pendingActions.forEach(function (action) {
        resultBox.appendChild(renderApprovalAction(action));
      });
    }
  }

  async function ask(raw) {
    var task = clean(raw);
    if (!task) {
      reply.textContent = '“' + fallbackAnswer('') + '”';
      return;
    }
    var submit = form.querySelector('button[type="submit"]');
    if (submit) submit.disabled = true;
    reply.textContent = agent.name + ' is thinking with his Groq brain… ' + agent.face;
    resultBox.textContent = '';
    var controller = new AbortController();
    var timeout = window.setTimeout(function () { controller.abort(); }, 55000);
    try {
      var response = await fetch('/api/david-brain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          agent: slug,
          task: task,
          mode: agent.mode,
          crew: [agent.name],
          plan: agent.plan,
          history: history.slice(-8),
          memories: []
        }),
        signal: controller.signal
      });
      var data = await response.json().catch(function () { return null; });
      if (!response.ok || !data || !data.answer) throw new Error('brain unavailable');
      reply.textContent = String(data.answer).trim();
      renderResult(data);
      history.push({ role: 'user', content: task });
      history.push({ role: 'assistant', content: String(data.answer).slice(0, 2000) });
      history = history.slice(-16);
      saveHistory();
    } catch (error) {
      reply.textContent = '“' + fallbackAnswer(task) + '”';
      renderResult({ source: agent.name + ' · Free Core fallback', toolCalls: [], pendingActions: [] });
    } finally {
      window.clearTimeout(timeout);
      if (submit) submit.disabled = false;
    }
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var value = input.value;
    input.value = '';
    ask(value);
    input.focus();
  });
  document.querySelectorAll('[data-q]').forEach(function (button) {
    button.addEventListener('click', function () { ask(button.getAttribute('data-q')); });
  });
  checkBrainAndTools();
}());
