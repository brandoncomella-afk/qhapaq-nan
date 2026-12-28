// Everything that makes this game the fantasy one: goods, words, colours and pictures. The rest is shared code.
// The world, its names and its art were invented for this game.
(function (g) {
  const COL = ['#f2b632', '#5b9a3c', '#e0562b', '#83459c', '#fbf6e9', '#2f6fc0', '#f29bb4', '#33333b', '#234236'];
  const INK = ['#6b4100', '#eefadb', '#ffe9c2', '#f6dcff', '#7c6248', '#dcefff', '#8f1f49', '#d5d8e0', '#c9f58a'];
  const PCOL = ['#a8123c', '#1d5fa8', '#d06a00', '#6b2f94'];
  // d = filled shape, l = detail lines drawn in the background colour
  const G = [
    { d: 'M-6.500-10.500H6.500V-7.500H5.500C9-5.500 10-2 9.500 2C9 7 6 10.500 3 10.500H-3C-6 10.500-9 7-9.500 2C-10-2-9-5.500-5.500-7.500H-6.500Z', l: 'M-5.500-7.300H5.500M0-3.500L3.500-1.500V2.500L0 4.500L-3.500 2.500V-1.500Z' },
    { d: 'M-1.200 11V-3C-6-2-9.500-4.500-10-9.500C-5-10-1.500-8-.2-4.500C.5-8.500 4-11 9.500-10.500C9.500-5.500 6-2.500 1.200-2.500V2.500C2.500-.5 5.500-2 9.500-1.200C9 3 6 5.200 1.200 5V11Z', l: 'M-8-7.800L-1-3.500M7.500-8.800L.5-3.200M7.500 .3L1.200 4' },
    { d: 'M1-11.500C2-7 8-4 8 2.500C8 7.500 4.500 11 0 11C-4.500 11-8 7.500-8 3C-8 0-6.500-2.500-4.500-4.500C-4.500-2-3.500-.8-2-.5C-2.500-4.500-1.500-8.500 1-11.500Z', l: 'M.5 8.500C-2.500 8.500-4 6.500-3.500 4.300C-3 5.300-2 5.500-1.200 5C-1.500 3 0 1 1.500 0C1.500 2.300 4 3.500 4 5.800C4 7.500 2.500 8.500 .5 8.500Z' },
    { d: 'M-3.500-11.500H3.500V-9H2.500V-4C7-2.500 9.500 .8 9.500 4C9.500 8 6 10.500 0 10.500C-6 10.500-9.500 8-9.500 4C-9.500 .8-7-2.500-2.500-4V-9H-3.500Z', l: 'M-7.500 3C-5 1-2.500 5 0 3C2.500 1 5 5 7.500 3M-2.500 6.500h.1M2.500 7.200h.1M-2.500-6.500H2.500' },
    { d: 'M10-11C10.500-4 7 3-1 5.500L-7.500 11L-9 9.500L-4 4C-6-3 1-10 10-11Z', l: 'M7.500-8.500L-5.500 6.300M2-6.500L1.700-2M6-3.500L1-1.300M-1.800-3L-2 2M3 .5L-2.700 3' },
    { d: 'M-5.500-9.500H5.500L10.500-3L0 10.500L-10.500-3Z', l: 'M-10-3H10M-5.500-9L-3.500-3L0 9.500L3.500-3L5.500-9M-3.500-3L0-9L3.500-3' },
    { d: 'M0-10.500C6.500-10.500 11-6 11-.5C11 1 9 1.500 3.500 1.500L4.500 9C4.500 10.500 2.500 11 0 11C-2.500 11-4.500 10.500-4.500 9L-3.500 1.500C-9 1.500-11 1-11-.5C-11-6-6.500-10.500 0-10.500Z', l: 'M-6-3a1.600 1.600 0 1 0 .1 0M1.500-7.500a1.800 1.800 0 1 0 .1 0M6.500-3a1.200 1.200 0 1 0 .1 0M-3.500 1.500H3.500' },
    { d: 'M-11-6.500H-4.500V-7.500H10.500V-4C6-3.500 3.500-1 3.500 2C3.500 4 5 5.500 7.500 6V9H-6.500V6C-4 5.500-2.500 4-2.500 2C-2.500 0-3.500-1-5-1.200C-8-1.500-10.500-3.500-11-6.500Z', l: 'M-4.500-6V-2M-4 6H5M-3-4.500H8' },
    { d: 'M-5.500-10.500L3.500-11.500L8.500-5L8 7.500L3 11H-6L-9 5L-8.500-6Z', l: 'M-2.500 7.500V-7L3.500-3L-2.500 1M-2.500-1.500L4 5' }
  ];
  const EMB = [ // lantern, crown, moon, tower
    '<path d="M-4.500-6.500C-4.500-13 4.500-13 4.500-6.500" fill="none" stroke="currentColor" stroke-width="2.200"/><path fill-rule="evenodd" d="M-7-7H7V-4.200H5.800L7 7.500H8V11H-8V7.500H-7L-5.800-4.200H-7ZM0-2.500C-3.500 1-3 6 0 6C3 6 3.500 1 0-2.500Z"/>',
    '<path d="M-11-7L-5.500-1L0-10L5.500-1L11-7L8.500 5.500H-8.500ZM-8.500 7.200H8.500V10.200H-8.500Z"/>',
    '<path d="M3-11C-5-11.500-10.500-6-10.500 .5C-10.500 7-5 11.500 1.500 11C5.500 10.700 8.500 8.700 10.200 5.500C4 7.500-2.500 4-2.500-2.500C-2.500-6.500 0-9.500 3-11Z"/><path d="M6-7L7.200-3.700L10.500-2.500L7.200-1.300L6 2L4.800-1.300L1.500-2.500L4.800-3.700Z"/>',
    '<path fill-rule="evenodd" d="M-8.500-11H-5V-8.500H-1.800V-11H1.800V-8.500H5V-11H8.500V-3.500L6-1.500V7.500H8V11H-8V7.500H-6V-1.500L-8.500-3.500ZM-2.200 11H2.200V5.500C2.200 2.500-2.200 2.500-2.200 5.500Z"/>'
  ];

  // The kingdom on pale vellum. Soft tints show the four corners; ink drawings only go where no road runs.
  function land({ T, R, f1, clear, W, H, D, portrait }) {
    const flat = P => P.map(p => T(p[0], p[1]));
    const turn = portrait ? `transform="translate(${H} 0) rotate(90)"` : '';
    const tint = (x, y, rx, ry, c) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" filter="url(#fz-soft)"/>`;
    let s = `<defs><filter id="fz-soft" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="46"/></filter><clipPath id="fz-land"><path d="${D.land}"/></clipPath></defs><rect x="-900" y="-900" width="${W + 1800}" height="${H + 1800}" fill="#8fc0bd"/>`;
    s += `<g ${turn}><path d="${D.land}" fill="none" stroke="#a5d0ca" stroke-width="58" stroke-linejoin="round"/><path d="${D.land}" fill="none" stroke="#c0e0d6" stroke-width="26" stroke-linejoin="round"/><path d="${D.land}" fill="#f3ecd3"/>
<g clip-path="url(#fz-land)">${tint(790, 130, 400, 120, '#d3dfe6')}${tint(190, 400, 230, 260, '#cde0a8')}${tint(1560, 300, 290, 210, '#f0c3a4')}</g><path d="${D.land}" fill="none" stroke="#5a5a3c" stroke-width="3" stroke-linejoin="round"/></g>`;
    // inked hills, trees and scorched peaks in the open spaces
    const mount = (x, y, k, c, t) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${k})" stroke="${c}" stroke-width="2.600" stroke-linejoin="round" stroke-linecap="round"><path d="M-30 18C-20 6-12-18-2-28C8-16 18 4 32 18Z" fill="${t}"/><path d="M-2-28C2-16-4-8 2 2M8-10C10-2 7 4 11 11M16 2L19 11" fill="none"/></g>`;
    const tree = (x, y, k) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${k})" stroke="#4d7035" stroke-width="2.400" stroke-linejoin="round"><path d="M0 6V17" stroke-linecap="round"/><path d="M0-20C10-20 14-12 12-6C18 0 12 9 0 8C-12 9-18 0-12-6C-14-12-10-20 0-20Z" fill="#a9cb80"/></g>`;
    const put = (n, box, rad, draw) => { let tries = 0, k = 0, P = []; while (k < n && tries++ < 900) { const x = box[0] + R() * (box[2] - box[0]), y = box[1] + R() * (box[3] - box[1]); if (!clear(x, y, rad) || P.some(p => Math.hypot(p[0] - x, p[1] - y) < rad * 2.200)) continue; P.push([x, y]); k++; const [u, v] = flat([[x, y]])[0]; s += draw(u, v); } };
    put(5, [430, 175, 1220, 330], 24, (x, y) => mount(x, y, .85, '#7d8b96', '#eef3f5'));
    put(8, [90, 230, 520, 690], 19, (x, y) => tree(x, y, .85));
    put(4, [1450, 180, 1700, 530], 24, (x, y) => mount(x, y, .8, '#a5613f', '#f6d6bd'));
    put(3, [520, 420, 1350, 720], 22, (x, y) => tree(x, y, .8));
    const [a, b] = T(108, 858); // a sea serpent, out where nothing sails
    s += `<g transform="translate(${a} ${b})" fill="none" stroke="#3d7f80" stroke-linecap="round"><path d="M-46 14C-44-22-16-22-14 14M4 14C6-14 28-14 30 14" stroke-width="11"/><path d="M48 14C50-10 44-28 58-34C66-37 74-32 78-26" stroke-width="11"/><path d="M-72 16q8-7 16 0t16 0M-18 16q8-7 16 0t16 0M28 16q8-7 16 0t16 0" stroke="#d9efe8" stroke-width="4"/><path d="M58-40L54-52L66-42" fill="#3d7f80" stroke-width="3"/><circle cx="66" cy="-32" r="2.200" fill="#f3ecd3" stroke="none"/></g>`;
    return s;
  }

  // Title picture: a lanternkeeper on the last lit road, with the castle ahead and a dragon crossing the moon
  function vista() {
    let sd = 23; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647;
    const pines = (y, h, n, c, x0 = -30, x1 = 1640) => { let d = `M${x0} 1010V${y}`; for (let i = 0; i < n; i++) { const w = (x1 - x0) / n, x = x0 + i * w, k = h * (.6 + R() * .6), b = y + R() * 14; d += `L${(x + w * .18).toFixed(0)} ${b.toFixed(0)}L${(x + w * .32).toFixed(0)} ${(b - k * .45).toFixed(0)}L${(x + w * .27).toFixed(0)} ${(b - k * .45).toFixed(0)}L${(x + w * .5).toFixed(0)} ${(b - k).toFixed(0)}L${(x + w * .73).toFixed(0)} ${(b - k * .45).toFixed(0)}L${(x + w * .68).toFixed(0)} ${(b - k * .45).toFixed(0)}L${(x + w * .85).toFixed(0)} ${b.toFixed(0)}`; } return `<path d="${d}L${x1} 1010Z" fill="${c}"/>`; };
    const lamp = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><circle cy="-92" r="58" fill="#ffe07a" opacity=".2"/><circle cy="-92" r="32" fill="#ffe07a" opacity=".32"/><path d="M-4 0V-112H4V0Z" fill="#17240f"/><path d="M-13-108H13L10-76H-10Z" fill="#fff0ae"/><path d="M-16-108L0-124L16-108ZM-12-77H12V-71H-12Z" fill="#17240f"/></g>`;
    const cap = (x, y, k, c, c2) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-14 0C-8-30-10-60-9-84H11C10-56 12-28 20 0Z" fill="#f3e3c8"/><path d="M4-84H11C10-56 12-28 20 0H6C9-28 6-56 4-84Z" fill="#d3b99a"/><path d="M-70-78C-66-128-30-150 2-150C38-150 70-126 74-78C40-68-36-68-70-78Z" fill="${c}"/><path d="M30-144C56-132 72-108 74-78C62-74 48-72 34-71C46-94 44-122 30-144Z" fill="${c2}"/><path d="M-40-104a11 9 0 1 0 .1 0M4-134a12 9 0 1 0 .1 0M18-98a9 7 0 1 0 .1 0" fill="#fff3df"/></g>`;
    const glove = (x, y, k, f = 1) => `<g transform="translate(${x} ${y}) scale(${k * f} ${k})"><path d="M0 0C-4-60 2-120 10-190" fill="none" stroke="#2f4a1c" stroke-width="7" stroke-linecap="round"/>${[0, 1, 2, 3, 4, 5].map(i => `<path transform="translate(${2 + i * 1.500} ${-62 - i * 23}) scale(${1 - i * .1}) rotate(${i % 2 ? 28 : -28})" d="M-6-6C-15 6-17 24-20 32C-8 38 8 38 20 32C17 24 15 6 6-6Z" fill="${i % 2 ? '#e8639c' : '#cf4585'}"/>`).join('')}<path d="M0-4C-30-10-52-34-58-56C-30-54-6-34 0-4ZM2-8C24-20 44-44 48-66C22-58 4-38 2-8Z" fill="#3f6426"/></g>`;
    const win = (x, y) => `<path d="M${x} ${y}v-16a7 7 0 0 1 14 0v16Z" fill="#ffe07a"/>`;
    const tower = (x, y, w, h, c, c2, rf, rf2) => `<path d="M${x} ${y}V${y - h}H${x + w}V${y}Z" fill="${c}"/><path d="M${x + w * .6} ${y}V${y - h}H${x + w}V${y}Z" fill="${c2}"/><path d="M${x - 9} ${y - h}L${x + w / 2} ${y - h - w * 1.750}L${x + w + 9} ${y - h}Z" fill="${rf}"/><path d="M${x + w * .6} ${y - h}L${x + w / 2} ${y - h - w * 1.750}L${x + w + 9} ${y - h}Z" fill="${rf2}"/>`;
    return `<svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="sky-fantasy" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4b6b52"/><stop offset=".3" stop-color="#9fb06b"/><stop offset=".52" stop-color="#f3d58a"/><stop offset=".7" stop-color="#f7b8a0"/></linearGradient></defs>
<rect width="1600" height="1000" fill="url(#sky-fantasy)"/><circle cx="985" cy="318" r="196" fill="#fff3c4" opacity=".35"/><circle cx="985" cy="318" r="156" fill="#fff6d6"/><path transform="translate(0 63)" d="M940 190a24 20 0 1 0 .1 0M1040 290a34 28 0 1 0 .1 0M930 310a15 12 0 1 0 .1 0M1050 170a13 10 0 1 0 .1 0" fill="#f3e3ae"/>
<path d="M-20 640L120 500L210 560L380 400L520 540L640 470L800 610L920 540L1060 640L1640 560V1010H-20Z" fill="#b9b981"/><path d="M380 400L520 540L640 470L800 610H560L470 560L440 600Z" fill="#9da56f"/>
${pines(690, 90, 26, '#7f9a5b')}
<path d="M1080 760C1130 700 1150 640 1190 610C1200 580 1230 566 1270 560H1420C1460 580 1470 620 1500 650C1530 690 1580 710 1640 730V1010H1080Z" fill="#5b7443"/><path d="M1350 560H1420C1460 580 1470 620 1500 650C1530 690 1580 710 1640 730V1010H1420C1440 880 1330 760 1390 680C1360 640 1380 600 1350 560Z" fill="#435a32"/>
${tower(1222, 572, 48, 150, '#d9cfae', '#b3a886', '#b03a63', '#8a2850')}${tower(1398, 572, 44, 120, '#d9cfae', '#b3a886', '#b03a63', '#8a2850')}<path d="M1254 580V480H1268V466H1282V480H1296V466H1310V480H1324V466H1338V480H1352V466H1366V480H1380V466H1394V480H1408V580Z" fill="#cdc29f"/>${tower(1300, 500, 62, 178, '#e6dcbb', '#bfb491', '#cf4d78', '#a23360')}<path d="M1312 580V546a20 20 0 0 1 40 0V580Z" fill="#2c3a1d"/>${win(1238, 480)}${win(1322, 400)}${win(1322, 456)}${win(1412, 500)}${win(1276, 540)}${win(1370, 540)}
<path d="M1331 214V160M1331 160L1376 172L1331 188Z" fill="#ffe07a" stroke="#2c3a1d" stroke-width="4"/>
${pines(812, 120, 17, '#4b6a35')}
<path d="M-20 850C300 800 560 830 820 826C1100 822 1320 850 1640 812V1010H-20Z" fill="#35521f"/>
<path d="M1322 580C1346 640 1300 690 1350 740C1400 786 1240 800 1140 834C1010 880 1020 940 930 1010H1190C1210 950 1220 900 1290 862C1400 806 1466 786 1406 730C1356 684 1390 640 1346 580Z" fill="#e6cf95"/><path d="M1346 580C1390 640 1356 684 1406 730C1466 786 1400 806 1290 862C1220 900 1210 950 1190 1010H1150C1170 940 1190 890 1262 850C1370 800 1430 780 1380 732C1330 684 1372 640 1340 580Z" fill="#c3a869"/>
${lamp(1300, 742, .45)}${lamp(1436, 806, .62)}${lamp(1090, 872, .9)}${lamp(1330, 926, 1.250)}
<g transform="translate(1140 944) scale(1.050)"><path d="M-34 0C-36-50-26-92-2-112C24-94 36-50 34 0Z" fill="#7a1f45"/><path d="M4-110C26-92 36-50 34 0H8C16-40 16-80 4-110Z" fill="#561430"/><path d="M-20-104C-22-134-6-150 8-156C10-140 22-128 20-104C10-94-10-94-20-104Z" fill="#8f2a55"/><path d="M4-128C14-126 20-116 18-106C12-100 4-102 2-108Z" fill="#241014"/><path d="M20-78L66-92" stroke="#7a1f45" stroke-width="13" stroke-linecap="round"/><circle cx="72" cy="-62" r="46" fill="#ffe07a" opacity=".3"/><path d="M66-92V-82M60-82H84L81-50H63Z" fill="#fff0ae" stroke="#17240f" stroke-width="5" stroke-linejoin="round"/></g>
<g transform="translate(1040 958)" fill="#17240f"><path d="M-26 0C-30-22-14-34 4-32C6-44 10-48 10-58L18-50H26L32-58C36-40 32-32 26-28C28-16 26-6 26 0Z"/><path d="M-22-4C-46-6-50-30-38-42" fill="none" stroke="#17240f" stroke-width="7" stroke-linecap="round"/></g>
<g class="glide"><g transform="translate(985 330) scale(1.060)"><path d="M-34-6C-62-54-60-112-22-150C-24-118-8-104 14-100C2-84 4-66 20-54C6-44 2-24 6-4Z" fill="#6f2446"/><path d="M-186-22C-176-38-154-44-138-36C-112-40-88-30-62-16C-30-24 14-22 44-6C86 14 124 30 176 8C172 0 170-8 172-18L208-4L186 24C182 20 180 18 178 16C126 46 78 38 40 22C16 34-24 32-52 14C-82 6-106-10-134-12C-150-6-168-10-186-14L-172-18Z" fill="#a62f57"/><path d="M-138-36L-120-56L-124-36ZM-150-40L-138-60L-138-38Z" fill="#6f2446"/><circle cx="-154" cy="-27" r="3.500" fill="#ffe07a"/><path d="M-20-8C-16-70 22-128 92-146C78-120 86-100 112-88C92-80 82-64 88-44C64-48 48-34 44-4Z" fill="#cf4d78"/><path d="M-20-8C-16-70 22-128 92-146M-20-8C20-40 60-76 112-88M-20-8C16-26 52-40 88-44" fill="none" stroke="#6f2446" stroke-width="4"/><path d="M-20 24L-30 46M-14 25L-14 48M24 24L18 44M30 23L34 44" stroke="#6f2446" stroke-width="6" stroke-linecap="round"/></g></g>
${glove(1500, 1000, 1.150)}${glove(1566, 1010, .9, -1)}${cap(820, 1010, 1.150, '#e0562b', '#b43c1c')}${cap(900, 1016, .6, '#f2b632', '#cf8a1a')}${cap(1428, 1016, .62, '#e0562b', '#b43c1c')}${glove(730, 1010, 1)}</svg>`;
  }

  const TH = {
    id: 'fantasy', name: 'Fantasy', group: 'Legends', thumb: '760 150 450 328', title: 'The Lantern Roads', lead: 'Relight the old roads of a kingdom of giants, faeries and dragons.', store: 'fa.', rotate: false, piece: 'lantern', tiles: 40, labelSize: 21,
    goods: ['Honey', 'Herbs', 'Embers', 'Potions', 'Quills', 'Gems', 'Toadstools', 'Iron', 'Rune'], wild: 'rune', wilds: 'runes',
    hub: 'Lanternhall', regions: ['Giants', 'Fae', 'Dragons', 'Tides'], bots: ['Bramble', 'Old Oswin', 'Marigold'], cornerPts: 15,
    regionNote: { Giants: 'The giants’ mountains, in the north', Fae: 'The faerie wood, in the west', Dragons: 'Dragon country, in the east', Tides: 'The drowned coast, in the south', Heart: 'The heartlands, between the four corners', Lanternhall: 'The middle of the kingdom' },
    placeNote: 'This kingdom is invented, with its own places and stories.',
    tollNote: 'for protection', orders: 'quests', corners: 'Four corners', cornersTip: 'Join Lanternhall to the giants, the fae, the dragons and the tides',
    intro: 'The lanterns along the old roads have gone out. You are rival lanternkeepers, sent from Lanternhall to light them again. Score the most points by lighting roads and finishing quests.',
    tollHead: 'Wild roads', tollRule: 'Roads with thorns along each side cross haunted passes, dragon country or deep water. Each one needs at least one rune to keep you safe.',
    cornersRule: 'join Lanternhall to a stop in the giants’ mountains, the faerie wood, dragon country and the drowned coast',
    COL, INK, PCOL, G, EMB, land, vista,
    hubIcon: `<circle r="24" fill="#2f4a1c" stroke="#17240f" stroke-width="3"/><g transform="scale(1.300)" fill="#ffe07a" style="color:#ffe07a">${EMB[0]}</g>`,
    cityIcon: '<circle r="13.500" fill="#fffdf0" stroke="#17240f" stroke-width="3"/><circle r="5.500" fill="#d13f7c"/>',
    toll: w => { const n = Math.max(2, Math.round(w / 15)), k = w / n; let d = ''; for (const f of [-1, 1]) { d += `M${-w / 2} ${f * 15}`; for (let i = 0; i < n; i++) d += `h${(k * .35).toFixed(1)}l${(k * .15).toFixed(1)} ${f * 6}l${(k * .15).toFixed(1)} ${-f * 6}h${(k * .35).toFixed(1)}`; } return `<path d="${d}" fill="none" stroke="#7a1f45" stroke-width="2.400" stroke-linejoin="round"/>`; }
  };
  if (typeof module !== 'undefined') module.exports = TH; else (g.QN_THEMES = g.QN_THEMES || {})[TH.id] = TH;
})(typeof self !== 'undefined' ? self : this);
