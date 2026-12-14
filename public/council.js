/*
 * Six Davids Council chat.
 * David's Designs — Free design for the free people of Earth.
 */
(function () {
  'use strict';

  var HISTORY_KEY = 'six-davids-council-history';
  var COLORS = {
    'data-driven-david': '#6fd3ff',
    'demon-david': '#ff7a59',
    'demolition-david': '#ffb347',
    'dumb-david': '#7ee2a8',
    'david-does': '#57cc99',
    david: '#f5c542'
  };
  var history = [];
  try { history = JSON.parse(window.localStorage.getItem(HISTORY_KEY) || '[]').slice(-8); } catch (error) { history = []; }
  var currentBrief = '';

  function clean(text) { return String(text || '').replace(/\s+/g, ' ').trim(); }
  function el(id) { return document.getElementById(id); }
  function make(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }
  function saveHistory() {
    try { window.localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(-8))); } catch (error) { /* private mode */ }
  }
  function sleep(ms) { return new Promise(function (resolve) { window.setTimeout(resolve, ms); }); }

  async function checkStatus() {
    var status = el('council-status');
    try {
      var response = await fetch('/api/david-council', { headers: { Accept: 'application/json' } });
      var data = await response.json();
      status.textContent = data.provider
        ? data.agents.length + ' Davids ready · ' + data.provider + ' · ' + data.model + ' · ' + data.tools.length + ' website tools.'
        : 'Council Free Core ready · ' + data.tools.length + ' website tools.';
    } catch (error) {
      status.textContent = 'Council status could not be checked; Free Core fallback standing by.';
    }
  }

  async function executeApprovedAction(action, status, approve, decline) {
    approve.disabled = true;
    decline.disabled = true;
    status.textContent = 'Working… the council is verifying the result.';
    try {
      if (action.actionType === 'client' && action.tool === 'propose_navigation') {
        status.textContent = 'Approved. Opening ' + action.args.path + '…';
        window.location.assign(action.args.path);
        return;
      }
      if (action.actionType === 'client' && action.tool === 'propose_remember') {
        var saved = {};
        try { saved = JSON.parse(window.localStorage.getItem('david-agent-v1') || '{}'); } catch (error) { saved = {}; }
        saved.memories = Array.isArray(saved.memories) ? saved.memories : [];
        if (saved.memories.indexOf(action.args.memory) === -1) saved.memories.push(action.args.memory);
        window.localStorage.setItem('david-agent-v1', JSON.stringify(saved));
        status.textContent = 'Approved and saved in shared David Memory in this browser ✓';
        return;
      }
      var response = await fetch('/api/david-tools', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ tool: action.tool, args: action.args, approved: true })
      });
      var data = await response.json().catch(function () { return null; });
      if (!response.ok || !data || !data.ok) {
        status.textContent = data && data.summary ? data.summary : 'That action could not be completed.';
        if (data && data.code === 'sign_in_required') {
          var signIn = make('a', '', ' Sign in first →');
          signIn.href = '/#accounts';
          status.appendChild(signIn);
        }
        approve.disabled = false;
        decline.disabled = false;
        return;
      }
      status.textContent = data.summary + ' ✓';
      if (data.data && data.data.url) {
        var link = make('a', '', ' Open result →');
        link.href = data.data.url;
        status.appendChild(link);
      }
    } catch (error) {
      status.textContent = 'That action could not reach the tools. Nothing was claimed as done.';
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
    var status = make('p', '', 'Nothing has happened yet.');
    approve.addEventListener('click', function () {
      executeApprovedAction(action, status, approve, decline);
    });
    decline.addEventListener('click', function () {
      approve.disabled = true;
      decline.disabled = true;
      status.textContent = 'Declined. The council did not do it.';
    });
    actions.appendChild(approve);
    actions.appendChild(decline);
    card.appendChild(actions);
    card.appendChild(status);
    return card;
  }

  function buildBrief(data) {
    var lines = [
      '# Six Davids Council Brief',
      '',
      'Mission: ' + data.mission,
      'Source: ' + data.source,
      '',
      '## Tools used'
    ];
    (data.toolCalls || []).forEach(function (call) {
      lines.push('- ' + call.label + ': ' + call.summary);
    });
    lines.push('', '## Council');
    (data.contributions || []).forEach(function (item) {
      lines.push('', '### ' + item.face + ' ' + item.name + ' — ' + item.role, item.text);
    });
    lines.push('', '## Verdict', data.decision, '', 'David\'s Designs — Free design for the free people of Earth. :-:');
    return lines.join('\n');
  }

  async function renderCouncil(data) {
    var transcript = el('transcript');
    var actionsBox = el('council-actions');
    transcript.textContent = '';
    actionsBox.textContent = '';

    var missionCard = make('article', 'speech');
    missionCard.appendChild(make('h3', '', 'Mission before the council'));
    missionCard.appendChild(make('p', '', data.mission));
    missionCard.appendChild(make('p', 'source', data.source));
    transcript.appendChild(missionCard);

    if (data.toolCalls && data.toolCalls.length) {
      var toolsCard = make('article', 'speech');
      toolsCard.appendChild(make('h3', '', 'Shared tool facts'));
      var list = make('ul', 'tool-log');
      data.toolCalls.forEach(function (call) {
        list.appendChild(make('li', '', (call.ok ? '✓ ' : '⚠ ') + call.label + ' — ' + call.summary));
      });
      toolsCard.appendChild(list);
      transcript.appendChild(toolsCard);
    }

    for (var i = 0; i < data.contributions.length; i += 1) {
      var item = data.contributions[i];
      var card = make('article', 'speech' + (item.slug === 'david' ? ' verdict' : ''));
      card.style.borderColor = COLORS[item.slug] || '';
      var heading = make('h3', '', item.face + ' ' + item.name + ' — ' + item.role);
      heading.style.color = COLORS[item.slug] || '';
      card.appendChild(heading);
      card.appendChild(make('p', '', item.text));
      var source = make('p', 'source', item.source + ' · ');
      var link = make('a', '', 'Talk to ' + item.name + ' →');
      link.href = item.path;
      source.appendChild(link);
      card.appendChild(source);
      transcript.appendChild(card);
      card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      await sleep(420);
    }

    if (data.pendingActions && data.pendingActions.length) {
      actionsBox.appendChild(make('h3', '', 'Council actions for your approval'));
      data.pendingActions.forEach(function (action) {
        actionsBox.appendChild(renderApprovalAction(action));
      });
    }

    currentBrief = buildBrief(data);
    var tools = make('div', 'tool-row');
    var copy = make('button', 'mini-button', 'Copy council brief');
    copy.type = 'button';
    copy.addEventListener('click', async function () {
      try {
        await navigator.clipboard.writeText(currentBrief);
        copy.textContent = 'Copied ✓';
      } catch (error) {
        copy.textContent = 'Copy blocked — download instead';
      }
    });
    var download = make('button', 'mini-button', 'Download council brief');
    download.type = 'button';
    download.addEventListener('click', function () {
      var blob = new Blob([currentBrief], { type: 'text/markdown;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var link = document.createElement('a');
      link.href = url;
      link.download = 'six-davids-council-brief.md';
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    });
    tools.appendChild(copy);
    tools.appendChild(download);
    actionsBox.appendChild(tools);
  }

  function fallbackCouncil(mission) {
    var members = [
      ['data-driven-david', 'Data Driven David', ':■:', 'World Class AI — For Free', '/data-driven-david', 'Facts first: check current site numbers, exact names, and dates before deciding.'],
      ['demon-david', 'Demon David', '>:■:<', 'The Challenger', '/demon-david', 'Prove it. Name the weakest assumption and the hidden cost.'],
      ['demolition-david', 'Demolition David', ':■:💥', 'The Breaker-Builder', '/demolition-david', 'Knock down clutter, save what works, rebuild small and strong.'],
      ['dumb-david', 'Dumb David', ':-?', 'The Simple One', '/dumb-david', 'Simple version: make the smallest true thing and give Earthlings one next step.'],
      ['david-does', 'David Does', ':■:🔧', 'Worker AI', '/david-does', 'Build order: smallest version, test, ship free, verify live.'],
      ['david', 'David', ':-:', 'The Original AI', '/david', 'Verdict: start small, keep it free, prove it live, and let the Designer decide.']
    ];
    return {
      mission: mission,
      source: 'Six Davids Council · Free Core fallback',
      contributions: members.map(function (member) {
        return {
          slug: member[0], name: member[1], face: member[2], role: member[3],
          path: member[4], text: member[5], source: 'Free Core fallback'
        };
      }),
      decision: members[5][5],
      toolCalls: [],
      pendingActions: []
    };
  }

  async function convene(mission) {
    var task = clean(mission);
    if (!task) return;
    var submit = el('council-submit');
    var status = el('council-status');
    submit.disabled = true;
    status.textContent = 'The Six Davids are gathering tool facts and debating… :-:';
    el('transcript').textContent = '';
    el('council-actions').textContent = '';
    var controller = new AbortController();
    var timeout = window.setTimeout(function () { controller.abort(); }, 90000);
    try {
      var response = await fetch('/api/david-council', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ mission: task, history: history.slice(-4) }),
        signal: controller.signal
      });
      var data = await response.json().catch(function () { return null; });
      if (!response.ok || !data || !Array.isArray(data.contributions)) {
        throw new Error(data && data.error ? data.error : 'council unavailable');
      }
      status.textContent = 'Council verdict ready · ' + data.source + '.';
      await renderCouncil(data);
      history.push({ mission: task, decision: data.decision });
      history = history.slice(-8);
      saveHistory();
    } catch (error) {
      status.textContent = 'Groq council could not finish; Free Core council is speaking.';
      await renderCouncil(fallbackCouncil(task));
    } finally {
      window.clearTimeout(timeout);
      submit.disabled = false;
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    checkStatus();
    var form = el('council-form');
    var input = el('council-mission');
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      convene(input.value);
    });
    document.querySelectorAll('[data-mission]').forEach(function (button) {
      button.addEventListener('click', function () {
        input.value = button.getAttribute('data-mission');
        convene(input.value);
      });
    });
    el('council-clear').addEventListener('click', function () {
      history = [];
      saveHistory();
      el('council-status').textContent = 'Council history cleared in this browser.';
    });
  });
}());
