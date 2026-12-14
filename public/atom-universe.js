'use strict';

/**
 * Atom Universe — Travel the cosmos as an atom and land on playable Game Planets.
 * Built for I'm From Earth (David's Designs Studio · imfrom.earth).
 */
(() => {
  const canvas = document.getElementById('game');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;

  // Large scrollable universe bounds
  const UNIVERSE = { w: 2400, h: 1600 };
  const STORAGE_KEY = 'ife_atom_universe_v1';

  // ---------- Audio (Web Audio synth, zero external files) ----------
  let audioCtx = null;
  let soundOn = true;

  function ensureAudio() {
    if (!soundOn) return null;
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freq, duration = 0.09, type = 'sine', gainVal = 0.08, slideTo = null) {
    const ac = ensureAudio();
    if (!ac) return;
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), now + duration);
    g.gain.setValueAtTime(gainVal, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(g);
    g.connect(ac.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  // ---------- Universe Data ----------
  const PLANETS = [
    {
      id: 'earth-dash',
      name: 'Earth',
      gameTitle: 'Earth Dash',
      genre: 'Orbital Landmark Runner',
      stampName: 'Earth Dash Stamp',
      x: 1200,
      y: 800,
      r: 68,
      orbitR: 112,
      col: '#3a86ff',
      accent: '#2a9d8f',
      badge: '🌍',
      desc: 'Sprint across Earth landmarks, leap hazards, and collect golden badges (Goal: 250 pts).'
    },
    {
      id: 'orbital-friends',
      name: 'Orbitia',
      gameTitle: 'Orbital Friends',
      genre: 'Station Module Docking',
      stampName: 'Orbital Builder Stamp',
      x: 1840,
      y: 440,
      r: 56,
      orbitR: 98,
      col: '#e76f51',
      accent: '#f4a261',
      badge: '🛰️',
      desc: 'Align and dock 6 incoming space-station modules onto your rotating orbital hub.'
    },
    {
      id: 'geoguess-live',
      name: 'Terra-Pin',
      gameTitle: 'GeoGuess Live',
      genre: 'World Map Pin-Drop',
      stampName: 'World Navigator Stamp',
      x: 560,
      y: 420,
      r: 58,
      orbitR: 100,
      col: '#e9c46a',
      accent: '#264653',
      badge: '🧭',
      desc: 'Read 5 planet-wide clues and drop your pin on the world map (Goal: 2,500+ pts).'
    },
    {
      id: 'quantum-core',
      name: 'Quanta',
      gameTitle: 'Quantum Dodge',
      genre: 'Arcade Atom Fusion',
      stampName: 'Quantum Core Stamp',
      x: 1880,
      y: 1220,
      r: 54,
      orbitR: 96,
      col: '#9b5de5',
      accent: '#00bbf9',
      badge: '⚡',
      desc: 'Absorb golden protons and dodge dark-matter shards to reach 150 Quantum Energy.'
    },
    {
      id: 'dawnmeadow',
      name: 'Dawnmeadow',
      gameTitle: '2D MMORPG Vale',
      genre: '2D Creature Adventure',
      stampName: 'Dawnmeadow Hero Stamp',
      x: 520,
      y: 1200,
      r: 62,
      orbitR: 106,
      col: '#57cc99',
      accent: '#f5c542',
      badge: '⚔️',
      desc: 'Explore Dawnmeadow Vale in 2D, talk to the Paladin, and capture a wild creature in tall grass.'
    },
    {
      id: 'mission-control',
      name: 'Mission Control',
      gameTitle: 'aiDavid Galaxy Beacon',
      genre: 'Hub & Passport',
      stampName: 'Explorer Beacon',
      x: 1200,
      y: 260,
      r: 48,
      orbitR: 88,
      col: '#f5c542',
      accent: '#123f8f',
      badge: ':-:',
      desc: 'Check your Cosmic Passport, upgrade info, or warp to Six Davids Council & Worlds.'
    }
  ];

  const NEBULAE = [
    { x: 450, y: 380, r: 340, col: 'rgba(58, 134, 255, 0.10)' },
    { x: 1880, y: 460, r: 360, col: 'rgba(231, 111, 81, 0.09)' },
    { x: 1850, y: 1250, r: 340, col: 'rgba(155, 93, 229, 0.11)' },
    { x: 520, y: 1200, r: 360, col: 'rgba(87, 204, 153, 0.09)' },
    { x: 1200, y: 800, r: 420, col: 'rgba(245, 197, 66, 0.07)' }
  ];

  // Deterministic background stars
  const BG_STARS = Array.from({ length: 280 }, (_, i) => ({
    x: ((i * 397) % UNIVERSE.w),
    y: ((i * 613) % UNIVERSE.h),
    s: 1 + (i % 3) * 0.7,
    p: 0.25 + (i % 5) * 0.15, // parallax factor
    a: 0.35 + ((i * 29) % 60) / 100
  }));

  // ---------- Persistent Progress ----------
  function loadSave() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return {
        visited: Array.isArray(raw.visited) ? raw.visited : ['earth-dash'],
        stamps: Array.isArray(raw.stamps) ? raw.stamps : [],
        scores: raw.scores && typeof raw.scores === 'object' ? raw.scores : {},
        starlightTotal: Number(raw.starlightTotal) || 0
      };
    } catch {
      return { visited: ['earth-dash'], stamps: [], scores: {}, starlightTotal: 0 };
    }
  }

  let save = loadSave();
  function persistSave() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(save)); } catch { /* ignore */ }
  }

  // ---------- DOM Elements ----------
  const hudPlace = document.getElementById('hudPlace');
  const hudStars = document.getElementById('hudStars');
  const hudStamps = document.getElementById('hudStamps');
  const hudBoost = document.getElementById('hudBoost');
  const landBtn = document.getElementById('landBtn');
  const soundBtn = document.getElementById('soundBtn');
  const resetBtn = document.getElementById('reset');

  // Planet Game Modal DOM
  const modal = document.getElementById('planetModal');
  const modalBadge = document.getElementById('modalBadge');
  const modalTitle = document.getElementById('modalTitle');
  const modalSub = document.getElementById('modalSub');
  const modalScore = document.getElementById('modalScore');
  const modalHint = document.getElementById('modalHint');
  const miniCanvas = document.getElementById('miniCanvas');
  const miniCtx = miniCanvas ? miniCanvas.getContext('2d') : null;
  const miniControls = document.getElementById('miniControls');
  const modalActionBtn = document.getElementById('modalActionBtn');
  const modalLaunchBtn = document.getElementById('modalLaunchBtn');

  // ---------- Universe State ----------
  let atom = { x: 1200, y: 660, vx: 0, vy: 0, energy: 100, trail: [] };
  let cam = { x: 1200 - W / 2, y: 660 - H / 2 };
  let starlights = [];
  let targetPoint = null;
  let nearPlanet = null;
  let bannerMsg = '';
  let bannerTimer = 0;
  let activeMiniGame = null;
  const keys = Object.create(null);

  function spawnStarlights() {
    starlights = Array.from({ length: 65 }, (_, i) => ({
      x: 120 + ((i * 733 + 190) % (UNIVERSE.w - 240)),
      y: 120 + ((i * 521 + 140) % (UNIVERSE.h - 240)),
      r: 4 + (i % 3),
      taken: false
    }));
  }

  function showBanner(text, frames = 170) {
    bannerMsg = text;
    bannerTimer = frames;
  }

  function updateHud() {
    const collected = starlights.filter((s) => s.taken).length;
    if (hudStars) hudStars.textContent = `★ ${save.starlightTotal + collected}`;
    if (hudStamps) hudStamps.textContent = `Stamps ${save.stamps.length}/5`;
    if (hudBoost) hudBoost.textContent = `⚛ ${Math.round(atom.energy)}%`;
    if (hudPlace) {
      if (nearPlanet) {
        hudPlace.textContent = `Orbiting ${nearPlanet.name} · ${nearPlanet.gameTitle}`;
      } else {
        hudPlace.textContent = 'Deep Space · Milkyway Sector';
      }
    }
    if (landBtn) {
      if (nearPlanet) {
        landBtn.hidden = false;
        landBtn.textContent = `Land on ${nearPlanet.name} — Play ${nearPlanet.gameTitle}`;
      } else {
        landBtn.hidden = true;
      }
    }
  }

  function awardStamp(planetId, scoreVal) {
    const planet = PLANETS.find((p) => p.id === planetId);
    if (!planet) return;
    if (typeof scoreVal === 'number') {
      save.scores[planetId] = Math.max(save.scores[planetId] || 0, scoreVal);
    }
    if (planetId !== 'mission-control' && !save.stamps.includes(planetId)) {
      save.stamps.push(planetId);
      playTone(523.25, 0.12, 'triangle', 0.11);
      setTimeout(() => playTone(659.25, 0.12, 'triangle', 0.11), 110);
      setTimeout(() => playTone(783.99, 0.22, 'triangle', 0.12), 220);
      showBanner(`Stamp earned: ${planet.stampName}! (${save.stamps.length}/5)`, 240);
    }
    persistSave();
    updateHud();
  }

  function resetUniverse(clearProgress = false) {
    if (clearProgress) {
      save = { visited: ['earth-dash'], stamps: [], scores: {}, starlightTotal: 0 };
      persistSave();
    }
    atom = { x: 1200, y: 660, vx: 0, vy: 0, energy: 100, trail: [] };
    cam = { x: atom.x - W / 2, y: atom.y - H / 2 };
    targetPoint = null;
    spawnStarlights();
    showBanner('You are an atom drifting above Earth. Fly to any planet to play!', 220);
    updateHud();
  }

  // ---------- Input Handling ----------
  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    keys[k] = true;
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) {
      e.preventDefault();
    }
    if (activeMiniGame) {
      if (k === 'escape') closePlanetGame();
      else if (activeMiniGame.onKeyDown) activeMiniGame.onKeyDown(k);
      return;
    }
    if ((k === 'enter' || k === 'e') && nearPlanet) {
      openPlanetGame(nearPlanet);
    }
  });

  window.addEventListener('keyup', (e) => {
    keys[e.key.toLowerCase()] = false;
  });

  document.querySelectorAll('.pad button').forEach((btn) => {
    const k = btn.dataset.k;
    const down = (e) => {
      e.preventDefault();
      ensureAudio();
      keys[k] = true;
      targetPoint = null;
    };
    const up = () => { keys[k] = false; };
    btn.addEventListener('pointerdown', down);
    btn.addEventListener('pointerup', up);
    btn.addEventListener('pointerleave', up);
    btn.addEventListener('pointercancel', up);
  });

  canvas.addEventListener('pointerdown', (e) => {
    if (activeMiniGame) return;
    ensureAudio();
    const rect = canvas.getBoundingClientRect();
    const sx = ((e.clientX - rect.left) * W) / rect.width;
    const sy = ((e.clientY - rect.top) * H) / rect.height;
    const wx = sx + cam.x;
    const wy = sy + cam.y;

    // Check if user tapped directly on the planet they are already orbiting
    if (nearPlanet && Math.hypot(wx - nearPlanet.x, wy - nearPlanet.y) <= nearPlanet.orbitR + 18) {
      openPlanetGame(nearPlanet);
      return;
    }

    const clickedPlanet = PLANETS.find((p) => Math.hypot(wx - p.x, wy - p.y) <= p.orbitR + 16);
    targetPoint = clickedPlanet ? { x: clickedPlanet.x, y: clickedPlanet.y, planet: clickedPlanet } : { x: wx, y: wy };
  });

  if (landBtn) {
    landBtn.addEventListener('click', () => {
      ensureAudio();
      if (nearPlanet) openPlanetGame(nearPlanet);
    });
  }

  if (soundBtn) {
    soundBtn.addEventListener('click', () => {
      soundOn = !soundOn;
      soundBtn.textContent = soundOn ? '🔊 Sound On' : '🔇 Sound Off';
      if (soundOn) playTone(520, 0.08, 'sine', 0.08);
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      if (activeMiniGame) closePlanetGame();
      resetUniverse(true);
    });
  }

  if (modalLaunchBtn) {
    modalLaunchBtn.addEventListener('click', () => closePlanetGame());
  }

  // ---------- Universe Physics & Rendering ----------
  function stepUniverse() {
    if (!activeMiniGame) {
      const hasQuantumCore = save.stamps.includes('quantum-core');
      const boosting = Boolean((keys.shift || keys[' '] || keys.boost) && atom.energy > 1);
      const accel = (boosting ? 0.44 : 0.25) * (hasQuantumCore ? 1.15 : 1);

      let manual = false;
      if (keys.arrowleft || keys.a || keys.left) { atom.vx -= accel; manual = true; }
      if (keys.arrowright || keys.d || keys.right) { atom.vx += accel; manual = true; }
      if (keys.arrowup || keys.w || keys.up) { atom.vy -= accel; manual = true; }
      if (keys.arrowdown || keys.s || keys.down) { atom.vy += accel; manual = true; }
      if (manual) targetPoint = null;

      if (targetPoint) {
        const dx = targetPoint.x - atom.x;
        const dy = targetPoint.y - atom.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 18) {
          atom.vx += (dx / dist) * accel * 0.88;
          atom.vy += (dy / dist) * accel * 0.88;
        } else {
          if (targetPoint.planet && nearPlanet && targetPoint.planet.id === nearPlanet.id) {
            openPlanetGame(nearPlanet);
          }
          targetPoint = null;
        }
      }

      if (boosting) {
        atom.energy = Math.max(0, atom.energy - 0.65);
      } else {
        atom.energy = Math.min(100, atom.energy + 0.25);
      }

      // Gravity capture toward nearby planets
      let closest = null;
      let closestDist = Infinity;
      for (const p of PLANETS) {
        const d = Math.hypot(p.x - atom.x, p.y - atom.y);
        if (d < closestDist) {
          closestDist = d;
          closest = p;
        }
        if (d < p.orbitR * 2.2 && d > p.r + 8) {
          atom.vx += ((p.x - atom.x) / d) * 0.045;
          atom.vy += ((p.y - atom.y) / d) * 0.045;
        }
      }

      atom.vx *= 0.965;
      atom.vy *= 0.965;
      const maxSpeed = boosting ? 11 : 7;
      const spd = Math.hypot(atom.vx, atom.vy);
      if (spd > maxSpeed) {
        atom.vx = (atom.vx / spd) * maxSpeed;
        atom.vy = (atom.vy / spd) * maxSpeed;
      }

      atom.x = Math.max(24, Math.min(UNIVERSE.w - 24, atom.x + atom.vx));
      atom.y = Math.max(24, Math.min(UNIVERSE.h - 24, atom.y + atom.vy));

      // Keep atom outside solid planet core
      if (closest && closestDist < closest.r + 12 && closestDist > 0.01) {
        const nx = (atom.x - closest.x) / closestDist;
        const ny = (atom.y - closest.y) / closestDist;
        atom.x = closest.x + nx * (closest.r + 12);
        atom.y = closest.y + ny * (closest.r + 12);
        atom.vx *= 0.5;
        atom.vy *= 0.5;
      }

      // Electron trail
      atom.trail.push({ x: atom.x, y: atom.y, boost: boosting });
      if (atom.trail.length > 18) atom.trail.shift();

      // Collect starlight
      for (const s of starlights) {
        if (!s.taken && Math.hypot(s.x - atom.x, s.y - atom.y) < 24) {
          s.taken = true;
          atom.energy = Math.min(100, atom.energy + 18);
          playTone(740, 0.08, 'sine', 0.06, 980);
          updateHud();
        }
      }

      // Orbit detection
      const prevNear = nearPlanet;
      nearPlanet = closest && closestDist <= closest.orbitR + 18 ? closest : null;
      if (nearPlanet && nearPlanet !== prevNear) {
        if (!save.visited.includes(nearPlanet.id)) {
          save.visited.push(nearPlanet.id);
          persistSave();
        }
        playTone(440, 0.1, 'triangle', 0.06, 560);
        showBanner(`Entered ${nearPlanet.name} orbit — press Enter or tap Land to play!`, 140);
        updateHud();
      } else if (!nearPlanet && prevNear) {
        updateHud();
      } else if (boosting) {
        updateHud();
      }

      // Smooth camera follow
      const targetCamX = Math.max(0, Math.min(UNIVERSE.w - W, atom.x - W / 2));
      const targetCamY = Math.max(0, Math.min(UNIVERSE.h - H, atom.y - H / 2));
      cam.x += (targetCamX - cam.x) * 0.12;
      cam.y += (targetCamY - cam.y) * 0.12;
    }

    drawUniverse();
    requestAnimationFrame(stepUniverse);
  }

  function drawUniverse() {
    ctx.fillStyle = '#040814';
    ctx.fillRect(0, 0, W, H);

    // Parallax starfield
    for (const s of BG_STARS) {
      const sx = ((s.x - cam.x * s.p) % W + W) % W;
      const sy = ((s.y - cam.y * s.p) % H + H) % H;
      ctx.fillStyle = `rgba(230, 240, 255, ${s.a})`;
      ctx.fillRect(sx, sy, s.s, s.s);
    }

    ctx.save();
    ctx.translate(-cam.x, -cam.y);

    // Nebulae clouds
    for (const n of NEBULAE) {
      const g = ctx.createRadialGradient(n.x, n.y, 10, n.x, n.y, n.r);
      g.addColorStop(0, n.col);
      g.addColorStop(1, 'rgba(4, 8, 20, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Cosmic lanes connecting Earth to other Game Planets
    ctx.strokeStyle = 'rgba(245, 197, 66, 0.10)';
    ctx.setLineDash([8, 10]);
    ctx.lineWidth = 2;
    const origin = PLANETS[0];
    for (let i = 1; i < PLANETS.length; i++) {
      ctx.beginPath();
      ctx.moveTo(origin.x, origin.y);
      ctx.lineTo(PLANETS[i].x, PLANETS[i].y);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.lineWidth = 1;

    // Universe border
    ctx.strokeStyle = 'rgba(245, 197, 66, 0.28)';
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, UNIVERSE.w - 20, UNIVERSE.h - 20);
    ctx.lineWidth = 1;

    // Starlights
    const now = Date.now() / 320;
    for (const s of starlights) {
      if (s.taken) continue;
      const pulse = Math.sin(now + s.x) * 1.1;
      ctx.fillStyle = '#ffe08a';
      ctx.beginPath();
      ctx.arc(s.x, s.y, Math.max(2, s.r + pulse), 0, Math.PI * 2);
      ctx.fill();
    }

    // Target waypoint
    if (targetPoint && !targetPoint.planet) {
      ctx.strokeStyle = 'rgba(124, 199, 255, 0.65)';
      ctx.beginPath();
      ctx.arc(targetPoint.x, targetPoint.y, 12 + Math.sin(now * 2) * 3, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Planets
    for (const p of PLANETS) {
      const isNear = nearPlanet && nearPlanet.id === p.id;
      const hasStamp = save.stamps.includes(p.id);

      // Orbit ring
      ctx.strokeStyle = isNear ? 'rgba(245, 197, 66, 0.95)' : (hasStamp ? 'rgba(138, 255, 193, 0.45)' : 'rgba(245, 197, 66, 0.22)');
      ctx.lineWidth = isNear ? 3 : 1.5;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.orbitR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.lineWidth = 1;

      // Planet sphere
      const g = ctx.createRadialGradient(p.x - p.r * 0.35, p.y - p.r * 0.35, 6, p.x, p.y, p.r);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.28, p.col);
      g.addColorStop(1, '#091129');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();

      // Surface accent
      ctx.fillStyle = p.accent;
      ctx.globalAlpha = 0.45;
      ctx.beginPath();
      ctx.arc(p.x - p.r * 0.28, p.y - p.r * 0.12, p.r * 0.26, 0, Math.PI * 2);
      ctx.arc(p.x + p.r * 0.25, p.y + p.r * 0.22, p.r * 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      // Badge inside planet
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 22px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText(p.badge, p.x, p.y + 8);

      // Planet title & game label
      ctx.fillStyle = hasStamp ? '#8affc1' : '#ffe08a';
      ctx.font = '900 16px system-ui';
      ctx.fillText((hasStamp ? '✓ ' : '') + p.name + ' — ' + p.gameTitle, p.x, p.y + p.r + 24);
      ctx.fillStyle = '#a9b6d8';
      ctx.font = '13px system-ui';
      ctx.fillText(p.genre, p.x, p.y + p.r + 42);
    }

    // Atom trail
    for (let i = 0; i < atom.trail.length; i++) {
      const tr = atom.trail[i];
      const alpha = (i / atom.trail.length) * 0.45;
      ctx.fillStyle = tr.boost ? `rgba(245, 197, 66, ${alpha})` : `rgba(124, 199, 255, ${alpha})`;
      ctx.beginPath();
      ctx.arc(tr.x, tr.y, 3 + (i / atom.trail.length) * 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Atom player
    const t = Date.now() / 240;
    const superAtom = save.stamps.includes('quantum-core');
    ctx.save();
    ctx.translate(atom.x, atom.y);
    ctx.strokeStyle = superAtom ? 'rgba(245, 197, 66, 0.9)' : 'rgba(120, 200, 255, 0.85)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 3; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 3 + t * 0.28);
      ctx.beginPath();
      ctx.ellipse(0, 0, 22, 8.5, 0, 0, Math.PI * 2);
      ctx.stroke();
      const ex = Math.cos(t * 2.2 + i * 2.1) * 22;
      const ey = Math.sin(t * 2.2 + i * 2.1) * 8.5;
      ctx.fillStyle = superAtom ? '#ffe08a' : '#7cc7ff';
      ctx.beginPath();
      ctx.arc(ex, ey, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#f5c542';
    ctx.beginPath();
    ctx.arc(0, 0, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#111';
    ctx.font = '900 9px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(':-:', 0, 3);
    ctx.restore();

    ctx.restore(); // end camera transform

    // Cosmic Radar Mini-map (bottom-left)
    const mapW = 156;
    const mapH = 104;
    const mx = 14;
    const my = H - mapH - 14;
    ctx.fillStyle = 'rgba(5, 11, 29, 0.84)';
    ctx.strokeStyle = 'rgba(245, 197, 66, 0.5)';
    ctx.lineWidth = 1.5;
    ctx.fillRect(mx, my, mapW, mapH);
    ctx.strokeRect(mx, my, mapW, mapH);

    for (const p of PLANETS) {
      const px = mx + (p.x / UNIVERSE.w) * mapW;
      const py = my + (p.y / UNIVERSE.h) * mapH;
      ctx.fillStyle = save.stamps.includes(p.id) ? '#8affc1' : p.col;
      ctx.beginPath();
      ctx.arc(px, py, 4.2, 0, Math.PI * 2);
      ctx.fill();
    }
    // Atom dot on radar
    ctx.fillStyle = '#ffe08a';
    ctx.beginPath();
    ctx.arc(mx + (atom.x / UNIVERSE.w) * mapW, my + (atom.y / UNIVERSE.h) * mapH, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a9b6d8';
    ctx.font = 'bold 10px system-ui';
    ctx.textAlign = 'left';
    ctx.fillText('COSMIC RADAR', mx + 6, my + 13);

    // Top banner message
    if (bannerTimer > 0) {
      bannerTimer--;
      ctx.fillStyle = 'rgba(5, 11, 29, 0.85)';
      ctx.strokeStyle = 'rgba(245, 197, 66, 0.65)';
      ctx.fillRect(W / 2 - 290, 14, 580, 38);
      ctx.strokeRect(W / 2 - 290, 14, 580, 38);
      ctx.fillStyle = '#ffe08a';
      ctx.font = 'bold 16px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText(bannerMsg, W / 2, 39);
    }
  }

  // =====================================================================
  // PLANET MINI-GAMES
  // =====================================================================
  function openPlanetGame(planet) {
    if (!modal || !miniCtx) return;
    targetPoint = null;
    atom.vx = 0;
    atom.vy = 0;

    if (activeMiniGame && activeMiniGame.cleanup) activeMiniGame.cleanup();
    modal.hidden = false;
    modalBadge.textContent = planet.badge;
    modalTitle.textContent = `${planet.name} — ${planet.gameTitle}`;
    modalSub.textContent = planet.desc;
    modalScore.textContent = `Best: ${save.scores[planet.id] || 0}`;
    miniControls.textContent = '';
    if (modalActionBtn) {
      modalActionBtn.hidden = true;
      modalActionBtn.onclick = null;
    }

    playTone(392, 0.08, 'triangle', 0.08, 660);

    const factories = {
      'earth-dash': createEarthDashGame,
      'orbital-friends': createOrbitalFriendsGame,
      'geoguess-live': createGeoGuessGame,
      'quantum-core': createQuantumDodgeGame,
      'dawnmeadow': createDawnmeadowGame,
      'mission-control': createMissionControlHub
    };

    const create = factories[planet.id] || createMissionControlHub;
    activeMiniGame = create(planet);
    runMiniLoop();
  }

  function closePlanetGame() {
    if (activeMiniGame && activeMiniGame.cleanup) activeMiniGame.cleanup();
    activeMiniGame = null;
    if (modal) modal.hidden = true;
    playTone(520, 0.09, 'sine', 0.07, 300);
    updateHud();
  }

  let miniRaf = 0;
  function runMiniLoop() {
    cancelAnimationFrame(miniRaf);
    if (!activeMiniGame) return;
    if (activeMiniGame.step) activeMiniGame.step();
    if (activeMiniGame.draw) activeMiniGame.draw();
    miniRaf = requestAnimationFrame(runMiniLoop);
  }

  function addMiniButton(label, onClick) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn ghost';
    b.textContent = label;
    b.addEventListener('click', () => { ensureAudio(); onClick(); });
    miniControls.appendChild(b);
    return b;
  }

  // ---------- 1. Earth Dash (Endless Runner) ----------
  function createEarthDashGame(planet) {
    const MW = miniCanvas.width;
    const MH = miniCanvas.height;
    const GROUND = MH - 58;
    let player = { x: 90, y: GROUND, vy: 0, jumps: 0 };
    let obstacles = [];
    let badges = [];
    let score = 0;
    let speed = 4.6;
    let tick = 0;
    let over = false;
    let stamped = false;

    modalHint.textContent = 'Space / ↑ / Click canvas to Jump (Double-jump enabled!). Reach 250 pts for the Earth Dash Stamp.';
    addMiniButton('Jump (Space)', jump);
    addMiniButton('Restart Run', reset);

    function reset() {
      player = { x: 90, y: GROUND, vy: 0, jumps: 0 };
      obstacles = [];
      badges = [];
      score = 0;
      speed = 4.6;
      tick = 0;
      over = false;
    }

    function jump() {
      if (over) { reset(); return; }
      if (player.jumps < 2) {
        player.vy = -10.8;
        player.jumps += 1;
        playTone(420 + player.jumps * 140, 0.08, 'sine', 0.08, 700);
      }
    }

    const onPtr = (e) => { e.preventDefault(); jump(); };
    miniCanvas.addEventListener('pointerdown', onPtr);

    return {
      onKeyDown(k) {
        if (k === ' ' || k === 'arrowup' || k === 'w') jump();
      },
      step() {
        if (over) return;
        tick++;
        score += 0.25;
        speed = Math.min(8.8, 4.6 + score / 160);

        player.vy += 0.56;
        player.y += player.vy;
        if (player.y >= GROUND) {
          player.y = GROUND;
          player.vy = 0;
          player.jumps = 0;
        }

        if (tick % 68 === 0) {
          const types = ['Pyramid', 'Tower', 'Crater'];
          const h = 28 + (tick % 3) * 10;
          obstacles.push({ x: MW + 30, w: 26, h, label: types[tick % 3] });
        }
        if (tick % 45 === 0) {
          badges.push({ x: MW + 30, y: GROUND - 45 - ((tick * 17) % 75), taken: false });
        }

        for (const o of obstacles) {
          o.x -= speed;
          if (Math.abs(o.x - player.x) < 18 && player.y > GROUND - o.h + 4) {
            over = true;
            playTone(180, 0.22, 'sawtooth', 0.08, 90);
          }
        }
        obstacles = obstacles.filter((o) => o.x > -40);

        for (const b of badges) {
          b.x -= speed;
          if (!b.taken && Math.hypot(b.x - player.x, b.y - (player.y - 16)) < 26) {
            b.taken = true;
            score += 25;
            playTone(760, 0.08, 'triangle', 0.08, 980);
          }
        }
        badges = badges.filter((b) => !b.taken && b.x > -30);

        const intScore = Math.floor(score);
        if (!stamped && intScore >= 250) {
          stamped = true;
          awardStamp(planet.id, intScore);
        }
        modalScore.textContent = `Score: ${intScore} · Best: ${Math.max(intScore, save.scores[planet.id] || 0)}`;
      },
      draw() {
        miniCtx.fillStyle = '#071430';
        miniCtx.fillRect(0, 0, MW, MH);
        // Distant landmarks silhouette
        miniCtx.fillStyle = '#0f2554';
        miniCtx.beginPath();
        miniCtx.moveTo(140, GROUND); miniCtx.lineTo(190, GROUND - 58); miniCtx.lineTo(240, GROUND);
        miniCtx.moveTo(470, GROUND); miniCtx.lineTo(482, GROUND - 86); miniCtx.lineTo(494, GROUND);
        miniCtx.fill();

        // Ground
        miniCtx.fillStyle = '#2a9d8f';
        miniCtx.fillRect(0, GROUND, MW, MH - GROUND);
        miniCtx.fillStyle = '#f5c542';
        miniCtx.fillRect(0, GROUND, MW, 3);

        // Badges
        for (const b of badges) {
          miniCtx.fillStyle = '#ffe08a';
          miniCtx.beginPath();
          miniCtx.arc(b.x, b.y, 10, 0, Math.PI * 2);
          miniCtx.fill();
          miniCtx.fillStyle = '#111';
          miniCtx.font = 'bold 11px system-ui';
          miniCtx.textAlign = 'center';
          miniCtx.fillText('★', b.x, b.y + 4);
        }

        // Obstacles
        for (const o of obstacles) {
          miniCtx.fillStyle = '#e76f51';
          miniCtx.beginPath();
          miniCtx.moveTo(o.x - o.w / 2, GROUND);
          miniCtx.lineTo(o.x, GROUND - o.h);
          miniCtx.lineTo(o.x + o.w / 2, GROUND);
          miniCtx.closePath();
          miniCtx.fill();
        }

        // Atom Runner
        miniCtx.fillStyle = '#f5c542';
        miniCtx.beginPath();
        miniCtx.arc(player.x, player.y - 16, 15, 0, Math.PI * 2);
        miniCtx.fill();
        miniCtx.strokeStyle = '#7cc7ff';
        miniCtx.lineWidth = 2;
        miniCtx.beginPath();
        miniCtx.arc(player.x, player.y - 16, 20, 0, Math.PI * 2);
        miniCtx.stroke();
        miniCtx.fillStyle = '#111';
        miniCtx.font = '900 12px monospace';
        miniCtx.textAlign = 'center';
        miniCtx.fillText(':-:', player.x, player.y - 12);

        if (over) {
          save.scores[planet.id] = Math.max(save.scores[planet.id] || 0, Math.floor(score));
          persistSave();
          miniCtx.fillStyle = 'rgba(4, 8, 20, 0.78)';
          miniCtx.fillRect(0, 0, MW, MH);
          miniCtx.fillStyle = '#ffe08a';
          miniCtx.font = '900 26px system-ui';
          miniCtx.fillText(`Run Complete! Score: ${Math.floor(score)}`, MW / 2, MH / 2 - 10);
          miniCtx.fillStyle = '#eef2ff';
          miniCtx.font = '16px system-ui';
          miniCtx.fillText('Press Space or click to dash again', MW / 2, MH / 2 + 24);
        }
      },
      cleanup() { miniCanvas.removeEventListener('pointerdown', onPtr); }
    };
  }

  // ---------- 2. Orbital Friends (Station Docking) ----------
  function createOrbitalFriendsGame(planet) {
    const MW = miniCanvas.width;
    const MH = miniCanvas.height;
    const MODULES = ['Solar Wing', 'Habitat Ring', 'Comms Dish', 'Rocket Core', 'Observatory', 'Garden Pod'];
    let hubX = MW / 2;
    let docked = 0;
    let misses = 0;
    let current = spawnModule();
    let complete = false;

    function spawnModule() {
      return {
        name: MODULES[docked % MODULES.length],
        x: 70 + Math.random() * (MW - 140),
        y: 26,
        vy: 1.85 + docked * 0.25,
        vx: (Math.random() - 0.5) * 1.4
      };
    }

    modalHint.textContent = 'Move the orbital hub with ← / → or click/drag to catch & dock 6 space-station modules!';
    addMiniButton('← Hub Left', () => { hubX = Math.max(60, hubX - 42); });
    addMiniButton('Hub Right →', () => { hubX = Math.min(MW - 60, hubX + 42); });
    addMiniButton('Restart Station', () => { docked = 0; misses = 0; complete = false; current = spawnModule(); });

    const onPtrMove = (e) => {
      const rect = miniCanvas.getBoundingClientRect();
      hubX = Math.max(60, Math.min(MW - 60, ((e.clientX - rect.left) * MW) / rect.width));
    };
    miniCanvas.addEventListener('pointerdown', onPtrMove);
    miniCanvas.addEventListener('pointermove', onPtrMove);

    return {
      onKeyDown(k) {
        if (k === 'arrowleft' || k === 'a') hubX = Math.max(60, hubX - 34);
        if (k === 'arrowright' || k === 'd') hubX = Math.min(MW - 60, hubX + 34);
      },
      step() {
        if (complete) return;
        if (keys.arrowleft || keys.a || keys.left) hubX = Math.max(60, hubX - 6);
        if (keys.arrowright || keys.d || keys.right) hubX = Math.min(MW - 60, hubX + 6);

        current.x += current.vx;
        current.y += current.vy;
        if (current.x < 45 || current.x > MW - 45) current.vx *= -1;

        const dockY = MH - 74;
        if (current.y >= dockY - 12 && current.y <= dockY + 18 && Math.abs(current.x - hubX) < 58) {
          docked += 1;
          playTone(540 + docked * 55, 0.1, 'triangle', 0.09, 800);
          if (docked >= 6) {
            complete = true;
            const finalScore = Math.max(100, 600 - misses * 60);
            awardStamp(planet.id, finalScore);
          } else {
            current = spawnModule();
          }
        } else if (current.y > MH + 10) {
          misses += 1;
          playTone(210, 0.12, 'sawtooth', 0.06, 140);
          current = spawnModule();
        }
        modalScore.textContent = `Docked: ${docked}/6 · Drifted: ${misses}`;
      },
      draw() {
        miniCtx.fillStyle = '#050c20';
        miniCtx.fillRect(0, 0, MW, MH);
        // Blue marble horizon below
        miniCtx.fillStyle = '#1b4d9e';
        miniCtx.beginPath();
        miniCtx.arc(MW / 2, MH + 250, 320, 0, Math.PI * 2);
        miniCtx.fill();

        // Orbital hub
        const dockY = MH - 62;
        miniCtx.fillStyle = '#f5c542';
        miniCtx.fillRect(hubX - 48, dockY, 96, 16);
        for (let i = 0; i < docked; i++) {
          miniCtx.fillStyle = i % 2 === 0 ? '#8affc1' : '#7cc7ff';
          miniCtx.fillRect(hubX - 42 + i * 15, dockY - 14, 12, 12);
        }
        miniCtx.fillStyle = '#eef2ff';
        miniCtx.font = 'bold 12px system-ui';
        miniCtx.textAlign = 'center';
        miniCtx.fillText(`ORBITAL STATION (${docked}/6)`, hubX, dockY + 34);

        if (!complete) {
          miniCtx.fillStyle = '#e76f51';
          miniCtx.strokeStyle = '#ffe08a';
          miniCtx.fillRect(current.x - 36, current.y - 14, 72, 26);
          miniCtx.strokeRect(current.x - 36, current.y - 14, 72, 26);
          miniCtx.fillStyle = '#fff';
          miniCtx.font = 'bold 11px system-ui';
          miniCtx.fillText(current.name, current.x, current.y + 3);
        } else {
          miniCtx.fillStyle = 'rgba(4, 8, 20, 0.72)';
          miniCtx.fillRect(0, 0, MW, MH);
          miniCtx.fillStyle = '#8affc1';
          miniCtx.font = '900 26px system-ui';
          miniCtx.fillText('Station Complete! Orbital Friends Online 🛰️', MW / 2, MH / 2);
        }
      },
      cleanup() {
        miniCanvas.removeEventListener('pointerdown', onPtrMove);
        miniCanvas.removeEventListener('pointermove', onPtrMove);
      }
    };
  }

  // ---------- 3. GeoGuess Live (World Map Pin-Drop) ----------
  function createGeoGuessGame(planet) {
    const MW = miniCanvas.width;
    const MH = miniCanvas.height;
    // Normalized [0..1, 0..1] equirectangular map positions
    const ROUNDS = [
      { clue: 'Round 1: Giza Pyramids & Nile Delta (Egypt)', tx: 0.585, ty: 0.365 },
      { clue: 'Round 2: Mount Fuji & Tokyo Bay (Japan)', tx: 0.875, ty: 0.335 },
      { clue: 'Round 3: Christ the Redeemer & Guanabara Bay (Brazil)', tx: 0.375, ty: 0.655 },
      { clue: 'Round 4: Eiffel Tower on the Seine (France)', tx: 0.505, ty: 0.255 },
      { clue: 'Round 5: Sydney Opera House Harbor (Australia)', tx: 0.905, ty: 0.725 }
    ];
    let idx = 0;
    let totalScore = 0;
    let guess = null;
    let revealed = false;
    let finished = false;

    modalHint.textContent = 'Click anywhere on the world map to drop your pin!';
    const nextBtn = addMiniButton('Next Round →', advanceRound);
    nextBtn.hidden = true;
    addMiniButton('Restart GeoGuess', () => {
      idx = 0; totalScore = 0; guess = null; revealed = false; finished = false; nextBtn.hidden = true;
      modalHint.textContent = ROUNDS[0].clue;
    });
    modalHint.textContent = ROUNDS[0].clue;

    function advanceRound() {
      if (finished) return;
      idx += 1;
      guess = null;
      revealed = false;
      nextBtn.hidden = true;
      if (idx >= ROUNDS.length) {
        finished = true;
        modalHint.textContent = `Finished! Total Score: ${totalScore} / 5000`;
        if (totalScore >= 2500) awardStamp(planet.id, totalScore);
      } else {
        modalHint.textContent = ROUNDS[idx].clue;
      }
    }

    const onPtr = (e) => {
      if (finished || revealed) return;
      const rect = miniCanvas.getBoundingClientRect();
      const gx = (e.clientX - rect.left) / rect.width;
      const gy = (e.clientY - rect.top) / rect.height;
      guess = { x: gx, y: gy };
      revealed = true;
      const cur = ROUNDS[idx];
      const dist = Math.hypot(gx - cur.tx, gy - cur.ty);
      const pts = Math.max(0, Math.round(1000 - dist * 2400));
      totalScore += pts;
      playTone(pts > 500 ? 680 : 340, 0.14, 'triangle', 0.09);
      modalScore.textContent = `Last Pin: +${pts} pts · Total: ${totalScore}`;
      nextBtn.hidden = false;
      nextBtn.textContent = idx === ROUNDS.length - 1 ? 'Finish Challenge' : 'Next Round →';
    };
    miniCanvas.addEventListener('pointerdown', onPtr);

    // Simple stylized world continents polygons in [0..1] space
    const CONTINENTS = [
      [[0.10,0.16],[0.30,0.14],[0.33,0.34],[0.24,0.44],[0.18,0.40],[0.12,0.28]], // N America
      [[0.26,0.48],[0.38,0.52],[0.40,0.72],[0.32,0.88],[0.28,0.68]], // S America
      [[0.46,0.15],[0.62,0.13],[0.64,0.29],[0.47,0.31]], // Europe
      [[0.47,0.34],[0.62,0.35],[0.63,0.60],[0.55,0.74],[0.48,0.52]], // Africa
      [[0.62,0.14],[0.92,0.18],[0.91,0.48],[0.74,0.50],[0.64,0.35]], // Asia
      [[0.80,0.62],[0.94,0.62],[0.93,0.80],[0.81,0.78]] // Australia
    ];

    return {
      step() {},
      draw() {
        miniCtx.fillStyle = '#071b42';
        miniCtx.fillRect(0, 0, MW, MH);
        // Lat/lon grid
        miniCtx.strokeStyle = 'rgba(124, 199, 255, 0.12)';
        for (let i = 1; i < 6; i++) {
          miniCtx.beginPath(); miniCtx.moveTo(0, (MH / 6) * i); miniCtx.lineTo(MW, (MH / 6) * i); miniCtx.stroke();
          miniCtx.beginPath(); miniCtx.moveTo((MW / 6) * i, 0); miniCtx.lineTo((MW / 6) * i, MH); miniCtx.stroke();
        }
        // Continents
        miniCtx.fillStyle = '#2a9d8f';
        miniCtx.strokeStyle = '#8affc1';
        for (const poly of CONTINENTS) {
          miniCtx.beginPath();
          poly.forEach(([px, py], i) => {
            if (i === 0) miniCtx.moveTo(px * MW, py * MH);
            else miniCtx.lineTo(px * MW, py * MH);
          });
          miniCtx.closePath();
          miniCtx.fill();
          miniCtx.stroke();
        }

        if (!finished && revealed && guess) {
          const cur = ROUNDS[idx];
          miniCtx.strokeStyle = '#ffe08a';
          miniCtx.setLineDash([5, 5]);
          miniCtx.beginPath();
          miniCtx.moveTo(guess.x * MW, guess.y * MH);
          miniCtx.lineTo(cur.tx * MW, cur.ty * MH);
          miniCtx.stroke();
          miniCtx.setLineDash([]);

          // User pin
          miniCtx.fillStyle = '#e76f51';
          miniCtx.beginPath(); miniCtx.arc(guess.x * MW, guess.y * MH, 7, 0, Math.PI * 2); miniCtx.fill();
          // Actual target
          miniCtx.fillStyle = '#f5c542';
          miniCtx.beginPath(); miniCtx.arc(cur.tx * MW, cur.ty * MH, 8, 0, Math.PI * 2); miniCtx.fill();
        }
        if (finished) {
          miniCtx.fillStyle = 'rgba(4, 8, 20, 0.78)';
          miniCtx.fillRect(0, 0, MW, MH);
          miniCtx.fillStyle = totalScore >= 2500 ? '#8affc1' : '#ffe08a';
          miniCtx.font = '900 26px system-ui';
          miniCtx.textAlign = 'center';
          miniCtx.fillText(`GeoGuess Complete: ${totalScore} / 5000`, MW / 2, MH / 2);
        }
      },
      cleanup() { miniCanvas.removeEventListener('pointerdown', onPtr); }
    };
  }

  // ---------- 4. Quantum Dodge (Arcade Atom Fusion) ----------
  function createQuantumDodgeGame(planet) {
    const MW = miniCanvas.width;
    const MH = miniCanvas.height;
    let p = { x: MW / 2, y: MH / 2 };
    let items = [];
    let energy = 0;
    let hits = 0;
    let tick = 0;
    let done = false;

    modalHint.textContent = 'Move with Arrows/WASD or pointer. Collect gold protons (+15), dodge red shards! Goal: 150 Energy.';
    addMiniButton('Restart Fusion', () => { energy = 0; hits = 0; items = []; done = false; });

    const onPtrMove = (e) => {
      const rect = miniCanvas.getBoundingClientRect();
      p.x = Math.max(16, Math.min(MW - 16, ((e.clientX - rect.left) * MW) / rect.width));
      p.y = Math.max(16, Math.min(MH - 16, ((e.clientY - rect.top) * MH) / rect.height));
    };
    miniCanvas.addEventListener('pointerdown', onPtrMove);
    miniCanvas.addEventListener('pointermove', onPtrMove);

    return {
      step() {
        if (done) return;
        tick++;
        if (keys.arrowleft || keys.a) p.x -= 5;
        if (keys.arrowright || keys.d) p.x += 5;
        if (keys.arrowup || keys.w) p.y -= 5;
        if (keys.arrowdown || keys.s) p.y += 5;
        p.x = Math.max(16, Math.min(MW - 16, p.x));
        p.y = Math.max(16, Math.min(MH - 16, p.y));

        if (tick % 22 === 0) {
          const good = Math.random() < 0.45;
          const side = Math.floor(Math.random() * 4);
          let sx = 0, sy = 0, vx = 0, vy = 0;
          if (side === 0) { sx = 0; sy = Math.random() * MH; vx = 2.6 + Math.random() * 2; vy = (Math.random() - 0.5) * 2; }
          else if (side === 1) { sx = MW; sy = Math.random() * MH; vx = -(2.6 + Math.random() * 2); vy = (Math.random() - 0.5) * 2; }
          else if (side === 2) { sx = Math.random() * MW; sy = 0; vx = (Math.random() - 0.5) * 2; vy = 2.6 + Math.random() * 2; }
          else { sx = Math.random() * MW; sy = MH; vx = (Math.random() - 0.5) * 2; vy = -(2.6 + Math.random() * 2); }
          items.push({ x: sx, y: sy, vx, vy, good });
        }

        for (const it of items) {
          it.x += it.vx;
          it.y += it.vy;
          if (Math.hypot(it.x - p.x, it.y - p.y) < 22) {
            it.dead = true;
            if (it.good) {
              energy += 15;
              playTone(700 + energy * 2, 0.08, 'sine', 0.07, 980);
            } else {
              hits += 1;
              energy = Math.max(0, energy - 20);
              playTone(170, 0.15, 'sawtooth', 0.07, 90);
            }
          }
        }
        items = items.filter((it) => !it.dead && it.x > -20 && it.x < MW + 20 && it.y > -20 && it.y < MH + 20);
        if (energy >= 150) {
          done = true;
          awardStamp(planet.id, Math.max(150, 300 - hits * 30));
        }
        modalScore.textContent = `Energy: ${energy}/150 · Hits: ${hits}`;
      },
      draw() {
        miniCtx.fillStyle = '#070518';
        miniCtx.fillRect(0, 0, MW, MH);
        for (const it of items) {
          miniCtx.fillStyle = it.good ? '#f5c542' : '#e63946';
          miniCtx.beginPath();
          miniCtx.arc(it.x, it.y, it.good ? 8 : 9, 0, Math.PI * 2);
          miniCtx.fill();
        }
        miniCtx.strokeStyle = '#00bbf9';
        miniCtx.lineWidth = 2;
        miniCtx.beginPath();
        miniCtx.arc(p.x, p.y, 18, 0, Math.PI * 2);
        miniCtx.stroke();
        miniCtx.fillStyle = '#f5c542';
        miniCtx.beginPath();
        miniCtx.arc(p.x, p.y, 9, 0, Math.PI * 2);
        miniCtx.fill();

        if (done) {
          miniCtx.fillStyle = 'rgba(4, 8, 20, 0.78)';
          miniCtx.fillRect(0, 0, MW, MH);
          miniCtx.fillStyle = '#8affc1';
          miniCtx.font = '900 24px system-ui';
          miniCtx.textAlign = 'center';
          miniCtx.fillText('Supernova Charge! Universe Boost Upgraded ⚡', MW / 2, MH / 2);
        }
      },
      cleanup() {
        miniCanvas.removeEventListener('pointerdown', onPtrMove);
        miniCanvas.removeEventListener('pointermove', onPtrMove);
      }
    };
  }

  // ---------- 5. Dawnmeadow Vale (Mini 2D MMORPG / Creature Capture) ----------
  function createDawnmeadowGame(planet) {
    const MW = miniCanvas.width;
    const MH = miniCanvas.height;
    const COLS = 16;
    const ROWS = 9;
    const TILE = 36;
    const OX = (MW - COLS * TILE) / 2;
    const OY = (MH - ROWS * TILE) / 2;

    // 0=meadow, 1=tall grass, 2=water, 3=paladin NPC
    const MAP = [
      [2,2,0,0,0,1,1,1,1,0,0,0,0,1,1,0],
      [2,0,0,3,0,1,1,1,0,0,0,0,0,1,1,0],
      [0,0,0,0,0,0,1,0,0,0,2,2,0,0,0,0],
      [0,1,1,0,0,0,0,0,0,2,2,2,0,1,1,1],
      [0,1,1,1,0,0,0,0,0,0,2,0,0,1,1,1],
      [0,0,1,0,0,0,0,1,1,0,0,0,0,0,1,0],
      [0,0,0,0,0,0,1,1,1,1,0,0,0,0,0,0],
      [1,1,0,0,0,0,0,1,1,0,0,0,2,2,0,0],
      [1,1,1,0,0,0,0,0,0,0,0,0,2,2,0,0]
    ];

    const CREATURES = ['Orbit Slime', 'Dawnmeadow Fox', 'Starlight Sprout'];
    let px = 4, py = 4;
    let battle = null;
    let captured = 0;

    modalHint.textContent = 'Walk Dawnmeadow Vale (Arrows/WASD). Step into dark green tall grass to meet & capture wild creatures!';
    addMiniButton('↑', () => move(0, -1));
    addMiniButton('←', () => move(-1, 0));
    addMiniButton('↓', () => move(0, 1));
    addMiniButton('→', () => move(1, 0));

    const battleBtn = addMiniButton('Throw Atom Orb!', () => {
      if (!battle) return;
      captured += 1;
      playTone(620, 0.1, 'triangle', 0.1, 920);
      modalHint.textContent = `Captured ${battle.name}! (${captured} captured in Dawnmeadow Vale)`;
      battle = null;
      battleBtn.hidden = true;
      awardStamp(planet.id, captured * 100);
    });
    battleBtn.hidden = true;

    function move(dx, dy) {
      if (battle) return;
      const nx = px + dx;
      const ny = py + dy;
      if (nx < 0 || nx >= COLS || ny < 0 || ny >= ROWS) return;
      const tile = MAP[ny][nx];
      if (tile === 2) return;
      if (tile === 3) {
        modalHint.textContent = 'Paladin: "Welcome, Atom Traveler! Step into tall grass to capture a Dawnmeadow creature."';
        playTone(480, 0.08, 'sine', 0.06);
        return;
      }
      px = nx;
      py = ny;
      playTone(310, 0.04, 'sine', 0.03);
      if (tile === 1 && Math.random() < 0.35) {
        const name = CREATURES[Math.floor(Math.random() * CREATURES.length)];
        battle = { name };
        battleBtn.hidden = false;
        modalHint.textContent = `A wild ${name} appeared in the tall grass! Click "Throw Atom Orb!" (or press Space) to capture it!`;
        playTone(540, 0.12, 'square', 0.06, 780);
      }
      modalScore.textContent = `Creatures Captured: ${captured}`;
    }

    return {
      onKeyDown(k) {
        if (battle && (k === ' ' || k === 'enter')) {
          battleBtn.click();
          return;
        }
        if (k === 'arrowup' || k === 'w') move(0, -1);
        if (k === 'arrowdown' || k === 's') move(0, 1);
        if (k === 'arrowleft' || k === 'a') move(-1, 0);
        if (k === 'arrowright' || k === 'd') move(1, 0);
      },
      step() {},
      draw() {
        miniCtx.fillStyle = '#071426';
        miniCtx.fillRect(0, 0, MW, MH);
        for (let r = 0; r < ROWS; r++) {
          for (let c = 0; c < COLS; c++) {
            const x = OX + c * TILE;
            const y = OY + r * TILE;
            const t = MAP[r][c];
            miniCtx.fillStyle = t === 2 ? '#1f6feb' : (t === 1 ? '#1c6b42' : '#40916c');
            miniCtx.fillRect(x, y, TILE - 1, TILE - 1);
            if (t === 1) {
              miniCtx.fillStyle = '#8affc1';
              miniCtx.font = '14px system-ui';
              miniCtx.textAlign = 'center';
              miniCtx.fillText('🌿', x + TILE / 2, y + TILE / 2 + 5);
            } else if (t === 3) {
              miniCtx.fillStyle = '#ffe08a';
              miniCtx.font = '18px system-ui';
              miniCtx.textAlign = 'center';
              miniCtx.fillText('🛡️', x + TILE / 2, y + TILE / 2 + 6);
            }
          }
        }
        // Player hero
        miniCtx.fillStyle = '#f5c542';
        miniCtx.beginPath();
        miniCtx.arc(OX + px * TILE + TILE / 2, OY + py * TILE + TILE / 2, 12, 0, Math.PI * 2);
        miniCtx.fill();
        miniCtx.fillStyle = '#111';
        miniCtx.font = '900 10px monospace';
        miniCtx.textAlign = 'center';
        miniCtx.fillText(':-:', OX + px * TILE + TILE / 2, OY + py * TILE + TILE / 2 + 4);

        if (battle) {
          miniCtx.fillStyle = 'rgba(5, 11, 29, 0.90)';
          miniCtx.strokeStyle = '#f5c542';
          miniCtx.fillRect(MW / 2 - 200, MH / 2 - 65, 400, 130);
          miniCtx.strokeRect(MW / 2 - 200, MH / 2 - 65, 400, 130);
          miniCtx.fillStyle = '#ffe08a';
          miniCtx.font = '900 20px system-ui';
          miniCtx.fillText(`Wild ${battle.name}!`, MW / 2, MH / 2 - 14);
          miniCtx.fillStyle = '#8affc1';
          miniCtx.font = '15px system-ui';
          miniCtx.fillText('Press Space or click "Throw Atom Orb!" below', MW / 2, MH / 2 + 22);
        }
      },
      cleanup() {}
    };
  }

  // ---------- 6. Mission Control Hub ----------
  function createMissionControlHub() {
    const MW = miniCanvas.width;
    const MH = miniCanvas.height;
    modalHint.textContent = 'Collect all 5 Planet Stamps across the universe! You can also visit Worlds or the Six Davids Council.';
    addMiniButton('Open Worlds Map', () => { window.top.location.href = '/worlds'; });
    addMiniButton('Open 2D MMORPG Page', () => { window.top.location.href = '/mmorpg'; });
    addMiniButton('Visit Six Davids Council', () => { window.top.location.href = '/council'; });

    return {
      step() {},
      draw() {
        miniCtx.fillStyle = '#060d24';
        miniCtx.fillRect(0, 0, MW, MH);
        miniCtx.fillStyle = '#f5c542';
        miniCtx.font = '900 24px system-ui';
        miniCtx.textAlign = 'center';
        miniCtx.fillText('COSMIC PASSPORT — :-:', MW / 2, 52);

        const gamePlanets = PLANETS.slice(0, 5);
        gamePlanets.forEach((p, i) => {
          const y = 96 + i * 44;
          const got = save.stamps.includes(p.id);
          miniCtx.fillStyle = got ? 'rgba(138, 255, 193, 0.14)' : 'rgba(255, 255, 255, 0.05)';
          miniCtx.fillRect(80, y - 24, MW - 160, 34);
          miniCtx.fillStyle = got ? '#8affc1' : '#a9b6d8';
          miniCtx.font = 'bold 16px system-ui';
          miniCtx.textAlign = 'left';
          miniCtx.fillText(`${p.badge}  ${p.name} — ${p.gameTitle}`, 100, y - 2);
          miniCtx.textAlign = 'right';
          miniCtx.fillText(got ? `✓ ${p.stampName}` : 'Not mastered yet', MW - 100, y - 2);
        });
      },
      cleanup() {}
    };
  }

  // Boot universe
  resetUniverse(false);
  requestAnimationFrame(stepUniverse);
})();
