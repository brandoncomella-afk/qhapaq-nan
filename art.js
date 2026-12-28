// Drawing shared by every empire: roads, cities and glyphs. Each game's own art is in its theme.js.
(function (g) {
  g.QN_ART = function (QN, TH) {
  const D = QN.D, W = D.W, H = D.H, { COL, INK, PCOL, G, EMB } = TH;
  const glyph = (c, ink = INK[c], bg = COL[c]) => `<path d="${G[c].d}" fill="${ink}"/><path d="${G[c].l}" fill="none" stroke="${bg}" stroke-width="1.100" stroke-linecap="round"/>`;
  const emblem = (i, color = '#fff') => `<g fill="${color}" style="color:${color}">${EMB[i]}</g>`;

  // --- geometry. Landscape has north on the left; portrait has north on top.
  let portrait = false;
  const T = (x, y) => portrait ? [H - y, x] : [x, y];
  const f1 = n => Math.round(n * 10) / 10;
  function curve(r) { // points along a road, clear of both cities
    const A = D.cities[r.a], B = D.cities[r.b], dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy), nx = -dy / d, ny = dx / d;
    const mx = (A.x + B.x) / 2 + nx * r.bend * 2, my = (A.y + B.y) / 2 + ny * r.bend * 2, P = [];
    for (let i = 0; i <= 80; i++) { const t = i / 80, u = 1 - t; P.push([u * u * A.x + 2 * u * t * mx + t * t * B.x, u * u * A.y + 2 * u * t * my + t * t * B.y]); }
    return P.map(p => [p[0] + nx * r.lane * 13.5, p[1] + ny * r.lane * 13.5]);
  }
  const cells = D.routes.map(r => { // [x, y, angle, length] per stone, in map coordinates
    const P = curve(r), S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    const L = S[S.length - 1], trim = 23 + (r.a === QN.CUSCO || r.b === QN.CUSCO ? 4 : 0), n = r.len, w = (L - 2 * trim) / n;
    const at = s => { let i = S.findIndex(q => q >= s); if (i < 1) i = 1; const t = (s - S[i - 1]) / (S[i] - S[i - 1]); return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * t, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * t]; };
    return Array.from({ length: n }, (_, k) => { const a = at(trim + k * w), b = at(trim + (k + 1) * w); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(b[1] - a[1], b[0] - a[0]), Math.hypot(b[0] - a[0], b[1] - a[1])]; });
  });
  const place = c => { const [x, y] = T(c[0], c[1]); return [f1(x), f1(y), f1(c[2] * 180 / Math.PI + (portrait ? 90 : 0))]; };

  let sd = 7; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647;
  const smooth = P => { let s = `M${P[0].map(f1)}`; for (let i = 0; i < P.length - 1; i++) { const a = P[i - 1] || P[i], b = P[i], c = P[i + 1], d = P[i + 2] || c; s += `C${[b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]].map(f1)}`; } return s; };
  const yAt = (P, x) => { let i = 1; while (i < P.length - 1 && P[i][0] < x) i++; const a = P[i - 1], b = P[i]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); };
  const allPts = cells.flat();
  const clear = (x, y, rad) => allPts.every(c => Math.hypot(c[0] - x, c[1] - y) > rad + 16) && D.cities.every(c => Math.hypot(c.x - x, c.y - y) > rad + 34 && Math.hypot(c.x - x, c.y + (c.side === 'n' ? -34 : 34) - y) > rad + 34);

  function peak(x, y, s, k) {
    const h = s * 1.250, w = s * 1.050, t = [['#a8764f', '#7a4c3a'], ['#b98a57', '#8a5a40'], ['#96705c', '#684a47']][k % 3];
    return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${k % 2 ? 1 : -1} 1)"><ellipse cx="${f1(w * .3)}" cy="2" rx="${f1(w * 1.200)}" ry="${f1(s * .140)}" fill="#8a6a3a" opacity=".35"/>
<path d="M${f1(-w)} 0C${f1(-w * .6)} ${f1(-h * .3)} ${f1(-w * .35)} ${f1(-h * .75)} 0 ${f1(-h)}C${f1(w * .3)} ${f1(-h * .7)} ${f1(w * .55)} ${f1(-h * .5)} ${f1(w)} 0Z" fill="${t[0]}"/>
<path d="M0 ${f1(-h)}C${f1(w * .3)} ${f1(-h * .7)} ${f1(w * .55)} ${f1(-h * .5)} ${f1(w)} 0H${f1(w * .1)}L${f1(w * .22)} ${f1(-h * .35)}L${f1(-w * .03)} ${f1(-h * .55)}Z" fill="${t[1]}"/>
<path d="M0 ${f1(-h)}L${f1(-w * .28)} ${f1(-h * .62)}L${f1(-w * .1)} ${f1(-h * .68)}L${f1(w * .02)} ${f1(-h * .53)}L${f1(w * .14)} ${f1(-h * .66)}L${f1(w * .33)} ${f1(-h * .6)}Z" fill="#fff"/><path d="M0 ${f1(-h)}L${f1(-w * .03)} ${f1(-h * .6)}L${f1(w * .02)} ${f1(-h * .53)}L${f1(w * .14)} ${f1(-h * .66)}L${f1(w * .33)} ${f1(-h * .6)}Z" fill="#c9dbe6"/></g>`;
  }
  function board(isPortrait) {
    portrait = isPortrait; sd = 11; let s = '';
    const bw = portrait ? H : W, bh = portrait ? W : H;
    s += TH.land({ T, R, f1, clear, yAt, smooth, peak, W, H, D, bw, bh, portrait });
    const fs = portrait ? 27 : TH.labelSize;
    // roads
    s += '<g id="roads">' + D.routes.map(r => {
      const cs = cells[r.id], hw = 11;
      let q = `<g class="road" id="r${r.id}" data-r="${r.id}">`;
      if (r.llamas) q += cs.map(c => { const [x, y, a] = place(c); return `<g transform="translate(${x} ${y}) rotate(${a})">${TH.toll(c[3])}</g>`; }).join('');
      q += cs.map((c, k) => { const [x, y, a] = place(c), w = c[3] - 5, ll = k < r.llamas; const col = r.color < 0 ? (ll ? COL[8] : '#b5afa4') : COL[r.color];
        return `<g transform="translate(${x} ${y})"><rect class="stone" x="${f1(-w / 2)}" y="${-hw}" width="${f1(w)}" height="${hw * 2}" rx="4" fill="${col}" transform="rotate(${a})"/>${r.color >= 0 ? `<g transform="scale(.8)">${glyph(r.color)}</g>` : ll ? `<g transform="scale(.85)">${glyph(8)}</g>` : ''}</g>`; }).join('');
      return q + '</g>'; }).join('') + '</g>';
    s += '<g id="built"></g><g id="marks"></g>';
    s += '<g id="cities">' + D.cities.map((c, i) => { const [x, y] = T(c.x, c.y), big = i === QN.CUSCO;
      let lx = 0, ly = c.side === 'n' ? -24 : 40, anc = 'middle'; if (big) ly = -34;
      if (portrait) { ly = 8; lx = c.side === 'n' ? 21 : -21; anc = c.side === 'n' ? 'start' : 'end'; if (big) lx = 34; if (x > 640 && c.side === 'n' && c.name.length > 7) { lx = 0; ly = -21; anc = 'middle'; } if (x < 190) { lx = 0; ly = -21; anc = 'middle'; } }
      return `<g class="city" id="c${i}" transform="translate(${x} ${y})">${big ? TH.hubIcon : TH.cityIcon}<text x="${lx}" y="${ly}" text-anchor="${anc}" font-size="${big ? fs + 9 : fs}">${c.name}</text></g>`; }).join('') + '</g>';
    return { html: s, w: bw, h: bh };
  }
  // A claimed road is one solid raised band in its owner's colour, unlike the separate open stones.
  function builtRoad(id, p, fresh) {
    const cs = cells[id].map(c => [...place(c), c[3]]), ends = c => { const a = c[2] * Math.PI / 180, x = Math.cos(a) * c[3] / 2, y = Math.sin(a) * c[3] / 2; return [[f1(c[0] - x), f1(c[1] - y)], [f1(c[0] + x), f1(c[1] + y)]]; };
    const line = 'M' + cs.flatMap(ends).join('L');
    return `<g class="owned${fresh ? ' fresh' : ''}" id="b${id}"><path class="glow" d="${line}" stroke="${PCOL[p]}"/><path class="edge" d="${line}"/><path class="rim" d="${line}"/><path d="${line}" stroke="${PCOL[p]}" stroke-width="23" fill="none" stroke-linejoin="round"/>` + cs.map((c, k) => `<g transform="translate(${c[0]} ${c[1]})"><g class="pop" style="animation-delay:${k * 110}ms">${emblem(p)}</g></g>`).join('') + '</g>';
  }

  return { COL, INK, PCOL, glyph, emblem, board, builtRoad, cells, vista: (t = TH) => t.vista({ peak, f1 }), T, f1 };
  };
})(window);
