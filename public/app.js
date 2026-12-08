const state = {
  champions: [],
  seriesBo: 3,
  game: 1,
  assignSide: 'blue',
  mode: 'pick', // pick | ban
  games: {}, // gameNum -> { bluePicks:[], redPicks:[], blueBans:[], redBans:[] }
};

const $ = (id) => document.getElementById(id);

function emptyGame() {
  return { bluePicks: [], redPicks: [], blueBans: [], redBans: [] };
}

function ensureGame(n) {
  if (!state.games[n]) state.games[n] = emptyGame();
  return state.games[n];
}

function fearlessNames() {
  const used = new Set();
  for (let g = 1; g < state.game; g++) {
    const gm = state.games[g];
    if (!gm) continue;
    for (const list of [gm.bluePicks, gm.redPicks]) {
      list.forEach((n) => used.add(n));
    }
  }
  return used;
}

function currentTaken() {
  const gm = ensureGame(state.game);
  const fear = fearlessNames();
  const taken = new Set(fear);
  for (const list of [gm.bluePicks, gm.redPicks, gm.blueBans, gm.redBans]) {
    list.forEach((n) => taken.add(n));
  }
  return taken;
}

function renderGameSelect() {
  const sel = $('gameIdx');
  sel.innerHTML = '';
  for (let i = 1; i <= state.seriesBo; i++) {
    const opt = document.createElement('option');
    opt.value = String(i);
    opt.textContent = `Game ${i}`;
    if (i === state.game) opt.selected = true;
    sel.appendChild(opt);
  }
}

function renderPicks() {
  const gm = ensureGame(state.game);
  const fill = (el, arr) => {
    el.innerHTML = '';
    arr.forEach((n, i) => {
      const li = document.createElement('li');
      li.textContent = `${i + 1}. ${n}`;
      el.appendChild(li);
    });
    while (el.children.length < 5) {
      const li = document.createElement('li');
      li.style.opacity = '0.35';
      li.textContent = `${el.children.length + 1}. —`;
      el.appendChild(li);
    }
  };
  fill($('bluePicks'), gm.bluePicks);
  fill($('redPicks'), gm.redPicks);
  const chips = (el, arr) => {
    el.innerHTML = '';
    arr.forEach((n) => {
      const s = document.createElement('span');
      s.className = 'chip';
      s.textContent = n;
      el.appendChild(s);
    });
  };
  chips($('blueBans'), gm.blueBans);
  chips($('redBans'), gm.redBans);

  const fear = [...fearlessNames()];
  const fp = $('fearlessPool');
  fp.innerHTML = '';
  if (!fear.length) {
    fp.innerHTML = '<span class="chip">None yet — Fearless locks picks after each game</span>';
  } else {
    fear.forEach((n) => {
      const s = document.createElement('span');
      s.className = 'chip fearless';
      s.textContent = n;
      fp.appendChild(s);
    });
  }
}

function renderGrid() {
  const role = $('roleFilter').value;
  const q = $('search').value.trim().toLowerCase();
  const taken = currentTaken();
  const grid = $('champGrid');
  grid.innerHTML = '';
  state.champions
    .filter((c) => (role === 'ALL' ? true : c.roles.includes(role)))
    .filter((c) => !q || c.name.toLowerCase().includes(q))
    .forEach((c) => {
      const div = document.createElement('div');
      div.className = 'card' + (taken.has(c.name) ? ' disabled' : '');
      div.innerHTML = `<div class="name">${c.name}</div><div class="meta">${c.roles.join('/')} · ${c.damage} · ${c.tagline}</div>`;
      div.onclick = () => assignChamp(c.name);
      grid.appendChild(div);
    });
  renderHints();
}

function assignChamp(name) {
  const gm = ensureGame(state.game);
  const taken = currentTaken();
  if (taken.has(name)) return;
  if (state.mode === 'ban') {
    const key = state.assignSide === 'blue' ? 'blueBans' : 'redBans';
    if (gm[key].length >= 5) return alert('Ban slots full (5)');
    gm[key].push(name);
  } else {
    const key = state.assignSide === 'blue' ? 'bluePicks' : 'redPicks';
    if (gm[key].length >= 5) return alert('Pick slots full (5)');
    gm[key].push(name);
  }
  renderAll();
}

function renderHints() {
  const gm = ensureGame(state.game);
  const hints = [];
  const fear = fearlessNames();
  if (fear.size) hints.push(`Fearless active: ${fear.size} champion(s) locked out from prior games.`);
  const blueAD = gm.bluePicks.filter((n) => state.champions.find((c) => c.name === n)?.damage === 'AD').length;
  const blueAP = gm.bluePicks.filter((n) => state.champions.find((c) => c.name === n)?.damage === 'AP').length;
  if (gm.bluePicks.length >= 3 && (blueAD === 0 || blueAP === 0)) {
    hints.push('Blue damage mix looks skewed — consider balancing AD/AP threats.');
  }
  const rolesCovered = new Set();
  gm.bluePicks.forEach((n) => {
    const c = state.champions.find((x) => x.name === n);
    (c?.roles || []).forEach((r) => rolesCovered.add(r));
  });
  if (gm.bluePicks.length >= 4 && rolesCovered.size < 4) {
    hints.push('Blue may be missing role flexibility vs Fearless constraints.');
  }
  const engage = gm.bluePicks.concat(gm.redPicks).filter((n) => /engage|hook|tank/i.test(state.champions.find((c) => c.name === n)?.tagline || ''));
  if (engage.length === 0 && (gm.bluePicks.length + gm.redPicks.length) >= 4) {
    hints.push('Little hard engage drafted so far — watch for front-to-back comps.');
  }
  if (!hints.length) hints.push('Select bans/picks. Fearless pool updates when you advance the game index.');
  $('hints').innerHTML = hints.map((h) => `<li>${h}</li>`).join('');
}

function exportBrief() {
  const lines = [];
  lines.push(`DraftGuard series brief (Bo${state.seriesBo})`);
  lines.push(`Generated: ${new Date().toISOString()}`);
  lines.push('');
  for (let g = 1; g <= state.seriesBo; g++) {
    const gm = ensureGame(g);
    lines.push(`## Game ${g}`);
    lines.push(`Blue bans: ${gm.blueBans.join(', ') || '—'}`);
    lines.push(`Red bans:  ${gm.redBans.join(', ') || '—'}`);
    lines.push(`Blue picks: ${gm.bluePicks.join(', ') || '—'}`);
    lines.push(`Red picks:  ${gm.redPicks.join(', ') || '—'}`);
    lines.push('');
  }
  lines.push('Fearless cumulative picks:');
  const all = new Set();
  for (let g = 1; g <= state.seriesBo; g++) {
    const gm = ensureGame(g);
    gm.bluePicks.concat(gm.redPicks).forEach((n) => all.add(n));
  }
  lines.push([...all].join(', ') || '—');
  const text = lines.join('\n');
  $('briefOut').textContent = text;
  return text;
}

function renderAll() {
  $('phaseLabel').textContent = `Game ${state.game} · ${state.mode.toUpperCase()} · assigning ${state.assignSide.toUpperCase()}`;
  renderGameSelect();
  renderPicks();
  renderGrid();
  exportBrief();
}

async function boot() {
  const res = await fetch('./data/champions.json');
  state.champions = await res.json();
  ensureGame(1);
  renderAll();

  $('seriesBo').onchange = (e) => {
    state.seriesBo = Number(e.target.value);
    if (state.game > state.seriesBo) state.game = state.seriesBo;
    renderAll();
  };
  $('gameIdx').onchange = (e) => {
    state.game = Number(e.target.value);
    renderAll();
  };
  $('roleFilter').onchange = renderGrid;
  $('search').oninput = renderGrid;
  $('btnNewSeries').onclick = () => {
    if (!confirm('Reset entire series?')) return;
    state.games = {};
    state.game = 1;
    renderAll();
  };
  $('btnExport').onclick = () => {
    const text = exportBrief();
    navigator.clipboard?.writeText(text);
    alert('Brief copied to clipboard (if permitted).');
  };
  document.querySelectorAll('[data-side]').forEach((btn) => {
    btn.onclick = () => {
      state.assignSide = btn.dataset.side;
      document.querySelectorAll('[data-side]').forEach((b) => b.classList.toggle('active', b === btn));
      renderAll();
    };
  });
  document.querySelectorAll('[data-mode]').forEach((btn) => {
    btn.onclick = () => {
      state.mode = btn.dataset.mode;
      document.querySelectorAll('[data-mode]').forEach((b) => b.classList.toggle('active-mode', b === btn));
      renderAll();
    };
  });
}

boot();
