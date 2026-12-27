// Drawing: goods glyphs, player emblems, the illustrated map and the title picture. All inline SVG.
(function (g) {
  const D = QN.D, W = D.W, H = D.H;
  const COL = ['#f2c12e', '#3f9b45', '#d8321f', '#7d4aa3', '#fbf8f0', '#2a7dc6', '#f58ca6', '#2d2422', '#c79a63'];
  const INK = ['#5a3a00', '#e9f7d8', '#ffe3c9', '#f2e2ff', '#6f8390', '#e4f3ff', '#7d1f3a', '#efe2d2', '#3a2210'];
  const PCOL = ['#d11a6b', '#00838a', '#e86a00', '#4a34b8'];
  const PNAME = ['Sun', 'Moon', 'Cross', 'Serpent'];
  // d = filled shape, l = detail lines drawn in the background colour
  const G = [
    { d: 'M0-9.500C4-7 4.500 2 0 7C-4.500 2-4-7 0-9.500ZM-1 9C-8 6-8-1-6-4C-5.500 2-3 5 0 8C3 5 5.500 2 6-4C8-1 8 6 1 9Z', l: 'M-2.500-5H2.500M-3-2H3M-3 1H3M0-8V5' },
    { d: 'M0-10C8-4 7 5 0 10C-7 5-8-4 0-10Z', l: 'M0-8V8M0-2L4-5M0-2L-4-5M0 3L4 0M0 3L-4 0' },
    { d: 'M-9-7L-7-9L-5-6.500C-1-7 1-5 2-2C4 3 6 6 10 7C4 10-5 7-7-3Z', l: 'M-5-3C-3 2 0 5 4 7' },
    { d: 'M-9 1C-9-6-2-9 4-7C10-5 10 4 5 7C-1 10-9 8-9 1Z', l: 'M-4-2h.1M1-4h.1M4 1h.1M-2 4h.1M-6 2h.1' },
    { d: 'M-10 8L-5-3L-1 3L3-9L10 8Z', l: 'M3-7L4 7M-5-1L-4 7' },
    { d: 'M-9 10L-6 5C-7-3 0-9 9-10C9-2 5 6-4 7Z', l: 'M-7 7L6-7M-3 3L-3-2M1-1L1-6M0 1L5 0' },
    { d: 'M-3 9L-3 6L-10-1C-9-7-4-9 0-9C4-9 9-7 10-1L3 6L3 9Z', l: 'M0 6V-7M-1 6L-5-6M1 6L5-6M-2 5L-8-2M2 5L8-2' },
    { d: 'M0-9A9 9 0 1 0 0 9A9 9 0 1 0 0-9Z', l: 'M-7-3C-2-7 4-6 7-3M-8 1C-3-3 4-2 8 1M-6 5C-2 2 3 2 6 5' },
    { d: 'M-4-10.500L-3-8.500L-1.500-8.500L-1.500-1L6-1C8.500-1 8.500 2 7.500 3L7.500 9.500L5.300 9.500L4.500 4.500L-1 4.500L-1.800 9.500L-4 9.500L-5 2.500L-5-5L-8.500-5L-8.500-7L-5-8.500Z', l: 'M0-1V3M2.500-1V3M5-1V3' }
  ];
  const glyph = (c, ink = INK[c], bg = COL[c]) => `<path d="${G[c].d}" fill="${ink}"/><path d="${G[c].l}" fill="none" stroke="${bg}" stroke-width="1.100" stroke-linecap="round"/>`;
  const rays = Array.from({ length: 8 }, (_, i) => `<path d="M-2-6.500L0-10.500L2-6.500Z" transform="rotate(${i * 45})"/>`).join('');
  const EMB = [
    `<circle r="5.500"/>${rays}`,
    '<path d="M4-9A9.500 9.500 0 1 0 4 9A7.500 7.500 0 1 1 4-9Z"/>',
    '<path d="M-3-9H3V-6H6V-3H9V3H6V6H3V9H-3V6H-6V3H-9V-3H-6V-6H-3Z"/>',
    '<path d="M-10 5L-5-5L0 5L5-5L10 3" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>'];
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
  const sy = y => 70 + (y - 115) * 1.34, high = P => P.map(p => [p[0], sy(p[1])]); // same stretch as dev/make_map.cjs
  const COAST = high([[-900, 640], [-60, 650], [80, 660], [185, 700], [300, 738], [400, 712], [520, 752], [655, 720], [785, 710], [890, 758], [1015, 730], [1130, 728], [1235, 684], [1330, 712], [1450, 745], [1555, 664], [1660, 692], [1735, 645], [1870, 690], [2700, 700]]);
  const FOREST = high([[-900, 270], [-60, 280], [120, 270], [290, 250], [420, 165], [560, 210], [700, 185], [800, 165], [930, 195], [1090, 175], [1240, 165], [1400, 120], [1520, 90], [1640, 200], [1870, 215], [2700, 230]]);
  const band = (P, edge) => { const Q = P.map(p => T(...p)); return smooth(Q) + `L${T(2700, edge)}L${T(-900, edge)}Z`; };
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
    // Quiet, flat land so the roads stand out.
    s += `<rect x="-900" y="-900" width="${bw + 1800}" height="${bh + 1800}" fill="#7fb9c4"/>`;
    s += `<path d="${band(COAST.map(p => [p[0], p[1] + 16]), -900)}" fill="#a5d0d3"/><path d="${band(COAST, -900)}" fill="#f1e6c8"/><path d="${band(FOREST, -900)}" fill="#c3d6a6"/>`;
    { const [x, y] = T(1212, sy(342)); s += `<g transform="translate(${x} ${y})${portrait ? ' rotate(90)' : ''}"><path d="M-24 6C-26-9-6-26 6-18C17-12 23-3 18 7C12 18-18 21-24 6Z" fill="#7fb9c4"/></g>`; }
    const items = [];
    for (let i = 0; i < 1500 && items.length < 16; i++) { const x = R() * W, lo = yAt(FOREST, x) + 40, hi = yAt(COAST, x) - 40, y = lo + R() * (hi - lo), sz = 20 + R() * 12; if (!clear(x, y, sz) || Math.hypot(x - 1212, y - sy(342)) < 70 || items.some(q => Math.hypot(q[0] - x, q[1] - y) < 110)) continue; items.push([x, y, sz, items.length]); }
    s += `<g opacity=".38">${items.map(([x, y, z, k]) => { const p = T(x, y); return peak(p[0], p[1] + z * .5, z, k); }).join('')}</g>`;
    // compass
    { const [x, y] = portrait ? [70, 1690] : [66, 890]; s += `<g transform="translate(${x} ${y}) scale(.8)"><g transform="rotate(${portrait ? 0 : -90})"><path d="M-14-20L0-48L14-20Z" fill="#c2203a"/></g><circle r="24" fill="#fff6df" stroke="#6b1a10" stroke-width="2.500"/><text y="9" text-anchor="middle" font-family="Londrina Solid,sans-serif" font-size="27" fill="#6b1a10">N</text></g>`; }
    const fs = portrait ? 27 : 24;
    // roads
    s += '<g id="roads">' + D.routes.map(r => {
      const cs = cells[r.id], hw = 11;
      let q = `<g class="road" id="r${r.id}" data-r="${r.id}">`;
      if (r.llamas) q += cs.map(c => { const [x, y, a] = place(c); return `<path d="M${-c[3] / 2}-15Q0-11 ${c[3] / 2}-15M${-c[3] / 2} 15Q0 11 ${c[3] / 2} 15" transform="translate(${x} ${y}) rotate(${a})" fill="none" stroke="#5a3412" stroke-width="2.500"/>`; }).join('');
      q += cs.map((c, k) => { const [x, y, a] = place(c), w = c[3] - 5, ll = k < r.llamas; const col = r.color < 0 ? (ll ? COL[8] : '#b5afa4') : COL[r.color];
        return `<g transform="translate(${x} ${y})"><rect class="stone" x="${f1(-w / 2)}" y="${-hw}" width="${f1(w)}" height="${hw * 2}" rx="4" fill="${col}" transform="rotate(${a})"/>${r.color >= 0 ? `<g transform="scale(.8)">${glyph(r.color)}</g>` : ll ? `<g transform="scale(.85)">${glyph(8)}</g>` : ''}</g>`; }).join('');
      return q + '</g>'; }).join('') + '</g>';
    s += '<g id="built"></g><g id="marks"></g>';
    s += '<g id="cities">' + D.cities.map((c, i) => { const [x, y] = T(c.x, c.y), big = i === QN.CUSCO;
      let lx = 0, ly = c.side === 'n' ? -24 : 40, anc = 'middle'; if (big) ly = -34;
      if (portrait) { ly = 8; lx = c.side === 'n' ? 21 : -21; anc = c.side === 'n' ? 'start' : 'end'; if (big) lx = 34; if (x > 640 && c.side === 'n' && c.name.length > 7) { lx = 0; ly = -21; anc = 'middle'; } if (x < 190) { lx = 0; ly = -21; anc = 'middle'; } }
      return `<g class="city" id="c${i}" transform="translate(${x} ${y})">${big ? `<g fill="#c2203a" transform="scale(2.700)">${rays}</g><circle r="19" fill="#ffcf3f" stroke="#3a130c" stroke-width="3"/><path d="M-8-3H-3M3-3H8M0-3V4M-5 9H5" stroke="#3a130c" stroke-width="2.500"/>` : `<path d="M-3-9H3V-6H6V-3H9V3H6V6H3V9H-3V6H-6V3H-9V-3H-6V-6H-3Z" transform="scale(1.750)" fill="#fff6df" stroke="#3a130c" stroke-width="1.700"/><circle r="5" fill="#c2203a"/>`}<text x="${lx}" y="${ly}" text-anchor="${anc}" font-size="${big ? fs + 9 : fs}">${c.name}</text></g>`; }).join('') + '</g>';
    return { html: s, w: bw, h: bh };
  }
  // A claimed road is one solid raised band in its owner's colour, unlike the separate open stones.
  function builtRoad(id, p, fresh) {
    const cs = cells[id].map(c => [...place(c), c[3]]), ends = c => { const a = c[2] * Math.PI / 180, x = Math.cos(a) * c[3] / 2, y = Math.sin(a) * c[3] / 2; return [[f1(c[0] - x), f1(c[1] - y)], [f1(c[0] + x), f1(c[1] + y)]]; };
    const line = 'M' + cs.flatMap(ends).join('L');
    return `<g class="owned${fresh ? ' fresh' : ''}" id="b${id}"><path class="glow" d="${line}" stroke="${PCOL[p]}"/><path class="edge" d="${line}"/><path class="rim" d="${line}"/><path d="${line}" stroke="${PCOL[p]}" stroke-width="23" fill="none" stroke-linejoin="round"/>` + cs.map((c, k) => `<g transform="translate(${c[0]} ${c[1]})"><g class="pop" style="animation-delay:${k * 110}ms">${emblem(p)}</g></g>`).join('') + '</g>';
  }

  // Title picture
  function vista() {
    const mt = (x, y, s, k) => peak(x, y, s, k);
    let ter = ''; for (let i = 0; i < 7; i++) ter += `<path d="M${-20 + i * 26} ${706 + i * 28}C${200 + i * 20} ${650 + i * 33} ${420 + i * 10} ${668 + i * 32} ${640 - i * 16} ${742 + i * 26}L${640 - i * 16} ${756 + i * 26}C${420 + i * 10} ${684 + i * 32} ${200 + i * 20} ${666 + i * 33} ${-20 + i * 26} ${722 + i * 28}Z" fill="${i % 2 ? '#5b8f3c' : '#79a944'}"/><path d="M${-20 + i * 26} ${722 + i * 28}C${200 + i * 20} ${666 + i * 33} ${420 + i * 10} ${684 + i * 32} ${640 - i * 16} ${756 + i * 26}l0 9C${420 + i * 10} ${695 + i * 32} ${200 + i * 20} ${677 + i * 33} ${-20 + i * 26} ${733 + i * 28}Z" fill="#8a6b4a"/>`;
    const llama = (x, y, s, c, b) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cy="10" rx="10" ry="1.600" fill="#5b2a1a" opacity=".35"/><path d="${G[8].d}" fill="${c}"/><path d="M-.5-1.200H5V2.800H-.5Z" fill="${b}"/><path d="M1-1.200V2.800M3.200-1.200V2.800" stroke="#ffcf3f" stroke-width=".8"/><path d="M-4-10.500L-3.600-12M-3-9L-2.400-11.500" stroke="${c}" stroke-width="1.200"/></g>`;
    return `<svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c2203a"/><stop offset=".55" stop-color="#f2843c"/><stop offset="1" stop-color="#ffd772"/></linearGradient></defs>
<rect width="1600" height="1000" fill="url(#sky)"/><g transform="translate(1110 360)"><g class="spin">${Array.from({ length: 24 }, (_, i) => `<path d="M-16-150L0-${i % 2 ? 196 : 236}L16-150Z" fill="${i % 2 ? '#ffb52e' : '#ffd84f'}" transform="rotate(${i * 15})"/>`).join('')}</g><circle r="150" fill="#ffd84f"/><circle r="132" fill="none" stroke="#e88a1a" stroke-width="7"/><path d="M-72-30H-26V-12H-72ZM26-30H72V-12H26ZM-12-20V34H-24V48H24V34H12V-20ZM-52 74H52V88H-52Z" fill="#a83a12"/></g>
<g opacity=".6">${mt(140, 640, 210, 2)}${mt(520, 650, 250, 5)}${mt(1420, 640, 230, 2)}</g>${mt(300, 760, 290, 1)}${mt(760, 740, 230, 0)}${mt(1330, 770, 320, 4)}${mt(1010, 760, 190, 1)}
<path d="M-20 720C300 640 520 720 800 740C1100 700 1300 690 1620 740V1010H-20Z" fill="#8fae4a"/>${ter}<path d="M700 780C900 730 1300 740 1620 800V1010H560Z" fill="#6c9a3e"/>
<path d="M880 1010C940 930 1270 930 1240 870C1220 830 1010 850 1000 812C994 790 1070 770 1120 752L1132 758C1100 778 1040 794 1046 808C1070 838 1330 816 1350 868C1366 924 1150 950 1160 1010Z" fill="#e8d3a0"/><path d="M880 1010C940 930 1270 930 1240 870C1220 830 1010 850 1000 812M1160 1010C1150 950 1366 924 1350 868C1330 816 1070 838 1046 808" fill="none" stroke="#8a6b4a" stroke-width="7" stroke-dasharray="20 5"/>
${llama(1215, 842, 4.400, '#fff4e0', '#c2203a')}${llama(1130, 905, 6.200, '#b57a4a', '#0d8f8a')}${llama(1020, 955, 7.600, '#fff4e0', '#7d1a6b')}
<g class="glide"><path d="M520 250C560 220 600 236 624 254C650 230 700 214 744 242C700 240 668 256 640 274L624 292L610 274C584 254 556 246 520 250Z" fill="#2d1218"/><path d="M616 262L624 254L632 262L624 268Z" fill="#fff"/></g></svg>`;
  }
  g.ART = { COL, INK, PCOL, PNAME, glyph, emblem, board, builtRoad, cells, vista, T, f1 };
})(window);
