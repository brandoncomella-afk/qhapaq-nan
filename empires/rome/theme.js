// Everything that makes this game the Roman one: goods, words, colours and pictures. The rest is shared code.
(function (g) {
  const COL = ['#eebd3a', '#7d8f2e', '#c4502b', '#7a3f97', '#faf7ef', '#2f86b8', '#ec9a94', '#35343a', '#c9a24a'];
  const INK = ['#5f3d00', '#f4f3cf', '#ffe6d2', '#f0dcfb', '#7d7a86', '#e2f4fb', '#7c2430', '#e4e1da', '#432c05'];
  const PCOL = ['#b3123f', '#0b6f73', '#d96a00', '#3b3fa8'];
  const ear = [-6, -1.5, 3].map(y => `M.6 ${y + 3}C5 ${y + 2.5} 7 ${y - 1} 6 ${y - 4}C2.500 ${y - 3.5} .6 ${y - 1} .6 ${y + 3}ZM-.6 ${y + 3}C-5 ${y + 2.5}-7 ${y - 1}-6 ${y - 4}C-2.500 ${y - 3.5}-.6 ${y - 1}-.6 ${y + 3}Z`).join('');
  // d = filled shape, l = detail lines drawn in the background colour
  const G = [
    { d: ear + 'M0-12C2.300-9.500 2-7 0-5C-2-7-2.300-9.500 0-12ZM-.8 5H.8V11H-.8Z', l: 'M0-4V5' },
    { d: 'M-5-1A4.700 5.700 0 1 0-4.900-1ZM5 1A4.300 5.200 0 1 0 5.100 1ZM-4-2C-3-8 3-11 10-10C8-5 2-4-3-3Z', l: 'M-6.500 2.500C-7 4-7 6-6 7.500M3.500 4C3 5.500 3 7 4 8' },
    { d: 'M-3.500-10.500H3.500V-7.500C7-6 7.500 1 2.500 7L3.500 10.500H-3.500L-2.500 7C-7.500 1-7-6-3.500-7.500ZM-3.500-9.500C-9.500-10-10-3-5.500-1.500L-5.200-3.300C-7.500-4.500-7-7.500-3.500-7.200ZM3.500-9.500C9.500-10 10-3 5.500-1.500L5.200-3.300C7.500-4.500 7-7.500 3.500-7.200Z', l: 'M-5-2.500H5M-4.400 1.500H4.400' },
    { d: 'M0-10.500C5-3.500 7.500-.5 7.500 3.500A7.500 7.500 0 1 1-7.500 3.500C-7.500-.5-5-3.500 0-10.500Z', l: 'M-4 4C-4 6.500-2 8 0 8' },
    { d: 'M-8.500-10H8.500V-7L5.500-5.500V6L8.500 7.500V10.500H-8.500V7.500L-5.500 6V-5.500L-8.500-7Z', l: 'M-2.500-4.500V5M0-4.500V5M2.500-4.500V5' },
    { d: 'M-2.500-10.500H2.500L1.800-9V-3.500C6.500-2 8.500 1.500 7.500 5.500C6.500 9 3.500 10.500 0 10.500C-3.500 10.500-6.500 9-7.500 5.500C-8.500 1.500-6.500-2-1.800-3.500V-9Z', l: 'M-6 3.500C-3 5 3 2 6 3.500' },
    { d: 'M-10.500 0C-6-7 3-7.500 6-1.500L10.500-6V6L6 1.500C3 7.500-6 7-10.500 0Z', l: 'M-7-1h.1M-3.500-4C-2-1.500-2 1.500-3.500 4M.5-2.500L2.500 0L.5 2.500' },
    { d: 'M-11-5H9V-1.500C5-1 3 .5 3 3.500L7 6V9H-7V6L-3 3.500C-3 1-8.500 1-11-5Z', l: 'M-4-2.500H6' },
    { d: 'M0-10.500A10.500 10.500 0 1 0 0 10.500A10.500 10.500 0 1 0 0-10.500Z', l: 'M-2.500 6.500L-1.500 3.500C-6 1-5.500-6 0-6.500C4-6.500 4.500-3.500 4.200-2L5.600 .5L4 1V3.500L1.500 4L2 6.500M-5-4L2.500-4.500M-7 5.500C-8.800 2-8.800-2-7-5.500' }
  ];
  const EMB = [ // laurel, trident, temple, helmet
    `<path d="M-1.500 10C-12 7-12-6-4-10M1.500 10C12 7 12-6 4-10" fill="none" stroke="currentColor" stroke-width="4.200" stroke-dasharray="4.200 1.100"/><circle r="2.600"/>`,
    '<path d="M-8-10V-3C-8 1-4 3-1.500 3V11H1.500V3C4 3 8 1 8-3V-10L5-7V-3C5-1 3-.2 1.500 0V-7L0-11L-1.500-7V0C-3-.2-5-1-5-3V-7Z"/>',
    '<path d="M-10.500-4L0-10.500L10.500-4V-2H-10.500ZM-9-.5H-5.500V6H-9ZM-1.700-.5H1.700V6H-1.700ZM5.500-.5H9V6H5.500ZM-10.500 7.500H10.500V10.500H-10.500Z"/>',
    '<path d="M-7.500 10V0C-7.500-9 7.500-9 7.500 0V3H2.500V10H-1V2.500L-4 3.500V10ZM-10-3C-9-13 6-15 10.500-6L7.500-5C4-10.500-5-10.500-7.500-3Z"/>'
  ];

  // The land is a real coastline (D.land), kept quiet so the roads stand out.
  function land({ T, peak, W, H, D }) {
    const [x, y] = T(60, 880);
    let s = `<rect x="-900" y="-900" width="${W + 1800}" height="${H + 1800}" fill="#a9c7cf"/><path d="${D.land}" fill="none" stroke="#c6dade" stroke-width="22" stroke-linejoin="round"/><path d="${D.land}" fill="#f0e8d6" stroke="#b9a98a" stroke-width="2" stroke-linejoin="round" fill-rule="evenodd"/>`;
    s += `<g opacity=".34">${[[1150, 345, 26, 4], [1210, 370, 22, 1], [1500, 560, 24, 5], [290, 905, 28, 3], [400, 880, 24, 0], [720, 930, 24, 2]].map(q => peak(...q)).join('')}</g>`;
    return s + `<g transform="translate(${x} ${y}) scale(.8)"><path d="M-14-20L0-48L14-20Z" fill="#b8371f"/><circle r="24" fill="#fffaf0" stroke="#2a2320" stroke-width="2.500"/><text y="8" text-anchor="middle" font-family="Cinzel,serif" font-weight="800" font-size="23" fill="#2a2320">N</text></g>`;
  }

  // Title picture: a paved road, an aqueduct and a hilltop temple at first light
  function vista({ peak }) {
    const arches = (x0, y, n, w, h, fill) => { let d = `M${x0} ${y}H${x0 + n * w}V${y + h}H${x0}Z`; for (let i = 0; i < n; i++) { const a = x0 + i * w + w * .16, b = x0 + (i + 1) * w - w * .16, r = (b - a) / 2, t = y + h * .2 + r; d += `M${a} ${y + h}V${t}A${r} ${r} 0 0 1 ${b} ${t}V${y + h}Z`; } return `<path d="${d}" fill="${fill}" fill-rule="evenodd"/>`; };
    const cypress = (x, y, s) => `<path d="M${x} ${y}C${x - 15 * s} ${y - 10 * s} ${x - 13 * s} ${y - 70 * s} ${x} ${y - 118 * s}C${x + 13 * s} ${y - 70 * s} ${x + 15 * s} ${y - 10 * s} ${x} ${y}Z" fill="#23493f"/><path d="M${x} ${y}C${x + 13 * s} ${y - 12 * s} ${x + 12 * s} ${y - 68 * s} ${x} ${y - 118 * s}C${x + 5 * s} ${y - 70 * s} ${x + 5 * s} ${y - 20 * s} ${x} ${y}Z" fill="#35675a"/>`;
    const pine = (x, y, s) => `<path d="M${x - 4 * s} ${y}C${x} ${y - 40 * s} ${x - 2 * s} ${y - 60 * s} ${x} ${y - 90 * s}L${x + 7 * s} ${y - 90 * s}C${x + 5 * s} ${y - 50 * s} ${x + 5 * s} ${y - 30 * s} ${x + 6 * s} ${y}Z" fill="#5b3a2a"/><path d="M${x - 72 * s} ${y - 88 * s}C${x - 70 * s} ${y - 128 * s} ${x + 72 * s} ${y - 132 * s} ${x + 78 * s} ${y - 88 * s}C${x + 40 * s} ${y - 78 * s} ${x - 40 * s} ${y - 78 * s} ${x - 72 * s} ${y - 88 * s}Z" fill="#2c5a4b"/>`;
    const L = t => { const y = 1010 - t * 330, c = 1010 + Math.sin(t * 3.4) * 150 - t * 40, w = 330 * Math.pow(1 - t, 1.5) + 7; return [c - w, c + w, y]; }; // the road, narrowing into the distance
    const N = 40, P = Array.from({ length: N + 1 }, (_, i) => L(i / N)), side = k => P.map(p => `${p[k].toFixed(0)} ${p[2].toFixed(0)}`);
    let pave = ''; for (let i = 1; i < 16; i++) { const a = L(1 - Math.pow(1 - i / 17, .62)), b = L(1 - Math.pow(1 - (i + 1) / 17, .62)); pave += `M${a[0].toFixed(0)} ${a[2].toFixed(0)}H${a[1].toFixed(0)}`; for (let j = 1; j < 6; j++) { const u = (j + (i % 2) * .5) / 6; pave += `M${(a[0] + (a[1] - a[0]) * u).toFixed(0)} ${a[2].toFixed(0)}L${(b[0] + (b[1] - b[0]) * u).toFixed(0)} ${b[2].toFixed(0)}`; } }
    return `<svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="sky-rome" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f6f86"/><stop offset=".45" stop-color="#8fc0bd"/><stop offset=".72" stop-color="#ffe2ad"/></linearGradient></defs>
<rect width="1600" height="1000" fill="url(#sky-rome)"/><circle cx="1290" cy="520" r="96" fill="#fff3cf"/><circle cx="1290" cy="520" r="150" fill="#fff3cf" opacity=".28"/>
<g opacity=".45">${peak(180, 650, 200, 2)}${peak(560, 660, 230, 5)}${peak(960, 650, 170, 2)}</g>
<path d="M-20 660C260 590 480 640 760 620C1080 596 1300 560 1620 610V1010H-20Z" fill="#a9b78a"/>
${arches(-40, 560, 11, 96, 72, '#d9a066')}${arches(-40, 632, 11, 96, 142, '#c98a52')}<path d="M-40 548H1020V562H-40ZM-40 626H1020V636H-40Z" fill="#e8bb85"/>
<path d="M860 800C960 640 1120 600 1300 612C1440 620 1540 616 1620 610V1010H860Z" fill="#a9b78a"/>
<g transform="translate(1390 566)"><path d="M-92 0L0-54L92 0Z" fill="#fffaf0"/><path d="M-60-6L0-41L60-6Z" fill="#d8cdb6"/><path d="M-90 4H90V16H-90ZM-96 84H96V98H-96Z" fill="#fffaf0"/>${[-78, -47, -16, 15, 46, 71].map(x => `<path d="M${x} 16H${x + 13}V84H${x}Z" fill="#fffaf0"/><path d="M${x + 8} 16H${x + 13}V84H${x + 8}Z" fill="#d8cdb6"/>`).join('')}</g>
<path d="M-20 760C260 700 520 752 860 716C1130 688 1360 650 1620 690V1010H-20Z" fill="#7f9a5c"/><path d="M-20 850C300 790 560 846 900 800C1200 762 1400 752 1620 790V1010H-20Z" fill="#668549"/>
<path d="M${side(0).join('L')}L${side(1).reverse().join('L')}Z" fill="#cfc6b4" stroke="#8d836f" stroke-width="5" stroke-linejoin="round"/><path d="${pave}" fill="none" stroke="#968c78" stroke-width="3"/>
${cypress(1180, 800, .9)}${cypress(1236, 812, 1.150)}${cypress(1300, 830, 1.450)}${pine(1490, 900, 2.100)}${cypress(700, 800, .8)}
<g transform="translate(1395 930)"><path d="M-30 0V-96C-30-128 30-128 30-96V0Z" fill="#f3ecdc"/><path d="M12 0V-116C24-112 30-106 30-96V0Z" fill="#d5cab2"/><path d="M-40 0H40V14H-40Z" fill="#d5cab2"/><text y="-64" text-anchor="middle" font-family="Cinzel,serif" font-weight="800" font-size="30" fill="#b8371f">M</text><text y="-32" text-anchor="middle" font-family="Cinzel,serif" font-weight="800" font-size="22" fill="#6b5a48">XII</text></g>
<g class="glide"><path d="M560 230C600 200 640 216 664 234C690 210 740 194 784 222C740 220 708 236 680 254L664 272L650 254C624 234 596 226 560 230Z" fill="#23303a"/></g></svg>`;
  }

  const TH = {
    id: 'rome', name: 'Roman', thumb: '900 430 680 440', title: 'Mille Passus', lead: 'Build the roads of Rome, a thousand paces at a time.', store: 'mp.', rotate: false, piece: 'stone', tiles: 42, labelSize: 21,
    goods: ['Grain', 'Olives', 'Pottery', 'Dye', 'Marble', 'Glass', 'Fish', 'Iron', 'Denarius'], wild: 'denarius', wilds: 'denarii',
    hub: 'Roma', regions: ['West', 'North', 'East', 'South'], bots: ['Livia', 'Cassius', 'Drusilla'],
    regionNote: { West: 'The west: Hispania', North: 'The north: Gaul, Britain and the Rhine and Danube frontiers', East: 'The east: Thrace, Asia and Syria', South: 'The south: Africa, Crete and Egypt', Heart: 'The heart of the empire, between the four corners', Roma: 'All roads lead here' },
    tollNote: 'for the ship’s fare', orders: 'imperial orders', corners: 'Four corners', cornersTip: 'Join Roma to a city in the west, north, east and south',
    intro: 'You are rival road builders working for the emperor. Score the most points by laying stone roads, opening sea lanes and finishing imperial orders.',
    tollHead: 'Sea lanes', tollRule: 'Roads with a wave along each side cross the sea. Each one needs at least one denarius for the ship’s fare.',
    cornersRule: 'join Roma to a city in the west, north, east and south of the empire',
    COL, INK, PCOL, G, EMB, land, vista,
    hubIcon: `<circle r="24" fill="#b8371f" stroke="#2a2320" stroke-width="3"/><g transform="scale(1.450)" fill="#fffaf0">${EMB[2]}</g>`,
    cityIcon: '<circle r="13.500" fill="#fffaf0" stroke="#2a2320" stroke-width="3"/><rect x="-5" y="-5" width="10" height="10" fill="#b8371f" transform="rotate(45)"/>',
    toll: w => [-16, 16].map(y => `<path d="M${-w / 2} ${y}q${w / 8}-6 ${w / 4} 0t${w / 4} 0t${w / 4} 0t${w / 4} 0" fill="none" stroke="#35708a" stroke-width="2.600" stroke-linecap="round"/>`).join('')
  };
  if (typeof module !== 'undefined') module.exports = TH; else (g.QN_THEMES = g.QN_THEMES || {})[TH.id] = TH;
})(typeof self !== 'undefined' ? self : this);
