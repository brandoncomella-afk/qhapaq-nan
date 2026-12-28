// Everything that makes this game the Silk Road one: goods, words, colours and pictures. The rest is shared code.
(function (g) {
  const COL = ['#f3c02f', '#5f9a4c', '#b9502c', '#7d3f9a', '#fbf8ee', '#2d62b8', '#f59a92', '#38322f', '#c9b48a'];
  const INK = ['#7a4400', '#edf7d8', '#ffe2c8', '#f0dbfb', '#6b7280', '#dfe9ff', '#8c2230', '#e9ddcc', '#3d2c10'];
  const PCOL = ['#b3123f', '#0b6f73', '#d96a00', '#3b3fa8'];
  const berries = [[-5, -3], [0, -3], [5, -3], [-2.500, 1.300], [2.500, 1.300], [0, 5.600]];
  const disc = (x, y, r) => `M${x} ${y - r}A${r} ${r} 0 1 1 ${x} ${y + r}A${r} ${r} 0 1 1 ${x} ${y - r}Z`;
  // d = filled shape, l = detail lines drawn in the background colour
  const G = [
    { d: 'M-10.500-6.500C-10.500-10-5-10-5-6.500H8C11-6.500 11-1 8-1H7V7C5 10 2.500 6 0 8.500C-2 10.500-4 8-5 9.500V-1H-8C-10-1-10.500-4-10.500-6.500Z', l: 'M-5-6.500V-1H7M-2 2C0 .5 2.500 3.500 4.500 2M-2 5.500C0 4 2.500 7 4.500 5' },
    { d: 'M0-11C8-7 9 2 1 7.500V11H-1V7.500C-9 2-8-7 0-11Z', l: 'M0-7V7M0-2L4-5M0-2L-4-5M0 2.500L4.500-.5M0 2.500L-4.500-.5' },
    { d: 'M-9 11C-10 1-7-6 0-8.500L.5-12L3.500-9C7.500-7 9.500-3 10.500 1.500L8 4.500C5.500 3 3 2.500 1 2C3.500 4.500 4.500 7.500 5 11Z', l: 'M-6 9C-6 3-4-2-1-4.500M4.300-4.500h.1M8.500 1.500L7 2' },
    { d: berries.map(b => disc(b[0], b[1], 2.900)).join('') + 'M-1-5.500V-9.500C2-12 7-11 8-8.500C5-6.500 2.500-6.500 1-7.500V-5.500Z', l: 'M-6-3.500h.1M-1-3.500h.1M4-3.500h.1M-3.500 .8h.1M1.500 .8h.1' },
    { d: 'M-7-10.500H9C11-10.500 11-6.500 9-6.500H7V7H-9.500V10.500C-11.500 10.500-11.500 6-9.500 6H-7Z', l: 'M-4.500-6.500H4.500M-4.500-3.500H4.500M-4.500-.5H4.500M-4.500 2.500H2' },
    { d: 'M-4-10.500L5-9.500L10.500-2L7 8L-3 10.500L-10 4.500L-9.500-4.500Z', l: 'M-4-10L-1.500-2.500L10-2M-1.500-2.500L-9.500 4M-1.500-2.500L-2.500 10M4 3h.1M-5-4h.1M3-6.500h.1' },
    { d: 'M0-6.500C5-10 10.500-5.500 9.500 1C8.500 7 3.500 10.500 0 10.500C-3.500 10.500-8.500 7-9.500 1C-10.500-5.500-5-10 0-6.500ZM.5-7C0-11 5-12.500 9-11C8-7.500 4.500-6 .5-7Z', l: 'M0-6C-3.500-2-3.500 5-.5 9.500' },
    { d: [[-6, -5.500], [1, -8], [6.500, -2.500], [-1, 0], [-7, 4], [5.500, 5], [-.5, 7.800]].map(b => disc(b[0], b[1], 2.900)).join(''), l: 'M-7-6h.1M0-8.500h.1M5.500-3h.1M-2-.5h.1M-8 3.500h.1M4.500 4.500h.1M-1.500 7.300h.1' },
    { d: 'M3-12C5-9 6-6 6-3.500L8-2.500V-.5H-8V-2.500L-6-3.500C-6-7-2-10 3-12ZM-5.500 .5H5.500C6 5.500 3.500 11.500 0 11.500C-3.500 11.500-6 5.500-5.500 .5Z', l: 'M-6-3.500H6M-3 2.500h.1M3 2.500h.1M-3.800 6C-2 4.500 2 4.500 3.800 6M-1.300 7.500H1.300' }
  ];
  const BODY = 'M-74-100C-70-116-60-122-50-122C-46-142-38-154-30-152C-20-150-14-136-9-120C-4-138 6-152 15-150C25-147 31-132 35-119C46-118 56-112 64-104C76-97 84-102 88-118C92-136 92-150 97-161C101-171 113-172 124-166C133-161 143-158 144-151C143-144 132-143 122-145C113-145 111-137 109-125C105-99 95-79 75-72C64-68 56-71 48-72L-42-76C-60-74-74-84-74-100Z';
  const NEAR = 'M36-82L60-84C58-66 56-54 56-44L58-7C62-6 66-3 66 0H46L48-7L45-44C42-56 38-68 36-82ZM-73-104C-54-108-38-92-40-78C-46-66-50-56-50-44L-51-7C-47-6-43-3-43 0H-64L-61-7L-62-45C-70-58-76-78-73-104Z';
  const FAR = 'M50-82L70-84C72-66 72-56 74-46L88-10C92-9 96-5 95-2L76-3L63-42C58-56 52-68 50-82ZM-58-90L-34-84C-40-70-40-60-41-48L-60-10C-57-8-54-4-54-1L-74-2L-71-10L-53-46C-54-60-58-74-58-90Z';
  const EMB = [ // camel, ship, coin, star
    `<g transform="translate(-4 10.500) scale(.13)"><path d="${FAR}"/><path d="${BODY}"/><path d="${NEAR}"/></g>`,
    '<path d="M-10.500 3.500H10.500C9.500 7.500 7 9.500 4 9.500H-5C-8 9.500-10 7-10.500 3.500ZM-.8-11H.8V3H-.8ZM1.800-9.500C7.500-7 10-3 10.500 1.800H1.800ZM-1.800-7C-5.500-5-7.500-2-8 1.800H-1.800Z"/>',
    '<path fill-rule="evenodd" d="M0-11A11 11 0 1 0 0 11A11 11 0 1 0 0-11ZM-3.500-3.500H3.500V3.500H-3.500ZM0-8.600A8.600 8.600 0 1 1 0 8.600A8.600 8.600 0 1 1 0-8.600ZM0-7.200A7.200 7.200 0 1 0 0 7.200A7.200 7.200 0 1 0 0-7.200Z"/>',
    '<path d="M0-11.500L3-4.200L10-6L5.500 0L10 6L3 4.200L0 11.500L-3 4.200L-10 6L-5.500 0L-10-6L-3-4.200Z"/>'
  ];

  // The land is a real coastline (D.land), kept quiet so the roads stand out.
  function land({ T, peak, W, H, D }) {
    const [x, y] = T(90, 880), dune = (a, b, s) => `<path d="M${a} ${b}c${10 * s}-${14 * s} ${22 * s}-${16 * s} ${32 * s}-${6 * s}c${8 * s}-${10 * s} ${20 * s}-${8 * s} ${30 * s} ${6 * s}" fill="none" stroke="#c79a4e" stroke-width="3" stroke-linecap="round"/>`;
    let s = `<rect x="-900" y="-900" width="${W + 1800}" height="${H + 1800}" fill="#a9d3dc"/><path d="${D.land}" fill="none" stroke="#c9e4e8" stroke-width="22" stroke-linejoin="round"/><path d="${D.land}" fill="#f6e6c0" stroke="#bb9a62" stroke-width="2" stroke-linejoin="round" fill-rule="evenodd"/>`;
    s += `<g opacity=".38">${[[985, 362, 30, 1], [1050, 385, 34, 3], [1110, 412, 30, 5], [1340, 480, 26, 1], [1385, 510, 24, 3], [960, 125, 22, 2]].map(q => peak(...q)).join('')}${dune(1120, 206, .9)}${dune(1175, 232, .8)}${dune(300, 620, 1)}${dune(380, 570, .8)}${dune(1370, 130, .9)}${dune(1440, 155, .7)}</g>`;
    return s + `<g transform="translate(${x} ${y}) scale(.8)"><path d="M-14-20L0-48L14-20Z" fill="#c4512b"/><circle r="24" fill="#fffaf0" stroke="#0a3d45" stroke-width="2.500"/><text y="9" text-anchor="middle" font-family="Reem Kufi,sans-serif" font-weight="700" font-size="25" fill="#0a3d45">N</text></g>`;
  }

  // Title picture: a string of two-humped camels crossing the dunes towards a walled oasis town at sunset
  function vista({ peak }) {
    const camel = (x, y, s, c, d, cloth, load) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="6" cy="1" rx="104" ry="8" fill="#7c3f22" opacity=".3"/><path d="${FAR}" fill="${d}"/><path d="M-73-104C-84-100-86-84-80-66L-75-58L-72-68C-77-82-76-92-70-98Z" fill="${d}"/><path d="${BODY}" fill="${c}"/><path d="${NEAR}" fill="${c}"/><path d="M-48-124C-44-143-37-154-30-152C-22-150-16-140-12-128C-22-138-36-138-48-124ZM-3-124C2-141 8-151 15-150C23-148 29-137 32-126C22-138 8-138-3-124ZM97-161C101-172 114-172 122-167C114-160 106-160 98-150ZM90-112C94-104 100-100 105-104C102-90 94-78 84-74C90-86 92-98 90-112Z" fill="${d}"/><path d="M106-166L102-179L112-169Z" fill="${c}"/><circle cx="120" cy="-159" r="2.600" fill="#2a1710"/><path d="M134-149L143-150" stroke="${d}" stroke-width="2.500"/>
<path d="M-52-122C-46-130-36-134-24-128L-9-119L8-128C20-134 30-128 38-118L36-82H-48Z" fill="${cloth}"/><path d="M-48-90H36V-82H-48Z" fill="#ffd27a"/><path d="M-44-82v9M-32-82v9M-20-82v9M-8-82v9M4-82v9M16-82v9M28-82v9" stroke="#ffd27a" stroke-width="3"/><rect x="-37" y="-124" width="60" height="28" rx="12" fill="${load}"/><path d="M-22-124V-96M8-124V-96" stroke="#5a2a18" stroke-width="3.500"/><path d="M-27-134H13C19-134 19-122 13-122H-27C-33-122-33-134-27-134Z" fill="#fbf1d8"/><path d="M98-140L124-145M99-158L101-139" stroke="#a3271f" stroke-width="3.500" fill="none"/></g>`;
    const walker = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="2" cy="1" rx="34" ry="5" fill="#7c3f22" opacity=".3"/><path d="M-10-34L-20-4L-24 0H-10L2-32ZM4-34L16-6L15 0H30L28-5L22-8L16-36Z" fill="#4a2a1c"/><path d="M-14-92C-8-100 10-100 15-92L20-30C8-24-10-24-20-30Z" fill="#1f7f86"/><path d="M-1-98L3-27H8L6-98Z" fill="#ffd27a"/><path d="M-17-62H18V-55H-18Z" fill="#a3271f"/><path d="M8-92C16-90 26-78 36-70L32-63C22-68 12-74 6-80Z" fill="#17646a"/><path d="M34-128L37 0H33L30-128Z" fill="#5a3420"/><path d="M-8-108C-8-122 13-122 13-108C14-98 8-94 4-94C-4-94-8-100-8-108Z" fill="#c98a5e"/><path d="M0-104C6-102 12-104 13-106C14-94 10-88 6-88C2-90-1-96 0-104Z" fill="#3a2018"/><path d="M-11-110C-10-124-2-136 2-142C10-134 16-122 16-110Z" fill="#a3271f"/><path d="M-12-113H17V-107H-12Z" fill="#fbf1d8"/></g>`;
    const town = `<g transform="translate(1230 566)"><path d="M-190 0V-62H190V0Z" fill="#d99a63"/><path d="M-190-62V-72H-176V-62H-162V-72H-148V-62H-134V-72H-120V-62H-106V-72H-92V-62H-78V-72H-64V-62H64V-72H78V-62H92V-72H106V-62H120V-72H134V-62H148V-72H162V-62H176V-72H190V-62V-56H-190Z" fill="#d99a63"/><path d="M-120-72V-108H-70V-72ZM60-72V-122H120V-72ZM-30-62V-142H34V-62Z" fill="#c9834f"/><path d="M96-72V-122H120V-72ZM14-62V-142H34V-62ZM-84-72V-108H-70V-72Z" fill="#a9643b"/><path d="M-206 0L-200-84H-168L-162 0ZM162 0L168-84H200L206 0ZM-46 0L-42-94H46L50 0Z" fill="#e6ad74"/><path d="M184 0L186-84H200L206 0ZM28 0L30-94H46L50 0Z" fill="#c07c4b"/><path d="M-18 0V-46C-18-70 22-70 22-46V0Z" fill="#6b3522"/><path d="M-192-60h6v14h-6zM-26-122h7v16h-7zM-8-122h7v16h-7zM74-106h7v15h-7zM-106-96h7v13h-7z" fill="#6b3522"/></g>`;
    const palm = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-5 0C-2-40 0-70 8-104H15C10-66 8-36 9 0Z" fill="#6b4226"/><path d="M11-104C-6-128-36-126-48-100C-30-110-8-108 11-98C30-110 54-108 70-94C62-124 30-130 11-104ZM11-106C2-136-20-148-36-142C-18-136-4-122 8-102C20-124 36-136 54-138C36-150 16-136 11-106ZM9-104C-10-104-28-88-30-68C-18-82-6-92 10-98C24-90 38-80 46-64C48-88 32-104 9-104Z" fill="#2f7a55"/></g>`;
    return `<svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="sky-silkroad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1590a0"/><stop offset=".3" stop-color="#7cc6b8"/><stop offset=".58" stop-color="#ffd998"/></linearGradient></defs>
<rect width="1600" height="1000" fill="url(#sky-silkroad)"/><circle cx="900" cy="430" r="82" fill="#fff4d2"/><circle cx="900" cy="430" r="132" fill="#fff4d2" opacity=".3"/>
<g opacity=".5">${peak(240, 610, 210, 2)}${peak(560, 610, 170, 5)}${peak(1010, 610, 190, 2)}${peak(1480, 610, 240, 5)}</g>
<path d="M-20 590C200 560 420 604 700 580C980 556 1300 580 1620 560V1010H-20Z" fill="#edb873"/>${palm(1010, 580, .62)}${palm(1046, 586, .5)}${palm(1462, 580, .66)}${town}
<path d="M-20 690C180 610 380 640 560 700C760 640 1000 600 1260 680C1400 640 1520 630 1620 650V1010H-20Z" fill="#e3a058"/><path d="M560 700C760 640 1000 600 1260 680C1100 660 900 700 760 780C700 740 640 712 560 700Z" fill="#cd8443"/>
<path d="M-20 860C260 790 520 840 760 846C1040 852 1320 790 1620 800V1010H-20Z" fill="#d68c46"/><path d="M-20 940C300 880 620 930 900 930C1200 930 1420 890 1620 900V1010H-20Z" fill="#bf7134"/>
<path d="M764 748Q790 742 834 752M1066 730Q1092 726 1124 752M1354 722Q1380 726 1412 772" fill="none" stroke="#7a2a1c" stroke-width="3.500"/>
${camel(620, 866, 1, '#a9693a', '#7a4526', '#2b5fae', '#e8b04a')}${camel(912, 872, 1.080, '#c18248', '#8d532c', '#a3271f', '#5f9a4c')}${camel(1212, 868, 1.120, '#b57440', '#80492a', '#1f7f86', '#f2a59a')}${walker(1422, 866, 1.180)}
<g class="glide"><path d="M560 230C600 200 640 216 664 234C690 210 740 194 784 222C740 220 708 236 680 254L664 272L650 254C624 234 596 226 560 230Z" fill="#0a3d45"/></g></svg>`;
  }

  const TH = {
    id: 'silkroad', name: 'Silk Road', group: 'Voyages', thumb: '1090 650 400 250', title: 'Sartapao', lead: 'Lead a caravan along the Silk Road, from Chang’an to Constantinople.', store: 'sr.', rotate: false, piece: 'camel', tiles: 40, labelSize: 21,
    goods: ['Silk', 'Tea', 'Horses', 'Grapes', 'Paper', 'Lapis', 'Peaches', 'Pepper', 'Guide'], wild: 'guide', wilds: 'guides',
    hub: 'Samarkand', regions: ['West', 'India', 'Tang', 'Seas'], bots: ['Vandak', 'Miwnay', 'Farrukh'],
    regionNote: { West: 'The west: Byzantium, Syria and Egypt', India: 'India, from the Indus to the Ganges', Tang: 'Tang China', Seas: 'The southern seas, where ships carried the trade', Road: 'Along the way, between the four ends of the road', Samarkand: 'The middle of the Silk Road' },
    tollNote: 'for the crossing', orders: 'merchants’ orders', corners: 'Four ends', cornersTip: 'Join Samarkand to a stop in the west, India, Tang China and the southern seas', cornerPts: 15,
    intro: 'You are rival caravan leaders around the year 750. Score the most points by sending camels along the trade roads and finishing merchants’ orders. Sartapao is a Sogdian title for a caravan leader.',
    tollHead: 'Hard crossings', tollRule: 'Roads with a dotted line along each side cross desert, high passes or open sea. Each one needs at least one guide: someone who knows the wells, the passes or the monsoon winds.',
    cornersRule: 'join Samarkand to a stop in the west, India, Tang China and the southern seas',
    COL, INK, PCOL, G, EMB, land, vista,
    hubIcon: `<circle r="24" fill="#0f6a75" stroke="#0a3d45" stroke-width="3"/><g transform="scale(1.350)" fill="#ffd27a">${EMB[0]}</g>`,
    cityIcon: '<circle r="13.500" fill="#fffaf0" stroke="#0a3d45" stroke-width="3"/><path d="M0-7L7 0L0 7L-7 0Z" fill="#0f7a86"/>',
    toll: w => [-17, 17].map(y => `<path d="M${-w / 2 + 3} ${y}H${w / 2}" fill="none" stroke="#a3271f" stroke-width="5" stroke-dasharray=".1 8.500" stroke-linecap="round"/>`).join('')
  };
  if (typeof module !== 'undefined') module.exports = TH; else (g.QN_THEMES = g.QN_THEMES || {})[TH.id] = TH;
})(typeof self !== 'undefined' ? self : this);
