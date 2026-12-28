// Rules and computer rivals. No DOM in here, so it also runs in Node (see dev/sim.cjs).
// engine(data, theme) makes the rules for one empire. In Node, pick it with EMPIRE=rome.
// Every change to a game goes through act(state, player, action), which throws on an illegal move.
(function (g) {
  function engine(D, TH) {
  const LLAMA = 8, NC = 9, TILES = TH.tiles, DEAL = 4;
  const PTS = [0, 1, 2, 4, 7, 10, 14];
  const LONGEST = 10, QUARTERS = TH.cornerPts || 10;
  const GOODS = TH.goods;
  const CUSCO = D.cities.findIndex(c => c.name === TH.hub);
  const SUYU = TH.regions;
  const twin = D.routes.map(r => { const o = D.routes.find(q => q.id !== r.id && q.a === r.a && q.b === r.b); return o ? o.id : -1; });
  const at = D.cities.map((_, i) => D.routes.filter(r => r.a === i || r.b === i).map(r => r.id));
  const other = (r, c) => (r.a === c ? r.b : r.a);

  function rnd(s) { // seeded, and the seed lives in the state
    s.seed = (s.seed + 0x6D2B79F5) | 0;
    let t = Math.imul(s.seed ^ (s.seed >>> 15), 1 | s.seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function shuffle(s, a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(s) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  function drawTop(s) {
    if (!s.deck.length) {
      s.discard.forEach((n, c) => { for (let i = 0; i < n; i++) s.deck.push(c); });
      s.discard.fill(0); shuffle(s, s.deck);
    }
    return s.deck.length ? s.deck.pop() : -1;
  }
  function fillMarket(s) {
    for (let tries = 0; tries < 4; tries++) {
      for (let i = 0; i < 5; i++) if (s.market[i] < 0) s.market[i] = drawTop(s);
      if (s.market.filter(c => c === LLAMA).length < 3) return;
      if (tries === 3) return;
      s.market.forEach(c => { if (c >= 0) s.discard[c]++; }); s.market.fill(-1);
      say(s, -1, `Three ${TH.wilds} at market, so the stalls were restocked`);
    }
  }
  function say(s, p, text) { s.log.push({ p, text }); if (s.log.length > 60) s.log.shift(); }

  function newGame(players, seed) {
    const s = { v: 1, seed: seed | 0, players: [], deck: [], discard: Array(NC).fill(0), market: [-1, -1, -1, -1, -1], orderDeck: [], owner: {}, turn: 0, phase: 'setup', drew: 0, left: null, passes: 0, log: [], last: null };
    for (let c = 0; c < 8; c++) for (let i = 0; i < 12; i++) s.deck.push(c);
    for (let i = 0; i < 14; i++) s.deck.push(LLAMA);
    shuffle(s, s.deck);
    s.orderDeck = shuffle(s, D.orders.map(o => o.id));
    s.players = players.map(p => ({ name: p.name, kind: p.kind, level: p.level || 'normal', color: p.color, hand: Array(NC).fill(0), tiles: TILES, score: 0, orders: [], pending: [], keep: 2 }));
    s.players.forEach(p => { for (let i = 0; i < DEAL; i++) p.hand[drawTop(s)]++; for (let i = 0; i < 3; i++) p.pending.push(s.orderDeck.pop()); });
    fillMarket(s);
    s.turn = Math.floor(rnd(s) * s.players.length);
    return s;
  }

  const total = h => h.reduce((a, b) => a + b, 0);
  function isOpen(s, id) {
    if (s.owner[id] !== undefined) return false;
    return !(twin[id] >= 0 && s.players.length === 2 && s.owner[twin[id]] !== undefined);
  }
  function canOwn(s, p, id) { return isOpen(s, id) && !(twin[id] >= 0 && s.owner[twin[id]] === p); }
  // Ways to pay for a route: [{c, n, w}] = n goods of colour c plus w llamas
  function payments(s, p, id) {
    const r = D.routes[id], h = s.players[p].hand, out = [];
    if (!canOwn(s, p, id) || s.players[p].tiles < r.len || h[LLAMA] < r.llamas) return out;
    const need = r.len - r.llamas;
    for (let c = 0; c < 8; c++) {
      if (r.color >= 0 && r.color !== c) continue;
      const n = Math.min(h[c], need), w = r.len - n;
      if (n > 0 && w <= h[LLAMA]) out.push({ c, n, w });
    }
    if (h[LLAMA] >= r.len) out.push({ c: LLAMA, n: 0, w: r.len });
    return out.sort((a, b) => a.w - b.w || h[b.c] - h[a.c]);
  }
  const canDraw = s => s.deck.length > 0 || total(s.discard) > 0;
  function legal(s, p) {
    if (s.phase !== 'play' || s.turn !== p || s.players[p].pending.length) return { draw: false, claim: [], orders: false, pass: false };
    const draw = canDraw(s) || s.market.some(c => c >= 0 && (s.drew === 0 || c !== LLAMA));
    const claim = s.drew ? [] : D.routes.filter(r => payments(s, p, r.id).length).map(r => r.id);
    const orders = !s.drew && s.orderDeck.length > 0;
    return { draw, claim, orders, pass: !draw && !claim.length && !orders };
  }

  function reach(s, p, from) {
    const seen = new Set([from]), q = [from];
    while (q.length) { const c = q.pop(); for (const id of at[c]) if (s.owner[id] === p) { const o = other(D.routes[id], c); if (!seen.has(o)) { seen.add(o); q.push(o); } } }
    return seen;
  }
  const orderDone = (s, p, oid) => reach(s, p, D.orders[oid].a).has(D.orders[oid].b);
  function longest(s, p) {
    const mine = D.routes.filter(r => s.owner[r.id] === p), used = new Set(); let best = 0, path = [];
    const go = (c, len) => {
      if (len > best) { best = len; path = [...used]; }
      for (const id of at[c]) if (s.owner[id] === p && !used.has(id)) { used.add(id); go(other(D.routes[id], c), len + D.routes[id].len); used.delete(id); }
    };
    new Set(mine.flatMap(r => [r.a, r.b])).forEach(c => go(c, 0));
    return { len: best, path };
  }
  function quarters(s, p) { const r = reach(s, p, CUSCO); return SUYU.filter(q => [...r].some(c => D.cities[c].suyu === q)); }

  function finish(s) {
    s.phase = 'over';
    const long = s.players.map((_, p) => longest(s, p)), max = Math.max(...long.map(l => l.len));
    s.final = s.players.map((pl, p) => {
      const f = { routes: pl.score, good: 0, bad: 0, done: 0, long: long[p].len, longest: max > 0 && long[p].len === max ? LONGEST : 0, quarters: quarters(s, p).length === 4 ? QUARTERS : 0 };
      pl.orders.forEach(o => { if (orderDone(s, p, o)) { f.good += D.orders[o].pts; f.done++; } else f.bad += D.orders[o].pts; });
      f.total = f.routes + f.good - f.bad + f.longest + f.quarters;
      return f;
    });
    const rank = (a, b) => s.final[b].total - s.final[a].total || s.final[b].done - s.final[a].done || s.final[b].long - s.final[a].long;
    const ord = s.players.map((_, i) => i).sort(rank);
    s.winners = ord.filter(i => rank(ord[0], i) === 0);
    say(s, -1, s.winners.map(i => s.players[i].name).join(' and ') + ' won the game');
  }
  function endTurn(s) {
    s.drew = 0;
    if (s.passes >= s.players.length) return finish(s);
    if (s.left !== null) { if (--s.left <= 0) return finish(s); }
    else if (s.players[s.turn].tiles <= 2) { s.left = s.players.length; say(s, s.turn, `is almost out of ${TH.piece}s. Everyone gets one last turn`); }
    s.turn = (s.turn + 1) % s.players.length;
  }

  function act(s, p, a) {
    const bad = m => { throw new Error(m); };
    const pl = s.players[p] || bad('No such player');
    s.last = { p, type: a.type };
    if (a.type === 'keep') {
      if (!pl.pending.length) bad('Nothing to choose');
      const ids = [...new Set(a.ids)].filter(i => pl.pending.includes(i));
      if (ids.length < pl.keep) bad('Keep at least ' + pl.keep);
      s.orderDeck.unshift(...pl.pending.filter(i => !ids.includes(i)));
      pl.orders.push(...ids); pl.pending = [];
      say(s, p, `kept ${ids.length} order${ids.length > 1 ? 's' : ''}`);
      if (s.phase === 'setup') { if (s.players.every(q => !q.pending.length)) s.phase = 'play'; }
      else endTurn(s);
      return s;
    }
    if (s.phase !== 'play') bad('The game is not in play');
    if (s.turn !== p) bad('It is not your turn');
    if (pl.pending.length) bad('Choose your orders first');
    if (a.type === 'draw') { // slot 0-4 from the market, -1 from the deck
      let c;
      if (a.slot === -1) { c = drawTop(s); if (c < 0) bad('The deck is empty'); }
      else {
        c = s.market[a.slot]; if (c === undefined || c < 0) bad('That stall is empty');
        if (c === LLAMA && s.drew) bad(`A ${TH.wild} from the market takes your whole turn`);
        s.market[a.slot] = -1;
      }
      pl.hand[c]++; s.passes = 0;
      s.last.slot = a.slot; s.last.card = a.slot === -1 ? null : c;
      say(s, p, a.slot === -1 ? 'drew from the deck' : 'took ' + GOODS[c].toLowerCase());
      fillMarket(s);
      s.drew += c === LLAMA && a.slot !== -1 ? 2 : 1;
      if (s.drew >= 2 || !(canDraw(s) || s.market.some(m => m >= 0 && m !== LLAMA))) endTurn(s);
    } else if (a.type === 'claim') {
      if (s.drew) bad('You already drew a card this turn');
      const pay = payments(s, p, a.route).find(o => o.c === a.color) || bad('You cannot pay for that road');
      const r = D.routes[a.route];
      if (pay.n) pl.hand[pay.c] -= pay.n; pl.hand[LLAMA] -= pay.w;
      if (pay.n) s.discard[pay.c] += pay.n; s.discard[LLAMA] += pay.w;
      pl.tiles -= r.len; pl.score += PTS[r.len]; s.owner[r.id] = p; s.passes = 0; s.last.route = r.id;
      say(s, p, `built ${D.cities[r.a].name} to ${D.cities[r.b].name} for ${PTS[r.len]}`);
      if (s.market.some(m => m < 0)) fillMarket(s);
      endTurn(s);
    } else if (a.type === 'orders') {
      if (s.drew) bad('You already drew a card this turn');
      if (!s.orderDeck.length) bad('No orders are left');
      for (let i = 0; i < 3 && s.orderDeck.length; i++) pl.pending.push(s.orderDeck.pop());
      pl.keep = 1; s.passes = 0; say(s, p, 'asked for new orders');
    } else if (a.type === 'pass') {
      if (!legal(s, p).pass) bad('You still have a move');
      s.passes++; say(s, p, 'had no move'); endTurn(s);
    } else bad('Unknown action');
    return s;
  }

  // What one player may see. Sent to guests in online games; the computer rivals use it too.
  function viewFor(s, p) {
    const v = JSON.parse(JSON.stringify(s));
    v.seed = 0; v.deck = Array(s.deck.length).fill(-1); v.orderDeck = Array(s.orderDeck.length).fill(-1);
    v.players.forEach((q, i) => { q.cards = total(q.hand); q.nOrders = q.orders.length; q.nPending = q.pending.length;
      if (i !== p) { q.hand = null; if (s.phase !== 'over') q.orders = []; q.pending = []; } });
    return v;
  }

  // ---- computer rivals ----
  // Cheapest way between two cities: own roads are free, open ones cost their length.
  function path(v, p, a, b, extra) {
    const n = D.cities.length, dist = Array(n).fill(Infinity), via = Array(n).fill(-1), done = Array(n).fill(false); dist[a] = 0;
    for (;;) {
      let c = -1; for (let i = 0; i < n; i++) if (!done[i] && dist[i] < Infinity && (c < 0 || dist[i] < dist[c])) c = i;
      if (c < 0 || c === b) break; done[c] = true;
      for (const id of at[c]) {
        const r = D.routes[id]; let w;
        if (v.owner[id] === p || (extra && extra.has(id))) w = 0; else if (canOwn(v, p, id)) w = r.len + .6 + r.llamas * 1.2 - (r.color < 0 ? .3 : 0); else continue;
        const o = other(r, c); if (dist[c] + w < dist[o]) { dist[o] = dist[c] + w; via[o] = id; }
      }
    }
    if (dist[b] === Infinity) return null;
    const ids = []; let c = b; while (c !== a) { const id = via[c]; if (v.owner[id] !== p && !(extra && extra.has(id))) ids.push(id); c = other(D.routes[id], c); }
    return ids;
  }
  function plan(v, p, orders) { // greedy joint plan, shortest orders first, sharing roads
    const want = new Set(), lost = []; let todo = orders.filter(o => !orderDone(v, p, o)), tiles = v.players[p].tiles, cost = 0;
    while (todo.length) {
      let best = null;
      for (const o of todo) { const ids = path(v, p, D.orders[o].a, D.orders[o].b, want); const c = ids ? ids.reduce((x, i) => x + D.routes[i].len, 0) : Infinity; if (!best || c / D.orders[o].pts < best.c / D.orders[best.o].pts) best = { o, ids, c }; }
      todo = todo.filter(o => o !== best.o);
      if (best.c === Infinity || cost + best.c > tiles) { lost.push(best.o); continue; }
      best.ids.forEach(i => want.add(i)); cost += best.c;
    }
    return { want: [...want], lost, cost };
  }
  function choose(v, p, R) {
    R = R || Math.random;
    const me = v.players[p], lvl = me.level, easy = lvl === 'easy', hard = lvl === 'hard';
    if (me.pending.length) {
      const k = me.pending.length; let best = null;
      if (easy) { const ids = [...me.pending].sort((a, b) => D.orders[a].pts - D.orders[b].pts).slice(0, me.keep); return { type: 'keep', ids }; }
      for (let m = 1; m < 1 << k; m++) {
        const ids = me.pending.filter((_, i) => m >> i & 1); if (ids.length < me.keep) continue;
        const pl = plan(v, p, me.orders.concat(ids)); let val = 0;
        ids.forEach(i => val += pl.lost.includes(i) ? -D.orders[i].pts : D.orders[i].pts);
        val -= pl.cost * (hard ? .72 : .5); if (pl.cost > me.tiles * .85) val -= 8;
        if (!best || val > best.val) best = { val, ids };
      }
      return { type: 'keep', ids: best.ids };
    }
    const L = legal(v, p); if (L.pass) return { type: 'pass' };
    const h = me.hand, cards = total(h), minTiles = Math.min(...v.players.map(q => q.tiles));
    const pl = plan(v, p, me.orders); let want = pl.want.map(i => D.routes[i]);
    if (hard && v.left === null) { // the four quarters bonus, when it is close
      const set = new Set(pl.want); let q = null, extra = [];
      if (me.tiles - pl.cost >= 6) {
        const got = quarters(v, p), sum = [];
        for (const u of SUYU) if (!got.includes(u)) {
          let b = null; D.cities.forEach((c, i) => { if (c.suyu !== u) return; const ids = path(v, p, CUSCO, i, new Set([...set, ...extra])); if (ids) { const n = ids.reduce((x, j) => x + D.routes[j].len, 0); if (!b || n < b.n) b = { n, ids }; } });
          if (!b) { q = Infinity; break; } sum.push(b.n); extra.push(...b.ids);
        }
        if (q !== Infinity) q = sum.reduce((a, b) => a + b, 0);
        if (q !== null && q > 0 && q <= 8 && pl.cost + q <= me.tiles) want = want.concat(extra.map(i => D.routes[i]));
      }
    }
    const busy = r => at[r.a].concat(at[r.b]).filter(i => v.owner[i] !== undefined && v.owner[i] !== p).length + (twin[r.id] < 0 ? 1 : 0);
    const last = v.left !== null || minTiles <= 5;
    if (!v.drew) {
      const mk = id => { const o = payments(v, p, id)[0]; return { type: 'claim', route: id, color: o.c, w: o.w }; };
      const can = want.filter(r => L.claim.includes(r.id));
      if (can.length && !(easy && R() < .3) && !(lvl === 'normal' && R() < .15)) {
        // colours still needed for other wanted roads: avoid spending them on grey ones
        const score = r => { const o = mk(r.id); return PTS[r.len] * .5 + busy(r) * (hard ? .9 : .8) - (o.w - r.llamas) * (last ? 0 : 1.3) - (r.color < 0 && want.some(q => q.color === o.color) ? 2.5 : 0) + R(); };
        can.sort((a, b) => score(b) - score(a));
        if (score(can[0]) > 0 || cards > 11 || last) return clean(mk(can[0].id));
      }
      if (last && L.claim.length) { // cash in
        const ids = L.claim.slice().sort((a, b) => D.routes[b].len - D.routes[a].len);
        if (v.left !== null || (!want.length)) return clean(mk(ids[0]));
      }
      if (!want.length) {
        if (!easy && L.orders && me.tiles >= (hard ? 16 : 13) && minTiles > (hard ? 11 : 9) && me.orders.length < 6) return { type: 'orders' };
        const min = me.tiles > 14 ? 4 : me.tiles > 7 ? 3 : 1;
        const ids = L.claim.filter(i => D.routes[i].len >= Math.min(min, me.tiles)).sort((a, b) => D.routes[b].len - D.routes[a].len);
        if (ids.length) return clean(mk(ids[0]));
        if (cards > 16 && L.claim.length) return clean(mk(L.claim.sort((a, b) => D.routes[b].len - D.routes[a].len)[0]));
      } else if (easy && L.claim.length && R() < .2) return clean(mk(L.claim[Math.floor(R() * L.claim.length)]));
    }
    if (L.draw) {
      // how much each colour helps
      const goal = want.length ? want : D.routes.filter(r => canOwn(v, p, r.id) && r.len >= 4 && r.len <= me.tiles), val = Array(NC).fill(0);
      for (const r of goal) {
        if (r.color >= 0) { const miss = r.len - h[r.color]; if (miss > 0) val[r.color] += (want.length ? 3 : 1) * (1 + (hard ? busy(r) * .2 : 0)) / (.6 + miss * .4); }
        else { let b = 0; for (let c = 1; c < 8; c++) if (h[c] > h[b]) b = c; if (h[b] < r.len - r.llamas) val[b] += 1.2; }
      }
      const llamaShort = goal.some(r => r.llamas > h[LLAMA]);
      let best = -1, bv = easy ? .2 : .9;
      v.market.forEach((c, i) => { if (c < 0) return; let x;
        if (c === LLAMA) { if (v.drew) return; x = llamaShort ? 4 : hard ? 1.6 : 1.2; } else x = val[c];
        x += R() * (easy ? 2 : hard ? .2 : 1.2); if (x > bv) { bv = x; best = i; } });
      if (best < 0 && !canDraw(v)) best = v.market.findIndex(c => c >= 0 && (!v.drew || c !== LLAMA));
      return { type: 'draw', slot: best };
    }
    if (L.claim.length) { const id = L.claim[0]; return { type: 'claim', route: id, color: payments(v, p, id)[0].c }; }
    return { type: 'orders' };
  }
  const clean = a => ({ type: a.type, route: a.route, color: a.color });

  const E = { D, LLAMA, TILES, PTS, LONGEST, QUARTERS, GOODS, SUYU, CUSCO, twin, newGame, act, legal, payments, canOwn, isOpen, orderDone, longest, quarters, viewFor, choose, total, path, plan };
  return E;
  }
  if (typeof module !== 'undefined') { const d = `./empires/${process.env.EMPIRE || 'inca'}/`; module.exports = engine(require(d + 'data.js'), require(d + 'theme.js')); } else g.QN_ENGINE = engine;
})(typeof self !== 'undefined' ? self : this);
