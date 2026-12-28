// Everything that makes this game the Mongol one: goods, words, colours and pictures. The rest is shared code.
(function (g) {
  const COL = ['#f0b429', '#4f9a5b', '#c8452f', '#7b4aa0', '#f8f5ec', '#2f8fc4', '#f093a0', '#3a332f', '#d3a944'];
  const INK = ['#6a3a00', '#e8f6dd', '#ffe3c4', '#f1defb', '#2f6fb0', '#e3f5fd', '#8a1f35', '#e8dccb', '#4a2f05'];
  const PCOL = ['#b3123f', '#0b6f73', '#d96a00', '#3b3fa8'];
  // d = filled shape, l = detail lines drawn in the background colour
  const G = [
    { d: 'M0-10.500C5-6 8.500-2 7.500 4C6.500 9 2 10.500-1 10C-7 9.500-9 3-6.500-2C-5-6-2-7 0-10.500Z', l: 'M0-1V6M-3.500 .5L3.500 4.500M3.500 .5L-3.500 4.500' },
    { d: 'M0-10.500A10.500 10.500 0 1 0 0 10.500A10.500 10.500 0 1 0 0-10.500ZM0-3.500A3.500 3.500 0 1 1 0 3.500A3.500 3.500 0 1 1 0-3.500Z', l: 'M0-7h.1M0 7h.1M-7 0h.1M7 0h.1M-5-5h.1M5 5h.1M5-5h.1M-5 5h.1' },
    { d: 'M-8-8H8V8H-8ZM-7.500-11H-6V-7H-7.500ZM-3-11H-1.500V-7H-3ZM1.500-11H3V-7H1.500ZM6-11H7.500V-7H6ZM-7.500 7H-6V11H-7.500ZM-3 7H-1.500V11H-3ZM1.500 7H3V11H1.500ZM6 7H7.500V11H6Z', l: 'M-5.500-5.500H5.500V5.500H-5.500ZM0-3.500L3.500 0L0 3.500L-3.500 0Z' },
    { d: 'M-10-9.500H10V-2H-10ZM-7.500-1H7.500V9.500C6.500 9 6 7.500 5 7.500C3 7 2 10.500 0 10C-2.500 9.500-3 7-5 8C-6 8.500-7 10-7.500 10Z', l: 'M-10-5.800H10M-3.500 1V6M0 1V7M3.500 1V6' },
    { d: 'M-3-10.500H3V-8C3-6.500 8.500-5 8.500 0C8.500 5 4.500 7 4.500 10.500H-4.500C-4.500 7-8.500 5-8.500 0C-8.500-5-3-6.500-3-8Z', l: 'M-7-2C-3 1 3-5 7-2M-6 3.500C-2 1 2 6 6 3.500' },
    { d: 'M-5.500-8.500H5.500L10.500-2.500L0 10.500L-10.500-2.500Z', l: 'M-9-2.500H9M-4-2.500L0 8.500L4-2.500L0-8Z' },
    { d: 'M-1.500 10.500V4L-8.500 .5V-7H-6V-1L-1.500 1V-10.500H1.500V-3L5-5.500V-10H7.500V-4L1.500 .8V4.500L7 2V-1H9.500V3.800L1.500 7.500V10.500Z', l: '' },
    { d: 'M-2.200-10.500L0-8.500L2.200-10.500L3.200-6L9-7.500L8.500-4L5-2L5.500 4L9.500 8L6.500 10L2.500 6.800L0 11L-2.500 6.800L-6.500 10L-9.500 8L-5.500 4L-5-2L-8.500-4L-9-7.500L-3.200-6Z', l: 'M0-5V4' },
    { d: 'M-3.500-11H3.500C5.500-11 6.200-9.500 6.200-8V8C6.200 9.500 5.500 11 3.500 11H-3.500C-5.500 11-6.200 9.500-6.200 8V-8C-6.200-9.500-5.500-11-3.500-11ZM0-9.200A1.900 1.900 0 1 0 0-5.400A1.900 1.900 0 1 0 0-9.200Z', l: 'M0-3.500V8.500M-3-1.500H3M0 1.500H3M-3 4.500H0M0 7H2.500' }
  ];
  const EMB = [ // felt tent, bow and arrow, spirit banner, stirrup
    '<path d="M-11-1L-2.500-7.500V-10H2.500V-7.500L11-1ZM-9.500 .5H-2.700V9.500H-9.500ZM2.700 .5H9.500V9.500H2.700ZM-1.500 2.500H1.500V9.500H-1.500Z"/>',
    '<path d="M-3.500-11C8.500-7 8.500 7-3.500 11" fill="none" stroke="currentColor" stroke-width="3.400"/><path d="M-3.500-10.500V10.500" fill="none" stroke="currentColor" stroke-width="1.400"/><path d="M-11-1.200H6V-4L11.500 0L6 4V1.200H-11Z"/>',
    '<path d="M0-12.500L2.500-8.500H-2.500ZM-7-7.500H7V-5C10 1 6 4 4 2.500L3 6L1.500 3.500V11.500H-1.500V3.500L-3 6L-4 2.500C-6 4-10 1-7-5Z"/>',
    '<path d="M-2.700-10.500H2.700V-7C7-5 9 0 9 6V10H-9V6C-9 0-7-5-2.700-7ZM0-4.200C-3.500-3-5.300 1-5.300 5.800H5.300C5.300 1 3.500-3 0-4.200Z"/>'
  ];

  // The land is a real coastline (D.land). Lake Baikal and the Aral Sea are added by hand.
  function land({ T, peak, W, H, D }) {
    const [x, y] = T(1000, 905), water = 'fill="#a5c8dc" stroke="#a9a07c" stroke-width="2"';
    const dune = (a, b, s) => `<path d="M${a} ${b}c${10 * s}-${14 * s} ${22 * s}-${16 * s} ${32 * s}-${6 * s}c${8 * s}-${10 * s} ${20 * s}-${8 * s} ${30 * s} ${6 * s}" fill="none" stroke="#b99a5c" stroke-width="3" stroke-linecap="round"/>`;
    let s = `<rect x="-900" y="-900" width="${W + 1800}" height="${H + 1800}" fill="#a5c8dc"/><path d="${D.land}" fill="none" stroke="#c5dce8" stroke-width="22" stroke-linejoin="round"/><path d="${D.land}" fill="#eee7cc" stroke="#a9a07c" stroke-width="2" stroke-linejoin="round" fill-rule="evenodd"/>`;
    s += `<path d="M1340 232C1360 214 1392 204 1410 182C1428 160 1434 134 1448 112C1460 118 1456 142 1446 158C1432 184 1410 204 1388 218C1370 228 1352 240 1340 232Z" ${water}/><path d="M566 402C574 384 596 366 610 376C622 388 612 414 598 424C584 432 562 424 566 402Z" ${water}/>`;
    s += `<g opacity=".4">${[[1090, 300, 24, 3], [1120, 285, 28, 1], [800, 385, 24, 4], [820, 640, 26, 1], [885, 690, 30, 3], [960, 760, 34, 1], [1180, 860, 28, 5], [540, 90, 22, 2], [560, 130, 26, 4], [270, 420, 20, 1]].map(q => peak(...q)).join('')}${dune(975, 535, 1)}${dune(1035, 560, .8)}${dune(1300, 440, .7)}${dune(1395, 410, .8)}${dune(690, 395, .8)}</g>`;
    return s + `<g transform="translate(${x} ${y}) scale(.8)"><path d="M-14-20L0-48L14-20Z" fill="#c8452f"/><circle r="24" fill="#fffdf5" stroke="#1d2a44" stroke-width="2.500"/><text y="9" text-anchor="middle" font-family="Rakkas,serif" font-size="26" fill="#1d2a44">N</text></g>`;
  }

  // Title picture: a relay station on the steppe under a wide blue sky
  function vista({ peak }) {
    const ger = (x, y, s, band) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="14" cy="4" rx="128" ry="13" fill="#3f5a2a" opacity=".35"/><path d="M-100 0V-58H100V0Z" fill="#fbf7ea"/><path d="M36 0V-58H100V0Z" fill="#dfd8c4"/><path d="M-112-56C-84-92-40-112-18-118H18C40-112 84-92 112-56Z" fill="#fffdf5"/><path d="M18-118C40-112 84-92 112-56H44C40-84 30-106 18-118Z" fill="#e6dfcb"/><path d="M-20-118H20L15-130H-15Z" fill="#8c4a2b"/><path d="M-100-52H100V-40H-100Z" fill="${band}"/><path d="M-94-46l8-5l8 5l-8 5zM-66-46l8-5l8 5l-8 5zM50-46l8-5l8 5l-8 5zM78-46l8-5l8 5l-8 5z" fill="#ffd257"/><path d="M-26 0V-62H26V0Z" fill="#8c2f1d"/><path d="M-20-4V-56H-2V-4ZM2-4V-56H20V-4Z" fill="#e0702f"/><path d="M-11-38l6 8l-6 8l-6-8zM11-38l6 8l-6 8l-6-8z" fill="#ffd257"/></g>`;
    const horse = (x, y, s, c, m, rider) => `<g transform="translate(${x} ${y}) scale(${s} ${Math.abs(s)})"><path d="M-54-62C-76-60-84-40-80-16C-72-22-66-36-54-44Z" fill="${m}"/><path d="M-46-36L-60-16L-52 2H-44L-49-15L-30-30ZM-34-34L-30-14L-40 4H-32L-20-14L-18-34ZM26-34L44-18L62-20L64-12L42-8L14-28ZM18-34L24-12L38 0L34 6L15-8L6-32Z" fill="${c}"/><path d="M-58-52C-54-70-30-70-8-66C10-64 22-70 32-84L44-104L50-112L54-102C66-96 74-88 80-78C80-72 74-68 68-70L52-76C46-64 44-50 34-38C14-26-26-24-46-32C-56-36-60-44-58-52Z" fill="${c}"/><path d="M50-112C36-108 24-94 18-70C28-74 36-82 48-100Z" fill="${m}"/>${rider ? `<path d="M-16-66H16L8-34L18-22L8-16L-6-34Z" fill="#7a2a1c"/><path d="M-16-62C-18-90-12-108 0-112C12-108 18-92 16-62Z" fill="#1f5f9c"/><path d="M-16-74H17V-66H-16Z" fill="#ffd257"/><path d="M8-98L34-78L30-72L4-86Z" fill="#17497a"/><circle cx="2" cy="-122" r="11" fill="#d99b6c"/><path d="M-12-124C-10-142 14-142 16-124ZM0-138L2-150L5-138Z" fill="#c8452f"/><path d="M-13-126H17V-121H-13Z" fill="#4b2a1a"/>` : ''}</g>`;
    const tug = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-3 0V-190H3V0Z" fill="#6b3a22"/><path d="M0-226L9-192H-9Z" fill="#ffd257"/><path d="M-24-190H24L26-180C34-150 26-128 18-118L12-132L4-112L-4-132L-12-114L-18-130C-28-140-32-160-26-180Z" fill="#fffdf5"/><path d="M8-188H24L26-180C34-150 26-128 18-118L12-132Z" fill="#dcd6c6"/></g>`;
    const cloud = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M-90 0C-96-22-66-32-54-22C-50-50-8-56 4-32C18-48 52-40 52-18C74-26 96-14 88 0Z" fill="#fff"/>`;
    return `<svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="sky-mongol" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1762ae"/><stop offset=".62" stop-color="#8ccbec"/></linearGradient></defs>
<rect width="1600" height="1000" fill="url(#sky-mongol)"/>${cloud(860, 200, 1.200)}${cloud(1340, 130, .9)}${cloud(300, 170, 1)}${cloud(1110, 330, .6)}
<g opacity=".55">${peak(120, 640, 180, 1)}${peak(430, 640, 220, 3)}${peak(760, 640, 190, 5)}${peak(1060, 640, 240, 1)}${peak(1420, 640, 200, 3)}</g>
<path d="M-20 640C240 596 460 632 740 606C1040 578 1300 604 1620 580V1010H-20Z" fill="#bcc56a"/><path d="M-20 722C260 670 560 726 880 684C1160 648 1400 668 1620 650V1010H-20Z" fill="#93ad4c"/>
${ger(780, 716, .5, '#c8452f')}${ger(1500, 690, .55, '#2f8fc4')}
<path d="M700 1010C820 900 1080 860 1020 780C980 732 900 730 960 676L984 674C950 726 1040 728 1090 780C1160 860 1000 910 960 1010Z" fill="#e3d29a"/>
<path d="M-20 830C300 776 600 850 800 846C760 890 720 950 700 1010H-20ZM960 1010C980 940 1060 890 1096 850C1260 830 1440 780 1620 800V1010Z" fill="#6f9440"/>
${ger(1330, 846, 1.150, '#1f5f9c')}${tug(1150, 850, 1.050)}${tug(1520, 850, 1.050)}
${horse(930, 880, 1.250, '#8a4b2a', '#2e1d17', 1)}${horse(660, 800, .62, '#d8c3a0', '#8b7452')}${horse(560, 776, -.5, '#5b3626', '#241511')}
<g class="glide"><path d="M560 230C600 200 640 216 664 234C690 210 740 194 784 222C740 220 708 236 680 254L664 272L650 254C624 234 596 226 560 230Z" fill="#1d2a44"/></g></svg>`;
  }

  const TH = {
    id: 'mongol', name: 'Mongol', thumb: '700 540 720 480', title: 'Örtöö', lead: 'Ride the relay roads of the Mongol Empire, one station at a time.', store: 'or.', rotate: false, piece: 'horse', tiles: 42, labelSize: 21,
    goods: ['Amber', 'Jade', 'Carpets', 'Silk', 'Porcelain', 'Turquoise', 'Coral', 'Furs', 'Paiza'], wild: 'paiza', wilds: 'paizas',
    hub: 'Karakorum', regions: ['Horde', 'Ilkhanate', 'Chagatai', 'Yuan'], bots: ['Sorghaghtani', 'Temur', 'Khutulun'], cornerPts: 15,
    regionNote: { Horde: 'The Golden Horde, in the northwest', Ilkhanate: 'The Ilkhanate, in Persia and the Near East', Chagatai: 'The Chagatai Khanate, in Central Asia', Yuan: 'Yuan China and Tibet', Border: 'Outside the four khanates of the bonus', Karakorum: 'The old capital, where the relay roads met' },
    tollNote: 'for fresh horses', orders: 'khan’s orders', corners: 'Four khanates', cornersTip: 'Join Karakorum to a city in each of the four khanates',
    intro: 'You are rival station masters working for the Great Khan. Score the most points by placing horses along the relay roads and finishing the khan’s orders. An örtöö is a relay station, and also the distance a rider covered between two of them.',
    tollHead: 'Hard crossings', tollRule: 'Roads with a zigzag along each side cross desert, high passes or open water. Each one needs at least one paiza, the metal pass that got a rider fresh horses and boats.',
    cornersRule: 'join Karakorum to a city in the Golden Horde, the Ilkhanate, the Chagatai Khanate and Yuan China',
    COL, INK, PCOL, G, EMB, land, vista,
    hubIcon: `<circle r="24" fill="#1f5f9c" stroke="#1d2a44" stroke-width="3"/><g transform="scale(1.350)" fill="#ffd257">${EMB[0]}</g>`,
    cityIcon: '<circle r="13.500" fill="#fffdf5" stroke="#1d2a44" stroke-width="3"/><circle r="5.500" fill="#1f5f9c"/>',
    toll: w => [-16, 16].map(y => `<path d="M${-w / 2} ${y + 2}l${w / 8}-5l${w / 8} 5l${w / 8}-5l${w / 8} 5l${w / 8}-5l${w / 8} 5l${w / 8}-5l${w / 8} 5" fill="none" stroke="#8a5a2c" stroke-width="2.600" stroke-linejoin="round" stroke-linecap="round"/>`).join('')
  };
  if (typeof module !== 'undefined') module.exports = TH; else (g.QN_THEMES = g.QN_THEMES || {})[TH.id] = TH;
})(typeof self !== 'undefined' ? self : this);
