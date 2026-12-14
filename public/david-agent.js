/*
 * David :-: Agent
 * David's Designs — Free design for the free people of Earth.
 *
 * David follows the same working loop as Muse:
 * understand -> plan -> assign the crew -> act -> verify -> remember.
 *
 * Free Core always works in the browser. David can use a keyed full
 * model through /api/david-brain, a rate-limited free Pollinations
 * Classic fallback, or Chrome's on-device LanguageModel when available.
 */
(function () {
  'use strict';

  var STORAGE_KEY = 'david-agent-v1';
  var CREW = [
    { name: 'David', path: '/david', role: 'The Original AI — mission, judgment, final call', face: ':-:' },
    { name: 'Demon David', path: '/demon-david', role: 'The Challenger — risks, weak spots, hard questions', face: '>:■:<' },
    { name: 'Demolition David', path: '/demolition-david', role: 'The Breaker-Builder — teardown and rebuild', face: ':■:💥' },
    { name: 'Dumb David', path: '/dumb-david', role: 'The Simple One — plain words, human sense', face: ':-?' },
    { name: 'Data Driven David', path: '/data-driven-david', role: 'World Class AI — For Free — facts, counts, structure', face: ':■:' },
    { name: 'David Does', path: '/david-does', role: 'Worker AI — build, ship, deploy, verify', face: ':■:🔧' }
  ];

  function clean(text) {
    return String(text || '').replace(/\s+/g, ' ').trim();
  }

  function titleCase(text) {
    return clean(text).replace(/\b\w/g, function (letter) { return letter.toUpperCase(); });
  }

  function classifyTask(raw, requestedMode) {
    var text = clean(raw).toLowerCase();
    if (requestedMode && requestedMode !== 'auto') return requestedMode;
    if (/^(remember|forget|what do you remember|show memory|memory)\b/.test(text)) return 'memory';
    if (/\b(calculate|compute|how much is|what is \d|solve)\b/.test(text) && /[0-9]/.test(text)) return 'data';
    if (/\b(challenge|critique|what could go wrong|risks?|weakness|devil'?s advocate)\b/.test(text)) return 'challenge';
    if (/\b(simplify|explain simply|plain words|eli5|make.*simple)\b/.test(text)) return 'simplify';
    if (/\b(research|investigate|find out|compare|sources?|evidence|look up)\b/.test(text)) return 'research';
    if (/\b(build|create|make|design|develop|code|launch|ship|deploy|add|fix|rebuild)\b/.test(text)) return 'build';
    if (/\b(plan|roadmap|strategy|steps|organize|schedule|prepare)\b/.test(text)) return 'plan';
    if (/\b(data|count|numbers?|statistics|schema|database|measure|track)\b/.test(text)) return 'data';
    return 'answer';
  }

  function assignCrew(raw, mode) {
    var text = clean(raw).toLowerCase();
    var names = ['David'];
    function add(name) { if (names.indexOf(name) === -1) names.push(name); }

    if (mode === 'challenge' || /\b(risk|fail|problem|challenge|critique|security|privacy)\b/.test(text)) add('Demon David');
    if (/\b(rebuild|replace|redesign|demolish|start over|broken|fix)\b/.test(text)) add('Demolition David');
    if (mode === 'simplify' || /\b(simple|explain|teach|beginner|confusing)\b/.test(text)) add('Dumb David');
    if (mode === 'data' || mode === 'research' || /\b(data|count|research|compare|database|schema|facts?|evidence)\b/.test(text)) add('Data Driven David');
    if (mode === 'build' || mode === 'plan' || /\b(build|create|make|ship|deploy|launch|game|website|video|image|page)\b/.test(text)) add('David Does');
    if (names.length === 1) add(mode === 'answer' ? 'Dumb David' : 'David Does');

    return CREW.filter(function (member) { return names.indexOf(member.name) !== -1; });
  }

  function topicFrom(raw) {
    var text = clean(raw)
      .replace(/^(please\s+)?(build|create|make|design|plan|research|investigate|challenge|simplify|explain|calculate|compute)\s+(me\s+)?(a|an|the)?\s*/i, '')
      .replace(/[?.!]+$/, '');
    return text || 'the mission';
  }

  function buildPlan(raw, mode) {
    var text = clean(raw).toLowerCase();
    var topic = topicFrom(raw);
    var steps;

    if (/\b(game|planet|world|atom|play)\b/.test(text)) {
      steps = [
        'Define the world: name, look, rule, win condition, and why an Earthling returns.',
        'Build the smallest playable version first — movement, goal, feedback, restart.',
        'Connect it to the atom-travel universe so the game is its own planet.',
        'Test on phone and desktop: controls, speed, text size, and loading.',
        'Ship it free, verify the live link, then add it to Worlds and Games.'
      ];
    } else if (/\b(website|webpage|page|site|ui|interface|hotbar)\b/.test(text)) {
      steps = [
        'Name the page and the one job it must do for an Earthling.',
        'Sketch the hotbar path: how someone reaches it in one tap.',
        'Build the page in David\'s Designs style — navy, black, gold, :-: and :■:.',
        'Check every link, button, form, phone layout, and empty state.',
        'Deploy free, open the live page, and verify it in the light.'
      ];
    } else if (/\b(video|episode|animation|poster|image|art)\b/.test(text)) {
      steps = [
        'Lock the story beat: who appears, where on Earth, and what changes.',
        'Create the strongest first frame with the crew and David\'s Designs branding.',
        'Make the piece, then check faces, words, symbols, and pacing.',
        'Add it to Images or Videos as the next public piece.',
        'Deploy and verify the live gallery or player before announcing it.'
      ];
    } else if (mode === 'research') {
      steps = [
        'Turn “' + topic + '” into exact questions that can be checked.',
        'Find primary or direct sources first; note dates and who is speaking.',
        'Compare claims, separate fact from opinion, and mark what is uncertain.',
        'Bring back checked options, costs, limits, and the strongest next step.',
        'Save the useful conclusion so the next mission starts smarter.'
      ];
    } else if (mode === 'challenge') {
      steps = [
        'State the idea in one honest sentence.',
        'Demon David attacks the weakest assumption, cost, and failure path.',
        'Separate fatal flaws from problems that can be designed around.',
        'Keep the strongest part; rebuild or remove the rest.',
        'Decide: ship, test small, park it, or demolish it.'
      ];
    } else if (mode === 'data') {
      steps = [
        'Define exactly what is being counted or calculated.',
        'Check the inputs, units, date, and source before trusting the result.',
        'Do the calculation in the open so it can be repeated.',
        'Explain what the number means for the mission.',
        'Record the result with its context, not as a naked number.'
      ];
    } else if (mode === 'simplify') {
      steps = [
        'Find the one sentence a beginner actually needs.',
        'Replace jargon with a picture, example, or Earth-sized comparison.',
        'Keep the true detail; remove only the fog around it.',
        'End with the next action the person can take.',
        'Check: could Dumb David say it back without notes?'
      ];
    } else if (mode === 'build') {
      steps = [
        'Define “' + topic + '” as a finished thing someone can open or use.',
        'Build the smallest real version before adding decoration.',
        'Assign the crew: challenge, simplify, count, then David Does.',
        'Test the main path and the failure path.',
        'Ship it free, verify live, and write down what was learned.'
      ];
    } else if (mode === 'plan') {
      steps = [
        'Write the outcome for “' + topic + '” in one sentence.',
        'List constraints: free first, time, tools, people, and permission needed.',
        'Break the work into the next three actions, not thirty vague ones.',
        'Choose the first action that creates visible progress.',
        'Set a verification point: what proof means this step worked?'
      ];
    } else {
      steps = [
        'Understand the real question behind the words.',
        'Answer directly first; add detail only where it helps.',
        'Name uncertainty instead of pretending.',
        'Offer the next useful action.',
        'Remember anything durable for the next conversation.'
      ];
    }

    return steps;
  }

  function relevantActions(raw) {
    var text = clean(raw).toLowerCase();
    var actions = [];
    function add(label, href) {
      if (!actions.some(function (action) { return action.href === href; })) actions.push({ label: label, href: href });
    }
    if (/\b(game|atom|planet|world|galax|play)\b/.test(text)) { add('Enter Game Worlds', '/worlds'); add('Play Atom Traveler', '/atom'); }
    if (/\b(video|episode|watch|animation)\b/.test(text)) add('Watch Videos', '/videos');
    if (/\b(image|poster|gallery|art|picture)\b/.test(text)) add('Open Images', '/images');
    if (/\b(feed|post|social|earthling|profile|account|join)\b/.test(text)) { add('Open Earthfeed', '/earthfeed'); add('Earthling Profiles', '/profiles'); }
    if (/\b(address|cosmic|where|location|bethlehem)\b/.test(text)) add('Cosmic Address Builder', '/cosmic-address');
    if (/\b(council|crew|davids|demon|demolition|dumb|data driven|david does)\b/.test(text)) { add('Six Davids Council', '/council'); add('Meet The Davids', '/davids'); }
    if (/\b(developer|dev|founding|build with|code)\b/.test(text)) add('Founding Developers', '/founding-developers');
    if (!actions.length) { add('Mission Control UI', '/ui'); add('Meet The Davids', '/davids'); }
    return actions.slice(0, 4);
  }

  function extractMemoryCommand(raw) {
    var text = clean(raw);
    var match = text.match(/^remember(?: that)?\s+(.+)$/i);
    if (match) return { type: 'remember', value: clean(match[1]).replace(/[.!]+$/, '') };
    match = text.match(/^forget\s+(.+)$/i);
    if (match) return { type: 'forget', value: clean(match[1]).replace(/[.!]+$/, '') };
    if (/^(what do you remember|show memory|memory|show tasks|tasks)\??$/i.test(text)) return { type: 'show', value: '' };
    return null;
  }

  function summarize(raw) {
    var text = clean(raw).replace(/^summarize\s*:\s*/i, '');
    var sentences = text.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [];
    sentences = sentences.map(clean).filter(Boolean);
    if (sentences.length <= 2) return text;
    var words = {};
    text.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).forEach(function (word) {
      if (word.length > 4) words[word] = (words[word] || 0) + 1;
    });
    return sentences.map(function (sentence, index) {
      var score = sentence.toLowerCase().split(/\s+/).reduce(function (total, word) {
        return total + (words[word.replace(/[^a-z0-9]/g, '')] || 0);
      }, 0);
      return { sentence: sentence, score: score, index: index };
    }).sort(function (a, b) { return b.score - a.score; }).slice(0, 3)
      .sort(function (a, b) { return a.index - b.index; })
      .map(function (item) { return item.sentence; }).join(' ');
  }

  function calculate(raw) {
    var expression = clean(raw)
      .replace(/^(calculate|compute|solve|what is|how much is)\s+/i, '')
      .replace(/[?=]+$/g, '')
      .replace(/,/g, '')
      .replace(/×/g, '*').replace(/÷/g, '/').replace(/\^/g, '**');
    if (!expression || !/^[0-9+\-*/().\s%*]+$/.test(expression)) return null;

    var tokens = expression.match(/\d+(?:\.\d+)?|\*\*|[+\-*/()%]/g);
    if (!tokens || tokens.join('').replace(/\s/g, '') !== expression.replace(/\s/g, '')) return null;
    var position = 0;

    function peek() { return tokens[position]; }
    function take(expected) {
      if (peek() === expected) { position += 1; return true; }
      return false;
    }
    function parseExpression() {
      var value = parseTerm();
      while (peek() === '+' || peek() === '-') {
        var op = tokens[position++];
        var right = parseTerm();
        value = op === '+' ? value + right : value - right;
      }
      return value;
    }
    function parseTerm() {
      var value = parsePower();
      while (peek() === '*' || peek() === '/') {
        var op = tokens[position++];
        var right = parsePower();
        if (op === '/' && right === 0) throw new Error('Division by zero');
        value = op === '*' ? value * right : value / right;
      }
      return value;
    }
    function parsePower() {
      var value = parseUnary();
      if (take('**')) value = Math.pow(value, parsePower());
      return value;
    }
    function parseUnary() {
      if (take('+')) return parseUnary();
      if (take('-')) return -parseUnary();
      return parsePercent();
    }
    function parsePercent() {
      var value = parsePrimary();
      while (take('%')) value /= 100;
      return value;
    }
    function parsePrimary() {
      if (take('(')) {
        var value = parseExpression();
        if (!take(')')) throw new Error('Missing closing parenthesis');
        return value;
      }
      var token = tokens[position++];
      var number = Number(token);
      if (!isFinite(number)) throw new Error('Expected a number');
      return number;
    }

    try {
      var result = parseExpression();
      if (position !== tokens.length || !isFinite(result)) return null;
      return { expression: expression, result: Math.round(result * 10000000000) / 10000000000 };
    } catch (error) {
      return null;
    }
  }

  function knowledgeAnswer(raw) {
    var text = clean(raw).toLowerCase();
    if (!text) return 'Give me a mission, Earthling. I will understand it, plan it, assign the crew, act where I can, verify, and remember.';
    if (/^(hello|hi|hey)\b/.test(text)) return 'Hello, Earthling. I\'m David :-: — The Original AI, now working as your agent. Give me a mission.';
    if (/\b(equal|same|like) (to )?muse\b|\bmuse\b/.test(text)) {
      return 'I work the Muse way: understand the real request, prepare before asking, plan the steps, use the crew and tools I have, verify the result, and remember what matters. My Groq full brain can call real I\'m From Earth website tools, with approval before posts, deletions, or profile changes. I do not yet have Muse\'s private computer or outside accounts — that is the next reach, not a pretend claim.';
    }
    if (/who are you|your name|what are you/.test(text)) return 'I\'m David :-: — The Original AI of David\'s Designs and the agent at the heart of The Davids. Six AIs, six jobs, one Designer.';
    if (/mission|purpose|why.*earth|imfrom|i'm from earth/.test(text)) return 'The mission: make I\'m From Earth popular, for free — a home on the internet for every Earthling, each with their own webpage and cosmic address.';
    if (/crew|davids|demon|demolition|dumb|data driven|david does/.test(text)) return 'The crew: Demon David challenges, Demolition David rebuilds, Dumb David keeps it simple, Data Driven David counts and checks, David Does builds and ships. I hold the mission and make the final call.';
    if (/free|cost|price|money/.test(text)) return 'David\'s Designs — Free design for the free people of Earth. Free first is the rule; paid power only when the Designer chooses it.';
    if (/designer|founder|created|made you|boss/.test(text)) return 'Designer David Lee Moyer Jr created me — Lead Founder of ImFrom.Earth and ImFrom.Dev, Earthling #1.';
    if (/where|address|home|bethlehem/.test(text)) return 'Home: Bethlehem, PA, USA, Earth, Sol, Milkyway Galaxy.';
    if (/thank|great|excellent|love/.test(text)) return 'Thank you, Earthling. We keep building. !:-:!';
    return null;
  }

  function buildBrief(raw, mode, memories) {
    var task = clean(raw);
    var crew = assignCrew(task, mode);
    var plan = buildPlan(task, mode);
    var lines = [
      '# David Agent Mission Brief',
      '',
      'Mission: ' + task,
      'Mode: ' + titleCase(mode),
      'Crew: ' + crew.map(function (member) { return member.name; }).join(', '),
      '',
      '## Plan'
    ];
    plan.forEach(function (step, index) { lines.push((index + 1) + '. ' + step); });
    lines.push('', '## Verify', '- Open the result.', '- Check the main path and one failure path.', '- Confirm it is free, clear, and live before calling it done.');
    if (memories && memories.length) {
      lines.push('', '## David remembers');
      memories.forEach(function (memory) { lines.push('- ' + memory); });
    }
    lines.push('', 'David\'s Designs — Free design for the free people of Earth. :-:');
    return lines.join('\n');
  }

  var core = {
    CREW: CREW,
    classifyTask: classifyTask,
    assignCrew: assignCrew,
    buildPlan: buildPlan,
    relevantActions: relevantActions,
    extractMemoryCommand: extractMemoryCommand,
    summarize: summarize,
    calculate: calculate,
    knowledgeAnswer: knowledgeAnswer,
    buildBrief: buildBrief
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = core;
  if (typeof window !== 'undefined') window.DavidAgentCore = core;
  if (typeof document === 'undefined') return;

  function loadState() {
    try {
      var saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '{}');
      return {
        memories: Array.isArray(saved.memories) ? saved.memories : [],
        missions: Array.isArray(saved.missions) ? saved.missions : [],
        history: Array.isArray(saved.history) ? saved.history.slice(-16) : [],
        brainMode: saved.brainMode || 'auto',
        shareMemory: Boolean(saved.shareMemory),
        checked: saved.checked && typeof saved.checked === 'object' ? saved.checked : {},
        toolLog: Array.isArray(saved.toolLog) ? saved.toolLog.slice(-30) : []
      };
    } catch (error) {
      return { memories: [], missions: [], history: [], brainMode: 'auto', shareMemory: false, checked: {}, toolLog: [] };
    }
  }

  var state = loadState();
  var session = null;
  var brainAvailability = 'checking';
  var cloudBrainConfigured = false;
  var cloudBrainLabel = '';
  var cloudStatusText = 'Checking full brain…';
  var deviceStatusText = 'Checking on-device AI…';
  var canWakeDeviceBrain = false;
  var currentBrief = '';
  var currentMissionKey = '';

  function saveState() {
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (error) { /* private mode */ }
  }

  function el(id) { return document.getElementById(id); }
  function make(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function renderMemories() {
    var list = el('david-memory-list');
    var empty = el('david-memory-empty');
    if (!list) return;
    list.textContent = '';
    empty.hidden = state.memories.length > 0;
    state.memories.forEach(function (memory, index) {
      var item = make('li', 'memory-item');
      item.appendChild(make('span', '', memory));
      var remove = make('button', 'mini-button', 'Forget');
      remove.type = 'button';
      remove.setAttribute('aria-label', 'Forget: ' + memory);
      remove.addEventListener('click', function () {
        state.memories.splice(index, 1);
        saveState();
        renderMemories();
      });
      item.appendChild(remove);
      list.appendChild(item);
    });
  }

  function renderBrainStatus() {
    var status = el('david-brain-status');
    var wake = el('david-wake-brain');
    if (status) status.textContent = cloudStatusText + ' ' + deviceStatusText + ' Free Core online.';
    if (wake) wake.hidden = !canWakeDeviceBrain;
  }

  function setBrainStatus(message, canWake) {
    deviceStatusText = message;
    canWakeDeviceBrain = Boolean(canWake);
    renderBrainStatus();
  }

  function davidSystemPrompt() {
    return [
      'You are David :-:, The Original AI agent of David\'s Designs.',
      'Designer David Lee Moyer Jr created you. Mission: I\'m From Earth, free design for the free people of Earth.',
      'Work like a capable personal agent: understand, plan, assign The Davids when useful, act with available tools, verify, and remember durable facts.',
      'Be direct, warm, practical, and honest about limits. Never claim you used tools or completed outside actions when you only planned them.',
      'Crew: Demon David challenges; Demolition David rebuilds; Dumb David simplifies; Data Driven David checks facts and numbers; David Does builds and ships.',
      'Keep answers useful and not bloated. Use :-: or :■: sparingly.'
    ].join(' ');
  }

  function brainUserPrompt(task, mode, plan, crew, includeMemory) {
    var lines = [
      'Mission from the user: ' + task,
      'Mode: ' + mode,
      'Assigned crew: ' + crew.map(function (member) { return member.name + ' (' + member.role + ')'; }).join('; '),
      'Prepared plan: ' + plan.join(' | ')
    ];
    if (includeMemory && state.memories.length) {
      lines.push('Memories the user chose to share: ' + state.memories.slice(-12).join('; '));
    }
    lines.push('Answer as David. Lead with the useful result or decision. Then give the next concrete action. If this needs outside tools you do not have in the page, say exactly what is prepared and what permission or connection is still needed.');
    return lines.join('\n');
  }

  function languageModelOptions() {
    return {
      expectedInputs: [{ type: 'text', languages: ['en'] }],
      expectedOutputs: [{ type: 'text', languages: ['en'] }]
    };
  }

  async function checkBrain() {
    if (!('LanguageModel' in window)) {
      brainAvailability = 'unavailable';
      setBrainStatus('On-device brain is not available in this browser.', false);
      return;
    }
    try {
      brainAvailability = await window.LanguageModel.availability(languageModelOptions());
      if (brainAvailability === 'available') setBrainStatus('On-device brain is ready to wake.', true);
      else if (brainAvailability === 'downloadable') setBrainStatus('On-device brain can download free in Chrome.', true);
      else if (brainAvailability === 'downloading') setBrainStatus('On-device brain is downloading.', true);
      else setBrainStatus('On-device brain is unavailable on this device.', false);
    } catch (error) {
      brainAvailability = 'unavailable';
      setBrainStatus('On-device brain could not be checked.', false);
    }
  }


  async function checkCloudBrain() {
    try {
      var response = await fetch('/api/david-brain', { headers: { Accept: 'application/json' } });
      var data = await response.json();
      cloudBrainConfigured = Boolean(data.fullBrainConfigured);
      cloudBrainLabel = data.provider ? data.provider + (data.model ? ' · ' + data.model : '') : '';
      cloudStatusText = cloudBrainConfigured
        ? 'Full brain online (' + cloudBrainLabel + ').'
        : 'Full-brain route ready; free Pollinations fallback until a private key is connected.';
    } catch (error) {
      cloudBrainConfigured = false;
      cloudStatusText = 'Full-brain route could not be checked.';
    }
    renderBrainStatus();
  }

  async function checkTools() {
    var status = el('david-tools-status');
    var list = el('david-tool-list');
    if (!status || !list) return;
    try {
      var response = await fetch('/api/david-tools', { headers: { Accept: 'application/json' } });
      var data = await response.json();
      if (!response.ok || !Array.isArray(data.tools)) throw new Error('tools unavailable');
      status.textContent = data.tools.length + ' tools online.' +
        (data.signedInAs ? ' Signed in as @' + data.signedInAs + ' — approval actions can use your account.' : ' Sign in on the homepage before approving posts or profile changes.');
      list.textContent = '';
      data.tools.forEach(function (tool) {
        var card = make('article', 'tool-card');
        card.appendChild(make('strong', '', tool.label));
        card.appendChild(make('p', '', tool.description));
        card.appendChild(make('span', 'tool-badge',
          tool.requiresApproval ? 'Approval required' : 'Read tool'));
        list.appendChild(card);
      });
    } catch (error) {
      status.textContent = 'David\'s toolbelt could not be checked right now.';
    }
  }

  async function askPollinationsClassic(task, mode, plan, crew) {
    var controller = new AbortController();
    var timeout = window.setTimeout(function () { controller.abort(); }, 55000);
    try {
      var messages = [{ role: 'system', content: davidSystemPrompt() }]
        .concat(state.history.slice(-8))
        .concat([{ role: 'user', content: brainUserPrompt(task, mode, plan, crew, state.shareMemory) }]);
      var response = await fetch('https://text.pollinations.ai/openai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: 'openai-fast', messages: messages, temperature: 0.7, max_tokens: 900 }),
        signal: controller.signal
      });
      var data = await response.json().catch(function () { return null; });
      var answer = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
      if (!response.ok || !answer) return null;
      return {
        answer: String(answer || '').trim(),
        source: 'Full brain · Pollinations Classic (free, rate-limited)'
      };
    } catch (error) {
      return null;
    } finally {
      window.clearTimeout(timeout);
    }
  }

  async function askCloudBrain(task, mode, plan, crew) {
    var controller = new AbortController();
    var timeout = window.setTimeout(function () { controller.abort(); }, 55000);
    try {
      var response = await fetch('/api/david-brain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          task: task,
          mode: mode,
          crew: crew.map(function (member) { return member.name; }),
          plan: plan,
          memories: state.shareMemory ? state.memories.slice(-12) : [],
          history: state.history.slice(-8)
        }),
        signal: controller.signal
      });
      var data = await response.json().catch(function () { return null; });
      if (response.ok && data && data.answer) {
        cloudBrainConfigured = true;
        cloudBrainLabel = data.provider + (data.model ? ' · ' + data.model : '');
        cloudStatusText = 'Full brain online (' + cloudBrainLabel + ').';
        renderBrainStatus();
        return {
          answer: String(data.answer || '').trim(),
          source: data.source || ('Full brain · ' + data.provider),
          toolCalls: Array.isArray(data.toolCalls) ? data.toolCalls : [],
          pendingActions: Array.isArray(data.pendingActions) ? data.pendingActions : []
        };
      }
      if (data && data.code === 'brain_not_configured') {
        return askPollinationsClassic(task, mode, plan, crew);
      }
      return null;
    } catch (error) {
      return null;
    } finally {
      window.clearTimeout(timeout);
    }
  }

  async function wakeBrain() {
    var wake = el('david-wake-brain');
    if (session) {
      setBrainStatus('On-device brain awake. David is thinking locally.', false);
      return session;
    }
    if (!('LanguageModel' in window)) return null;
    wake.disabled = true;
    setBrainStatus('Waking David\'s on-device brain…', true);
    try {
      var options = languageModelOptions();
      options.initialPrompts = [{ role: 'system', content: davidSystemPrompt() }];
      options.monitor = function (monitor) {
        monitor.addEventListener('downloadprogress', function (event) {
          var percent = Math.round((event.loaded || 0) * 100);
          setBrainStatus('Downloading David\'s free on-device brain… ' + percent + '%', true);
        });
      };
      session = await window.LanguageModel.create(options);
      brainAvailability = 'available';
      setBrainStatus('On-device brain awake. David is thinking locally, for free.', false);
      return session;
    } catch (error) {
      session = null;
      setBrainStatus('On-device brain could not wake here.', true);
      return null;
    } finally {
      wake.disabled = false;
    }
  }

  async function askOnDeviceBrain(task, mode, plan, crew) {
    if (!session) return null;
    try {
      var answer = String(await session.prompt(brainUserPrompt(task, mode, plan, crew, true)) || '').trim();
      return answer ? { answer: answer, source: 'On-device brain + Free Core' } : null;
    } catch (error) {
      return null;
    }
  }

  async function executeApprovedAction(action, status, approve, decline) {
    approve.disabled = true;
    decline.disabled = true;
    status.textContent = 'Working… David is verifying the result.';
    try {
      if (action.actionType === 'client' && action.tool === 'propose_navigation') {
        status.textContent = 'Approved. Opening ' + action.args.path + '…';
        window.location.assign(action.args.path);
        return;
      }
      if (action.actionType === 'client' && action.tool === 'propose_remember') {
        if (state.memories.indexOf(action.args.memory) === -1) state.memories.push(action.args.memory);
        saveState();
        renderMemories();
        status.textContent = 'Approved and saved in David Memory in this browser ✓';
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
          var signIn = make('a', 'action-link', 'Sign in first →');
          signIn.href = '/#accounts';
          status.appendChild(document.createTextNode(' '));
          status.appendChild(signIn);
        }
        approve.disabled = false;
        decline.disabled = false;
        return;
      }
      status.textContent = data.summary + ' ✓';
      if (data.data && data.data.url) {
        var link = make('a', 'action-link', 'Open result →');
        link.href = data.data.url;
        status.appendChild(document.createTextNode(' '));
        status.appendChild(link);
      }
      state.toolLog.push({ tool: data.tool, label: data.label, ok: true, summary: data.summary, at: new Date().toISOString() });
      state.toolLog = state.toolLog.slice(-30);
      saveState();
      checkTools();
    } catch (error) {
      status.textContent = 'That action could not reach David\'s tools. Nothing was claimed as done.';
      approve.disabled = false;
      decline.disabled = false;
    }
  }

  function renderApprovalAction(action) {
    var card = make('article', 'approval-card');
    card.appendChild(make('h4', '', 'Approval needed · ' + action.title));
    card.appendChild(make('p', '', action.description));
    if (action.requiresSignIn) {
      card.appendChild(make('p', 'note', 'Uses your signed-in I\'m From Earth account only after you approve.'));
    }
    var status = make('p', 'approval-status', 'Nothing has happened yet.');
    var actions = make('div', 'approval-actions');
    var approve = make('button', 'btn gold', 'Approve');
    approve.type = 'button';
    var decline = make('button', 'mini-button', 'Decline');
    decline.type = 'button';
    approve.addEventListener('click', function () {
      executeApprovedAction(action, status, approve, decline);
    });
    decline.addEventListener('click', function () {
      approve.disabled = true;
      decline.disabled = true;
      status.textContent = 'Declined. David did not do it.';
    });
    actions.appendChild(approve);
    actions.appendChild(decline);
    card.appendChild(actions);
    card.appendChild(status);
    return card;
  }

  function renderResult(result) {
    var output = el('david-output');
    output.hidden = false;
    output.textContent = '';

    var heading = make('div', 'result-head');
    heading.appendChild(make('span', 'mode-chip', titleCase(result.mode) + ' mode'));
    heading.appendChild(make('span', 'brain-chip', result.source));
    output.appendChild(heading);
    output.appendChild(make('p', 'david-answer', result.answer));

    if (result.crew.length) {
      output.appendChild(make('h3', '', 'Crew assigned'));
      var crewList = make('div', 'crew-chips');
      result.crew.forEach(function (member) {
        var chip = make('a', 'crew-chip', member.face + ' ' + member.name);
        chip.href = member.path || '/davids';
        chip.title = member.role + ' — Groq brain + tools';
        crewList.appendChild(chip);
      });
      output.appendChild(crewList);
    }

    if (result.toolCalls && result.toolCalls.length) {
      output.appendChild(make('h3', '', 'Tools used'));
      var toolLog = make('ul', 'tool-log');
      result.toolCalls.forEach(function (call) {
        toolLog.appendChild(make('li', '', (call.ok ? '✓ ' : '⚠ ') + call.label + ' — ' + call.summary));
      });
      output.appendChild(toolLog);
    }

    if (result.pendingActions && result.pendingActions.length) {
      output.appendChild(make('h3', '', 'Your approval'));
      result.pendingActions.forEach(function (action) {
        output.appendChild(renderApprovalAction(action));
      });
    }

    if (result.plan.length) {
      output.appendChild(make('h3', '', 'Mission plan'));
      var checklist = make('ol', 'mission-checklist');
      result.plan.forEach(function (step, index) {
        var item = make('li', '');
        var label = make('label', '');
        var checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        var key = currentMissionKey + ':' + index;
        checkbox.checked = Boolean(state.checked[key]);
        checkbox.addEventListener('change', function () {
          state.checked[key] = checkbox.checked;
          saveState();
        });
        label.appendChild(checkbox);
        label.appendChild(make('span', '', step));
        item.appendChild(label);
        checklist.appendChild(item);
      });
      output.appendChild(checklist);
    }

    if (result.actions.length) {
      output.appendChild(make('h3', '', 'Act now'));
      var actions = make('div', 'action-row');
      result.actions.forEach(function (action) {
        var link = make('a', 'action-link', action.label + ' →');
        link.href = action.href;
        actions.appendChild(link);
      });
      var search = make('a', 'action-link', 'Research this on the web →');
      search.href = 'https://duckduckgo.com/?q=' + encodeURIComponent(result.task);
      search.target = '_blank';
      search.rel = 'noopener noreferrer';
      actions.appendChild(search);
      output.appendChild(actions);
    }

    var tools = make('div', 'tool-row');
    var copy = make('button', 'mini-button', 'Copy mission brief');
    copy.type = 'button';
    copy.addEventListener('click', async function () {
      try {
        await navigator.clipboard.writeText(currentBrief);
        copy.textContent = 'Copied ✓';
      } catch (error) {
        copy.textContent = 'Copy blocked — download instead';
      }
    });
    var download = make('button', 'mini-button', 'Download brief');
    download.type = 'button';
    download.addEventListener('click', function () {
      var blob = new Blob([currentBrief], { type: 'text/markdown;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var link = document.createElement('a');
      link.href = url;
      link.download = 'david-agent-mission-brief.md';
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    });
    tools.appendChild(copy);
    tools.appendChild(download);
    output.appendChild(tools);
    output.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  async function runDavid(task, requestedMode) {
    var input = clean(task);
    var mode = classifyTask(input, requestedMode);
    var memoryCommand = extractMemoryCommand(input);
    var answer;
    var source = 'Free Core';
    var brainMode = state.brainMode || 'auto';
    var instantAnswer = false;
    var toolCalls = [];
    var pendingActions = [];

    if (!input) {
      answer = knowledgeAnswer('');
      mode = 'answer';
    } else if (memoryCommand && memoryCommand.type === 'remember') {
      if (memoryCommand.value && state.memories.indexOf(memoryCommand.value) === -1) state.memories.push(memoryCommand.value);
      saveState();
      renderMemories();
      answer = 'Remembered in this browser: “' + memoryCommand.value + '.” I will carry it into future missions here.';
      mode = 'memory';
    } else if (memoryCommand && memoryCommand.type === 'forget') {
      var needle = memoryCommand.value.toLowerCase();
      var before = state.memories.length;
      state.memories = needle === 'all' || needle === 'everything' ? [] : state.memories.filter(function (memory) {
        return memory.toLowerCase().indexOf(needle) === -1;
      });
      saveState();
      renderMemories();
      answer = before === state.memories.length
        ? 'I did not find a saved memory matching “' + memoryCommand.value + '.”'
        : 'Forgotten. ' + (before - state.memories.length) + ' browser memor' + (before - state.memories.length === 1 ? 'y' : 'ies') + ' removed.';
      mode = 'memory';
    } else if (memoryCommand && memoryCommand.type === 'show') {
      answer = state.memories.length
        ? 'I remember ' + state.memories.length + ' thing' + (state.memories.length === 1 ? '' : 's') + ' in this browser. They are listed in David Memory below.'
        : 'No browser memories yet. Say “Remember …” and I will keep it here.';
      mode = 'memory';
    } else if (/^summarize\s*:/i.test(input)) {
      answer = summarize(input);
      mode = 'simplify';
      instantAnswer = true;
    } else {
      var math = calculate(input);
      if (math) {
        answer = math.expression + ' = ' + math.result + '. Data Driven David checked the arithmetic.';
        mode = 'data';
        instantAnswer = true;
      } else if (brainMode === 'free-core') {
        answer = knowledgeAnswer(input);
      }
    }

    if (!input || mode === 'memory') instantAnswer = true;
    var crew = assignCrew(input || 'mission', mode);
    var plan = mode === 'memory' ? [] : buildPlan(input || 'mission', mode);

    if (!answer && !instantAnswer && brainMode !== 'free-core') {
      var thinking = el('david-output');
      thinking.hidden = false;
      thinking.textContent = brainMode === 'on-device' ? 'David is thinking locally… :-:' : 'David is thinking with his full brain… :-:';
      var brainResult = null;
      if (brainMode === 'cloud' || brainMode === 'auto') {
        brainResult = await askCloudBrain(input, mode, plan, crew);
      }
      if (!brainResult && (brainMode === 'on-device' || brainMode === 'auto') && session) {
        brainResult = await askOnDeviceBrain(input, mode, plan, crew);
      }
      if (brainResult) {
        answer = brainResult.answer;
        source = brainResult.source;
        toolCalls = brainResult.toolCalls || [];
        pendingActions = brainResult.pendingActions || [];
        toolCalls.forEach(function (call) {
          state.toolLog.push({ tool: call.tool, label: call.label, ok: call.ok, summary: call.summary, at: new Date().toISOString() });
        });
        state.toolLog = state.toolLog.slice(-30);
      } else {
        answer = knowledgeAnswer(input);
        if (answer) source = 'Free Core fallback';
      }
    }
    if (!answer) {
      var topic = topicFrom(input);
      if (mode === 'build') answer = 'Mission accepted. I turned “' + topic + '” into a build plan, assigned the crew, and prepared the next actions. David Does leads execution; I verify before anything is called done.';
      else if (mode === 'research') answer = 'Research mission prepared for “' + topic + '.” I separated the questions, crew, and verification path, and put a live web-research action below.';
      else if (mode === 'challenge') answer = 'Demon David is on it. The plan below attacks “' + topic + '” before the real world gets a chance to.';
      else if (mode === 'simplify') answer = 'Dumb David translation: start with the smallest true version of “' + topic + ',” use plain words, show one example, and end with one next action.';
      else if (mode === 'data') answer = 'Data mission prepared. Define the inputs, check the units and date, calculate in the open, then explain what the result changes.';
      else if (mode === 'plan') answer = 'Plan ready for “' + topic + '.” We start with visible progress, keep it free first, and verify each step.';
      else answer = 'Mission understood: “' + input + '.” I prepared a working plan and the next actions below. Try Auto brain again, or wake my on-device brain in supported Chrome.';
    }

    if (!instantAnswer && brainMode !== 'free-core' && source === 'Free Core') source = 'Free Core fallback';
    currentMissionKey = input.toLowerCase().slice(0, 120);
    currentBrief = buildBrief(input || 'Say hello to David', mode, state.memories);
    state.missions.unshift({ task: input, mode: mode, at: new Date().toISOString() });
    state.missions = state.missions.slice(0, 25);
    if (input && answer && mode !== 'memory') {
      state.history.push({ role: 'user', content: input });
      state.history.push({ role: 'assistant', content: answer.slice(0, 2000) });
      state.history = state.history.slice(-16);
    }
    saveState();

    renderResult({
      task: input,
      mode: mode,
      answer: answer,
      crew: crew,
      plan: plan,
      actions: relevantActions(input),
      source: source,
      toolCalls: toolCalls,
      pendingActions: pendingActions
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    renderMemories();
    renderBrainStatus();
    checkBrain();
    checkCloudBrain();
    checkTools();

    var form = el('david-agent-form');
    var input = el('david-task');
    var mode = el('david-mode');
    var brainModeSelect = el('david-brain-mode');
    var shareMemory = el('david-share-memory');
    brainModeSelect.value = state.brainMode || 'auto';
    shareMemory.checked = Boolean(state.shareMemory);
    brainModeSelect.addEventListener('change', function () {
      state.brainMode = brainModeSelect.value;
      saveState();
    });
    shareMemory.addEventListener('change', function () {
      state.shareMemory = shareMemory.checked;
      saveState();
    });
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      runDavid(input.value, mode.value);
    });

    document.querySelectorAll('[data-david-task]').forEach(function (button) {
      button.addEventListener('click', function () {
        input.value = button.getAttribute('data-david-task');
        mode.value = button.getAttribute('data-david-mode') || 'auto';
        runDavid(input.value, mode.value);
      });
    });

    el('david-wake-brain').addEventListener('click', async function () {
      await wakeBrain();
      if (session && clean(input.value)) runDavid(input.value, mode.value);
    });

    el('david-add-memory').addEventListener('click', function () {
      var memoryInput = el('david-memory-input');
      var value = clean(memoryInput.value);
      if (!value) return;
      if (state.memories.indexOf(value) === -1) state.memories.push(value);
      memoryInput.value = '';
      saveState();
      renderMemories();
    });
  });
}());
