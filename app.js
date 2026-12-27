// Screens, input and the game loop. The rules live in engine.js.
{
  const $ = i => document.getElementById(i), E = QN, D = E.D, A = ART;
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = { get(k) { try { return JSON.parse(localStorage.getItem('qn.' + k)); } catch { return null; } }, set(k, v) { try { v === null ? localStorage.removeItem('qn.' + k) : localStorage.setItem('qn.' + k, JSON.stringify(v)); } catch { } } };
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const city = i => D.cities[i].name, plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  const html = (el, h) => { if (el._h === h) return; const f = document.activeElement, id = f && el.contains(f) && f.id; el._h = h; el.innerHTML = h; if (id && $(id)) $(id).focus({ preventScroll: true }); };
  const icon = (c, s = 26) => `<svg class="ic" viewBox="-12 -12 24 24" width="${s}" height="${s}" aria-hidden="true">${A.glyph(c)}</svg>`;
  const tile = (c, s = 26) => `<span class="tile" style="background:${A.COL[c]}">${icon(c, s)}</span>`;
  const emb = (p, s = 22) => `<svg class="ic" viewBox="-12 -12 24 24" width="${s}" height="${s}" aria-hidden="true">${A.emblem(p)}</svg>`;

  let mode = 'solo', S = null, V = null, me = 0, net = null, room = '', seats = [], myToken = store.get('token');
  if (!myToken) { myToken = Array.from(crypto.getRandomValues(new Uint32Array(3)), n => n.toString(36)).join(''); store.set('token', myToken); }
  let curtain = false, sel = null, hot = null, prevHand = null, aiTimer = 0, lastLog = '', shownOwned = {}, keepSel = new Set(), overSeen = false, noteTimer = 0, offline = '';
  const cfg = Object.assign({ tab: 'solo', name: 'You', rivals: 2, level: 'normal', count: 2, names: ['Player 1', 'Player 2', 'Player 3', 'Player 4'], fill: 0, sound: true }, store.get('cfg') || {});
  const saveCfg = () => store.set('cfg', cfg);
  const BOTS = ['Mayta', 'Chaska', 'Illari'];

  // ---- sound: short plucked notes from a five-note scale
  let ac = null;
  function play(...ns) { if (!cfg.sound) return; try { ac = ac || new AudioContext(); ac.resume(); const f = [293.7, 349.2, 392, 440, 523.3, 587.3, 698.5, 784]; ns.forEach((n, i) => { const t = ac.currentTime + i * .09, o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = f[n]; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.16, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + .45); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .5); }); } catch { } }

  // ---- menu
  $('vista').innerHTML = A.vista();
  const seg = (id, opts, val) => `<div class="seg" role="group" aria-label="${id}">${opts.map(([v, t]) => `<button data-set="${id}" data-v="${v}" aria-pressed="${v == val}">${t}</button>`).join('')}</div>`;
  function menu(err = '') {
    $('menu').hidden = false; $('game').hidden = true;
    const tabs = [['solo', 'Play the computer'], ['hot', 'Share this screen']].concat(NET.available ? [['net', 'Online with friends']] : []);
    if (!tabs.some(t => t[0] === cfg.tab)) cfg.tab = 'solo';
    const lev = `<label>Computer skill</label>${seg('level', [['easy', 'Gentle'], ['normal', 'Steady'], ['hard', 'Sharp']], cfg.level)}`;
    let b = '';
    if (cfg.tab === 'solo') b = `<label for="name">Your name</label><input id="name" maxlength="14" value="${esc(cfg.name)}" autocomplete="off"><label>Computer rivals</label>${seg('rivals', [[1, '1'], [2, '2'], [3, '3']], cfg.rivals)}${lev}<button class="go" id="go">Start the game</button>`;
    if (cfg.tab === 'hot') b = `<label>Players on this screen</label>${seg('count', [[2, '2'], [3, '3'], [4, '4']], cfg.count)}<div class="names">${Array.from({ length: cfg.count }, (_, i) => `<input id="n${i}" data-n="${i}" aria-label="Name of player ${i + 1}" maxlength="14" value="${esc(cfg.names[i])}" autocomplete="off">`).join('')}</div>${cfg.count < 4 ? `<label>Add computer rivals</label>${seg('fill', Array.from({ length: 5 - cfg.count }, (_, i) => [i, i || 'None']), Math.min(cfg.fill, 4 - cfg.count))}${cfg.fill ? lev : ''}` : ''}<button class="go" id="go">Start the game</button>`;
    if (cfg.tab === 'net') b = `<label for="name">Your name</label><input id="name" maxlength="14" placeholder="What friends will see" value="${esc(cfg.name === 'You' ? '' : cfg.name)}" autocomplete="off"><button class="go" id="open">Open a room</button><label for="code">Or join a friend’s room</label><div class="row"><input id="code" maxlength="5" placeholder="Room code" autocapitalize="characters" autocomplete="off" value="${esc(joinCode)}"><button class="go alt" id="join">Join</button></div>`;
    const sv = store.get('save');
    html($('setup'), `${sv ? `<button class="go alt" id="resume">Continue your saved game</button>` : ''}<div class="tabs" role="group" aria-label="Way to play">${tabs.map(([k, t]) => `<button data-set="tab" data-v="${k}" aria-pressed="${k === cfg.tab}">${t}</button>`).join('')}</div>${b}<p class="err" role="alert">${esc(err)}</p><button class="link" id="how">How to play</button>`);
  }
  const joinCode = /^#[A-Za-z]{5}$/.test(location.hash) ? location.hash.slice(1).toUpperCase() : '';
  if (joinCode && NET.available) cfg.tab = 'net';
  $('setup').addEventListener('input', e => { const t = e.target; if (t.id === 'name') cfg.name = t.value; if (t.dataset.n) cfg.names[t.dataset.n] = t.value; saveCfg(); });
  $('setup').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.set) { const v = b.dataset.v; cfg[b.dataset.set] = isNaN(v) ? v : +v; saveCfg(); return menu(); }
    if (b.id === 'how') return rules();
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
    });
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
          if (m.t === 'no') { net && net.close(); net = null; menu(m.m); }
          if (m.t === 'no-act') note(m.m);
        },
        lost(retry) { offline = retry ? 'Connection lost. Reconnecting…' : 'The host has gone. Return to the menu to start again.'; if (V) render(); else menu('The room closed.'); },
        back() { offline = ''; if (V) render(); }
      });
    } catch (e) { menu(e.message); }
  }

  // ---- game loop
  const humanTurn = () => { let p = S.players.findIndex(q => q.kind === 'human' && q.pending.length); return p >= 0 ? p : S.turn; };
  function enter() {
    $('menu').hidden = true; $('game').hidden = false; shownOwned = {}; prevHand = null; overSeen = false; lastLog = ''; sel = hot = null; keepSel.clear(); curtain = false; offline = '';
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
  function board(force) {
    const r = box.getBoundingClientRect(); if (!r.width || !r.height) return;
    const p = Math.min(r.width / D.W, r.height / D.H) < Math.min(r.width / D.H, r.height / D.W);
    if (p !== port || !bd || force) { port = p; bd = A.board(p); map.innerHTML = bd.html; shownOwned = {}; cam = null; }
    map.setAttribute('viewBox', `0 0 ${r.width} ${r.height}`); map.style.setProperty('--px', 1);
    const fit = Math.min(r.width / bd.w, r.height / bd.h);
    if (!cam) { const k = Math.max(fit, port ? r.width / bd.w : Math.min(.4, r.height / bd.h)); const c = A.T(985, 435); cam = { k, x: r.width / 2 - c[0] * k, y: r.height / 2 - c[1] * k }; }
    cam.fit = fit; clamp();
  }
  function clamp() {
    const w = box.clientWidth, h = box.clientHeight; cam.k = Math.min(Math.max(cam.k, cam.fit), 2.5);
    const ax = (v, s, b) => b * cam.k <= s ? (s - b * cam.k) / 2 : Math.min(0, Math.max(s - b * cam.k, v));
    cam.x = ax(cam.x, w, bd.w); cam.y = ax(cam.y, h, bd.h);
    if (!map.querySelector('#cam')) { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.id = 'cam'; g.append(...map.childNodes); map.append(g); }
    map.querySelector('#cam').setAttribute('transform', `translate(${cam.x} ${cam.y}) scale(${cam.k})`);
  }
  function zoom(f, x = box.clientWidth / 2, y = box.clientHeight / 2) { const k = Math.min(Math.max(cam.k * f, cam.fit), 2.5), q = k / cam.k; cam.x = x - (x - cam.x) * q; cam.y = y - (y - cam.y) * q; cam.k = k; clamp(); }
  const ro = new ResizeObserver(() => { if (!$('game').hidden) { const p = port; board(); if (p !== port) render(); } }); ro.observe(box);
  $('zin').onclick = () => zoom(1.4); $('zout').onclick = () => zoom(1 / 1.4);
  box.addEventListener('wheel', e => { if (e.target.closest('#card')) return; e.preventDefault(); const r = box.getBoundingClientRect(); zoom(Math.exp(-e.deltaY * .0016), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
  const pt = new Map(); let moved = 0, gap = 0;
  const xy = e => { const r = map.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  map.addEventListener('pointerdown', e => { map.setPointerCapture(e.pointerId); pt.set(e.pointerId, xy(e)); if (pt.size === 1) moved = 0; gap = 0; });
  map.addEventListener('pointermove', e => {
    const p = xy(e), o = pt.get(e.pointerId);
    if (!o) { if (e.pointerType === 'mouse') hover(p); return; }
    if (pt.size === 1) { moved += Math.hypot(p[0] - o[0], p[1] - o[1]); if (moved > 6) { cam.x += p[0] - o[0]; cam.y += p[1] - o[1]; clamp(); } }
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
  let over = null;
  function hover(p) { const n = near(p), id = n && n.r !== undefined ? n.r : null; map.style.cursor = n ? 'pointer' : 'grab'; if (id === over) return; if (over !== null) $('r' + over)?.classList.remove('over'); over = id; if (id !== null) $('r' + id).classList.add('over'); }
  function tap(p) { const n = near(p); if (!n) { closeCard(); return; } n.c !== undefined ? cityCard(n.c) : roadCard(n.r); }
  function closeCard() { sel = null; $('card').hidden = true; marks(); }
  function cityCard(i) { sel = null; const c = D.cities[i], q = { Chinchay: 'Chinchaysuyu, the northern quarter', Anti: 'Antisuyu, the eastern quarter', Kunti: 'Kuntisuyu, the southwestern quarter', Qulla: 'Qullasuyu, the southern quarter', Cusco: 'Centre of the four quarters' }[c.suyu]; html($('card'), `<h3>${c.name}</h3><p>${c.note}</p><p class="sub">${q}</p><button data-x>Close</button>`); $('card').hidden = false; marks([i]); }
  function roadCard(id) {
    const r = D.routes[id], o = V.owner[id]; sel = id;
    let b = `<h3>${city(r.a)} to ${city(r.b)}</h3><p>${plural(r.len, 'stone')}, ${plural(E.PTS[r.len], 'point')}. ${r.color < 0 ? 'Any one good' : tile(r.color, 20) + E.GOODS[r.color]}${r.llamas ? ', and at least 1 llama to cross the rope bridge' : ''}.</p>`;
    if (o !== undefined) b += `<p class="sub">Built by ${esc(V.players[o].name)}.</p>`;
    else if (!E.canOwn(V, me, id)) b += `<p class="sub">${V.players.length === 2 ? 'In a two-player game only one of these twin roads can be built.' : 'You already own the twin of this road.'}</p>`;
    else {
      const ps = E.payments(V, me, id), mine = V.phase === 'play' && V.turn === me && !V.players[me].pending.length && !curtain;
      if (ps.length && mine && !V.drew) b += `<div class="pays">${ps.map((q, i) => `<button class="pay" data-claim="${id}" data-c="${q.c}" id="pay${i}">Pay ${q.n ? `<b>${q.n}</b>${tile(q.c)}` : ''}${q.w ? `<b>${q.w}</b>${tile(8)}` : ''}</button>`).join('')}</div>`;
      else if (ps.length) b += `<p class="sub">You have the goods. ${mine ? 'Finish drawing first, then build next turn.' : 'Build it on your turn.'}</p>`;
      else { const h = V.players[me].hand; if (V.players[me].tiles < r.len) b += `<p class="sub">You have only ${plural(V.players[me].tiles, 'stone')} left.</p>`; else { const best = r.color >= 0 ? r.color : h.slice(0, 8).indexOf(Math.max(...h.slice(0, 8))); const m = Math.max(r.len - h[8] - Math.min(h[best], r.len - r.llamas), r.llamas - h[8]); b += `<p class="sub">You need ${m} more ${h[8] < r.llamas ? 'cards, including a llama' : (r.color < 0 ? 'matching goods or llamas' : E.GOODS[best].toLowerCase() + ' or llamas')}.</p>`; } }
    }
    html($('card'), b + '<button data-x>Close</button>'); $('card').hidden = false; marks([r.a, r.b], id);
  }
  $('card').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.claim) act({ type: 'claim', route: +b.dataset.claim, color: +b.dataset.c }); else closeCard(); });
  function marks(cs = [], road) {
    const m = map.querySelector('#marks'); if (!m) return;
    m.innerHTML = cs.map(i => { const [x, y] = A.T(D.cities[i].x, D.cities[i].y); return `<circle class="ring" cx="${x}" cy="${y}" r="${i === E.CUSCO ? 40 : 30}"/>`; }).join('');
    map.querySelectorAll('.road.sel').forEach(g => g.classList.remove('sel')); if (road !== undefined) $('r' + road).classList.add('sel');
  }

  // ---- drawing the rest of the table
  function note(t) { const n = $('status'); n.textContent = t; n.classList.add('flash'); clearTimeout(noteTimer); noteTimer = setTimeout(() => { n.classList.remove('flash'); status(); }, 2600); }
  function status() {
    const n = $('status'); if (n.classList.contains('flash')) return;
    const p = V.players[V.turn]; let t;
    if (offline) t = offline;
    else if (V.phase === 'over') t = 'The game is over';
    else if (V.phase === 'setup') t = V.players[me].pending.length ? 'Choose your royal orders' : 'Waiting for the others to choose orders';
    else if (V.turn !== me) t = `${p.name} is playing`;
    else t = V.drew ? 'Your turn: draw one more card' : (V.left !== null ? 'Your last turn: ' : 'Your turn: ') + 'draw, build or ask for orders';
    n.textContent = t; n.classList.toggle('mine', V.phase === 'play' && V.turn === me);
  }
  function render() {
    if (!V) return; const pl = V.players[me], L = curtain ? { draw: false, claim: [], orders: false } : E.legal(V, me), my = V.phase === 'play' && V.turn === me && !curtain && !offline;
    html($('chips'), V.players.map((p, i) => `<div class="chip${V.turn === i && V.phase === 'play' ? ' on' : ''}" style="--c:${A.PCOL[i]}"><span class="em">${emb(i, 26)}</span><b>${esc(p.name)}</b><span class="sc" title="Points from roads">${p.score}</span><small><span title="Stones left">${plural(p.tiles, 'stone')}</span> <span>${plural(p.cards, 'card')}</span> <span>${plural(p.nOrders, 'order')}</span></small></div>`).join(''));
    html($('tools'), `<button id="tRules">Rules</button><button id="tSound" aria-pressed="${cfg.sound}">Sound ${cfg.sound ? 'on' : 'off'}</button><button id="tMenu">Menu</button>`);
    // roads
    const lg = map.querySelector('#built'); if (lg) for (const id in V.owner) if (shownOwned[id] === undefined) { const t = document.createElementNS('http://www.w3.org/2000/svg', 'g'); const fresh = Object.keys(shownOwned).length > 0 || Object.keys(V.owner).length === 1; t.innerHTML = A.builtRoad(id, V.owner[id], fresh); lg.append(t.firstChild); shownOwned[id] = 1; }
    const can = new Set(my ? L.claim : []);
    D.routes.forEach(r => { const g = $('r' + r.id); if (!g) return; const own = V.owner[r.id] !== undefined; g.classList.toggle('can', can.has(r.id)); g.classList.toggle('shut', !own && !E.isOpen(V, r.id)); g.classList.toggle('dim', hot !== null && !own && r.color !== hot && r.color >= 0); });
    // market
    const mk = V.market.map((c, i) => c < 0 ? '<span class="gc none"></span>' : `<button class="gc" id="m${i}" data-slot="${i}" style="--g:${A.COL[c]};--k:${A.INK[c]}" ${my && L.draw && !(V.drew && c === 8) && !pl.pending.length ? '' : 'disabled'}>${icon(c, 34)}<span>${E.GOODS[c]}</span></button>`).join('');
    html($('market'), `<h2>Market</h2><div class="stalls">${mk}<button class="gc deck" id="deck" data-slot="-1" ${my && L.draw && (V.deck.length || E.total(V.discard)) && !pl.pending.length ? '' : 'disabled'}><svg class="ic" viewBox="-12 -12 24 24" width="34" height="34" aria-hidden="true">${A.emblem(2, '#ffcf3f')}</svg><span>Deck, ${V.deck.length}</span></button></div><div class="acts"><button id="bBuild" ${my && L.claim.length ? '' : 'disabled'}>Build a road${my && L.claim.length ? `, ${L.claim.length} ready` : ''}</button><button id="bOrders" ${my && L.orders ? '' : 'disabled'}>Ask for orders</button>${my && L.pass ? '<button id="bPass">Pass</button>' : ''}</div>`);
    // orders
    const q = E.quarters(V, me), hide = curtain;
    html($('orders'), `<h2>Your royal orders</h2>${hide ? '' : `<ul>${pl.orders.map(o => { const r = D.orders[o], ok = E.orderDone(V, me, o); return `<li><button class="ord${ok ? ' ok' : ''}" data-o="${o}" id="o${o}"><span>${city(r.a)} to ${city(r.b)}</span><b>${ok ? '✓ ' : ''}${r.pts}</b></button></li>`; }).join('')}</ul><p class="q" title="Join Cusco to a city in every quarter for ${E.QUARTERS} points">Four quarters from Cusco: ${E.SUYU.map(s => `<span class="${q.includes(s) ? 'got' : ''}">${s}</span>`).join(' ')}</p>`}`);
    // hand
    html($('hand'), hide ? '' : pl.hand.map((n, c) => n ? `<button class="stack${hot === c ? ' hot' : ''}" data-c="${c}" id="h${c}" aria-pressed="${hot === c}" style="--g:${A.COL[c]};--k:${A.INK[c]}" aria-label="${n} ${E.GOODS[c]}. Highlight matching roads">${icon(c, 38)}<span>${E.GOODS[c]}</span><b>${n}</b></button>` : '').join('') || '<p>Your hand is empty. Draw goods from the market.</p>');
    if (!hide && prevHand) pl.hand.forEach((n, c) => { if (n > prevHand[c] && $('h' + c) && !calm.matches) $('h' + c).animate([{ transform: 'translateY(-46px) scale(1.12)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.3,1)' }); });
    if (!hide) prevHand = pl.hand.slice();
    // newest event
    const l = V.log[V.log.length - 1], key = V.log.length + (l ? l.text + l.p : '') + V.turn + V.drew;
    if (l && key !== lastLog) { if (lastLog && V.last) { const t = V.last.type; t === 'claim' ? play(2, 4, 6) : t === 'draw' ? play(3) : play(1, 3); if (V.last.p !== me && V.phase !== 'setup') note(`${l.p >= 0 ? V.players[l.p].name + ' ' : ''}${l.text}`); else if (V.phase === 'play') { $('status').classList.remove('flash'); } if (l.p !== me && V.last.p === me && t !== 'claim') note(l.text); } lastLog = key; }
    status();
    if (sel !== null && V.owner[sel] !== undefined) closeCard();
    dialogs();
  }
  $('market').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.slot !== undefined) return act({ type: 'draw', slot: +b.dataset.slot }); if (b.id === 'bOrders') act({ type: 'orders' }); if (b.id === 'bPass') act({ type: 'pass' }); if (b.id === 'bBuild') buildList(); });
  $('orders').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { const o = D.orders[b.dataset.o]; $('card').hidden = true; marks([o.a, o.b]); look(o.a, o.b); } });
  $('hand').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; hot = hot === +b.dataset.c ? null : +b.dataset.c; if (hot === 8) hot = null; render(); });
  $('tools').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'tRules') rules(); if (b.id === 'tSound') { cfg.sound = !cfg.sound; saveCfg(); render(); play(2, 4); } if (b.id === 'tMenu') leave(); });
  function look(a, b) { const A1 = A.T(D.cities[a].x, D.cities[a].y), B = b === undefined ? A1 : A.T(D.cities[b].x, D.cities[b].y), w = box.clientWidth, h = box.clientHeight; const k = Math.min(w / (Math.abs(A1[0] - B[0]) + 170), h / (Math.abs(A1[1] - B[1]) + 170)); if (k < cam.k) cam.k = k; cam.k = Math.max(cam.k, cam.fit); cam.x = w / 2 - (A1[0] + B[0]) / 2 * cam.k; cam.y = h / 2 - (A1[1] + B[1]) / 2 * cam.k; clamp(); }

  // ---- dialogs
  const dlg = $('dlg'); let dk = '';
  function show(k, h) { dk = k; html(dlg, h); dlg.className = k; if (!dlg.open) dlg.showModal(); }
  function hide() { dk = ''; if (dlg.open) dlg.close(); }
  dlg.addEventListener('cancel', e => { if (dk === 'keep' || dk === 'curtain') e.preventDefault(); else dk = ''; });
  dlg.addEventListener('close', () => { if (dk === 'keep' || dk === 'curtain') dlg.showModal(); else dk = ''; });
  function dialogs() {
    const pl = V.players[me];
    if (V.phase === 'over') { if (!overSeen) { overSeen = true; play(0, 2, 4, 6, 7); setTimeout(results, 900); } if (dk === 'keep' || dk === 'curtain') hide(); return; }
    if (curtain) { return show('curtain', `<svg viewBox="-12 -12 24 24" width="90" height="90" style="background:${A.PCOL[me]}">${A.emblem(me)}</svg><h2>Pass to ${esc(pl.name)}</h2><p>Everyone else, look away.</p><button class="go" id="ready">I’m ${esc(pl.name)}, show my cards</button>`); }
    if (pl.pending.length) { if (dk === 'peek') return; return keepDlg(); }
    if (dk === 'keep' || dk === 'curtain') hide();
  }
  function keepDlg() {
    const pl = V.players[me], n = Math.min(pl.keep, pl.pending.length); [...keepSel].forEach(i => pl.pending.includes(i) || keepSel.delete(i));
    show('keep', `<h2>Royal orders</h2><p>The knotted cords have arrived from Cusco. Keep at least ${n}. A finished order adds its points and an unfinished one takes them away.</p><div class="opts">${pl.pending.map(i => { const o = D.orders[i]; return `<button class="opt" id="k${i}" data-k="${i}" aria-pressed="${keepSel.has(i)}">${mini(o)}<span>${city(o.a)} to ${city(o.b)}</span><b>${o.pts}</b></button>`; }).join('')}</div><button class="go" id="kOk" ${keepSel.size < n ? 'disabled' : ''}>${keepSel.size < n ? `Choose ${n - keepSel.size} more` : `Keep ${keepSel.size}`}</button>`);
  }
  const mini = o => { const a = D.cities[o.a], b = D.cities[o.b]; return `<svg viewBox="0 0 1800 860" aria-hidden="true"><g fill="none" stroke="#c9a56a" stroke-width="12">${D.routes.map(r => `<path d="M${D.cities[r.a].x} ${D.cities[r.a].y}L${D.cities[r.b].x} ${D.cities[r.b].y}"/>`).join('')}</g><g fill="#7d1128">${D.cities.map(c => `<circle cx="${c.x}" cy="${c.y}" r="20"/>`).join('')}</g><g fill="#0d8f8a" stroke="#fff" stroke-width="14"><circle cx="${a.x}" cy="${a.y}" r="58"/><circle cx="${b.x}" cy="${b.y}" r="58"/></g></svg>`; };
  function buildList() {
    const L = E.legal(V, me).claim, need = new Set(E.plan(V, me, V.players[me].orders).want);
    show('list', `<h2>Roads you can build now</h2><div class="opts">${L.sort((a, b) => D.routes[b].len - D.routes[a].len).map(i => { const r = D.routes[i]; return `<button class="opt road" data-r="${i}">${r.color < 0 ? '<i style="background:#b5afa4"></i>' : `<i style="background:${A.COL[r.color]}">${icon(r.color, 22)}</i>`}<span>${city(r.a)} to ${city(r.b)}${need.has(i) ? '<small>Helps an order</small>' : ''}</span><b>${E.PTS[r.len]}</b></button>`; }).join('')}</div><button class="link" data-close>Close</button>`);
  }
  function results() {
    if (!V.final) return; const ord = V.players.map((_, i) => i).sort((a, b) => V.final[b].total - V.final[a].total), w = V.winners.map(i => esc(V.players[i].name));
    const row = (t, k, neg) => `<tr><th scope="row">${t}</th>${ord.map(i => `<td>${neg && V.final[i][k] ? '−' : ''}${V.final[i][k]}</td>`).join('')}</tr>`;
    show('results', `<h2>${w.join(' and ')} ${w.length > 1 ? 'share the win' : w[0] === 'You' ? 'win' : 'wins'}</h2><table><thead><tr><td></td>${ord.map(i => `<th scope="col"><span class="em" style="background:${A.PCOL[i]}">${emb(i)}</span>${esc(V.players[i].name)}</th>`).join('')}</tr></thead><tbody>${row('Roads', 'routes')}${row('Orders finished', 'good')}${row('Orders missed', 'bad', 1)}${row('Longest road', 'longest')}${row('Four quarters', 'quarters')}</tbody><tfoot>${row('Total', 'total')}</tfoot></table><p>Longest unbroken road: ${ord.map(i => `${esc(V.players[i].name)} ${V.final[i].long}`).join(', ')}.</p><div class="row"><button class="go" id="again">${mode === 'guest' ? 'Back to the menu' : 'Play again'}</button><button class="go alt" data-close>Look at the map</button></div>`);
  }
  function leave() { show('leave', `<h2>Leave this game?</h2><p>${mode === 'guest' ? 'The computer will take over your seat.' : 'It is saved on this device, so you can continue it from the menu.'}</p><div class="row"><button class="go" id="quit">Leave</button><button class="go alt" data-close>Keep playing</button></div>`); }
  function toMenu() { hide(); clearTimeout(aiTimer); if (net) { net.close(); net = null; } S = V = null; offline = ''; menu(); }
  dlg.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.k) { const k = +b.dataset.k; keepSel.has(k) ? keepSel.delete(k) : keepSel.add(k); play(keepSel.has(k) ? 4 : 1); return keepDlg(); }
    if (b.id === 'kOk') { const ids = [...keepSel]; keepSel.clear(); hide(); return act({ type: 'keep', ids }); }
    if (b.id === 'ready') { curtain = false; hide(); return render(); }
    if (b.dataset.r) { hide(); const r = D.routes[b.dataset.r]; look(r.a, r.b); return roadCard(r.id); }
    if (b.id === 'quit') return toMenu();
    if (b.id === 'again') { const ps = S && S.players, was = mode; if (was === 'guest') return toMenu(); hide(); if (was === 'host') { S = E.newGame(ps.map((p, i) => mk(p.name, p.kind, i, p.level)), seed()); return enter(); } S = E.newGame(ps.map((p, i) => mk(p.name, p.kind, i, p.level)), seed()); me = 0; return enter(); }
    if (b.dataset.close !== undefined) { hide(); if (V && V.phase !== 'over' && (curtain || V.players[me].pending.length)) dialogs(); }
  });
  function rules() {
    show('rules', `<h2>How to play</h2>
<p>You are rival road builders working for the Sapa Inca. Score the most points by laying stone roads and finishing royal orders.</p>
<h3>On your turn, do one thing</h3>
<ul><li><b>Draw goods.</b> Take two cards from the market or the deck. A llama from the market counts as both.</li>
<li><b>Build a road.</b> Tap a road on the map and pay one card per stone, all of its colour. Pale grey roads take any one good. Llamas stand in for anything.</li>
<li><b>Ask for orders.</b> Look at three new orders and keep at least one.</li></ul>
<h3>Rope bridges</h3><p>Roads edged with rope cross a gorge. Each one needs at least one llama.</p>
<h3>Twin roads</h3><p>One player cannot own both. With two players, only one of the pair can be built.</p>
<h3>Points</h3><table><thead><tr><th scope="row">Stones</th>${[1, 2, 3, 4, 5, 6].map(n => `<td>${n}</td>`).join('')}</tr></thead><tbody><tr><th scope="row">Points</th>${[1, 2, 3, 4, 5, 6].map(n => `<td>${E.PTS[n]}</td>`).join('')}</tr></tbody></table>
<ul><li>A finished order adds its number. A missed one subtracts it.</li><li>The longest unbroken road earns ${E.LONGEST}. Ties all score.</li><li><b>Four quarters:</b> join Cusco to a city in each quarter of Tawantinsuyu for ${E.QUARTERS}.</li></ul>
<h3>The end</h3><p>Everyone starts with ${E.TILES} stones. When a player has two or fewer, every player takes one last turn.</p>
<p class="sub">Places are real, and their positions are shifted to fit the board. Tap any city to read about it. The map, name and artwork are original, and this game is not connected with the makers of Ticket to Ride.</p><button class="go" data-close>Close</button>`);
  }
  addEventListener('keydown', e => { if (e.key === 'Escape' && !dlg.open) closeCard(); });
  menu();
}
