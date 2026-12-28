// Builds ../empires/fantasy/data.js. Run: node dev/make_fantasy.cjs
// An invented kingdom. Every place, name and story here is original to this game.
const fs=require('fs');
// name, x, y, region, label side, note, island size (0 = on the mainland)
const C=[
['Whitehorn',452,178,'Giants','n','A peak so sharp that clouds get stuck on it. Climbers are paid to set them free.',0],
['Hollow Crown',590,222,'Giants','s','A ring of cliffs where the first giant king took off his crown and never found it again.',0],
['Frostgate',735,168,'Giants','n','A door of ice in a mountain wall. It opens once a year and nobody agrees on the day.',0],
['Giant’s Chair',868,232,'Giants','s','It really is a chair. Three villages graze their sheep on the seat.',0],
['Anvilhold',1010,176,'Giants','n','Dwarf city under the mountain. Its hammers have kept the same beat for nine hundred years.',0],
['Stormstair',1140,246,'Giants','n','Ten thousand steps cut by lightning. The top step is always warm.',0],
['Moonmere',118,300,'Fae','n','A lake that shows last night’s moon, even at noon.',0],
['Thistledown',250,212,'Fae','n','Village of very small houses. Knock with one finger.',0],
['Whisperwick',262,352,'Fae','n','The trees here repeat secrets, but only the dull ones.',0],
['Crooked Stile',130,452,'Fae','n','Climb over it once and you are in the wood. Climb back and you are somewhere else in the wood.',0],
['Foxglove Court',268,500,'Fae','s','Seat of the faerie queen, who has never lost an argument or finished one.',0],
['Sleeping Oak',398,300,'Fae','s','The oldest tree in the kingdom. It snores in autumn.',0],
['Nettlemere',402,440,'Fae','n','Home of witches who sell cures in the morning and curses after lunch.',0],
['Toadstool Row',140,620,'Fae','s','A market held at dusk under mushrooms as tall as barns.',0],
['Goosebridge',552,362,'Heart','s','The toll is one bun. The goose does not give change.',0],
['Owlbarrow',790,348,'Heart','n','A library run by owls. Books are due back before dawn.',0],
['Kettlebury',690,462,'Heart','n','Famous for soup. The town pot has not been empty since the last war.',0],
['Lanternhall',880,480,'Lanternhall','s','Home of the first flame, from which every road lantern in the kingdom was lit.',0],
['Barrowmere',545,528,'Heart','s','Old kings sleep under these green hills. Keep your voice down.',0],
['Applegarth',420,630,'Heart','n','Orchards where one tree in every hundred grows apples of gold. They taste terrible.',0],
['Fiddler’s Ford',690,642,'Heart','s','The river is too deep to cross unless somebody plays it a tune.',0],
['Millweather',880,640,'Heart','s','Its windmill grinds out the weather. Tuesdays are usually rain.',0],
['Crowcross',1040,356,'Heart','n','Four roads meet here, and one crow decides who goes first.',0],
['Wizard’s Folly',1058,570,'Heart','s','A tower built from the top down. It is still waiting for its ground floor.',0],
['Candlewick',1180,440,'Heart','n','Town of candle makers, and the last safe beds before dragon country.',0],
['Fogmark',1225,600,'Heart','n','The fog keeps the same hours as the shops.',0],
['Cindermouth',1275,186,'Dragons','n','A small volcano with a large opinion of itself.',0],
['Scaleby',1310,330,'Dragons','n','The people here collect fallen dragon scales and roof their houses with them.',0],
['Ashfall',1425,238,'Dragons','n','Grey flakes drift down all year. Children build ash dragons instead of snowmen.',0],
['Sleeping Wyrm',1580,186,'Dragons','n','A long green hill that breathes about twice a day.',0],
['Blackglass',1545,350,'Dragons','s','A plain melted smooth by dragon fire. Bring soft shoes.',0],
['Last Watch',1695,296,'Dragons','n','One tower, one guard, and one very long letter home.',0],
['Charhollow',1420,452,'Dragons','s','Burned down eleven times and rebuilt twelve, just to be safe.',0],
['Hoard Hill',1645,480,'Dragons','s','Forty dragons keep their gold here. They count it every night and always get a different number.',0],
['Thornwall',1400,612,'Heart','n','A hedge planted to keep dragons out. The dragons think it is pretty.',0],
['Gullhaven',285,782,'Tides','n','Fishing port where the gulls hold half the seats on the council.',0],
['Mermaid’s Stair',428,880,'Tides','s','Steps lead down into clear water. The bottom one is always swept.',26],
['Saltspire',562,784,'Tides','n','A tower of salt that gets a little shorter whenever it rains.',0],
['Drowned Bells',716,880,'Tides','s','A town slid under the sea long ago. Its bells still ring for supper.',24],
['Pearlgate',860,784,'Tides','s','Harbour where merfolk trade pearls for dry socks, which they find fascinating.',0],
['Krakenmouth',1020,880,'Tides','s','The kraken is polite, but there is only so much room in the bay.',24],
['Tidewrack',1150,764,'Tides','s','Everything ever lost at sea washes up here in the end. Label your boots.',0],
['Wreckers’ Light',1310,862,'Tides','s','A lighthouse kept by retired pirates, who are very strict about safety.',0],
['Lowlantern',1450,752,'Tides','n','A fishing town whose boats carry lamps to call the glowing fish.',0],
['Isle of Cats',1610,860,'Tides','s','No one rules this island, but the cats let people think so.',30],
['World’s Edge',1705,680,'Tides','s','The map stops here. The railing was added later.',30],
];
const ix=n=>{let i=C.findIndex(c=>c[0]===n);if(i<0)i=C.findIndex(c=>c[0].startsWith(n));if(i<0)i=C.findIndex(c=>c[0].includes(n));if(i<0)throw n;return i};
// from, to, double?, wild road?, bend
const E=[
['Whitehorn','Hollow'],['Hollow','Frostgate',1],['Frostgate','Giant'],['Giant','Anvilhold',1],['Anvilhold','Stormstair'],['Stormstair','Cindermouth',1],
['Thistledown','Whitehorn'],['Whitehorn','Sleeping Oak'],['Hollow','Goosebridge',0,1],['Hollow','Sleeping Oak'],['Frostgate','Owlbarrow',0,1],['Giant','Owlbarrow'],['Giant','Crowcross',0,1],['Anvilhold','Crowcross'],['Stormstair','Crowcross'],
['Moonmere','Thistledown',1],['Moonmere','Whisperwick'],['Moonmere','Crooked'],['Thistledown','Whisperwick'],['Thistledown','Sleeping Oak'],['Whisperwick','Sleeping Oak',1],['Whisperwick','Crooked'],['Whisperwick','Foxglove'],['Whisperwick','Nettlemere'],
['Crooked','Foxglove'],['Crooked','Toadstool',1],['Foxglove','Toadstool'],['Foxglove','Nettlemere'],['Sleeping Oak','Nettlemere'],['Foxglove','Applegarth'],['Toadstool','Gullhaven',0,1],
['Sleeping Oak','Goosebridge',1],['Nettlemere','Goosebridge'],['Nettlemere','Barrowmere',1],['Nettlemere','Applegarth'],['Applegarth','Barrowmere'],['Goosebridge','Owlbarrow'],['Goosebridge','Kettlebury'],['Goosebridge','Barrowmere'],
['Owlbarrow','Kettlebury'],['Owlbarrow','Lanternhall',1],['Owlbarrow','Crowcross'],['Crowcross','Lanternhall',1],['Kettlebury','Lanternhall',1],['Kettlebury','Barrowmere'],['Barrowmere','Fiddler'],['Applegarth','Fiddler'],['Fiddler','Kettlebury'],['Fiddler','Lanternhall'],['Fiddler','Millweather'],
['Lanternhall','Millweather',1],['Lanternhall','Wizard'],['Lanternhall','Candlewick'],['Crowcross','Candlewick'],['Candlewick','Wizard'],['Wizard','Millweather'],['Wizard','Fogmark'],['Candlewick','Fogmark'],['Candlewick','Scaleby',1],['Candlewick','Charhollow'],['Fogmark','Thornwall',1],['Thornwall','Charhollow'],
['Crowcross','Scaleby',0,1],['Stormstair','Scaleby'],['Cindermouth','Ashfall'],['Cindermouth','Scaleby'],['Ashfall','Sleeping Wyrm',0,1],['Ashfall','Scaleby'],['Ashfall','Blackglass',0,1],['Sleeping Wyrm','Last Watch',0,1],['Sleeping Wyrm','Blackglass'],['Blackglass','Last Watch'],['Scaleby','Charhollow',1],['Charhollow','Blackglass',1],['Blackglass','Hoard'],['Last Watch','Hoard',0,1],['Charhollow','Hoard',0,1],['Hoard','Thornwall'],['Hoard','World',1],
['Applegarth','Gullhaven',1],['Applegarth','Saltspire'],['Gullhaven','Mermaid',1],['Mermaid','Saltspire'],['Saltspire','Drowned'],['Saltspire','Fiddler'],['Fiddler','Pearlgate'],['Drowned','Pearlgate'],['Mermaid','Drowned',0,1],['Drowned','Krakenmouth',0,1],['Pearlgate','Millweather',1],['Pearlgate','Krakenmouth'],['Pearlgate','Tidewrack'],
['Wizard','Tidewrack'],['Fogmark','Tidewrack'],['Krakenmouth','Tidewrack'],['Krakenmouth','Wreckers',0,1],['Tidewrack','Wreckers'],['Wreckers','Lowlantern',1],['Fogmark','Lowlantern'],['Thornwall','Lowlantern'],['Lowlantern','Isle'],['Wreckers','Isle',0,1],['Isle','World',0,1],['Lowlantern','World'],
];
let R=[];
for(const [a,b,dbl=0,sea=0,bend=0] of E){const A=ix(a),B=ix(b);
 const chord=Math.hypot(C[A][1]-C[B][1],C[A][2]-C[B][2]);const L=chord+bend*bend*8/3/chord;
 const len=Math.max(1,Math.min(6,Math.round((L-46)/46)));
 for(let k=0;k<=dbl;k++)R.push({a:A,b:B,len,color:-2,llamas:sea,bend,lane:dbl?(k?1:-1):0});}
// wild roads stay grey, with a few of the shorter routes
R.forEach((r,i)=>{if(r.llamas||(!r.lane&&i%6===0)||(r.lane&&r.len===1))r.color=-1});
const tot=Array(8).fill(0),cnt={};
const order=R.map((r,i)=>i).filter(i=>R[i].color===-2).sort((x,y)=>R[y].len-R[x].len||x-y);
for(const i of order){const r=R[i];let best=null;
 for(let c=0;c<8;c++){let s=tot[c]*1+(cnt[c+'_'+r.len]||0)*2;
  for(const o of R)if(o.color===c){if([o.a,o.b].some(v=>v===r.a||v===r.b))s+=2.5;if(o.a===r.a&&o.b===r.b)s+=99}
  if(!best||s<best[0])best=[s,c]}
 r.color=best[1];tot[best[1]]+=r.len;cnt[best[1]+'_'+r.len]=(cnt[best[1]+'_'+r.len]||0)+1;}
const n=C.length,D=[...Array(n)].map((_,i)=>[...Array(n)].map((_,j)=>i===j?0:1e9));
for(const r of R)D[r.a][r.b]=D[r.b][r.a]=Math.min(D[r.a][r.b],r.len);
for(let k=0;k<n;k++)for(let i=0;i<n;i++)for(let j=0;j<n;j++)D[i][j]=Math.min(D[i][j],D[i][k]+D[k][j]);
const O=[['Moonmere','Goosebridge'],['Thistledown','Hollow'],['Whisperwick','Kettlebury'],['Foxglove','Lanternhall'],['Toadstool','Barrowmere'],['Crooked','Owlbarrow'],['Moonmere','Crowcross'],['Foxglove','Stormstair'],['Thistledown','Gullhaven'],['Moonmere','Hoard'],['Whisperwick','World'],['Toadstool','Pearlgate'],
['Whitehorn','Kettlebury'],['Hollow','Barrowmere'],['Frostgate','Lanternhall'],['Anvilhold','Candlewick'],['Anvilhold','Wizard'],['Giant','Millweather'],['Frostgate','Saltspire'],['Whitehorn','Candlewick'],['Hollow','Ashfall'],['Stormstair','Tidewrack'],['Anvilhold','Isle'],['Whitehorn','Mermaid'],
['Cindermouth','Candlewick'],['Sleeping Wyrm','Lanternhall'],['Blackglass','Crowcross'],['Last Watch','Thornwall'],['Hoard','Fogmark'],['Ashfall','Hoard'],['Last Watch','Lowlantern'],['Charhollow','Tidewrack'],['Scaleby','Millweather'],['Sleeping Wyrm','Isle'],['Last Watch','Owlbarrow'],
['Gullhaven','Lanternhall'],['Mermaid','Kettlebury'],['Drowned','Lanternhall'],['Krakenmouth','Fogmark'],['Pearlgate','Thornwall'],['Wreckers','Candlewick'],['Isle','Hoard'],['Gullhaven','Lowlantern'],['Saltspire','Wizard'],['Drowned','Charhollow'],['World','Lanternhall'],['Applegarth','Crowcross'],['Mermaid','Sleeping Wyrm']]
 .map(([a,b])=>({a:ix(a),b:ix(b),pts:Math.min(21,D[ix(a)][ix(b)])}));
// --- the coast is drawn by hand; islands are soft, slightly uneven shapes around their stops
let seed=5;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,f1=n=>Math.round(n);
const closed=P=>{const n=P.length;let s='M'+P[0].map(f1).join(' ');for(let i=0;i<n;i++){const a=P[(i+n-1)%n],b=P[i],c=P[(i+1)%n],d=P[(i+2)%n];s+='C'+[b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6,c[0]-(d[0]-b[0])/6,c[1]-(d[1]-b[1])/6,c[0],c[1]].map(f1).join(' ')}return s+'Z'};
const blob=(x,y,r)=>{const t=rnd()*3,k=.72+rnd()*.2;return closed([...Array(9)].map((_,i)=>{const a=i/9*6.283,q=r*(1.05+rnd()*.35),u=Math.cos(a)*q,v=Math.sin(a)*q*k;return [x+u*Math.cos(t)-v*Math.sin(t),y+u*Math.sin(t)+v*Math.cos(t)]}))};
const COAST=[[52,262],[96,206],[160,196],[196,146],[262,128],[330,150],[392,118],[470,96],[548,130],[640,104],[736,84],[812,122],[884,138],[960,100],[1040,92],[1108,140],[1190,124],[1282,100],[1360,140],[1430,152],[1500,112],[1590,96],[1668,140],[1744,196],[1776,290],[1742,366],[1752,440],[1720,530],[1640,560],[1572,580],[1560,650],[1530,716],[1534,784],[1470,816],[1398,838],[1376,900],[1304,922],[1240,890],[1222,824],[1150,824],[1080,800],[1010,756],[952,768],[936,828],[868,856],[800,832],[764,770],[700,744],[646,782],[620,840],[556,850],[504,806],[470,740],[404,716],[362,760],[350,820],[284,846],[222,818],[206,752],[166,706],[92,692],[56,628],[84,556],[60,500],[44,410],[76,344]];
const land=closed(COAST)+C.filter(c=>c[6]).map(c=>blob(c[1],c[2],c[6])).join('')+[[1760,790,15],[1470,905,13],[575,925,12],[150,775,12],[1180,908,11]].map(b=>blob(...b)).join('');
const data={W:1800,H:960,land,cities:C.map(([name,x,y,suyu,side,note])=>({name,x,y,suyu,side,note})),routes:R.map((r,id)=>({id,...r})),orders:O.map((o,id)=>({id,...o}))};
fs.writeFileSync(__dirname+'/../empires/fantasy/data.js','// Generated by dev/make_fantasy.cjs.\n(function(g){const D='+JSON.stringify(data).replace(/\},\{/g,'},\n{')+';\nif(typeof module!=="undefined")module.exports=D;else (g.QN_DATA=g.QN_DATA||{}).fantasy=D})(typeof self!=="undefined"?self:this);\n');
// --- checks, on the same curves art.js draws
const pts=r=>{const A=C[r.a],B=C[r.b],dx=B[1]-A[1],dy=B[2]-A[2],d=Math.hypot(dx,dy),nx=-dy/d,ny=dx/d,mx=(A[1]+B[1])/2+nx*r.bend*2,my=(A[2]+B[2])/2+ny*r.bend*2;
 return [...Array(25)].map((_,i)=>{const t=i/24,u=1-t;return [u*u*A[1]+2*u*t*mx+t*t*B[1]+nx*r.lane*13.5,u*u*A[2]+2*u*t*my+t*t*B[2]+ny*r.lane*13.5]})};
const seg=(p,q,r,s)=>{const o=(a,b,c)=>Math.sign((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]));return o(p,q,r)!==o(p,q,s)&&o(r,s,p)!==o(r,s,q)};
const PP=R.map(pts),nm=r=>C[r.a][0]+'-'+C[r.b][0];
for(let i=0;i<R.length;i++)for(let j=i+1;j<R.length;j++){const a=R[i],b=R[j];if(a.a===b.a&&a.b===b.b)continue;const share=[a.a,a.b].filter(v=>v===b.a||v===b.b);
 if(!share.length){let x=false,m=1e9;for(let p=0;p<24;p++)for(let q=0;q<24;q++){x=x||seg(PP[i][p],PP[i][p+1],PP[j][q],PP[j][q+1]);m=Math.min(m,Math.hypot(PP[i][p][0]-PP[j][q][0],PP[i][p][1]-PP[j][q][1]))}if(x)console.log('CROSS',nm(a),nm(b));else if(m<26)console.log('CLOSE',nm(a),nm(b),m|0);}
 else{const c=C[share[0]];const f=P=>P.filter(p=>Math.hypot(p[0]-c[1],p[1]-c[2])>70);let m=1e9;for(const p of f(PP[i]))for(const q of f(PP[j]))m=Math.min(m,Math.hypot(p[0]-q[0],p[1]-q[1]));if(m<26)console.log('NARROW',nm(a),nm(b),m|0)}}
R.forEach((r,i)=>C.forEach((c,k)=>{if(k!==r.a&&k!==r.b){const m=Math.min(...PP[i].map(p=>Math.hypot(p[0]-c[1],p[1]-c[2])));if(m<44)console.log('NEAR',nm(r),'by',c[0],m|0)}}));
R.forEach((r,i)=>{let L=0;for(let k=0;k<24;k++)L+=Math.hypot(PP[i][k+1][0]-PP[i][k][0],PP[i][k+1][1]-PP[i][k][1]);const cell=(L-46)/r.len;if(cell<33||cell>84)console.log('CELL',nm(r),r.len,cell|0)});
const h={};R.forEach(r=>h[r.len]=(h[r.len]||0)+1);console.log('cities',n,'routes',R.length,'total',R.reduce((s,r)=>s+r.len,0),'lens',JSON.stringify(h),'colours',tot.join(' '),'grey',R.filter(r=>r.color<0).length,'hard',R.filter(r=>r.llamas).length);
console.log('orders',O.map(o=>o.pts).sort((a,b)=>a-b).join(' '));
const deg=C.map((c,i)=>[c[0],new Set(R.filter(r=>r.a===i||r.b===i).map(r=>r.a===i?r.b:r.a)).size]).filter(x=>x[1]<3);console.log('few roads',JSON.stringify(deg));
