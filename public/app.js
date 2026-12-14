'use strict';
const $ = (s) => document.querySelector(s);

const LANGUAGES = [
  ['English', "I'm from Earth"], ['Spanish', 'Soy de la Tierra'],
  ['French', 'Je viens de la Terre'], ['German', 'Ich komme von der Erde'],
  ['Italian', 'Vengo dalla Terra'], ['Portuguese', 'Eu sou da Terra'],
  ['Dutch', 'Ik kom van de Aarde'], ['Russian', 'Я с Земли'],
  ['Arabic', 'أنا من الأرض', 'rtl'], ['Chinese', '我来自地球'],
  ['Japanese', '私は地球から来ました'], ['Korean', '나는 지구에서 왔어요'],
  ['Hindi', 'मैं पृथ्वी से हूँ'], ['Swahili', 'Ninatoka Duniani'],
  ['Turkish', "Ben Dünya'danım"],
];

async function copyText(text, btn) {
  try { await navigator.clipboard.writeText(text); }
  catch {
    const ta = document.createElement('textarea');
    ta.value = text; document.body.appendChild(ta); ta.select();
    document.execCommand('copy'); ta.remove();
  }
  if (btn) { const old = btn.textContent; btn.textContent = 'Copied :-:'; setTimeout(() => { btn.textContent = old; }, 1400); }
}

$('#langGrid').innerHTML = LANGUAGES.map(([lang, phrase, dir], i) =>
  `<div class="lang"><small>${lang}</small><span class="phrase" ${dir ? 'dir="rtl" lang="ar"' : ''}>${phrase}</span>` +
  `<button type="button" data-copy="${i}">Copy</button></div>`).join('');
document.querySelectorAll('[data-copy]').forEach((b) =>
  b.addEventListener('click', () => copyText(LANGUAGES[Number(b.dataset.copy)][1], b)));

document.querySelectorAll('.panel').forEach((p) => p.addEventListener('click', () => {
  const el = document.getElementById(p.dataset.target);
  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 1600);
}));

// Make It Yours
function makerLine() {
  const name = $('#makerName').value.trim();
  return name ? `I'm ${name}, and I'm from Earth. :-:` : "I'm from Earth. :-:";
}
$('#makerBtn').addEventListener('click', () => { $('#makerOut').textContent = makerLine(); });
$('#makerName').addEventListener('input', () => { $('#makerOut').textContent = makerLine(); });
$('#makerCopy').addEventListener('click', (e) => copyText(makerLine(), e.currentTarget));
$('#makerDownload').addEventListener('click', () => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([makerLine() + '\n'], { type: 'text/plain' }));
  a.download = 'im-from-earth.txt'; a.click(); URL.revokeObjectURL(a.href);
});

// Mascot
$('#mascot').addEventListener('click', () => {
  const m = $('#mascot'); const bubble = $('#mascotBubble');
  bubble.hidden = false; m.classList.remove('poke'); void m.offsetWidth; m.classList.add('poke');
  setTimeout(() => { bubble.hidden = true; }, 1800);
});

// API helpers
async function api(path, opts = {}) {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin', ...opts,
  });
  let data = {};
  try { data = await res.json(); } catch { /* non-JSON */ }
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}
function msg(text, ok) {
  const el = $('#authMsg'); el.textContent = text || '';
  el.className = 'msg ' + (text ? (ok ? 'ok' : 'err') : '');
}

async function refreshCount() {
  try {
    const { count } = await api('/api/count');
    $('#earthlingCount').textContent = Number(count).toLocaleString();
  } catch { $('#earthlingCount').textContent = '—'; } // graceful fallback pre-deploy
}

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

async function loadAccounts() {
  const list = $('#accountList');
  try {
    const { accounts } = await api('/api/accounts');
    list.innerHTML = accounts.length ? accounts.map((a) =>
      `<li><span><strong>${esc(a.account_name)}</strong> · ${esc(a.account_type)} · ${esc(a.status)}<br>` +
      `${esc(a.currency)} ${Number(a.balance).toFixed(2)}</span>` +
      `<button type="button" data-del="${a.id}">Delete</button></li>`).join('')
      : '<li>No accounts yet — add your first one below.</li>';
    list.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', async () => {
      try { await api(`/api/accounts?id=${encodeURIComponent(b.dataset.del)}`, { method: 'DELETE' }); loadAccounts(); }
      catch (e) { msg(e.message); }
    }));
  } catch (e) { list.innerHTML = `<li>${esc(e.message)}</li>`; }
}

function showUser(user) {
  $('#signedOut').hidden = !!user;
  $('#signedIn').hidden = !user;
  if (user) {
    const name = [user.first_name, user.last_name].filter(Boolean).join(' ');
    $('#profileLine').textContent = `Welcome aboard, ${name || user.username} :-:`;
    $('#profileDetail').textContent = `@${user.username} · ${user.email}`;
    loadAccounts();
  }
}

async function refreshMe() {
  try { showUser((await api('/api/me')).user); }
  catch { showUser(null); }
}

$('#registerForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const body = Object.fromEntries(new FormData(e.currentTarget));
  try {
    const { user } = await api('/api/register', { method: 'POST', body: JSON.stringify(body) });
    msg('Registered. Welcome to the crew :-:', true); showUser(user); refreshCount();
  } catch (err) { msg(err.message); }
});
$('#loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const body = Object.fromEntries(new FormData(e.currentTarget));
  try {
    const { user } = await api('/api/login', { method: 'POST', body: JSON.stringify(body) });
    msg('Signed in :-:', true); showUser(user);
  } catch (err) { msg(err.message); }
});
$('#logoutBtn').addEventListener('click', async () => {
  try { await api('/api/logout', { method: 'POST', body: '{}' }); } catch { /* still clear UI */ }
  msg('Signed out. Earth will be here when you return.', true); showUser(null);
});
$('#accountForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const body = Object.fromEntries(new FormData(e.currentTarget));
  if (body.balance === '') delete body.balance;
  try {
    await api('/api/accounts', { method: 'POST', body: JSON.stringify(body) });
    e.currentTarget.reset(); msg('Account added.', true); loadAccounts();
  } catch (err) { msg(err.message); }
});

refreshCount();
refreshMe();
