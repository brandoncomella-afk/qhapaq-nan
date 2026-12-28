// Everything that makes this game the Odyssey: goods, words, colours and pictures. The rest is shared code.
(function (g) {
  const COL = ['#f2bd3f', '#6f8f3a', '#b8452a', '#6d3a8c', '#fbf6ea', '#2c86b3', '#f0a0a0', '#2f2a28', '#c9a55a'];
  const INK = ['#6a4300', '#eef3cf', '#ffdcc0', '#eddcf8', '#8b8478', '#def2fa', '#8a2433', '#e6d9c6', '#3f2708'];
  const PCOL = ['#b3123f', '#0b6f73', '#d96a00', '#3b3fa8'];
  const grain = [-6, -1.5, 3].map(y => `M.6 ${y + 3}C5 ${y + 2.5} 7 ${y - 1} 6 ${y - 4}C2.5 ${y - 3.5} .6 ${y - 1} .6 ${y + 3}ZM-.6 ${y + 3}C-5 ${y + 2.5}-7 ${y - 1}-6 ${y - 4}C-2.5 ${y - 3.5}-.6 ${y - 1}-.6 ${y + 3}Z`).join('');
  // d = filled shape, l = detail lines drawn in the background colour
  const G = [
    { d: grain + 'M0-12C2.3-9.5 2-7 0-5C-2-7-2.3-9.5 0-12ZM-.8 5H.8V11H-.8ZM-9 4L-8-7L-7.2 4ZM9 4L8-7L7.2 4Z', l: 'M0-4V5' },
    { d: 'M-2-11H4V-8.5H2.5V-6C7-4 8 0 7 5C6 9 4 10.5 0 10.5C-4 10.5-6 9-7 5C-8 0-7-4-2.5-6V-8.5H-2ZM3-9.5C10-10 10.500-2 7-1L6.500-2.800C8.500-4 8-8 3-7.800Z', l: 'M-6 1H6M-3.500 5C-2 3 1 3 2.500 5' },
    { d: 'M-8.500 3C-9.500-7-4-10 1-10C7-10 9-5 8 2L4.500 3.500V10.500H1.500V2L-1.500 .5L-5 1.500V10.500H-8Z', l: 'M-7.500-3C-3-6 3-6 7.500-3' },
    { d: 'M-10-6H10C10 0 6 3 1.500 3.500V7.500H5.500V10H-5.500V7.500H-1.500V3.500C-6 3-10 0-10-6Z', l: 'M-8-3.500H8M-4 0C-2 1 2 1 4 0' },
    { d: 'M-7-3C-11-4-9-9-6-7C-5-11 1-11 2-8C6-10 9-7 8-4C11-2 9 3 6 3V9H3.500V4H-3.500V9H-6V3C-9 3-9-1-7-3Z', l: 'M-4-4C-4-6-1-6-1-4M2-3C2-5 5-5 5-3M-2 0C-2-2 1-2 1 0' },
    { d: 'M-9.500-9.500H9.500V9.500H-9.500Z', l: 'M-7 6V-6.500H6.500V6.500H-3V-2.500H2.500V2.500' },
    { d: 'M-11-1C-9-7 2-8 6-4L9-6.500V-2.500L11 .5L9.500 3L6.500 3.500L5 8.500H2.500L2 5H-4L-5 8.500H-7.500L-8 4C-10 3-11 1-11-1Z', l: 'M6.500-.5h.1M-8-2C-9-3-8-5-7-4' },
    { d: 'M-10-6.500H10L9-3.500H8C9 4 6 10 0 10C-6 10-9 4-8-3.500H-9ZM-5-7.500C-5-10-2-11 0-9C2-11 5-10 5-7.500Z', l: 'M-7-2H7M-5 2C-4 5-2 7 0 7.500' },
    { d: 'M-8.500-10.500L-3.500-8H3.500L8.500-10.500C9.500-6 9 5 5.500 8.500H4V11H1.500V8.500H-1.500V11H-4V8.500H-5.500C-9 5-9.500-6-8.500-10.500ZM-3.700-5.700A2.700 2.700 0 1 0-3.700-.3A2.700 2.700 0 1 0-3.700-5.700ZM3.700-5.700A2.700 2.700 0 1 0 3.700-.3A2.700 2.700 0 1 0 3.700-5.700Z', l: 'M0-1.500V1.500M-3.500 4h.1M0 4h.1M3.500 4h.1M-1.800 6.500h.1M1.800 6.500h.1' }
  ];
  const EMB = [ // ship, helmet, lyre, horse
    '<path d="M-11 1L-8 4H7C9 2 9-2 7-5L11-4C12 3 9 9 5 9H-7L-11 5ZM-1-11H1V3H-1ZM-7-9H7C5.500-6 5.500-3 7 0H-7C-5.500-3-5.500-6-7-9Z"/>',
    '<path d="M-7 10V0C-7-9 7-9 7 0V3H2.500V10H-1V2.500L-4 3.500V10ZM-10-3C-9-13 6-15 10.500-6L7.500-5C4-10.500-5-10.500-7-3Z"/>',
    '<path d="M-6-10C-3-6-9-2-6 3H6C9-2 3-6 6-10L9-9C7-5 12 0 7 6C4 10-4 10-7 6C-12 0-7-5-9-9ZM-7-7H7V-5H-7ZM-3-5H-1.800V3H-3ZM-.6-5H.6V3H-.6ZM1.800-5H3V3H1.800Z"/>',
    '<path d="M-10 11V8H10V11ZM-7 7C-8 0-6-6 0-9L1-12L3.500-9C7-7 9-3 10 1L7 3.500C5 1 3 1 1 1C3 3 4 5 4 7Z"/>'
  ];

  // Terracotta land and a pale sea, like the clay and slip of a painted vase. The coast (D.land) is real.
  function land({ T, peak, W, H, D }) {
    const [x, y] = T(80, 885), wave = (a, b) => `<path d="M${a} ${b}c8-12 24-10 24 2c0 8-11 9-12 2m12 0c8-14 24-12 24 0c0 8-11 9-12 2m12 0c8-14 24-12 24 0" fill="none" stroke="#7fa5a6" stroke-width="3" stroke-linecap="round"/>`;
    let s = `<rect x="-900" y="-900" width="${W + 1800}" height="${H + 1800}" fill="#bfd6d2"/><path d="${D.land}" fill="none" stroke="#d8e6e0" stroke-width="18" stroke-linejoin="round"/><path d="${D.land}" fill="#ecc39a" stroke="#a5683f" stroke-width="2" stroke-linejoin="round" fill-rule="evenodd"/>`;
    s += `<g opacity=".7">${[[560, 700], [470, 800], [1010, 790], [150, 300], [1660, 590], [1230, 800]].map(q => wave(...q)).join('')}</g><g opacity=".32">${[[1400, 270, 30, 1], [1450, 290, 24, 3], [1620, 350, 28, 0], [1675, 335, 24, 4], [250, 905, 26, 2]].map(q => peak(...q)).join('')}</g>`;
    return s + `<g transform="translate(${x} ${y}) scale(.8)"><path d="M-14-20L0-48L14-20Z" fill="#b8452a"/><circle r="24" fill="#fff8ea" stroke="#1d1512" stroke-width="2.500"/><text y="9" text-anchor="middle" font-family="Caesar Dressing,serif" font-size="26" fill="#1d1512">N</text></g>`;
  }

  // Title picture: black-figure vase painting. Odysseus tied to the mast as the ship passes the Sirens.
  function vista() {
    const K = '#1b1210', T0 = '#e0803e', C = '#f8e6c4', R = '#8e2a1c';
    const run = (y, s, fill, sh) => Array.from({ length: Math.ceil(1700 / (100 * s)) + 1 }, (_, i) => `<path transform="translate(${i * 100 * s - 50 + sh} ${y}) scale(${s})" d="M0 60V34C18 34 28 22 30 6C32-22 62-36 84-20C100-8 98 14 80 16C68 17 62 6 70 0C56-4 50 12 58 24C66 34 84 36 101 34V60Z" fill="${fill}"/>`).join('');
    const rower = x => `<g transform="translate(${x} 0)"><path d="M-15 10C-16-14-8-26 2-26C12-26 16-12 14 10Z" fill="${K}"/><circle cx="4" cy="-37" r="11" fill="${K}"/><path d="M-3-35L-13-27L-2-28Z" fill="${K}"/><path d="M2-20L28-6L25 0L-2-10Z" fill="${K}" stroke="${T0}" stroke-width="1.500"/><path d="M-6-41H13" stroke="${R}" stroke-width="4"/><circle cx="8" cy="-37" r="1.800" fill="${T0}"/></g>`;
    const oar = x => `<path d="M${x} 24L${x - 52} 128L${x - 66} 150L${x - 52} 148L${x - 44} 132L${x + 7} 26Z" fill="${K}"/>`;
    const siren = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s} ${Math.abs(s)})"><path d="M-10 0V-34H-4V0L6 6H-20ZM12 0V-34H18V0L28 6H2Z" fill="${K}"/><path d="M-34-66C-34-98-6-112 18-100C48-86 88-62 118-30C90-36 74-34 56-26C30-14-34-18-34-66Z" fill="${K}"/><path d="M-6-82C22-92 62-62 104-34M-2-68C22-74 48-56 76-38M4-54C22-56 38-46 52-36" fill="none" stroke="${T0}" stroke-width="3.500"/><path d="M-30-74C-34-100-32-112-26-122L-2-118C2-104 6-98 14-92Z" fill="${C}"/><path d="M-34-140C-36-162-6-166 0-146C2-134-4-122-14-120C-26-118-30-124-31-131L-39-133Z" fill="${C}"/><path d="M-34-148C-30-172 6-170 6-142C6-126 14-116 12-104C2-108-4-118-4-134C-10-144-22-148-34-148Z" fill="${K}"/><path d="M-32-150C-22-160-8-158 2-148" fill="none" stroke="${R}" stroke-width="5"/><circle cx="-24" cy="-140" r="2.400" fill="${K}"/><path d="M-33-130L-26-129" stroke="${K}" stroke-width="2.400"/></g>`;
    const tie = [-112, -88, -64].map(y => `<path d="M-15 ${y}L15 ${y + 7}" stroke="${C}" stroke-width="4"/>`).join('');
    let meander = ''; for (let x = 0; x < 1620; x += 60) meander += `M${x} 52V12H${x + 48}V40H${x + 20}V26H${x + 34}M${x} 52H${x + 60}`;
    return `<svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="1600" height="1000" fill="${T0}"/><rect width="1600" height="66" y="70" fill="${K}"/><path transform="translate(0 72)" d="${meander}" fill="none" stroke="${T0}" stroke-width="8"/><path d="M0 146H1600M0 158H1600" stroke="${K}" stroke-width="4"/>
<circle cx="1290" cy="330" r="86" fill="${C}"/><circle cx="1290" cy="330" r="104" fill="none" stroke="${R}" stroke-width="6" stroke-dasharray="4 22"/>
<path d="M1330 900C1340 800 1318 740 1352 690C1340 650 1376 610 1410 612C1452 590 1520 600 1550 640C1580 640 1610 660 1620 700V900Z" fill="${K}"/><path d="M1376 690C1400 720 1390 780 1406 830M1470 650C1490 700 1476 760 1500 830M1560 700C1550 750 1572 790 1566 840" fill="none" stroke="${T0}" stroke-width="4"/>
${siren(1420, 612, .95)}${siren(1540, 640, .8)}
<g class="sail" transform="translate(960 730)"><path d="M-6 0V-420H6V0Z" fill="${K}"/><path d="M-190-404H190V-392H-190Z" fill="${K}"/><path d="M-176-392H176C206-320 206-240 170-176C60-204-60-204-170-176C-140-240-140-320-176-392Z" fill="${C}" stroke="${K}" stroke-width="6"/><path d="M-116-392C-84-320-86-250-112-190M-58-392C-34-320-34-250-54-196M0-392C20-320 20-260 4-197M58-392C82-320 82-250 62-196M116-392C146-320 144-250 118-188" fill="none" stroke="${R}" stroke-width="9"/><path d="M0-420L-300 0M0-420L292-20" stroke="${K}" stroke-width="3"/>
<path d="M-16 0L-13-66C-20-90-18-116-10-126H10C18-116 20-90 13-66L16 0H3L0-56L-3 0Z" fill="${K}"/><path d="M-15-72H15L20-40H-20Z" fill="${R}"/><circle cy="-140" r="13" fill="${K}"/><path d="M12-137L14-114L-3-127Z" fill="${K}"/><path d="M-11-146H12" stroke="${R}" stroke-width="5"/><circle cx="6" cy="-141" r="2" fill="${T0}"/>${tie}
${[-190, -130, -70, 74, 134, 194].map(rower).join('')}
<path d="M-330-10C-350-70-330-130-280-150C-306-110-300-60-270-20C-180 4 160 4 262-14L272-62L306-70L300-16L372 34L300 44C262 80 210 88 150 88H-190C-270 88-316 50-330-10Z" fill="${K}"/><path d="M-296 6C-180 26 170 26 282 8M-280 24C-170 42 180 42 296 24" fill="none" stroke="${T0}" stroke-width="4"/><path d="M214 52C230 34 262 34 276 48C262 64 230 66 214 52Z" fill="${C}"/><circle cx="246" cy="50" r="8" fill="${K}"/>
${[-200, -140, -80, -20, 40, 100, 160].map(oar).join('')}</g>
${run(850, 1, R, 0)}${run(900, 1.200, K, 30)}<path d="M0 950H1600V1000H0Z" fill="${K}"/>
<g><path d="M640 806C666 764 720 752 752 780L782 770L770 800C746 838 700 838 676 820L650 838Z" fill="${K}"/><path d="M690 786C710 776 734 780 744 792" fill="none" stroke="${T0}" stroke-width="3.500"/><circle cx="748" cy="789" r="3" fill="${T0}"/></g></svg>`;
  }

  const TH = {
    id: 'odyssey', name: 'Odyssey', thumb: '760 300 720 540', group: 'Legends', title: 'Nostos', lead: 'Sail home with Odysseus, from Troy to Ithaca.', store: 'od.', rotate: false, way: 'route', piece: 'oar', tiles: 40, labelSize: 21,
    goods: ['Barley', 'Olive oil', 'Bronze', 'Wine', 'Wool', 'Linen', 'Pigs', 'Pitch', 'Owl'], wild: 'owl', wilds: 'owls',
    hub: 'Ithaca', regions: ['Monsters', 'Kings', 'War', 'Egypt'], bots: ['Penelope', 'Telemachus', 'Nausicaa'],
    regionNote: { Monsters: 'The wanderings, in the western sea', Kings: 'The mainland, where kings and gods live', War: 'The Trojan War and the way home from it', Egypt: 'The southern sea, where Menelaus wandered', Coast: 'Between the four voyages', Ithaca: 'Home, at last' },
    placeNote: 'The Greek, Trojan and Egyptian places are real. Nobody knows where Homer pictured the monsters, so they follow later traditions. Positions are shifted to fit the board.',
    tollNote: 'for Athena’s help', orders: 'sailing orders', corners: 'Four voyages', cornersTip: 'Join Ithaca to a stop in each of the four voyages',
    intro: 'You are rival captains retelling the Odyssey. Score the most points by rowing sea lanes, walking roads and finishing sailing orders. Nostos is the Greek word for a homecoming.',
    tollHead: 'Perilous waters', tollRule: 'Routes with a wave along each side pass monsters or storms. Each one needs at least one owl, the bird of Athena, who protects Odysseus.',
    cornersRule: 'join Ithaca to a stop among the Monsters, the Kings, the War and Egypt',
    COL, INK, PCOL, G, EMB, land, vista,
    hubIcon: `<circle r="24" fill="#1d1512" stroke="#e0803e" stroke-width="3.500"/><g transform="scale(1.350)" fill="#f3a05c">${EMB[0]}</g>`,
    cityIcon: '<circle r="13.500" fill="#fff8ea" stroke="#1d1512" stroke-width="3"/><circle r="5.500" fill="#b8452a"/>',
    toll: w => [-16, 16].map(y => `<path d="M${-w / 2} ${y}q${w / 8}-7 ${w / 4} 0t${w / 4} 0t${w / 4} 0t${w / 4} 0" fill="none" stroke="#6b1f3c" stroke-width="3" stroke-linecap="round"/>`).join('')
  };
  if (typeof module !== 'undefined') module.exports = TH; else (g.QN_THEMES = g.QN_THEMES || {})[TH.id] = TH;
})(typeof self !== 'undefined' ? self : this);
