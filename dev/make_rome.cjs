// Builds ../empires/rome/data.js. Run: node dev/make_rome.cjs
// Coastline: Natural Earth 1:50m land (public domain), simplified, in dev/rome_coast.txt. Same projection as px/py below.
const fs=require('fs');
const px=lon=>Math.round((lon+10.9)*34.5),py=lat=>Math.round((55.6-lat)*37);
// name, lon, lat, region, label side, note, nudge x, nudge y
const C=[
['Olisipo',-9.1,38.7,'West','n','Atlantic port of Lusitania, today Lisbon.'],
['Gades',-6.3,36.5,'West','s','Founded by Phoenicians, today Cádiz. It grew rich on trade and fish sauce.'],
['Toletum',-4,39.9,'West','n','Hill town above the Tagus, today Toledo.'],
['Carthago Nova',-1,37.6,'West','n','“New Carthage”, founded by Carthage near rich silver mines. Today Cartagena.',-14,-14],
['Tarraco',1.25,41.1,'West','s','Capital of the largest province in Hispania, today Tarragona. Augustus spent a winter here.'],
['Asturica',-6.05,42.5,'West','n','Centre of a gold-mining region in the northwest, today Astorga.'],
['Burdigala',-.6,44.8,'North','s','River port known for its wine even in Roman times, today Bordeaux.'],
['Massilia',5.4,43.3,'Heart','s','Founded by Greek settlers around 600 BCE, today Marseille.'],
['Lugdunum',4.8,45.8,'North','n','Chief city of Gaul and birthplace of the emperor Claudius, today Lyon.'],
['Lutetia',2.35,48.9,'North','n','Town of the Parisii on the Seine, today Paris.'],
['Londinium',-.1,51.5,'North','n','Founded soon after the invasion of 43 CE and burned in Boudica’s revolt. Today London.'],
['Eboracum',-1.1,54,'North','n','Legion fortress, today York. Constantine was proclaimed emperor here in 306.'],
['Colonia',6.95,50.9,'North','n','City on the Rhine frontier, today Cologne. Named for Agrippina the Younger, who was born here.'],
['Augusta',10.9,48.4,'North','n','Augusta Vindelicorum, capital of Raetia, today Augsburg.'],
['Mediolanum',9.2,45.5,'Heart','n','Crossroads of northern Italy, today Milan. Several late emperors ruled from here.'],
['Aquileia',13.4,45.8,'Heart','n','Port at the head of the Adriatic, where Baltic amber arrived by road.'],
['Roma',12.5,41.9,'Roma','n','Capital of the empire, with perhaps a million people at its height.'],
['Brundisium',17.9,40.6,'Heart','n','Harbour for Greece at the end of the Via Appia, today Brindisi.'],
['Syracusae',15.3,37.1,'Heart','s','Greek city in Sicily and home of Archimedes. Rome captured it in 212 BCE.'],
['Carnuntum',16.9,48.1,'North','n','Danube fortress near modern Vienna. Marcus Aurelius stayed here during his frontier wars.'],
['Sirmium',19.6,45,'Heart','n','City on the Sava, today Sremska Mitrovica in Serbia, and later an imperial residence.'],
['Tomis',28.6,44.2,'East','n','Black Sea town where the poet Ovid was exiled, today Constanța.'],
['Thessalonica',22.9,40.6,'Heart','n','Major stop on the Via Egnatia, the road across the Balkans.'],
['Athenae',23.7,38,'Heart','s','Famous for its schools. Hadrian finished its huge temple of Olympian Zeus.'],
['Byzantium',29,41,'East','n','Greek city on the Bosporus. Constantine rebuilt it as Constantinople in 330.'],
['Gortyna',24.9,35.1,'South','s','Capital of the joint province of Crete and Cyrene.'],
['Ephesus',27.3,37.9,'East','s','Great port of Asia, known for the Temple of Artemis.'],
['Ancyra',32.9,39.9,'East','n','Today Ankara. A temple here preserves Augustus’s own account of his deeds.'],
['Trapezus',39.7,41,'East','n','Black Sea port that supplied the eastern frontier, today Trabzon.'],
['Antiochia',36.2,36.2,'East','s','Antioch on the Orontes, one of the largest cities in the empire.',0,-6],
['Palmyra',38.3,34.6,'East','s','Desert caravan city. In the 270s its queen Zenobia defied Rome.',34,0],
['Hierosolyma',35.2,31.8,'East','s','Jerusalem. Its Second Temple was destroyed by Roman troops in 70 CE.',14,0],
['Alexandria',29.9,31.2,'South','s','Founded by Alexander the Great. Its grain ships fed Rome.'],
['Cyrene',21.9,32.8,'South','s','Greek colony in Libya, famous for silphium, a prized plant that later vanished.'],
['Leptis Magna',14.3,32.6,'South','s','Rich port in Libya and hometown of the emperor Septimius Severus.'],
['Carthago',10.3,36.9,'South','s','Destroyed by Rome in 146 BCE, then rebuilt as one of the largest cities in the west.'],
['Caesarea',2.2,36.6,'South','s','Royal city of King Juba II of Mauretania, today Cherchell in Algeria.'],
].map(([name,lo,la,suyu,side,note,dx=0,dy=0])=>[name,px(lo)+dx,py(la)+dy,suyu,side,note]);
const ix=n=>{let i=C.findIndex(c=>c[0]===n);if(i<0)i=C.findIndex(c=>c[0].startsWith(n));if(i<0)throw n;return i};
// from, to, double?, sea lane?, bend
const E=[
['Olisipo','Gades'],['Olisipo','Toletum'],['Olisipo','Asturica',0,0,-18],['Gades','Toletum'],['Gades','Carthago N'],['Toletum','Carthago N'],['Toletum','Asturica'],
['Toletum','Tarraco'],['Carthago N','Tarraco'],['Asturica','Burdigala',0,0,-14],['Tarraco','Burdigala'],['Tarraco','Massilia',1],
['Burdigala','Lugdunum'],['Burdigala','Lutetia'],['Massilia','Lugdunum',1],['Lugdunum','Lutetia',1],['Lugdunum','Mediolanum'],['Lugdunum','Colonia'],
['Lutetia','Colonia'],['Lutetia','Londinium',0,1],['Asturica','Londinium',0,1,-55],['Londinium','Eboracum',1],['Londinium','Colonia',0,1],['Eboracum','Colonia',0,1,-20],
['Colonia','Augusta',1],['Colonia','Carnuntum',0,0,-42],['Augusta','Mediolanum'],['Augusta','Aquileia'],['Augusta','Carnuntum'],['Lugdunum','Augusta'],
['Mediolanum','Massilia'],['Mediolanum','Aquileia'],['Mediolanum','Roma',1],['Massilia','Roma',0,1,18],['Roma','Aquileia'],['Roma','Brundisium',1],['Roma','Syracusae'],
['Roma','Carthago',0,1],['Aquileia','Carnuntum'],['Aquileia','Sirmium',1],['Carnuntum','Sirmium'],['Carnuntum','Tomis',0,0,-34],
['Sirmium','Brundisium',0,1],['Sirmium','Thessalonica',1],['Sirmium','Tomis'],['Thessalonica','Byzantium',1],['Tomis','Byzantium'],
['Brundisium','Thessalonica',0,1],['Brundisium','Athenae',0,1,8],['Brundisium','Syracusae'],['Syracusae','Carthago',0,1],['Syracusae','Athenae',0,1,-4],['Syracusae','Leptis',0,1],
['Syracusae','Gortyna',0,1,24],['Thessalonica','Athenae',1],['Athenae','Ephesus',0,1],['Athenae','Gortyna',0,1],['Gortyna','Cyrene',0,1],['Gortyna','Alexandria',0,1],
['Byzantium','Ephesus'],['Byzantium','Ancyra'],['Byzantium','Trapezus',0,1,-34],['Ephesus','Ancyra'],['Ephesus','Antiochia',0,0,-8],['Ancyra','Trapezus'],
['Ancyra','Antiochia',1],['Trapezus','Antiochia'],['Antiochia','Palmyra'],['Antiochia','Hierosolyma'],['Palmyra','Hierosolyma'],['Hierosolyma','Alexandria',1],
['Antiochia','Alexandria',0,1,10],['Alexandria','Cyrene',1],['Cyrene','Leptis'],['Leptis','Carthago'],['Carthago','Caesarea'],['Caesarea','Carthago N',0,1],
['Caesarea','Tarraco',0,1],['Carthago','Massilia',0,1,-14],
];
let R=[];
for(const [a,b,dbl=0,sea=0,bend=0] of E){const A=ix(a),B=ix(b);
 const chord=Math.hypot(C[A][1]-C[B][1],C[A][2]-C[B][2]);const L=chord+bend*bend*8/3/chord;
 const len=Math.max(1,Math.min(6,Math.round((L-46)/46)));
 for(let k=0;k<=dbl;k++)R.push({a:A,b:B,len,color:-2,llamas:sea,bend,lane:dbl?(k?1:-1):0});}
// sea lanes stay grey, with a few of the land roads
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
const O=[['Olisipo','Roma'],['Gades','Massilia'],['Toletum','Lugdunum'],['Asturica','Lutetia'],['Carthago Nova','Carthago'],['Tarraco','Roma'],['Gades','Lutetia'],['Olisipo','Caesarea'],['Toletum','Mediolanum'],
['Londinium','Roma'],['Eboracum','Massilia'],['Londinium','Augusta'],['Burdigala','Colonia'],['Lutetia','Aquileia'],['Colonia','Roma'],['Lugdunum','Brundisium'],['Eboracum','Aquileia'],['Burdigala','Mediolanum'],
['Augusta','Sirmium'],['Carnuntum','Roma'],['Carnuntum','Byzantium'],['Mediolanum','Syracusae'],['Aquileia','Thessalonica'],['Massilia','Carthago'],['Massilia','Athenae'],['Colonia','Tomis'],
['Roma','Athenae'],['Roma','Ephesus'],['Roma','Alexandria'],['Roma','Leptis'],['Sirmium','Ephesus'],['Brundisium','Byzantium'],['Tomis','Antiochia'],['Thessalonica','Ancyra'],['Athenae','Alexandria'],
['Syracusae','Cyrene'],['Byzantium','Antiochia'],['Ephesus','Palmyra'],['Trapezus','Hierosolyma'],['Gortyna','Hierosolyma'],['Carthago','Gortyna'],['Leptis','Alexandria'],['Caesarea','Syracusae'],
['Athenae','Trapezus'],['Gades','Carthago'],['Londinium','Carthago'],['Carthago','Antiochia'],['Eboracum','Hierosolyma']]
 .map(([a,b])=>({a:ix(a),b:ix(b),pts:Math.min(21,D[ix(a)][ix(b)])}));
const data={W:1800,H:960,land:fs.readFileSync(__dirname+'/rome_coast.txt','utf8'),cities:C.map(([name,x,y,suyu,side,note])=>({name,x,y,suyu,side,note})),routes:R.map((r,id)=>({id,...r})),orders:O.map((o,id)=>({id,...o}))};
fs.writeFileSync(__dirname+'/../empires/rome/data.js','// Generated by dev/make_rome.cjs. Coastline from Natural Earth (public domain).\n(function(g){const D='+JSON.stringify(data).replace(/\},\{/g,'},\n{')+';\nif(typeof module!=="undefined")module.exports=D;else (g.QN_DATA=g.QN_DATA||{}).rome=D})(typeof self!=="undefined"?self:this);\n');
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
const h={};R.forEach(r=>h[r.len]=(h[r.len]||0)+1);console.log('cities',n,'routes',R.length,'total',R.reduce((s,r)=>s+r.len,0),'lens',JSON.stringify(h),'colours',tot.join(' '),'grey',R.filter(r=>r.color<0).length,'sea',R.filter(r=>r.llamas).length);
console.log('orders',O.map(o=>o.pts).sort((a,b)=>a-b).join(' '));
const deg=C.map((c,i)=>[c[0],new Set(R.filter(r=>r.a===i||r.b===i).map(r=>r.a===i?r.b:r.a)).size]).filter(x=>x[1]<3);console.log('few roads',JSON.stringify(deg));
