// Builds ../empires/mongol/data.js. Run: node dev/make_mongol.cjs
// Coastline: Natural Earth 1:50m land (public domain), simplified, in dev/mongol_coast.txt. Same projection as px/py below.
const fs=require('fs');
const px=lon=>Math.round((lon-26)*17.3),py=lat=>Math.round((60.4-lat)*25.5);
// name, lon, lat, region, label side, note, nudge x, nudge y
const C=[
['Novgorod',31.3,58.5,'Horde','s','Trading city that escaped the invasion of 1238 but paid tribute to the Golden Horde.'],
['Moscow',37.6,55.75,'Horde','s','Burned in 1238. Its princes later grew powerful by collecting tribute for the khans.'],
['Kiev',30.5,50.45,'Horde','s','Capital of the Rus, taken by Batu’s army in December 1240.'],
['Caffa',35.4,45,'Horde','n','Genoese trading port in Crimea, today Feodosia. A Mongol army besieged it in the 1340s.'],
['Sarai',47.4,47.2,'Horde','s','Capital of the Golden Horde on the lower Volga, founded by Batu Khan.'],
['Bolghar',49.05,55,'Horde','n','Fur-trading city near the Volga, conquered in 1236.'],
['Sibir',65.5,57.2,'Horde','s','Forest country beyond the Urals that sent furs south. Siberia takes its name from it.'],
['Urgench',59.15,42.3,'Horde','n','Rich city of Khwarazm, destroyed in 1221 and later rebuilt under the Golden Horde.'],
['Sivas',37,39.75,'Ilkhanate','s','Caravan city in Anatolia, where the Seljuk sultans had to obey the Mongols after 1243.'],
['Tiflis',44.8,41.7,'Ilkhanate','n','Capital of Georgia, today Tbilisi. Georgian troops served in Mongol armies.',0,-6],
['Tabriz',46.3,38.1,'Ilkhanate','n','Capital of the Ilkhanate for many years and a great market for silk and spices.',-4,8],
['Baghdad',44.4,33.3,'Ilkhanate','s','Seat of the Abbasid caliphs until Hülegü’s army captured it in 1258.'],
['Rayy',51.4,35.6,'Ilkhanate','n','Old city beside modern Tehran. It never recovered from the invasion of 1220.'],
['Isfahan',51.7,32.65,'Ilkhanate','s','City of central Iran that held out against the Mongols until the 1230s.',0,8],
['Hormuz',56.5,27.1,'Ilkhanate','s','Gulf port that shipped horses and pearls to India. Marco Polo passed through.'],
['Merv',62.2,37.7,'Ilkhanate','s','One of the largest cities in the world before the Mongols destroyed it in 1221.',-8,2],
['Herat',62.2,34.35,'Ilkhanate','s','Ruled by the Kart dynasty on behalf of the Ilkhans.',0,14],
['Ghazni',68.4,33.55,'Border','s','Mountain city on the road to India, taken in 1221.'],
['Otrar',68.3,42.85,'Border','n','Its governor killed a Mongol trade caravan in 1218. Genghis Khan’s invasion followed.'],
['Samarkand',67,39.65,'Chagatai','s','Great Silk Road city, captured in 1220. Timur later made it his capital.'],
['Kashgar',76,39.5,'Chagatai','s','Oasis where the desert roads meet the mountain passes.'],
['Khotan',79.9,37.1,'Chagatai','s','Oasis famous for the jade found in its rivers.'],
['Almaliq',80.5,44.2,'Chagatai','n','Chief city of the Chagatai Khanate, in the Ili valley.',-8,4],
['Turpan',89.2,42.95,'Chagatai','n','Uyghur oasis. The Mongols based their own script on the Uyghur one.'],
['Emil',83.6,46.6,'Border','n','Pastures held by the family of Ögedei, the second Great Khan.',12,-26],
['Kem',94.4,51.7,'Border','n','Upper Yenisei valley, today Tuva. The khans settled farmers and craft workers here.'],
['Karakorum',102.8,47.2,'Karakorum','n','Capital of the Mongol Empire under Ögedei, with markets, mosques, temples and a church.'],
['Avarga',109.2,47.1,'Border','n','Base camp of Genghis Khan beside the Kherlen River.',8,-6],
['Barguzin',109.6,53.6,'Border','n','Country east of Lake Baikal, named in the Secret History of the Mongols.',14,-4],
['Shazhou',94.7,40.1,'Yuan','s','Today Dunhuang, where the desert roads join. Painted Buddhist caves lie nearby.'],
['Ganzhou',100.45,38.9,'Yuan','s','Today Zhangye. Marco Polo said he spent a year here.'],
['Ningxia',106.2,38.5,'Yuan','s','Former capital of the Tangut kingdom. Genghis Khan died in 1227 during its last war.'],
['Shangdu',116.2,42.35,'Yuan','n','Kublai Khan’s summer capital, known in English poetry as Xanadu.',0,-18],
['Khanbaliq',116.4,39.9,'Yuan','s','“City of the Khan”, Kublai’s new capital, today Beijing.',6,10],
['Liaoyang',123.2,41.3,'Yuan','n','Chief city of the northeast, on the way to Korea.'],
['Gaegyeong',126.55,38,'Border','s','Capital of Goryeo, today Kaesong. Its kings married Mongol princesses.',-2,8],
['Kaifeng',114.3,34.8,'Yuan','s','Last great capital of the Jin dynasty. It fell in 1233 after a long siege.'],
['Xi’an',108.9,34.3,'Yuan','s','Ancient capital at the Chinese end of the Silk Road.'],
['Chengdu',104.1,30.65,'Yuan','s','Chief city of Sichuan, on the roads to Tibet and Yunnan.'],
['Dali',100.2,25.6,'Yuan','s','Mountain kingdom taken by Kublai’s army in 1253.'],
['Sakya',88,28.9,'Yuan','s','Tibetan monastery. Its lamas governed Tibet for the Yuan emperors.'],
['Hangzhou',120.2,30.25,'Yuan','s','Capital of the Southern Song. Marco Polo called it the finest city in the world.',6,0],
['Quanzhou',118.6,24.9,'Yuan','n','Marco Polo’s Zaiton, one of the busiest seaports of its day.',0,-14],
].map(([name,lo,la,suyu,side,note,dx=0,dy=0])=>[name,px(lo)+dx,py(la)+dy,suyu,side,note]);
const ix=n=>{let i=C.findIndex(c=>c[0]===n);if(i<0)i=C.findIndex(c=>c[0].startsWith(n));if(i<0)throw n;return i};
// from, to, double?, hard crossing (desert, pass or water)?, bend
const E=[
['Novgorod','Moscow',1],['Novgorod','Kiev'],['Moscow','Kiev'],['Moscow','Bolghar'],['Moscow','Sarai'],['Kiev','Caffa'],['Kiev','Sarai'],['Caffa','Sarai'],['Caffa','Sivas',0,1],['Caffa','Tiflis',0,1],
['Bolghar','Sarai',1],['Bolghar','Sibir'],['Bolghar','Urgench'],['Sibir','Otrar'],['Sarai','Tiflis'],['Sarai','Urgench',0,1],
['Sivas','Tiflis'],['Sivas','Tabriz'],['Sivas','Baghdad'],['Tiflis','Tabriz'],['Tabriz','Baghdad',1],['Tabriz','Rayy',1],['Tabriz','Urgench',0,1],['Baghdad','Isfahan'],['Rayy','Isfahan'],['Rayy','Merv',1],
['Baghdad','Hormuz',0,1,16],['Isfahan','Hormuz'],['Isfahan','Herat'],['Hormuz','Herat'],['Hormuz','Ghazni',0,1],['Merv','Urgench',0,1],['Merv','Herat'],['Merv','Samarkand',1],['Herat','Ghazni'],
['Samarkand','Otrar'],['Samarkand','Urgench'],['Urgench','Otrar'],['Samarkand','Ghazni'],['Samarkand','Kashgar',1],['Ghazni','Kashgar',0,1],['Otrar','Almaliq',1],
['Kashgar','Almaliq',0,1],['Kashgar','Khotan'],['Kashgar','Turpan'],['Khotan','Shazhou',0,1],['Khotan','Sakya',0,1],['Almaliq','Emil'],['Almaliq','Turpan'],['Emil','Turpan'],['Emil','Kem'],['Emil','Karakorum'],
['Sibir','Emil'],['Sibir','Kem'],['Kem','Karakorum'],['Kem','Barguzin'],['Turpan','Karakorum'],['Turpan','Shazhou',1],
['Karakorum','Avarga',1],['Karakorum','Barguzin'],['Avarga','Barguzin'],['Karakorum','Ganzhou',0,1],['Karakorum','Ningxia',0,1],['Avarga','Shangdu',1],['Avarga','Liaoyang',0,0,-45],
['Shazhou','Ganzhou',1],['Ganzhou','Ningxia'],['Ganzhou','Xi’an'],['Ningxia','Xi’an'],['Ningxia','Shangdu'],['Ningxia','Khanbaliq'],['Shangdu','Khanbaliq',1],['Shangdu','Liaoyang'],['Khanbaliq','Liaoyang'],
['Khanbaliq','Gaegyeong',0,1],['Liaoyang','Gaegyeong'],['Khanbaliq','Kaifeng',1],['Kaifeng','Xi’an'],['Kaifeng','Hangzhou'],['Khanbaliq','Hangzhou',0,0,-14],['Xi’an','Hangzhou',0,0,12],['Xi’an','Chengdu',1],
['Ganzhou','Chengdu'],['Chengdu','Hangzhou'],['Chengdu','Dali'],['Chengdu','Sakya',0,1],['Shazhou','Sakya',0,1],['Dali','Sakya'],['Dali','Quanzhou'],['Hangzhou','Quanzhou',1],['Hangzhou','Gaegyeong',0,1],
];
let R=[];
for(const [a,b,dbl=0,sea=0,bend=0] of E){const A=ix(a),B=ix(b);
 const chord=Math.hypot(C[A][1]-C[B][1],C[A][2]-C[B][2]);const L=chord+bend*bend*8/3/chord;
 const len=Math.max(1,Math.min(6,Math.round((L-46)/46)));
 for(let k=0;k<=dbl;k++)R.push({a:A,b:B,len,color:-2,llamas:sea,bend,lane:dbl?(k?1:-1):0});}
// hard crossings stay grey, with a few of the land roads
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
const O=[['Novgorod','Sarai'],['Kiev','Bolghar'],['Moscow','Urgench'],['Kiev','Tabriz'],['Caffa','Samarkand'],['Sarai','Baghdad'],['Bolghar','Samarkand'],['Novgorod','Sibir'],['Moscow','Tiflis'],
['Sivas','Rayy'],['Sivas','Merv'],['Tiflis','Isfahan'],['Tabriz','Hormuz'],['Baghdad','Herat'],['Tabriz','Samarkand'],['Hormuz','Samarkand'],['Isfahan','Ghazni'],['Urgench','Kashgar'],['Sarai','Almaliq'],
['Merv','Almaliq'],['Herat','Khotan'],['Otrar','Turpan'],['Samarkand','Shazhou'],['Kashgar','Karakorum'],['Almaliq','Karakorum'],['Ghazni','Sakya'],['Sibir','Karakorum'],['Emil','Shazhou'],['Kem','Shangdu'],
['Turpan','Xi’an'],['Karakorum','Khanbaliq'],['Karakorum','Chengdu'],['Barguzin','Khanbaliq'],['Avarga','Kaifeng'],['Shazhou','Khanbaliq'],['Ganzhou','Hangzhou'],['Ningxia','Gaegyeong'],['Shangdu','Hangzhou'],
['Khanbaliq','Dali'],['Liaoyang','Quanzhou'],['Kaifeng','Dali'],['Xi’an','Quanzhou'],['Khotan','Chengdu'],['Sakya','Xi’an'],['Samarkand','Khanbaliq'],['Tabriz','Karakorum'],['Kiev','Karakorum'],['Baghdad','Hangzhou']]
 .map(([a,b])=>({a:ix(a),b:ix(b),pts:Math.min(21,D[ix(a)][ix(b)])}));
const data={W:1800,H:960,land:fs.readFileSync(__dirname+'/mongol_coast.txt','utf8'),cities:C.map(([name,x,y,suyu,side,note])=>({name,x,y,suyu,side,note})),routes:R.map((r,id)=>({id,...r})),orders:O.map((o,id)=>({id,...o}))};
fs.writeFileSync(__dirname+'/../empires/mongol/data.js','// Generated by dev/make_mongol.cjs. Coastline from Natural Earth (public domain).\n(function(g){const D='+JSON.stringify(data).replace(/\},\{/g,'},\n{')+';\nif(typeof module!=="undefined")module.exports=D;else (g.QN_DATA=g.QN_DATA||{}).mongol=D})(typeof self!=="undefined"?self:this);\n');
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
