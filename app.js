// Screens, input and the game loop. The rules live in engine.js.
{
  const page = document.getElementById('root').innerHTML, EMPIRES = ['inca', 'rome', 'mongol', 'polynesia', 'silkroad', 'odyssey', 'fantasy'].filter(e => QN_THEMES[e] && QN_DATA[e]); let stop = null;
  // Start (or restart) the page as one empire. go: { join: code } goes straight into that room.
  function boot(id, go = {}) {
  if (stop) stop(); const off = new AbortController();
  document.getElementById('root').innerHTML = page; document.documentElement.dataset.empire = id;
  const $ = i => document.getElementById(i), TH = QN_THEMES[id], E = QN_ENGINE(QN_DATA[id], TH), D = E.D, A = QN_ART(E, TH), way = TH.way || 'road', Way = way[0].toUpperCase() + way.slice(1);
  document.title = TH.title + ' · Roads of Empire'; document.querySelector('#start h1').textContent = TH.title; document.querySelector('#start .lead').textContent = TH.lead; $('map').setAttribute('aria-label', `Map for ${TH.title}. Use the Build a ${way} button for a list of ${way}s.`);
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const key = k => (k === 'save' ? TH.store : 'qn.') + k; // one saved game per empire, shared settings
  const store = { get(k) { try { return JSON.parse(localStorage.getItem(key(k))); } catch { return null; } }, set(k, v) { try { v === null ? localStorage.removeItem(key(k)) : localStorage.setItem(key(k), JSON.stringify(v)); } catch { } } };
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const city = i => D.cities[i].name, plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  const html = (el, h) => { if (el._h === h) return; const f = document.activeElement, id = f && el.contains(f) && f.id; el._h = h; el.innerHTML = h; if (id && $(id)) $(id).focus({ preventScroll: true }); };
  const icon = (c, s = 26) => `<svg class="ic" viewBox="-12 -12 24 24" width="${s}" height="${s}" aria-hidden="true">${A.glyph(c)}</svg>`;
  const tile = (c, s = 26) => `<span class="tile" style="background:${A.COL[c]}">${icon(c, s)}</span>`;
  const emb = (p, s = 22) => `<svg class="ic" viewBox="-12 -12 24 24" width="${s}" height="${s}" aria-hidden="true">${A.emblem(p)}</svg>`;

  let mode = 'solo', S = null, V = null, me = 0, net = null, room = '', seats = [], myToken = store.get('token');
  if (!myToken) { myToken = Array.from(crypto.getRandomValues(new Uint32Array(3)), n => n.toString(36)).join(''); store.set('token', myToken); }
  let curtain = false, sel = null, hot = null, prevHand = null, aiTimer = 0, lastLog = '', shownOwned = {}, keepSel = new Set(), overSeen = false, noteTimer = 0, newsTimer = 0, offline = '', known = null, focus = null, shownScore = [], who = null, pinned = null, whoBack = null;
  const cfg = Object.assign({ tab: 'solo', name: 'You', rivals: 2, level: 'normal', count: 2, names: ['Player 1', 'Player 2', 'Player 3', 'Player 4'], fill: 0, sound: true }, store.get('cfg') || {});
  const saveCfg = () => store.set('cfg', cfg);
  const BOTS = TH.bots;

  // ---- sound: short plucked notes from a five-note scale
  let ac = null;
  function play(...ns) { if (!cfg.sound) return; try { ac = ac || new AudioContext(); ac.resume(); const f = [293.7, 349.2, 392, 440, 523.3, 587.3, 698.5, 784]; ns.forEach((n, i) => { const t = ac.currentTime + i * .09, o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = f[n]; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.16, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + .45); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .5); }); } catch { } }

  // ---- menu
  $('vista').innerHTML = A.vista();
  const seg = (id, opts, val) => `<div class="seg" role="group" aria-label="${id}">${opts.map(([v, t]) => `<button data-set="${id}" data-v="${v}" aria-pressed="${v == val}">${t}</button>`).join('')}</div>`;
  function menu(err = '') {
    $('menu').hidden = false; $('game').hidden = true;
    const tabs = [['solo', 'Vs computer'], ['hot', 'Same screen']].concat(NET.available ? [['net', 'Online']] : []);
    if (!tabs.some(t => t[0] === cfg.tab)) cfg.tab = 'solo';
    const lev = `<label>Computer skill</label>${seg('level', [['easy', 'Gentle'], ['normal', 'Steady'], ['hard', 'Sharp']], cfg.level)}`;
    let b = '';
    if (cfg.tab === 'solo') b = `<label for="name">Your name</label><input id="name" maxlength="14" value="${esc(cfg.name)}" autocomplete="off"><label>Computer rivals</label>${seg('rivals', [[1, '1'], [2, '2'], [3, '3']], cfg.rivals)}${lev}<button class="go" id="go">Start the game</button>`;
    if (cfg.tab === 'hot') b = `<label>Players on this screen</label>${seg('count', [[2, '2'], [3, '3'], [4, '4']], cfg.count)}<div class="names">${Array.from({ length: cfg.count }, (_, i) => `<input id="n${i}" data-n="${i}" aria-label="Name of player ${i + 1}" maxlength="14" value="${esc(cfg.names[i])}" autocomplete="off">`).join('')}</div>${cfg.count < 4 ? `<label>Add computer rivals</label>${seg('fill', Array.from({ length: 5 - cfg.count }, (_, i) => [i, i || 'None']), Math.min(cfg.fill, 4 - cfg.count))}${cfg.fill ? lev : ''}` : ''}<button class="go" id="go">Start the game</button>`;
    if (cfg.tab === 'net') b = `<label for="name">Your name</label><input id="name" maxlength="14" placeholder="What friends will see" value="${esc(cfg.name === 'You' ? '' : cfg.name)}" autocomplete="off"><button class="go" id="open">Open a room</button><label for="code">Or join a friend’s room</label><div class="row"><input id="code" maxlength="5" placeholder="Room code" autocapitalize="characters" autocomplete="off" value="${esc(joinCode)}"><button class="go alt" id="join">Join</button></div>`;
    const sv = store.get('save');
    html($('setup'), `<div class="empires">${['Empires', 'Voyages', 'Legends'].map(gr => { const L = EMPIRES.filter(e => (QN_THEMES[e].group || 'Empires') === gr); return L.length ? `<div role="group" aria-label="${gr}" style="--n:${L.length}"><p>${gr}</p>${L.map(e => `<button data-e="${e}" aria-pressed="${e === id}">${A.vista(QN_THEMES[e]).replace('0 0 1600 1000', QN_THEMES[e].thumb).replace('YMax', 'YMid')}<span>${QN_THEMES[e].name}</span></button>`).join('')}</div>` : ''; }).join('')}</div>${sv ? `<button class="go alt" id="resume">Continue your saved game</button>` : ''}<div class="tabs" role="group" aria-label="Way to play">${tabs.map(([k, t]) => `<button data-set="tab" data-v="${k}" aria-pressed="${k === cfg.tab}">${t}</button>`).join('')}</div>${b}<p class="err" role="alert">${esc(err)}</p><div class="foot"><button class="link" id="how">How to play</button><button class="link" id="fb">Send feedback</button></div>`);
  }
  const joinCode = go.join || (/^#[A-Za-z]{5}$/.test(location.hash) ? location.hash.slice(1).toUpperCase() : '');
  if (joinCode && NET.available) cfg.tab = 'net';
  $('setup').addEventListener('input', e => { const t = e.target; if (t.id === 'name') cfg.name = t.value; if (t.dataset.n) cfg.names[t.dataset.n] = t.value; saveCfg(); });
  $('setup').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.e) { if (b.dataset.e !== id) { choose(b.dataset.e); document.querySelector('[data-e="' + b.dataset.e + '"]').focus(); } return; }
    if (b.dataset.set) { const v = b.dataset.v; cfg[b.dataset.set] = isNaN(v) ? v : +v; saveCfg(); return menu(); }
    if (b.id === 'how') return rules(); if (b.id === 'fb') return feedback();
    if (b.id === 'go') return startLocal();
    if (b.id === 'resume') return resume();
    if (b.id === 'open') return openRoom();
    if (b.id === 'join') return joinRoom($('code').value.toUpperCase().trim());
    if (b.id === 'begin') return beginRoom();
    if (b.id === 'leave') { net && net.close(); net = null; return menu(); }
    if (b.id === 'copy') { const u = location.href.split('#')[0] + '#' + room; navigator.clipboard.writeText(u).then(() => b.textContent = 'Link copied', () => b.textContent = u); }
    if (b.dataset.fill) { cfg.fill = +b.dataset.fill; saveCfg(); lobby(); }
    if (b.dataset.lvl) { cfg.level = b.dataset.lvl; saveCfg(); lobby(); }
  });
  $('setup').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { const b = e.target.id === 'code' ? $('join') : $('go') || $('open'); b && b.click(); } });

  const mk = (name, kind, i, level) => ({ name, kind, level, color: i });
  const nm = (t, d) => String(t || '').trim().slice(0, 14) || d;
  const seed = () => crypto.getRandomValues(new Int32Array(1))[0];
  function startLocal() {
    const ps = [];
    if (cfg.tab === 'hot') { for (let i = 0; i < cfg.count; i++) ps.push(mk(nm(cfg.names[i], 'Player ' + (i + 1)), 'human', i)); for (let i = 0; i < Math.min(cfg.fill, 4 - cfg.count); i++) ps.push(mk(BOTS[i], 'ai', ps.length, cfg.level)); }
    else { ps.push(mk(nm(cfg.name, 'You'), 'human', 0)); for (let i = 0; i < cfg.rivals; i++) ps.push(mk(BOTS[i], 'ai', i + 1, cfg.level)); }
    mode = cfg.tab === 'hot' ? 'hot' : 'solo'; S = E.newGame(ps, seed()); me = 0; enter();
  }
  async function resume() {
    const sv = store.get('save'); if (!sv || !sv.S) return menu();
    S = sv.S; mode = sv.mode; me = sv.me;
    if (mode === 'host') { seats = sv.seats; try { await hostNet(sv.room); } catch (e) { return menu(e.message); } }
    enter();
  }

  // ---- online rooms
  const wait = t => html($('setup'), `<p class="lead">${t}</p>`);
  async function hostNet(code) {
    net = await NET.host(code, {
      join(tk, name) {
        const i = seats.findIndex(s => s.token === tk);
        if (S) { if (i < 0) return 'That game has already started.'; if (S.players[i].kind === 'ai') { S.players[i].kind = 'remote'; note(`${S.players[i].name} is back`); } return; }
        if (i >= 0) return; if (seats.length >= 4) return 'That room is full.';
        seats.push({ token: tk, name });
      },
      joined() { S ? changed(true) : lobby(); },
      left(tk) {
        const i = seats.findIndex(s => s.token === tk); if (i < 0) return;
        if (!S) { seats.splice(i, 1); return lobby(); }
        if (S.phase === 'over') return;
        S.players[i].kind = 'ai'; S.players[i].level = 'normal'; note(`${S.players[i].name} lost connection. The computer plays for them until they return`); changed(true);
      },
      act(tk, a) { const i = seats.findIndex(s => s.token === tk); if (S && i > 0) try { apply(i, a); } catch (e) { net.send(tk, { t: 'no-act', m: e.message }); } }
    }, id);
    room = net.code;
  }
  async function openRoom() {
    const mine = cfg.name === 'You' ? 'Host' : nm(cfg.name, 'Host'); wait('Opening a room…'); S = null; seats = [{ token: myToken, name: mine }];
    try { await hostNet(); lobby(); } catch (e) { menu(e.message); }
  }
  function lobby() {
    const max = 4 - seats.length; if (cfg.fill > max) cfg.fill = max;
    const all = seats.length + cfg.fill;
    seats.forEach((s, i) => i && net.send(s.token, { t: 'lobby', names: seats.map(q => q.name), code: room }));
    html($('setup'), `<label>Room code</label><p class="code">${room}</p><button class="go alt" id="copy">Copy invite link</button><label>In the room</label>${people(seats.map(s => s.name))}${max ? `<label>Fill seats with computer rivals</label><div class="seg">${Array.from({ length: max + 1 }, (_, i) => `<button data-fill="${i}" aria-pressed="${i === cfg.fill}">${i || 'None'}</button>`).join('')}</div>` : ''}${cfg.fill ? `<div class="seg">${[['easy', 'Gentle'], ['normal', 'Steady'], ['hard', 'Sharp']].map(([v, t]) => `<button data-lvl="${v}" aria-pressed="${v === cfg.level}">${t}</button>`).join('')}</div>` : ''}<button class="go" id="begin" ${all < 2 ? 'disabled' : ''}>${all < 2 ? 'Waiting for players' : 'Start the game'}</button><button class="link" id="leave">Close the room</button>`);
  }
  const people = ns => `<ul class="people">${ns.map((n, i) => `<li><span style="background:${A.PCOL[i]}">${emb(i)}</span>${esc(n)}</li>`).join('')}</ul>`;
  function beginRoom() {
    const ps = seats.map((s, i) => mk(s.name, i ? 'remote' : 'human', i)); for (let i = 0; i < cfg.fill; i++) ps.push(mk(BOTS[i], 'ai', ps.length, cfg.level));
    mode = 'host'; me = 0; S = E.newGame(ps, seed()); enter();
  }
  async function joinRoom(code) {
    if (!/^[A-Z]{5}$/.test(code)) return menu('A room code is five letters.');
    const mine = cfg.name === 'You' ? 'Guest' : nm(cfg.name, 'Guest'); wait('Finding the room…'); mode = 'guest'; S = null; V = null;
    try {
      net = await NET.join(code, mine, myToken, {
        msg(m) {
          if (m.t === 'lobby') html($('setup'), `<label>Room code</label><p class="code">${esc(m.code)}</p><label>In the room</label>${people(m.names)}<p class="lead">Waiting for the host to start.</p><button class="link" id="leave">Leave the room</button>`);
          if (m.t === 'state') { const first = !V || $('game').hidden; V = m.v; me = m.you; first ? enter() : render(); }
          if (m.t === 'other' && QN_THEMES[m.e]) { net && net.close(); net = null; choose(m.e, { join: code }); }
          if (m.t === 'no') { net && net.close(); net = null; menu(m.m); }
          if (m.t === 'no-act') note(m.m);
        },
        lost(retry) { offline = retry ? 'Connection lost. Reconnecting…' : 'The host has gone. Return to the menu to start again.'; if (V) render(); else menu('The room closed.'); },
        back() { offline = ''; if (V) render(); }
      }, id);
    } catch (e) { menu(e.message); }
  }

  // ---- game loop
  const humanTurn = () => { let p = S.players.findIndex(q => q.kind === 'human' && q.pending.length); return p >= 0 ? p : S.turn; };
  function enter() {
    $('menu').hidden = true; $('game').hidden = false; shownOwned = {}; prevHand = null; overSeen = false; lastLog = ''; sel = hot = null; keepSel.clear(); curtain = false; offline = ''; known = null; focus = null; who = pinned = whoBack = null; shownScore = []; endNews(); $('card').hidden = true;
    if (mode === 'hot') { me = humanTurn(); if (S.players[me].kind !== 'human') me = S.players.findIndex(q => q.kind === 'human'); curtain = S.phase !== 'over'; }
    board(true); mode === 'guest' ? render() : changed(true);
  }
  function apply(p, a) { // runs on a copy, so a refused move changes nothing
    if (!a || typeof a !== 'object') throw new Error('Unknown action');
    const c = { type: String(a.type) };
    if (c.type === 'keep') { if (!Array.isArray(a.ids)) throw new Error('Choose your orders'); c.ids = a.ids.filter(Number.isInteger).slice(0, 3); }
    if (c.type === 'draw') { if (!Number.isInteger(a.slot) || a.slot < -1 || a.slot > 4) throw new Error('No such card'); c.slot = a.slot; }
    if (c.type === 'claim') { if (!D.routes[a.route]) throw new Error('No such road'); c.route = +a.route; c.color = +a.color; }
    const n = JSON.parse(JSON.stringify(S)); E.act(n, p, c); S = n; changed();
  }
  function act(a) {
    closeCard();
    if (mode === 'guest') return net.send({ t: 'act', a });
    try { apply(me, a); } catch (e) { note(e.message); }
  }
  function changed(quiet) {
    if (mode === 'hot' && S.phase !== 'over') { const p = humanTurn(); if (S.players[p].kind === 'human' && p !== me) { me = p; prevHand = null; keepSel.clear(); curtain = S.players.filter(q => q.kind === 'human').length > 1; } }
    if (mode === 'host') S.players.forEach((q, i) => q.kind === 'remote' && net.send(seats[i].token, { t: 'state', you: i, v: E.viewFor(S, i) }));
    V = E.viewFor(S, me);
    store.set('save', S.phase === 'over' ? null : { S, mode, me, seats, room });
    render(); clearTimeout(aiTimer);
    if (S.phase === 'over') return;
    const w = S.players.findIndex(q => q.kind === 'ai' && q.pending.length), p = w >= 0 ? w : S.phase === 'play' && S.players[S.turn].kind === 'ai' && !S.players[S.turn].pending.length ? S.turn : -1;
    if (p >= 0) aiTimer = setTimeout(() => { try { apply(p, E.choose(E.viewFor(S, p), p)); } catch (e) { console.error(e); const L = E.legal(S, p); if (L.draw) apply(p, { type: 'draw', slot: S.drew ? S.market.findIndex(c => c >= 0 && c < 8) : -1 }); } }, S.phase === 'setup' ? 60 : S.drew ? 650 : 1000);
  }

  // ---- map
  const map = $('map'), box = $('mapbox'); let port = false, bd = null, cam = null;
  const stacked = matchMedia('(max-width:900px),(max-aspect-ratio:1/1)');
  function board(force) {
    const r = box.getBoundingClientRect(); if (!r.width || !r.height) return;
    // On stacked layouts judge by the whole window, so opening the order panel never turns the map.
    const bh = stacked.matches ? innerHeight * .52 : r.height, p = TH.rotate && Math.min(r.width / D.W, bh / D.H) < Math.min(r.width / D.H, bh / D.W);
    if (p !== port || !bd || force) { port = p; bd = A.board(p); map.innerHTML = bd.html; shownOwned = {}; cam = null; }
    map.setAttribute('viewBox', `0 0 ${r.width} ${r.height}`); map.style.setProperty('--px', 1);
    const fit = Math.min(r.width / bd.w, r.height / bd.h);
    if (cam && !cam.moved) cam = null; // still at the opening view, so refit it to the new size
    if (!cam) { const k = Math.max(fit, port ? Math.max(.45, r.width / bd.w) : Math.min(.4, r.height / bd.h)); const hub = D.cities[E.CUSCO], c = A.T(hub.x, hub.y); cam = { k, x: r.width / 2 - c[0] * k, y: r.height / 2 - c[1] * k }; }
    cam.fit = fit; clamp();
  }
  function clamp() {
    const w = box.clientWidth, h = box.clientHeight; cam.k = Math.min(Math.max(cam.k, cam.fit), 2.5);
    const ax = (v, s, b) => b * cam.k <= s ? (s - b * cam.k) / 2 : Math.min(60, Math.max(s - b * cam.k - 60, v));
    cam.x = ax(cam.x, w, bd.w); cam.y = ax(cam.y, h, bd.h); map.style.setProperty('--hit', Math.max(42, 15 / cam.k) + 'px'); // highlighted names stay readable when zoomed out
    if (!map.querySelector('#cam')) { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.id = 'cam'; g.append(...map.childNodes); map.append(g); }
    map.querySelector('#cam').setAttribute('transform', `translate(${cam.x} ${cam.y}) scale(${cam.k})`);
  }
  function zoom(f, x = box.clientWidth / 2, y = box.clientHeight / 2) { const k = Math.min(Math.max(cam.k * f, cam.fit), 2.5), q = k / cam.k; cam.x = x - (x - cam.x) * q; cam.y = y - (y - cam.y) * q; cam.k = k; cam.moved = true; clamp(); }
  const ro = new ResizeObserver(() => { if (!$('game').hidden) { const p = port; board(); if (p !== port) { render(); if (focus !== null) showOrder(focus); } else if (V) track(); } }); ro.observe(box);
  $('zin').onclick = () => zoom(1.4); $('zout').onclick = () => zoom(1 / 1.4);
  box.addEventListener('wheel', e => { if (e.target.closest('#card')) return; e.preventDefault(); const r = box.getBoundingClientRect(); zoom(Math.exp(-e.deltaY * .0016), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
  const pt = new Map(); let moved = 0, gap = 0;
  const xy = e => { const r = map.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  map.addEventListener('pointerdown', e => { map.setPointerCapture(e.pointerId); pt.set(e.pointerId, xy(e)); if (pt.size === 1) moved = 0; gap = 0; });
  map.addEventListener('pointermove', e => {
    const p = xy(e), o = pt.get(e.pointerId);
    if (!o) { if (e.pointerType === 'mouse') hover(p); return; }
    if (pt.size === 1) { moved += Math.hypot(p[0] - o[0], p[1] - o[1]); if (moved > 6) { cam.moved = true; cam.x += p[0] - o[0]; cam.y += p[1] - o[1]; clamp(); } }
    pt.set(e.pointerId, p);
    if (pt.size === 2) { moved = 99; const [a, b] = [...pt.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) zoom(d / gap, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); gap = d; }
  });
  const up = e => { const p = pt.get(e.pointerId); pt.delete(e.pointerId); gap = 0; if (p && e.type === 'pointerup' && moved <= 6) tap(p); };
  map.addEventListener('pointerup', up); map.addEventListener('pointercancel', up);
  function near(p) {
    const x = (p[0] - cam.x) / cam.k, y = (p[1] - cam.y) / cam.k; let c = -1, cd = Math.max(20, 13 / cam.k), r = -1, rd = Math.max(20, 16 / cam.k);
    D.cities.forEach((q, i) => { const t = A.T(q.x, q.y), d = Math.hypot(t[0] - x, t[1] - y); if (d < cd) { cd = d; c = i; } });
    if (c >= 0) return { c };
    A.cells.forEach((cs, i) => cs.forEach(q => { const t = A.T(q[0], q[1]), a = q[2] + (port ? Math.PI / 2 : 0), dx = x - t[0], dy = y - t[1], u = Math.max(0, Math.abs(dx * Math.cos(a) + dy * Math.sin(a)) - q[3] / 2), v = Math.abs(-dx * Math.sin(a) + dy * Math.cos(a)), d = Math.hypot(u, v); if (d < rd) { rd = d; r = i; } }));
    return r >= 0 ? { r } : null;
  }
  let over = null, back = null; // back: the view to return to after looking at an order
  function hover(p) { const n = near(p), id = n && n.r !== undefined ? n.r : null; map.style.cursor = n ? 'pointer' : 'grab'; if (id === over) return; if (over !== null) $('r' + over)?.classList.remove('over'); over = id; if (id !== null) $('r' + id).classList.add('over'); }
  function tap(p) { if (pinned !== null) pin(null); const n = near(p); if (!n) { closeCard(); return; } n.c !== undefined ? cityCard(n.c) : roadCard(n.r); }
  function closeCard() { if (focus !== null && back && cam) { Object.assign(cam, back); clamp(); } back = null; sel = null; focus = null; orderOn(); $('card').hidden = true; marks(); }
  function cityCard(i) { sel = null; focus = null; orderOn(); const c = D.cities[i], q = TH.regionNote[c.suyu]; html($('card'), `<h3>${c.name}</h3><p>${c.note}</p><p class="sub">${q}</p><button data-x>Close</button>`); $('card').hidden = false; marks([i]); }
  function roadCard(id) {
    const r = D.routes[id], o = V.owner[id]; sel = id; focus = null; orderOn();
    let b = `<h3>${city(r.a)} to ${city(r.b)}</h3><p>${plural(r.len, TH.piece)}, ${plural(E.PTS[r.len], 'point')}. ${r.color < 0 ? 'Any one good' : tile(r.color, 20) + E.GOODS[r.color]}${r.llamas ? `, and at least ${r.llamas} ${TH.wild} ${TH.tollNote}` : ''}.</p>`;
    if (o !== undefined) b += `<p class="sub">Built by ${esc(V.players[o].name)}.</p>`;
    else if (!E.canOwn(V, me, id)) b += `<p class="sub">${V.players.length === 2 ? `In a two-player game only one of these twin ${way}s can be built.` : `You already own the twin of this ${way}.`}</p>`;
    else {
      const ps = E.payments(V, me, id), mine = V.phase === 'play' && V.turn === me && !V.players[me].pending.length && !curtain;
      if (ps.length && mine && !V.drew) b += `<div class="pays">${ps.map((q, i) => `<button class="pay" data-claim="${id}" data-c="${q.c}" id="pay${i}">Pay ${q.n ? `<b>${q.n}</b>${tile(q.c)}` : ''}${q.w ? `<b>${q.w}</b>${tile(8)}` : ''}</button>`).join('')}</div>`;
      else if (ps.length) b += `<p class="sub">You have the goods. ${mine ? 'Finish drawing first, then build next turn.' : 'Build it on your turn.'}</p>`;
      else { const h = V.players[me].hand; if (V.players[me].tiles < r.len) b += `<p class="sub">You have only ${plural(V.players[me].tiles, TH.piece)} left.</p>`; else { const best = r.color >= 0 ? r.color : h.slice(0, 8).indexOf(Math.max(...h.slice(0, 8))); const m = Math.max(r.len - h[8] - Math.min(h[best], r.len - r.llamas), r.llamas - h[8]); b += `<p class="sub">You need ${m} more ${h[8] < r.llamas ? 'cards, including a ' + TH.wild : (r.color < 0 ? 'matching goods or ' : E.GOODS[best].toLowerCase() + ' or ') + TH.wilds}.</p>`; } }
    }
    html($('card'), b + '<button data-x>Close</button>'); $('card').hidden = false; marks([r.a, r.b], id);
  }
  $('card').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.claim) act({ type: 'claim', route: +b.dataset.claim, color: +b.dataset.c }); else closeCard(); });
  function marks(cs = [], road) {
    const m = map.querySelector('#marks'); if (!m) return;
    m.innerHTML = cs.map(i => { const [x, y] = A.T(D.cities[i].x, D.cities[i].y); return `<circle class="ring" cx="${x}" cy="${y}" r="${i === E.CUSCO ? 40 : 30}"/>`; }).join('');
    map.querySelectorAll('.road.sel').forEach(g => g.classList.remove('sel')); if (road !== undefined) $('r' + road).classList.add('sel');
    // An order in focus: everything else steps back, and the two places get beacons and big labels.
    const f = !!focus && road === undefined; map.classList.toggle('focus', f);
    map.querySelectorAll('.city').forEach(g => g.classList.toggle('hit', f && cs.includes(+g.id.slice(1))));
    if (f) { const [a, b] = cs.map(i => A.T(D.cities[i].x, D.cities[i].y)); m.innerHTML = `<path class="link2" d="M${a}L${b}"/>` + [a, b].map(p => `<g transform="translate(${p})"><circle class="beam" r="46"/><circle class="disc" r="46"/></g>`).join(''); }
  }
  const orderOn = () => document.querySelectorAll('[data-o],[data-k]').forEach(b => b.classList.toggle('on', !!focus && (b.dataset.o ?? b.dataset.k) == focus));
  function showOrder(id, move = true) { const o = D.orders[id]; if (focus === null) back = move ? { k: cam.k, x: cam.x, y: cam.y } : null; else if (move && !back) back = { k: cam.k, x: cam.x, y: cam.y }; sel = null; focus = String(id); $('card').hidden = true; endNews(); marks([o.a, o.b]); if (move) look(o.a, o.b); orderOn(); }

  // ---- drawing the rest of the table
  function note(t) { const n = $('status'); n.textContent = t; n.classList.add('flash'); clearTimeout(noteTimer); noteTimer = setTimeout(() => { n.classList.remove('flash'); status(); }, 2600); }
  function status() {
    const n = $('status'); if (n.classList.contains('flash')) return;
    if (!V) return; const p = V.players[V.turn]; let t;
    if (offline) t = offline;
    else if (V.phase === 'over') t = 'The game is over';
    else if (V.phase === 'setup') t = V.players[me].pending.length ? `Choose your ${TH.orders}` : 'Waiting for the others to choose orders';
    else if (V.turn !== me) t = `${p.name} is playing`;
    else if (V.players[me].pending.length) t = 'Choose which orders to keep';
    else t = V.drew ? 'Your turn: draw one more card' : (V.left !== null ? 'Your last turn: ' : 'Your turn: ') + 'draw, build or ask for orders';
    n.textContent = t; n.classList.toggle('mine', V.phase === 'play' && V.turn === me);
  }
  function render() {
    if (!V) return; const pl = V.players[me], L = curtain ? { draw: false, claim: [], orders: false } : E.legal(V, me), my = V.phase === 'play' && V.turn === me && !curtain && !offline;
    html($('chips'), V.players.map((p, i) => `<button class="chip${V.turn === i && V.phase === 'play' ? ' on' : ''}" id="p${i}" data-p="${i}" title="Show the ${way}s ${esc(p.name)} built" style="--c:${A.PCOL[i]}"><span class="em">${emb(i, 26)}</span><b>${esc(p.name)}</b><span class="sc" title="Points from ${way}s">${p.score}</span><small><span title="${TH.piece[0].toUpperCase() + TH.piece.slice(1)}s left">${plural(p.tiles, TH.piece)}</span> <span>${plural(p.cards, 'card')}</span> <span>${plural(p.nOrders, 'order')}</span></small></button>`).join(''));
    html($('tools'), `<button id="tRules">Rules</button><button id="tSound" aria-pressed="${cfg.sound}">Sound ${cfg.sound ? 'on' : 'off'}</button><button id="tFeed">Feedback</button><button id="tMenu">Menu</button>`);
    track();
    // roads
    const lg = map.querySelector('#built'); const news = known ? Object.keys(V.owner).filter(i => !known.has(i)) : []; known = new Set(Object.keys(V.owner));
    if (lg) for (const id in V.owner) if (shownOwned[id] === undefined) { const t = document.createElementNS('http://www.w3.org/2000/svg', 'g'); const fresh = news.includes(id); t.innerHTML = A.builtRoad(id, V.owner[id], fresh); lg.append(t.firstChild); shownOwned[id] = 1; }
    news.forEach(built); lit();
    const can = new Set(my ? L.claim : []);
    D.routes.forEach(r => { const g = $('r' + r.id); if (!g) return; const own = V.owner[r.id] !== undefined; g.classList.toggle('can', can.has(r.id)); g.classList.toggle('shut', !own && !E.isOpen(V, r.id)); g.classList.toggle('dim', hot !== null && !own && r.color !== hot && r.color >= 0); });
    // market
    const mk = V.market.map((c, i) => c < 0 ? '<span class="gc none"></span>' : `<button class="gc" id="m${i}" data-slot="${i}" style="--g:${A.COL[c]};--k:${A.INK[c]}" ${my && L.draw && !(V.drew && c === 8) && !pl.pending.length ? '' : 'disabled'}>${icon(c, 34)}<span>${E.GOODS[c]}</span></button>`).join('');
    html($('market'), `<h2>Market</h2><div class="stalls">${mk}<button class="gc deck" id="deck" data-slot="-1" ${my && L.draw && (V.deck.length || E.total(V.discard)) && !pl.pending.length ? '' : 'disabled'}><svg class="ic" viewBox="-12 -12 24 24" width="34" height="34" aria-hidden="true">${A.emblem(2, '#ffcf3f')}</svg><span>Deck, ${V.deck.length}</span></button></div><div class="acts"><button id="bBuild" ${my && L.claim.length ? '' : 'disabled'}>Build a ${way}${my && L.claim.length ? `, ${L.claim.length} ready` : ''}</button><button id="bOrders" ${my && L.orders ? '' : 'disabled'}>Ask for orders</button>${my && L.pass ? '<button id="bPass">Pass</button>' : ''}</div>`);
    // orders
    const q = E.quarters(V, me), hide = curtain;
    html($('orders'), `<h2>Your ${TH.orders}</h2>${hide ? '' : `<ul>${pl.orders.map(o => { const r = D.orders[o], ok = E.orderDone(V, me, o); return `<li><button class="ord${ok ? ' ok' : ''}" data-o="${o}" id="o${o}"><span>${city(r.a)} to ${city(r.b)}</span><b>${ok ? '✓ ' : ''}${r.pts}</b></button></li>`; }).join('')}</ul><p class="q" title="${TH.cornersTip} for ${E.QUARTERS} points">${TH.corners} from ${TH.hub}: ${E.SUYU.map(s => `<span class="${q.includes(s) ? 'got' : ''}">${s}</span>`).join(' ')}</p>`}`);
    // hand
    html($('hand'), hide ? '' : pl.hand.map((n, c) => n ? `<button class="stack${hot === c ? ' hot' : ''}" data-c="${c}" id="h${c}" aria-pressed="${hot === c}" style="--g:${A.COL[c]};--k:${A.INK[c]}" aria-label="${n} ${E.GOODS[c]}. Highlight matching ${way}s">${icon(c, 38)}<span>${E.GOODS[c]}</span><b>${n}</b></button>` : '').join('') || '<p>Your hand is empty. Draw goods from the market.</p>');
    if (!hide && prevHand) pl.hand.forEach((n, c) => { if (n > prevHand[c] && $('h' + c) && !calm.matches) $('h' + c).animate([{ transform: 'translateY(-46px) scale(1.12)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.3,1)' }); });
    if (!hide) prevHand = pl.hand.slice();
    // newest event
    const l = V.log[V.log.length - 1], key = V.log.length + (l ? l.text + l.p : '') + V.turn + V.drew;
    if (l && key !== lastLog) { if (lastLog && V.last) { const t = V.last.type; t === 'claim' ? play(2, 4, 6) : t === 'draw' ? play(3) : play(1, 3); if (t === 'claim') $('status').classList.remove('flash'); else if (V.last.p !== me && V.phase !== 'setup') note(`${l.p >= 0 ? V.players[l.p].name + ' ' : ''}${l.text}`); else if (V.phase === 'play') { $('status').classList.remove('flash'); } if (l.p !== me && V.last.p === me && t !== 'claim') note(l.text); } lastLog = key; }
    status(); if (focus !== null) orderOn();
    if (sel !== null && V.owner[sel] !== undefined) closeCard();
    dialogs();
  }
  $('market').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.slot !== undefined) return act({ type: 'draw', slot: +b.dataset.slot }); if (b.id === 'bOrders') act({ type: 'orders' }); if (b.id === 'bPass') act({ type: 'pass' }); if (b.id === 'bBuild') buildList(); });
  $('orders').addEventListener('click', e => { const b = e.target.closest('button'); if (b) focus === b.dataset.o ? closeCard() : showOrder(b.dataset.o); });
  $('hand').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; hot = hot === +b.dataset.c ? null : +b.dataset.c; if (hot === 8) hot = null; render(); });
  $('tools').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'tRules') rules(); if (b.id === 'tSound') { cfg.sound = !cfg.sound; saveCfg(); render(); play(2, 4); } if (b.id === 'tMenu') leave(); if (b.id === 'tFeed') feedback(); });
  function look(a, b) { const A1 = A.T(D.cities[a].x, D.cities[a].y), B = b === undefined ? A1 : A.T(D.cities[b].x, D.cities[b].y), w = box.clientWidth, h = box.clientHeight; if (cam.k > cam.fit * 1.01) cam.moved = true; const k = Math.min((w - 150) / (Math.abs(A1[0] - B[0]) + 40), (h - 130) / (Math.abs(A1[1] - B[1]) + 40)); if (k < cam.k) cam.k = k; cam.k = Math.max(cam.k, cam.fit); cam.x = w / 2 - (A1[0] + B[0]) / 2 * cam.k; cam.y = h / 2 - (A1[1] + B[1]) / 2 * cam.k; clamp(); }

  // ---- dialogs
  const dlg = $('dlg'); let dk = '';
  function show(k, h) { dk = k; html(dlg, h); dlg.className = k; if (!dlg.open) dlg.showModal(); }
  function hide() { dk = ''; if (dlg.open) dlg.close(); }
  dlg.addEventListener('cancel', e => { if (dk === 'curtain') e.preventDefault(); else dk = ''; });
  dlg.addEventListener('close', () => { if (dk === 'curtain') dlg.showModal(); else dk = ''; });
  function dialogs() {
    const pl = V.players[me], pick = V.phase !== 'over' && !curtain && pl.pending.length > 0;
    if (!pick && !$('pick').hidden && focus !== null) closeCard();
    $('pick').hidden = !pick; $('zoom').classList.toggle('off', pick); $('side').hidden = pick;
    if (V.phase === 'over') { if (!overSeen) { overSeen = true; play(0, 2, 4, 6, 7); setTimeout(results, 900); } if (dk === 'curtain') hide(); return; }
    if (curtain) { return show('curtain', `<svg viewBox="-12 -12 24 24" width="90" height="90" style="background:${A.PCOL[me]}">${A.emblem(me)}</svg><h2>Pass to ${esc(pl.name)}</h2><p>Everyone else, look away.</p><button class="go" id="ready">I’m ${esc(pl.name)}, show my cards</button>`); }
    if (dk === 'curtain') hide();
    if (pick) keepPanel();
  }
  // Choosing orders happens beside the map, so the roads already taken stay in view.
  function keepPanel() {
    const pl = V.players[me], n = Math.min(pl.keep, pl.pending.length); [...keepSel].forEach(i => pl.pending.includes(i) || keepSel.delete(i));
    html($('pick'), `<h2>Choose ${TH.orders}</h2><p>Keep at least ${n}. Tap one to choose it and see it on the map. A missed order loses its points.</p><div class="opts">${pl.pending.map(i => { const o = D.orders[i]; return `<button class="opt" id="k${i}" data-k="${i}" aria-pressed="${keepSel.has(i)}"><i>${keepSel.has(i) ? '✓' : ''}</i><span>${city(o.a)} to ${city(o.b)}</span><b>${o.pts}</b></button>`; }).join('')}</div><button class="go" id="kOk" ${keepSel.size < n ? 'disabled' : ''}>${keepSel.size < n ? `Choose ${n - keepSel.size} more` : `Keep ${keepSel.size}`}</button>${pl.orders.length ? `<div class="mine"><h3>Orders you already have</h3><ul>${pl.orders.map(o => { const r = D.orders[o], ok = E.orderDone(V, me, o); return `<li><button class="ord${ok ? ' ok' : ''}" data-o="${o}"><span>${city(r.a)} to ${city(r.b)}</span><b>${ok ? '✓ ' : ''}${r.pts}</b></button></li>`; }).join('')}</ul></div>` : ''}`);
    orderOn();
  }
  $('pick').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.o) return showOrder(b.dataset.o);
    if (b.dataset.k) { const k = +b.dataset.k; keepSel.has(k) ? keepSel.delete(k) : keepSel.add(k); play(keepSel.has(k) ? 4 : 1); showOrder(k); return keepPanel(); }
    if (b.id === 'kOk') { const ids = [...keepSel]; keepSel.clear(); act({ type: 'keep', ids }); }
  });
  $('pick').addEventListener('pointerover', e => { const b = e.target.closest('[data-k]'); if (b && e.pointerType === 'mouse' && focus !== b.dataset.k) showOrder(b.dataset.k, false); });

  // ---- one player's roads: point at a name or score marker, or tap it to keep them lit
  function lit() {
    const on = who !== null, ends = new Set(); map.classList.toggle('who', on);
    for (const id in V.owner) { const m = on && V.owner[id] === who; $('b' + id)?.classList.toggle('theirs', m); if (m) { ends.add(D.routes[id].a); ends.add(D.routes[id].b); } }
    D.cities.forEach((_, i) => $('c' + i)?.classList.toggle('theirs', ends.has(i)));
    document.querySelectorAll('#chips .chip').forEach(c => { c.classList.toggle('lit', +c.dataset.p === who); c.setAttribute('aria-pressed', +c.dataset.p === pinned); });
    return ends;
  }
  function pin(p) {
    pinned = who = p; const ends = [...lit()].map(i => A.T(D.cities[i].x, D.cities[i].y));
    if (whoBack) { Object.assign(cam, whoBack); whoBack = null; clamp(); }
    const out = ends.some(q => { const x = q[0] * cam.k + cam.x, y = q[1] * cam.k + cam.y; return x < 20 || y < 20 || x > box.clientWidth - 20 || y > box.clientHeight - 20; });
    if (!out) return;
    whoBack = { k: cam.k, x: cam.x, y: cam.y }; // bring all of their roads into view, and come back afterwards
    const xs = ends.map(q => q[0]), ys = ends.map(q => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    cam.moved = true; cam.k = Math.max(cam.fit, Math.min(cam.k, (box.clientWidth - 90) / (x1 - x0 + 1), (box.clientHeight - 90) / (y1 - y0 + 1))); cam.x = box.clientWidth / 2 - (x0 + x1) / 2 * cam.k; cam.y = box.clientHeight / 2 - (y0 + y1) / 2 * cam.k; clamp();
  }
  for (const el of [$('chips'), $('track')]) {
    el.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const c = e.target.closest('[data-p]'), p = c ? +c.dataset.p : pinned; if (p !== who) { who = p; lit(); } });
    el.addEventListener('pointerleave', () => { if (V && who !== pinned) { who = pinned; lit(); } });
    el.addEventListener('click', e => { const c = e.target.closest('[data-p]'); if (c) pin(pinned === +c.dataset.p ? null : +c.dataset.p); });
  }

  // ---- live scores and building news
  function track() {
    const top = Math.max(...V.players.map(p => p.score)) > 96 ? 150 : 100;
    if ($('track').dataset.top != top) { $('track').dataset.top = top; $('track').innerHTML = `<div class="rail" style="--n:${top}">${Array.from({ length: top / 10 + 1 }, (_, i) => `<span style="left:${i * 1000 / top}%">${i * 10}</span>`).join('')}</div>`; }
    const rail = $('track').firstChild; $('track').setAttribute('aria-label', Way + ' points: ' + V.players.map(p => `${p.name} ${p.score}`).join(', '));
    rail.querySelectorAll('.pawn').forEach(q => +q.dataset.p >= V.players.length && q.remove());
    V.players.forEach((p, i) => {
      let w = rail.querySelector(`[data-p="${i}"]`); if (!w) { w = document.createElement('div'); w.className = 'pawn'; w.dataset.p = i; w.style.background = A.PCOL[i]; rail.append(w); }
      w.innerHTML = emb(i, 18); w.title = `${p.name}: ${p.score}`;
      const was = shownScore[i], sc = document.querySelectorAll('#chips .sc')[i];
      if (was !== undefined && p.score > was && sc && !calm.matches) sc.animate([{ transform: 'scale(1.9)' }, { transform: 'none' }], { duration: 700, easing: 'ease-out' });
      shownScore[i] = p.score;
    });
    let end = -99; const wide = rail.clientWidth; // side by side when scores are close, so no marker hides another
    V.players.map((p, i) => [p.score, i]).sort((a, b) => a[0] - b[0]).forEach(([s, i]) => { end = Math.max(s * wide / top, end + 25); rail.querySelector(`[data-p="${i}"]`).style.left = end + 'px'; });
  }
  function endNews() { clearTimeout(newsTimer); $('news').hidden = true; $('status').hidden = false; }
  function built(id) {
    const r = D.routes[id], p = V.owner[id], n = $('news');
    n.style.background = A.PCOL[p]; n.innerHTML = `${emb(p, 34)}<span><b>${esc(V.players[p].name)}</b> built ${city(r.a)} to ${city(r.b)}</span><strong>+${E.PTS[r.len]}</strong>`; n.hidden = false; $('status').hidden = true;
    if (!calm.matches) n.animate([{ transform: 'translate(-50%,-30px) scale(.8)', opacity: 0 }, { transform: 'translate(-50%,0)', opacity: 1 }], { duration: 260, easing: 'ease-out' });
    clearTimeout(newsTimer); newsTimer = setTimeout(endNews, 4500);
    const off = [r.a, r.b].some(i => { const q = A.T(D.cities[i].x, D.cities[i].y), x = q[0] * cam.k + cam.x, y = q[1] * cam.k + cam.y; return x < 0 || y < 0 || x > box.clientWidth || y > box.clientHeight; });
    if (off && focus === null && sel === null) look(r.a, r.b);
  }

  // ---- feedback: opens a filled-in GitHub issue, which Claude can read and work from
  const ISSUES = 'https://github.com/brandoncomella-afk/qhapaq-nan/issues/new';
  function feedback() {
    show('feed', `<h2>Tell Claude what to fix</h2><p>Say what you would change or what went wrong.</p><textarea id="fText" rows="5" maxlength="3000" aria-label="Your feedback" placeholder="For example: the numbers on my cards are hard to read"></textarea><label class="check"><input type="checkbox" id="fInfo" checked> Include game details (screen size, turn and scores, no names)</label><p class="err" id="fErr" role="alert"></p><div class="row"><button class="go" id="fSend">Continue on GitHub</button><button class="go alt" id="fCopy">Copy the text</button></div><p class="sub">GitHub opens with your note filled in. Press the green button there to send it. You need a GitHub account, and the note will be public. No account? Copy the text and pass it on.</p><button class="link" data-close>Close</button>`);
    $('fText').focus();
  }
  function details() {
    const L = ['Screen: ' + innerWidth + ' × ' + innerHeight + (port ? ', upright map' : ', wide map')];
    if (V) { L.push(`Game: ${mode}, ${V.phase}, ${V.players.length} players, ${V.log.length} log lines`, 'Road points: ' + V.players.map(p => `${p.score} (${p.tiles} ${TH.piece}s, ${p.nOrders} orders)`).join(', '), 'Roads built: ' + (Object.entries(V.owner).map(([r, p]) => `${r}→${p + 1}`).join(' ') || 'none')); if (V.last) L.push(`Last move: player ${V.last.p + 1}, ${V.last.type}`); }
    return L.join('\n');
  }
  function sendFeedback(b) {
    const t = $('fText').value.trim(); if (!t) { $('fErr').textContent = 'Write your feedback first.'; return $('fText').focus(); }
    const body = t + ($('fInfo').checked ? '\n\n---\nGame details\n' + details() : ''), title = t.split('\n')[0]; $('fErr').textContent = '';
    if (b.id === 'fCopy') return navigator.clipboard.writeText(body).then(() => b.textContent = 'Copied', () => { $('fErr').textContent = 'Copying is blocked here. Select the text and copy it yourself.'; });
    const url = `${ISSUES}?labels=feedback&title=${encodeURIComponent((TH.id === 'inca' ? '' : `[${TH.id}] `) + (title.length > 70 ? title.slice(0, 67) + '…' : title))}&body=${encodeURIComponent(body)}`;
    const w = open(url, '_blank'); if (w) w.opener = null; else $('fErr').textContent = 'The browser blocked the new tab. Allow pop-ups here, or copy the text.';
  }
  function buildList() {
    const L = E.legal(V, me).claim, need = new Set(E.plan(V, me, V.players[me].orders).want);
    show('list', `<h2>Roads you can build now</h2><div class="opts">${L.sort((a, b) => D.routes[b].len - D.routes[a].len).map(i => { const r = D.routes[i]; return `<button class="opt road" data-r="${i}">${r.color < 0 ? '<i style="background:#b5afa4"></i>' : `<i style="background:${A.COL[r.color]}">${icon(r.color, 22)}</i>`}<span>${city(r.a)} to ${city(r.b)}${need.has(i) ? '<small>Helps an order</small>' : ''}</span><b>${E.PTS[r.len]}</b></button>`; }).join('')}</div><button class="link" data-close>Close</button>`);
  }
  function results() {
    if (!V || !V.final) return; const ord = V.players.map((_, i) => i).sort((a, b) => V.final[b].total - V.final[a].total), w = V.winners.map(i => esc(V.players[i].name));
    const row = (t, k, neg) => `<tr><th scope="row">${t}</th>${ord.map(i => `<td>${neg && V.final[i][k] ? '−' : ''}${V.final[i][k]}</td>`).join('')}</tr>`;
    show('results', `<h2>${w.join(' and ')} ${w.length > 1 ? 'share the win' : w[0] === 'You' ? 'win' : 'wins'}</h2><table><thead><tr><td></td>${ord.map(i => `<th scope="col"><span class="em" style="background:${A.PCOL[i]}">${emb(i)}</span>${esc(V.players[i].name)}</th>`).join('')}</tr></thead><tbody>${row(Way + 's', 'routes')}${row('Orders finished', 'good')}${row('Orders missed', 'bad', 1)}${row('Longest ' + way, 'longest')}${row(TH.corners, 'quarters')}</tbody><tfoot>${row('Total', 'total')}</tfoot></table><p>Longest unbroken ${way}: ${ord.map(i => `${esc(V.players[i].name)} ${V.final[i].long}`).join(', ')}.</p><div class="row"><button class="go" id="again">${mode === 'guest' ? 'Back to the menu' : 'Play again'}</button><button class="go alt" data-close>Look at the map</button></div>`);
  }
  function leave() { show('leave', `<h2>Leave this game?</h2><p>${mode === 'guest' ? 'The computer will take over your seat.' : 'It is saved on this device, so you can continue it from the menu.'}</p><div class="row"><button class="go" id="quit">Leave</button><button class="go alt" data-close>Keep playing</button></div>`); }
  function toMenu() { hide(); clearTimeout(aiTimer); if (net) { net.close(); net = null; } S = V = null; offline = ''; menu(); }
  dlg.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.id === 'fSend' || b.id === 'fCopy') return sendFeedback(b);
    if (b.id === 'ready') { curtain = false; hide(); return render(); }
    if (b.dataset.r) { hide(); const r = D.routes[b.dataset.r]; look(r.a, r.b); return roadCard(r.id); }
    if (b.id === 'quit') return toMenu();
    if (b.id === 'again') { const ps = S && S.players, was = mode; if (was === 'guest') return toMenu(); hide(); if (was === 'host') { S = E.newGame(ps.map((p, i) => mk(p.name, p.kind, i, p.level)), seed()); return enter(); } S = E.newGame(ps.map((p, i) => mk(p.name, p.kind, i, p.level)), seed()); me = 0; return enter(); }
    if (b.dataset.close !== undefined) { hide(); if (V && V.phase !== 'over' && curtain) dialogs(); }
  });
  function rules() {
    show('rules', `<h2>How to play</h2>
<p>${TH.intro}</p>
<h3>On your turn, do one thing</h3>
<ul><li><b>Draw goods.</b> Take two cards from the market or the deck. ${/^[aeiou]/.test(TH.wild) ? 'An' : 'A'} ${TH.wild} from the market counts as both.</li>
<li><b>Build a ${way}.</b> Tap a ${way} on the map and pay one card per ${TH.piece}, all of its colour. Pale grey ${way}s take any one good. ${TH.wilds[0].toUpperCase() + TH.wilds.slice(1)} stand in for anything.</li>
<li><b>Ask for orders.</b> Look at three new orders and keep at least one.</li></ul>
<p>Point at a player’s name, or tap it, to light up every ${way} they have built.</p>
<h3>${TH.tollHead}</h3><p>${TH.tollRule}</p>
<h3>Twin ${way}s</h3><p>One player cannot own both. With two players, only one of the pair can be built.</p>
<h3>Points</h3><table><thead><tr><th scope="row">${TH.piece[0].toUpperCase() + TH.piece.slice(1)}s</th>${[1, 2, 3, 4, 5, 6].map(n => `<td>${n}</td>`).join('')}</tr></thead><tbody><tr><th scope="row">Points</th>${[1, 2, 3, 4, 5, 6].map(n => `<td>${E.PTS[n]}</td>`).join('')}</tr></tbody></table>
<ul><li>The track above the map counts ${way} points as they are built. Orders and bonuses are added at the end.</li><li>A finished order adds its number. A missed one subtracts it.</li><li>The longest unbroken ${way} earns ${E.LONGEST}. Ties all score.</li><li><b>${TH.corners}:</b> ${TH.cornersRule} for ${E.QUARTERS}.</li></ul>
<h3>The end</h3><p>Everyone starts with ${E.TILES} ${TH.piece}s. When a player has two or fewer, every player takes one last turn.</p>
<p class="sub">${TH.placeNote || 'Places are real, and their positions are shifted to fit the board.'} Tap any stop to read about it. The map, name and artwork are original, and this game is not connected with the makers of Ticket to Ride.</p><button class="go" data-close>Close</button>`);
  }
  addEventListener('keydown', e => { if (e.key === 'Escape' && !dlg.open) closeCard(); }, { signal: off.signal });
  stop = () => { off.abort(); ro.disconnect(); clearTimeout(aiTimer); clearTimeout(noteTimer); clearTimeout(newsTimer); };
  menu(); if (go.join) joinRoom(go.join);
  }
  function choose(id, go) {
    try { localStorage.setItem('qn.empire', id); } catch { }
    if (!go) try { history.replaceState(null, '', '#' + id); } catch { }
    boot(id, go);
  }
  let first = location.hash.slice(1).toLowerCase(); // a link can name the empire: #inca, #rome or #mongol
  if (!EMPIRES.includes(first)) try { first = localStorage.getItem('qn.empire'); } catch { }
  boot(EMPIRES.includes(first) ? first : 'inca');
}
