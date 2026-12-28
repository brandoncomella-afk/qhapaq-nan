// Builds ../empires/polynesia/data.js. Run: node dev/make_polynesia.cjs
// The real distances are far too large for a board, so islands are enlarged and moved closer, keeping their rough directions.
const fs=require('fs');
// name, x, y, region, label side, note, island size (0 = atoll, null = drawn by hand below)
const C=[
['Kauaʻi',690,142,'Hawaiʻi','n','Oldest of the large Hawaiian islands, cut by deep river valleys.',34],
['Oʻahu',812,176,'Hawaiʻi','n','Hōkūleʻa, the canoe that helped revive long-distance wayfinding, was launched from here in 1975.',36],
['Molokaʻi',922,142,'Hawaiʻi','n','Long, narrow island with some of the tallest sea cliffs in the world.',30],
['Maui',1030,174,'Hawaiʻi','n','Shares its name with Māui, hero of stories told across Polynesia.',38],
['Kahoʻolawe',985,282,'Hawaiʻi','s','Its western point is called Lae o Kealaikahiki, “point of the way to Kahiki”, the distant lands to the south.',24],
['Kona',1130,276,'Hawaiʻi','n','Dry, sheltered coast of Hawaiʻi Island, once covered with a great system of farm fields.',null],
['Hilo',1246,240,'Hawaiʻi','n','Rainy bay on the windward side of Hawaiʻi Island.',null],
['Ka Lae',1180,356,'Hawaiʻi','s','“The point”, the southern tip of Hawaiʻi Island and an old fishing ground.',null],
['Tabuaeran',735,306,'Line','n','Atoll in the Line Islands. Old stone remains show that Polynesians stopped here.',0],
['Kiritimati',862,368,'Line','n','Very large atoll near the equator, where the stars of both skies can be seen.',0],
['Tongareva',795,446,'Line','n','Wide atoll in the northern Cook Islands, also called Penrhyn.',0],
['Rakahanga',662,416,'Line','n','Atoll whose people also settled nearby Manihiki.',0],
['Pukapuka',540,428,'Line','n','Remote atoll whose language has strong links to Sāmoa.',0],
['Fakaofo',402,342,'West','n','One of the three atolls of Tokelau.',0],
['Funafuti',130,322,'West','n','Largest atoll of Tuvalu, a chain of low coral islands.',0],
['ʻUvea',168,452,'West','s','Volcanic island also called Wallis, long tied to Tonga.',22],
['Savaiʻi',290,430,'West','n','Largest island of Sāmoa, with wide lava fields.',38],
['ʻUpolu',372,498,'West','n','Island of Sāmoa where people have lived for close to 3,000 years.',34],
['Manuʻa',470,540,'West','s','Small eastern islands of Sāmoa, home of the respected Tui Manuʻa title.',22],
['Vavaʻu',232,572,'West','n','Northern islands of Tonga, with a deep, sheltered harbour.',24],
['Tongatapu',158,662,'West','s','Main island of Tonga. Voyagers reached it about 2,800 years ago.',34],
['Niue',362,648,'West','s','A single raised coral island, ringed by cliffs.',24],
['Aitutaki',600,560,'Heart','n','A small high island inside a wide, shallow lagoon.',20],
['Rarotonga',572,682,'Heart','s','Mountainous island in the Cooks. Traditions say canoes left here for Aotearoa.',30],
['Bora Bora',722,512,'Heart','n','Steep volcanic peak almost ringed by a coral reef.',22],
['Raʻiatea',822,582,'Raʻiatea','s','Home of Taputapuātea, a marae that linked voyagers from many islands.',38],
['Huahine',905,500,'Heart','n','Archaeologists found parts of an old voyaging canoe preserved in wet ground here.',24],
['Tahiti',970,606,'Heart','s','Largest of the Society Islands, and where Hōkūleʻa landed in 1976 after sailing from Hawaiʻi.',42],
['Rurutu',772,712,'Heart','s','Raised island in the Australs with many limestone caves.',22],
['Raʻivavae',936,746,'Heart','s','Mountainous island in the Australs with a wide lagoon.',22],
['Rapa',1112,816,'East','s','Cool southern island where people built fortified villages on the ridges.',24],
['Rangiroa',1066,496,'Heart','n','One of the largest atolls in the world, in the Tuamotus.',0],
['Hao',1222,602,'East','s','Long atoll in the Tuamotus, among low islands that are hard to see from far off.',0],
['Nuku Hiva',1332,446,'East','n','Largest of the Marquesas, with high ridges and deep bays.',34],
['Hiva Oa',1462,486,'East','n','High island in the southern Marquesas.',32],
['Mangareva',1366,706,'East','s','High islands sharing one lagoon. Its people traded with Pitcairn long ago.',24],
['Pitcairn',1510,752,'East','s','Polynesians lived here for centuries, but had gone before Europeans arrived.',18],
['Rapa Nui',1716,644,'East','s','The eastern corner of Polynesia, over 1,900 km from the nearest inhabited island.',34],
['Rangitāhua',334,782,'Aotearoa','n','Raoul Island in the Kermadecs, remembered in tradition as a stop on the way to Aotearoa.',20],
['Hokianga',108,776,'Aotearoa','n','Harbour linked in tradition with the voyager Kupe.',null],
['Whakatāne',252,842,'Aotearoa','n','Landing place of the Mātaatua canoe in Māori tradition.',null],
['Rēkohu',470,892,'Aotearoa','s','Home of the Moriori, also called the Chatham Islands.',26],
];
const ix=n=>{let i=C.findIndex(c=>c[0]===n);if(i<0)i=C.findIndex(c=>c[0].startsWith(n));if(i<0)throw n;return i};
// from, to, double?, open-ocean passage?, bend
const E=[
['Kauaʻi','Oʻahu',1],['Oʻahu','Molokaʻi'],['Molokaʻi','Maui'],['Oʻahu','Kahoʻolawe'],['Maui','Kahoʻolawe'],['Maui','Kona'],['Maui','Hilo'],['Kahoʻolawe','Kona'],['Kona','Hilo',1],['Kona','Ka Lae'],['Hilo','Ka Lae'],
['Kauaʻi','Tabuaeran',0,1],['Oʻahu','Tabuaeran',0,1],['Kahoʻolawe','Kiritimati',0,1],['Kahoʻolawe','Huahine',0,1],['Ka Lae','Rangiroa',1,1],['Ka Lae','Nuku Hiva',0,1],['Hilo','Nuku Hiva',0,1,-20],['Kauaʻi','Fakaofo',0,1],
['Tabuaeran','Kiritimati'],['Tabuaeran','Rakahanga'],['Kiritimati','Tongareva'],['Tongareva','Rakahanga'],['Tongareva','Huahine'],['Tongareva','Bora'],['Rakahanga','Pukapuka',1],['Rakahanga','Bora'],
['Pukapuka','Fakaofo'],['Pukapuka','Manuʻa'],['Pukapuka','Aitutaki'],['Fakaofo','Savaiʻi'],['Fakaofo','Funafuti'],['Funafuti','ʻUvea'],['ʻUvea','Savaiʻi'],['ʻUvea','Vavaʻu'],
['Savaiʻi','ʻUpolu',1],['Savaiʻi','Vavaʻu'],['ʻUpolu','Manuʻa',1],['ʻUpolu','Niue'],['Vavaʻu','Tongatapu',1],['Vavaʻu','Niue'],['Manuʻa','Niue'],['Manuʻa','Aitutaki'],['Niue','Rarotonga'],
['Aitutaki','Rarotonga',1],['Aitutaki','Bora'],['Rarotonga','Raʻiatea'],['Rarotonga','Rurutu'],['Bora','Raʻiatea'],['Raʻiatea','Huahine'],['Raʻiatea','Tahiti',1],['Raʻiatea','Rurutu'],['Huahine','Tahiti'],['Huahine','Rangiroa'],
['Tahiti','Rangiroa'],['Tahiti','Raʻivavae'],['Tahiti','Hao'],['Tahiti','Rapa'],['Rurutu','Raʻivavae'],['Raʻivavae','Rapa'],['Rangiroa','Hao'],['Rangiroa','Nuku Hiva'],['Nuku Hiva','Hiva Oa',1],['Hao','Nuku Hiva'],['Hao','Hiva Oa'],
['Hao','Mangareva',1],['Hiva Oa','Mangareva'],['Mangareva','Pitcairn',1],['Rapa','Mangareva'],['Hiva Oa','Rapa Nui',1,1],['Pitcairn','Rapa Nui',0,1],['Rapa','Pitcairn',0,1,28],
['Tongatapu','Hokianga',0,1],['Tongatapu','Rangitāhua'],['Niue','Rangitāhua'],['Rarotonga','Rangitāhua',0,1],['Rangitāhua','Whakatāne'],['Hokianga','Whakatāne',1],['Whakatāne','Rēkohu',0,1],['Rangitāhua','Rēkohu',0,1],
['Rarotonga','Rēkohu',0,1],['Rurutu','Rēkohu',0,1],
];
let R=[];
for(const [a,b,dbl=0,sea=0,bend=0] of E){const A=ix(a),B=ix(b);
 const chord=Math.hypot(C[A][1]-C[B][1],C[A][2]-C[B][2]);const L=chord+bend*bend*8/3/chord;
 const len=Math.max(1,Math.min(6,Math.round((L-46)/46)));
 for(let k=0;k<=dbl;k++)R.push({a:A,b:B,len,color:-2,llamas:sea,bend,lane:dbl?(k?1:-1):0});}
// ocean passages stay grey, with a few of the shorter routes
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
const O=[['Kauaʻi','Hilo'],['Oʻahu','Ka Lae'],['Oʻahu','Kiritimati'],['Kauaʻi','Rakahanga'],['Maui','Raʻiatea'],['Kahoʻolawe','Tahiti'],['Hilo','Hiva Oa'],['Kona','Rangiroa'],['Kauaʻi','Savaiʻi'],['Hilo','Tahiti'],
['Tabuaeran','Raʻiatea'],['Kiritimati','Rarotonga'],['Tongareva','Aitutaki'],['Rakahanga','ʻUpolu'],['Pukapuka','Raʻiatea'],['Fakaofo','Niue'],['Funafuti','Manuʻa'],['ʻUvea','Tongatapu'],['Funafuti','Raʻiatea'],
['Savaiʻi','Aitutaki'],['ʻUpolu','Raʻiatea'],['Vavaʻu','Rarotonga'],['Tongatapu','Raʻiatea'],['Manuʻa','Hokianga'],['Niue','Whakatāne'],['Tongatapu','Rēkohu'],['Savaiʻi','Hokianga'],['Rarotonga','Whakatāne'],['Rarotonga','Tahiti'],
['Raʻiatea','Nuku Hiva'],['Raʻiatea','Mangareva'],['Bora Bora','Rapa'],['Huahine','Hao'],['Rurutu','Hao'],['Tahiti','Mangareva'],['Raʻivavae','Pitcairn'],['Rapa','Hiva Oa'],['Rangiroa','Pitcairn'],['Nuku Hiva','Pitcairn'],
['Hao','Rapa Nui'],['Tahiti','Rapa Nui'],['Hokianga','Raʻiatea'],['Rēkohu','Tahiti'],['Rapa','Rarotonga'],['Kiritimati','Nuku Hiva'],['Oʻahu','Hokianga'],['Hilo','Rapa Nui'],['Rapa Nui','Whakatāne']]
 .map(([a,b])=>({a:ix(a),b:ix(b),pts:Math.min(21,D[ix(a)][ix(b)])}));
// --- islands: soft, slightly uneven shapes around each stop, and a few drawn by hand
let seed=5;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,f1=n=>Math.round(n);
const closed=P=>{const n=P.length;let s='M'+P[0].map(f1).join(' ');for(let i=0;i<n;i++){const a=P[(i+n-1)%n],b=P[i],c=P[(i+1)%n],d=P[(i+2)%n];s+='C'+[b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6,c[0]-(d[0]-b[0])/6,c[1]-(d[1]-b[1])/6,c[0],c[1]].map(f1).join(' ')}return s+'Z'};
const blob=(x,y,r)=>{const t=rnd()*3,k=.72+rnd()*.2;return closed([...Array(9)].map((_,i)=>{const a=i/9*6.283,q=r*(1.05+rnd()*.35),u=Math.cos(a)*q,v=Math.sin(a)*q*k;return [x+u*Math.cos(t)-v*Math.sin(t),y+u*Math.sin(t)+v*Math.cos(t)]}))};
const HAND=[[[1152,196],[1190,190],[1240,212],[1282,250],[1272,286],[1232,316],[1200,372],[1170,372],[1140,322],[1108,286],[1126,240]],
 [[62,728],[92,728],[132,764],[150,800],[186,812],[212,836],[256,822],[298,822],[296,850],[258,872],[240,912],[196,942],[166,930],[176,896],[134,884],[132,862],[152,846],[138,812],[104,796]],
 [[158,948],[112,936],[60,985],[-20,1050],[-60,1130],[20,1130],[96,1050],[166,990]]];
const land=C.filter(c=>c[6]).map(c=>blob(c[1],c[2],c[6])).join('')+HAND.map(closed).join('');
const atolls=C.filter(c=>c[6]===0).map(c=>blob(c[1],c[2],27)).join('');
const data={W:1800,H:960,land,atolls,cities:C.map(([name,x,y,suyu,side,note])=>({name,x,y,suyu,side,note})),routes:R.map((r,id)=>({id,...r})),orders:O.map((o,id)=>({id,...o}))};
fs.writeFileSync(__dirname+'/../empires/polynesia/data.js','// Generated by dev/make_polynesia.cjs.\n(function(g){const D='+JSON.stringify(data).replace(/\},\{/g,'},\n{')+';\nif(typeof module!=="undefined")module.exports=D;else (g.QN_DATA=g.QN_DATA||{}).polynesia=D})(typeof self!=="undefined"?self:this);\n');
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
