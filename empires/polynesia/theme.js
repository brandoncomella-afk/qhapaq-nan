// Everything that makes this game the Polynesian one: goods, words, colours and pictures. The rest is shared code.
(function (g) {
  const COL = ['#f4bf2c', '#4c8f3a', '#cf3f2b', '#7d3f8f', '#fbf6e9', '#1f63b5', '#f59aa3', '#2e2b33', '#4b3a86'];
  const INK = ['#6b4300', '#ecf7d8', '#ffe2cc', '#f5dcfa', '#9a6a3a', '#dcefff', '#8c2340', '#d9d4e2', '#ffd66b'];
  const PCOL = ['#b3123f', '#0b6f73', '#d96a00', '#3b3fa8'];
  // d = filled shape, l = detail lines drawn in the background colour
  const G = [
    { d: 'M-3-10.500L1-11L1.500-8C7-6 9 0 5.500 7C4.500 9 2.500 10.500 .5 10L1 8C3 4 2.500-1-.5-5C.5 1-1 6-5 8.500C-6.500 9.500-8.500 9-9 7.500L-7.500 6.500C-4 4-3-1-3-6Z', l: 'M2-5C5.500-2 5.500 3 3.500 7.500M-1.500-2C-1.500 2-3 5-6 7.200' },
    { d: 'M0 11C-4 6-9 2-9.500-4C-9.500-8-7-10.500-4.500-10.500C-2.500-10.500-1-9 0-6C1-9 2.500-10.500 4.500-10.500C7-10.500 9.500-8 9.500-4C9 2 4 6 0 11Z', l: 'M0-5V8.500M0-3L-5-7M0-3L5-7M0 0L-6.500-2.500M0 0L6.500-2.500M0 3.500L-4.500 2M0 3.500L4.500 2' },
    { d: 'M8.500-10.500C9.500-3 6 4-2 6.500L-7.500 11L-9 9.500L-4.500 4.500C-6-3 1-9 8.500-10.500Z', l: 'M6.500-8.500L-5 5.500M1.500-6L1-1.800M5-4L0-1M-2-2.500L-2.300 2M3 .5L-2.500 2.600' },
    { d: 'M4.500-9.500C9-9 10.500-5 7.500-1C4.500 3 3.500 8-1.500 10C-7 12-10.500 7.500-8.800 3C-7-1.500-2-2-.5-6C.5-8.500 2-9.800 4.500-9.500ZM5.500-8.500L8.500-12L10.200-11L7.500-7.500Z', l: 'M2-5.500L4.800-4.200M-1.500-.8L1.200 1M-6 3.500L-3.800 6' },
    { d: 'M-9.500-9.500H9.500V9.500H-9.500Z', l: 'M-7-7H7V7H-7ZM-7-7L7 7M7-7L-7 7M0-7V7M-7 0H7' },
    { d: 'M-10.500 0C-6-7 3-7.500 6-1.500L10.500-6V6L6 1.500C3 7.500-6 7-10.500 0Z', l: 'M-7-1h.1M-3.500-4C-2-1.500-2 1.500-3.500 4M.5-2.500L2.500 0L.5 2.500' },
    { d: 'M0-9.500C5-9.500 10.500-5 10.500 0C10.500 3 8 4.500 3.500 8.500L4.500 10.500H-4.500L-3.500 8.500C-8 4.500-10.500 3-10.500 0C-10.500-5-5-9.500 0-9.500Z', l: 'M0 8V-7M-1.500 8L-5-6M1.500 8L5-6M-2.500 8L-8.500-2M2.500 8L8.500-2' },
    { d: 'M-5-10.500H5L8 7L6 10.500H-6L-8 7Z', l: 'M-7 5.500H7M-3.500-8L-4.500 3M1-8L2 3' },
    { d: 'M0-11.500L3-3.500L11.500-3.200L4.800 2L7.200 10.500L0 5.500L-7.200 10.500L-4.800 2L-11.500-3.200L-3-3.500Z', l: 'M0-6V2M-5-1L0 2L5-1M-3 6L0 2L3 6' }
  ];
  const EMB = [ // crab-claw sail, bird, fish hook, swell
    '<path d="M-7-11C0-7 3-1 2.500 5H-1C-1-2-3-7-7-11ZM9.500-10C9-3 6 2 3.800 5C4.500-2 6-7 9.500-10ZM-10.500 6H10.500C9 9.500 6 11 3 11H-4C-7 11-9.500 9-10.500 6Z"/>',
    '<path d="M-12-3C-8-8.500-3-7 0-1.500C3-7 8-8.500 12-3C8-4.500 4.500-2.500 2.500 1.500L4.500 8.500L0 5.500L-4.500 8.500L-2.500 1.500C-4.500-2.500-8-4.500-12-3Z"/>',
    '<path d="M3.500-10.500V3.500C3.500 8.500-5 8.500-5 2.500L-5.500-1" fill="none" stroke="currentColor" stroke-width="4.200"/><path d="M-9.500 1.500L-5.500-6.500L-2 .5ZM1-11.500H7V-8H1Z"/>',
    '<path d="M-11 5C-8-6 2-9 6-2C7.500 1.500 4 5 1.500 2.500M-11 10.500C-6 5-1 10.500 2 10C6 9.500 8 6.500 11 7.500" fill="none" stroke="currentColor" stroke-width="3.600" stroke-linecap="round"/>'
  ];

  // Islands are drawn larger than life (D.land). Atolls (D.atolls) are thin reefs around a lagoon.
  function land({ T, W, H, D }) {
    const [x, y] = T(1590, 210);
    let s = `<rect x="-900" y="-900" width="${W + 1800}" height="${H + 1800}" fill="#bfe3df"/><g fill="none" stroke="#a9d5d2" stroke-width="3" stroke-linecap="round">`;
    for (let r = 0; r < 9; r++) { const v = 40 + r * 112; let d = `M-60 ${v}`; for (let i = 0; i < 12; i++) d += `q40-${14 + r % 3 * 4} 80 0t80 0`; s += `<path d="${d}"/>`; }
    s += `</g><path d="${D.land}" fill="none" stroke="#e2f5ee" stroke-width="22" stroke-linejoin="round"/><path d="${D.land}" fill="#cfd9a4" stroke="#7f9560" stroke-width="2" stroke-linejoin="round"/>`;
    s += `<path d="${D.atolls}" fill="#d9f2ea" stroke="#f3ead0" stroke-width="9" stroke-linejoin="round"/>`;
    // a compass of rising and setting points around the horizon
    s += `<g transform="translate(${x} ${y})"><circle r="58" fill="#e2f5ee" stroke="#4b3a86" stroke-width="2.500"/>${Array.from({ length: 32 }, (_, i) => `<path d="M0-${i % 8 ? i % 4 ? 52 : 47 : 40}V-58" stroke="#4b3a86" stroke-width="${i % 8 ? 2 : 4}" transform="rotate(${i * 11.25})"/>`).join('')}<path d="M0-30L6-6L30 0L6 6L0 30L-6 6L-30 0L-6-6Z" fill="#4b3a86"/><text y="-66" text-anchor="middle" font-family="Alegreya Sans,sans-serif" font-weight="800" font-size="24" fill="#2f2153">N</text></g>`;
    return s;
  }

  // Title picture: a double-hulled canoe steering by the last stars before dawn
  function vista() {
    let sd = 41; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647;
    let stars = ''; for (let i = 0; i < 150; i++) { const x = R() * 1600, y = Math.pow(R(), 1.300) * 560, r = 1.200 + R() * 2.200; stars += `M${(x - r).toFixed(1)} ${y.toFixed(1)}a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(2 * r).toFixed(1)} 0a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0-${(2 * r).toFixed(1)} 0Z`; }
    const big = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0-14L2.500-2.500L14 0L2.500 2.500L0 14L-2.500 2.500L-14 0L-2.500-2.500Z" fill="#fff6d8"/>`;
    const swell = (y, a, w, c, o = 0) => { let d = `M${-w - o} ${y}`; for (let x = -w - o; x < 1700; x += w) d += `c${w * .3} 0 ${w * .5}-${a} ${w * .62}-${a}c${w * .1} 0 ${w * .2} ${a} ${w * .38} ${a}`; return `<path d="${d}V1010H-400Z" fill="${c}"/>`; };
    const tern = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-70-14C-44-40-16-32 0-6C18-36 48-44 78-22C48-24 28-10 14 8L0 16L-12 8C-26-10-46-18-70-14Z" fill="#fdfbf4"/><path d="M0-6C18-36 48-44 78-22C48-24 28-10 14 8L4 13Z" fill="#cbbfdd"/><path d="M14 4L32 8L16 12Z" fill="#2f2153"/></g>`;
    const sail = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0C-26-70-70-150-124-196C-78-196-34-170 8-122C10-166 26-206 58-238C62-150 44-64 0 0Z" fill="#f2c178"/><path d="M0 0C44-64 62-150 58-238C26-206 10-166 8-122C14-80 12-38 0 0Z" fill="#d98f52"/><path d="M0 0C-26-70-70-150-124-196M0 0C44-64 62-150 58-238" fill="none" stroke="#3d2030" stroke-width="6" stroke-linecap="round"/><path d="M-16-42L20-34M-38-84L36-72M-64-122L48-116M12-160L56-170" stroke="#a8683c" stroke-width="2.500" fill="none"/></g>`;
    const sitter = (x, y, c, f = 1) => `<g transform="translate(${x} ${y}) scale(${f} 1)"><path d="M-10 0C-12-20-8-34 2-34C12-34 14-18 12 0Z" fill="${c}"/><circle cx="4" cy="-44" r="9" fill="#6d4030"/><path d="M-6-46C-6-58 12-60 13-48C8-52 2-52-6-46Z" fill="#1d1438"/></g>`;
    return `<svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="sky-polynesia" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b1140"/><stop offset=".34" stop-color="#4a2c74"/><stop offset=".55" stop-color="#c3557a"/><stop offset=".68" stop-color="#ffb27a"/></linearGradient></defs>
<rect width="1600" height="1000" fill="url(#sky-polynesia)"/><path d="${stars}" fill="#fff6d8" opacity=".85"/>${big(880, 150, 1.300)}${big(1040, 92, 1)}${big(1180, 176, 1.700)}${big(1380, 110, 1.200)}${big(1490, 250, 1)}${big(700, 260, 1)}
<path d="M1120 690C1180 660 1230 600 1270 566C1296 548 1312 560 1330 580C1352 566 1370 540 1396 528C1424 540 1450 590 1500 624C1540 650 1590 664 1640 676V720H1120Z" fill="#5b3568"/><path d="M1330 580C1352 566 1370 540 1396 528C1424 540 1450 590 1500 624C1540 650 1590 664 1640 676V720H1390C1400 670 1370 620 1330 580Z" fill="#46285a"/>
<path d="M-20 690H1620V1010H-20Z" fill="#3a5f93"/><path d="M700 700H1240L1160 712H780ZM820 726H1100L1060 736H860Z" fill="#ffb27a" opacity=".6"/>
${swell(760, 16, 210, '#2f7f9a')}${swell(818, 20, 260, '#226a86', 90)}
<g transform="translate(960 812) rotate(-2)">${sail(-20, -40, 1.350)}${sail(150, -36, 1.100)}
<path d="M-230-44C-200-20-120-6 20-6C160-6 230-22 262-52C262-14 220 26 150 34H-120C-190 28-226-4-230-44Z" fill="#2a1626"/>
<path d="M-150-34H196V-24H-150ZM-104-24H-94V0H-104ZM10-24H20V0H10ZM130-24H140V0H130Z" fill="#8a5333"/><path d="M-96-62C-80-84-36-84-20-62V-34H-96Z" fill="#b97a45"/><path d="M-96-62C-80-84-36-84-20-62H-32C-46-74-72-74-84-62Z" fill="#8a5333"/>
${sitter(60, -34, '#cf3f2b')}${sitter(104, -34, '#f4bf2c')}${sitter(-128, -34, '#4c8f3a')}<path d="M-150-66L-214 34L-206 38L-140-62Z" fill="#8a5333"/>
<path d="M-262-18C-226 12-140 24 6 24C156 24 226 8 268-30C266 14 224 58 150 64H-136C-206 58-252 26-262-18Z" fill="#47263a"/><path d="M-246 6C-204 34-130 42 6 42C140 42 212 32 256 2L252 14C210 42 140 52 6 52C-130 52-204 44-240 16Z" fill="#f2c178"/></g>
${swell(888, 24, 300, '#175572', 40)}${swell(950, 22, 240, '#103f5a', 150)}
${tern(1290, 330, .9)}${tern(1440, 410, .55)}<g class="glide">${tern(690, 400, .7)}</g></svg>`;
  }

  const TH = {
    id: 'polynesia', name: 'Polynesia', group: 'Voyages', way: 'route', thumb: '690 480 640 440', title: 'Vaka', lead: 'Steer by stars and swells across the great ocean, from Hawaiʻi to Aotearoa.', store: 'pl.', rotate: false, piece: 'canoe', tiles: 38, labelSize: 21,
    goods: ['Bananas', 'Taro', 'Feathers', 'Yams', 'Barkcloth', 'Fish', 'Shells', 'Basalt', 'Star'], wild: 'star', wilds: 'stars',
    hub: 'Raʻiatea', regions: ['Hawaiʻi', 'West', 'East', 'Aotearoa'], bots: ['Leilani', 'Sione', 'Mereana'], cornerPts: 15,
    regionNote: { 'Hawaiʻi': 'The Hawaiian Islands, in the north', West: 'Sāmoa, Tonga and their neighbours', East: 'The Marquesas and the islands toward Rapa Nui', Aotearoa: 'Aotearoa (New Zealand) and the islands near it', Line: 'Stepping stones across the middle of the ocean', Heart: 'Central islands, between the four corners', 'Raʻiatea': 'A meeting place for voyagers' },
    tollNote: 'to steer by', orders: 'voyages', corners: 'Four corners', cornersTip: 'Join Raʻiatea to Hawaiʻi, the west, the east and Aotearoa',
    intro: 'You are rival captains guided by master wayfinders, who cross the ocean without instruments by reading stars, swells, winds and birds. Score the most points by sending out canoes and finishing voyages. Vaka means canoe in many Polynesian languages. It is waʻa in Hawaiian and waka in Māori.',
    tollHead: 'Open ocean', tollRule: 'Routes with a swell along each side cross long stretches of open ocean. Each one needs at least one star to steer by.',
    cornersRule: 'join Raʻiatea to an island in Hawaiʻi, the west, the east and Aotearoa',
    COL, INK, PCOL, G, EMB, land, vista,
    hubIcon: `<circle r="24" fill="#4b3a86" stroke="#1d1438" stroke-width="3"/><g transform="scale(1.350)" fill="#ffd66b" style="color:#ffd66b">${EMB[0]}</g>`,
    cityIcon: '<circle r="13.500" fill="#fffdf5" stroke="#1d1438" stroke-width="3"/><circle r="5.500" fill="#e8603f"/>',
    toll: w => [-16, 16].map(y => `<path d="M${-w / 2} ${y}q${w / 8}-6 ${w / 4} 0t${w / 4} 0t${w / 4} 0t${w / 4} 0" fill="none" stroke="#4b3a86" stroke-width="2.600" stroke-linecap="round"/>`).join('')
  };
  if (typeof module !== 'undefined') module.exports = TH; else (g.QN_THEMES = g.QN_THEMES || {})[TH.id] = TH;
})(typeof self !== 'undefined' ? self : this);
