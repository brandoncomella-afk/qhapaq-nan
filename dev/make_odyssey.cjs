// Builds ../empires/odyssey/data.js. Run: node dev/make_odyssey.cjs
// Coastline: Natural Earth 1:50m land (public domain), simplified, in dev/odyssey_coast.txt. 
const fs=require('fs');
// Coast: x=(lon-8.2)*64.5, y=(42.4-lat)*80. Stops are placed by hand near their traditional or real sites.
// name, x, y, region, label side, note
// Greece is crowded and the southern sea is empty, so the board stretches one and squeezes the other. Coast and stops share this.
const WX=x=>Math.round(x<780?x*.9:x<1200?702+(x-780)*1.3:1248+(x-1200)*.92),WY=y=>Math.round(y<0?y:y<620?y*1.2:744+(y-620)*.635);
const warp=d=>d.replace(/(-?\d+) (-?\d+)/g,(_,x,y)=>WX(+x)+' '+WY(+y));
const C=[
['Telepylos',84,104,'Monsters','s','Harbour of the Laestrygonian giants, who smashed eleven of Odysseus’s twelve ships.'],
['Aeaea',300,92,'Monsters','n','Circe’s island, where she turned his men into pigs. They stayed a year.'],
['Hades',402,112,'Monsters','n','At the edge of the land of the dead, Odysseus spoke with the prophet Tiresias.'],
['Sirens',385,222,'Monsters','n','His crew plugged their ears with wax. Odysseus listened, tied to the mast.'],
['Aeolia',385,322,'Monsters','n','Floating island of Aeolus, who gave Odysseus the winds tied up in a bag.'],
['Scylla',500,336,'Monsters','n','A six-headed monster faces the whirlpool Charybdis. Odysseus lost six men here.'],
['Cyclopes',452,424,'Monsters','s','Odysseus escaped the cave of Polyphemus by clinging under a ram.'],
['Thrinacia',296,392,'Monsters','s','Island of the Sun’s cattle. The crew ate them, and Zeus destroyed the ship.'],
['Ogygia',392,532,'Monsters','s','Calypso kept Odysseus on her island for seven years.'],
['Lotus Eaters',174,690,'Monsters','s','Men who tasted the lotus forgot about going home.'],
['Temesa',516,250,'Coast','n','Athena, in disguise, claims to be sailing here to trade iron for bronze.'],
['Alybas',570,152,'Coast','n','Odysseus pretends to come from here when he meets his father. Nobody is sure where it was.'],
['Scheria',745,214,'Coast','n','Home of the Phaeacians. Princess Nausicaa found him here, and they sailed him home.'],
['Dodona',845,196,'Coast','n','Oracle of Zeus, where answers were heard in the leaves of a sacred oak.'],
['Ithaca',806,312,'Ithaca','n','Odysseus’s home, where Penelope and Telemachus wait and the suitors feast.'],
['Zacynthus',790,402,'Coast','s','Wooded island in Odysseus’s kingdom. Twenty of the suitors came from here.'],
['Pylos',868,452,'Kings','s','Telemachus’s first stop, at the palace of old King Nestor.'],
['Sparta',950,428,'Kings','s','Home of Menelaus and Helen, who tell Telemachus what they know.'],
['Malea',990,510,'Kings','s','A storm off this cape blew Odysseus away from the world he knew.'],
['Mycenae',958,350,'Kings','n','Agamemnon’s home. He was murdered on his return from Troy.'],
['Athens',1040,335,'Kings','n','Orestes came back from here to avenge his father.'],
['Delphi',905,274,'Kings','n','Pytho in the poem, where Agamemnon asked Apollo’s oracle about the war.'],
['Iolcus',985,240,'Kings','n','Home of King Pelias and the port of Jason’s ship, the Argo.'],
['Olympus',918,130,'Kings','n','Home of the gods, where Athena asks Zeus to let Odysseus go home.'],
['Thrace',1022,74,'War','n','Home of Ares, the god of war.'],
['Ismarus',1120,110,'War','n','City of the Cicones, raided just after Troy. Their wine later saved him from the Cyclops.'],
['Lemnos',1085,208,'War','n','Island of Hephaestus, the smith of the gods.'],
['Troy',1192,185,'War','n','The ten-year war ended here with the wooden horse, which was Odysseus’s plan.'],
['Lesbos',1172,272,'War','s','Nestor and Menelaus stopped here to choose their route home.'],
['Chios',1152,350,'War','s','The Greeks argued about which side of this island to pass. Later tradition calls it Homer’s home.'],
['Delos',1085,425,'War','s','Odysseus compares Nausicaa to a young palm tree he once saw here.'],
['Cydonia',1000,592,'Egypt','s','Western Crete, land of the Cydonians.'],
['Knossos',1115,590,'Egypt','s','City of King Minos. Odysseus claims to be from here in his false stories.'],
['Libya',877,778,'Egypt','s','Menelaus says lambs here grow horns soon after birth.'],
['Erembi',522,885,'Egypt','n','A people Menelaus visited. No one knows where they lived.'],
['Pharos',1400,886,'Egypt','n','Island where Menelaus held on to Proteus, the shape-changing Old Man of the Sea.'],
['Aegyptus',1532,872,'Egypt','n','Homer’s name for the Nile, where Menelaus gathered great wealth.'],
['Sidon',1740,705,'Egypt','n','Phoenician city whose king gave Menelaus a silver bowl.'],
['Paphos',1560,612,'Egypt','s','Aphrodite’s sanctuary on Cyprus.'],
['Solymi',1440,430,'War','n','From the mountains here Poseidon spotted Odysseus’s raft and raised a storm.'],
].map(([name,x,y,suyu,side,note])=>[name,WX(x),WY(y),suyu,side,note]);
const ix=n=>{let i=C.findIndex(c=>c[0]===n);if(i<0)i=C.findIndex(c=>c[0].startsWith(n));if(i<0)throw n;return i};
// from, to, double?, hard crossing (desert, pass or water)?, bend
const E=[
['Troy','Ismarus'],['Troy','Lemnos',1],['Troy','Lesbos',1],['Troy','Solymi'],['Ismarus','Lemnos'],['Ismarus','Thrace'],['Thrace','Olympus'],['Olympus','Iolcus'],['Olympus','Dodona'],['Iolcus','Lemnos'],['Iolcus','Delphi'],['Iolcus','Athens'],
['Lesbos','Chios'],['Lesbos','Iolcus'],['Chios','Athens'],['Chios','Delos'],['Chios','Solymi'],['Athens','Delos'],['Athens','Mycenae',1],['Mycenae','Delphi'],['Mycenae','Sparta'],['Sparta','Pylos',1],['Sparta','Malea'],['Pylos','Malea'],
['Pylos','Zacynthus'],['Zacynthus','Ithaca',1],['Ithaca','Mycenae'],['Ithaca','Delphi'],['Ithaca','Dodona'],['Ithaca','Scheria',1],['Dodona','Scheria'],['Dodona','Delphi'],
['Delos','Malea'],['Delos','Knossos'],['Malea','Cydonia'],['Cydonia','Knossos'],['Knossos','Solymi'],['Knossos','Paphos'],['Knossos','Pharos',1],['Knossos','Libya'],['Malea','Libya',0,1,10],['Libya','Pharos'],['Libya','Erembi'],
['Lotus','Erembi'],['Lotus','Ogygia',0,1],['Lotus','Thrinacia',0,1],['Ogygia','Erembi'],['Ogygia','Cyclopes',0,1],['Ogygia','Thrinacia',0,1],['Ogygia','Scheria',0,1,12],['Ogygia','Zacynthus',0,1],['Pylos','Libya'],
['Scylla','Cyclopes',1],['Scylla','Aeolia',0,1],['Scylla','Sirens',0,1],['Scylla','Temesa'],['Temesa','Sirens'],['Temesa','Alybas'],['Temesa','Scheria',0,0,12],['Alybas','Scheria',1],['Alybas','Hades'],['Hades','Aeaea',0,1],['Hades','Sirens'],['Aeaea','Sirens'],
['Aeaea','Telepylos',1],['Aeolia','Telepylos',0,1],['Aeolia','Sirens'],['Aeolia','Thrinacia'],['Aeolia','Cyclopes'],['Thrinacia','Cyclopes'],['Telepylos','Thrinacia',0,1,16],
['Solymi','Paphos'],['Paphos','Sidon',1],['Paphos','Pharos'],['Paphos','Aegyptus'],['Sidon','Aegyptus'],['Pharos','Aegyptus',1],
];
let R=[];
for(const [a,b,dbl=0,sea=0,bend=0] of E){const A=ix(a),B=ix(b);
 const chord=Math.hypot(C[A][1]-C[B][1],C[A][2]-C[B][2]);const L=chord+bend*bend*8/3/chord;
 const len=Math.max(1,Math.min(6,Math.round((L-46)/(L<200?42:56))));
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
const O=[['Troy','Ithaca'],['Troy','Dodona'],['Ismarus','Malea'],['Malea','Lotus'],['Lotus','Scylla'],['Cyclopes','Telepylos'],['Aeolia','Ithaca'],['Telepylos','Alybas'],['Aeaea','Ogygia'],['Sirens','Zacynthus'],['Thrinacia','Scheria'],['Ogygia','Ithaca'],['Scheria','Pylos'],
['Ithaca','Malea'],['Ithaca','Chios'],['Pylos','Troy'],['Sparta','Troy'],['Sparta','Pharos'],['Mycenae','Lesbos'],['Sparta','Olympus'],['Athens','Knossos'],['Delphi','Chios'],['Dodona','Troy'],['Iolcus','Delos'],['Olympus','Ogygia'],['Olympus','Scheria'],
['Thrace','Paphos'],['Lemnos','Cydonia'],['Solymi','Scheria'],['Solymi','Aegyptus'],['Chios','Sidon'],['Delos','Paphos'],['Athens','Libya'],['Libya','Sidon'],['Erembi','Pharos'],['Lesbos','Zacynthus'],['Cydonia','Aegyptus'],
['Temesa','Ithaca'],['Alybas','Aeolia'],['Temesa','Delphi'],['Hades','Ithaca'],['Hades','Dodona'],['Lotus','Pylos'],['Alybas','Athens'],['Cyclopes','Zacynthus'],['Troy','Telepylos'],['Troy','Aeaea'],['Sidon','Ithaca']]
 .map(([a,b])=>({a:ix(a),b:ix(b),pts:Math.min(21,D[ix(a)][ix(b)])}));
const data={W:1800,H:960,land:warp(fs.readFileSync(__dirname+'/odyssey_coast.txt','utf8')),cities:C.map(([name,x,y,suyu,side,note])=>({name,x,y,suyu,side,note})),routes:R.map((r,id)=>({id,...r})),orders:O.map((o,id)=>({id,...o}))};
fs.writeFileSync(__dirname+'/../empires/odyssey/data.js','// Generated by dev/make_odyssey.cjs. Coastline from Natural Earth (public domain).\n(function(g){const D='+JSON.stringify(data).replace(/\},\{/g,'},\n{')+';\nif(typeof module!=="undefined")module.exports=D;else (g.QN_DATA=g.QN_DATA||{}).odyssey=D})(typeof self!=="undefined"?self:this);\n');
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
