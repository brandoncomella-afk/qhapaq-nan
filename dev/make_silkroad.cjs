// Builds ../empires/silkroad/data.js. Run: node dev/make_silkroad.cjs
// Coastline: Natural Earth 1:50m land (public domain), simplified, in dev/silkroad_coast.txt. Same projection as px/py below.
const fs=require('fs');
const px=lon=>Math.round((lon-27)*19.2),py=lat=>Math.round((49-lat)*22);
// name, lon, lat, region, label side, note, nudge x, nudge y
const C=[
['Constantinople',29,41,'West','s','Byzantine capital. It had made its own silk since the 550s, when monks were said to have smuggled in silkworm eggs.',18,0],
['Trebizond',39.7,41,'West','n','Byzantine port on the Black Sea, today Trabzon.'],
['Antioch',36.2,36.2,'West','s','Old city near the Mediterranean end of the caravan roads.',-4,-8],
['Damascus',36.3,33.5,'West','s','Capital of the Umayyad caliphs until the Abbasids overthrew them in 750.',0,12],
['Fustat',31.25,30,'West','s','First Muslim capital of Egypt, now part of Cairo.'],
['Medina',39.6,24.5,'Road','s','First capital of the caliphs, on the caravan roads of Arabia.'],
['Aden',45,12.8,'Seas','s','Harbour between the Red Sea and the Indian Ocean.'],
['Mosul',43.1,36.3,'Road','n','City on the upper Tigris. The word “muslin” comes from its name.'],
['Kufa',44.4,32,'Road','s','Early base of the Abbasid caliphs. Baghdad was not founded until 762.',-4,6],
['Basra',47.8,30.5,'Seas','s','Founded in the 630s as an army camp, it grew into a great port for the Gulf trade.',2,6],
['Rayy',51.4,35.6,'Road','n','City beside modern Tehran, on the main road across northern Iran.'],
['Siraf',52.3,27.7,'Seas','s','Gulf port in Iran whose sailors traded with India and, in time, China.'],
['Nishapur',58.8,36.2,'Road','s','Chief city on the road through Khurasan, in northeast Iran.',-18,10],
['Merv',62.2,37.7,'Road','s','Oasis city. The Abbasid revolt began near here in 747.',-10,4],
['Bukhara',64.4,39.8,'Road','n','Sogdian oasis city, by now under Arab rule.',-34,-24],
['Samarkand',67,39.65,'Samarkand','n','Chief city of the Sogdians, whose traders ran much of the Silk Road. Arab rulers had held it since 712.',18,0],
['Balkh',66.9,36.75,'Road','s','Ancient city with a famous Buddhist monastery, visited by the monk Xuanzang about 630.',-2,20],
['Kabul',69.2,34.5,'Road','s','Ruled by Turkic kings who held off the Arab armies for generations.',22,26],
['Talas',71.2,42.5,'Road','n','Arab and Tang armies fought near here in 751, and the Tang side lost.'],
['Kashgar',76,39.5,'Road','n','Oasis where the desert roads meet the mountain passes. Tang troops were stationed here.'],
['Khotan',79.9,37.1,'Road','s','Buddhist oasis kingdom famous for the jade in its rivers.'],
['Kucha',82.9,41.7,'Road','n','Headquarters of the Tang army in the far west, admired at court for its music.'],
['Gaochang',89.5,42.85,'Road','n','Oasis city in the Turfan basin, known for its grapes.'],
['Dunhuang',94.7,40.1,'Tang','n','Gateway to the desert. Monks and donors filled the caves nearby with Buddhist paintings.'],
['Liangzhou',102.6,37.9,'Tang','n','Garrison city in the Gansu corridor, home to many Sogdian merchants.'],
['Chang’an',108.9,34.3,'Tang','n','Tang capital, today Xi’an, and one of the largest cities in the world. Foreign traders gathered at its West Market.'],
['Luoyang',112.5,34.6,'Tang','n','Eastern capital of the Tang.',24,-4],
['Yangzhou',119.4,32.4,'Tang','s','Where the Grand Canal meets the Yangzi. Persian and Arab merchants lived here.',-24,0],
['Chengdu',104.1,30.65,'Tang','s','Rich city of Sichuan, known for its silk brocade.'],
['Guangzhou',113.3,23.1,'Tang','s','Main Tang port for ships from Southeast Asia, India and Persia.'],
['Jiaozhou',105.8,21,'Tang','n','Port near modern Hanoi, ruled by the Tang.'],
['Champa',108.3,15.8,'Seas','s','Kingdoms of the Cham people on the coast of central Vietnam.'],
['Kedah',100.4,5.7,'Seas','n','Port on the Malay Peninsula where ships waited for the wind to change.',-10,-56],
['Sri Ksetra',95.2,18.8,'Road','n','Great walled city of the Pyu people, in what is now Myanmar.'],
['Lhasa',91.1,29.65,'Road','n','Capital of the Tibetan Empire, whose army briefly captured Chang’an in 763.'],
['Multan',71.5,30.2,'India','s','City on the Indus plain, taken by an Arab army about 713.',0,16],
['Daybul',67.5,24.7,'India','s','Port near the mouth of the Indus, taken by an Arab army about 711.'],
['Kannauj',79.9,27,'India','n','Capital of King Harsha a century earlier, when Xuanzang came to visit.'],
['Nalanda',85.4,25.1,'India','n','Buddhist monastery and centre of learning. Xuanzang studied here in the 630s.'],
['Tamralipti',87.9,22.3,'India','s','Bengal port used by Chinese monks travelling by sea.',10,10],
['Bharuch',73,21.7,'India','s','Old port of western India, trading with Arabia and Persia.'],
['Malabar',75.5,11,'Seas','s','Coast in southwest India where most of the pepper trade began.'],
['Kanchipuram',79.7,12.8,'Seas','n','Capital of the Pallava kings, near their port at Mamallapuram.'],
['Anuradhapura',80.4,8.35,'Seas','s','Capital of Sri Lanka’s kings for about a thousand years, with huge Buddhist stupas.',6,2],
].map(([name,lo,la,suyu,side,note,dx=0,dy=0])=>[name,px(lo)+dx,py(la)+dy,suyu,side,note]);
const ix=n=>{let i=C.findIndex(c=>c[0]===n);if(i<0)i=C.findIndex(c=>c[0].startsWith(n));if(i<0)throw n;return i};
// from, to, double?, hard crossing (desert, pass or water)?, bend
const E=[
['Constantinople','Trebizond'],['Constantinople','Antioch',1],['Constantinople','Fustat',0,1],['Trebizond','Antioch'],['Trebizond','Mosul'],['Antioch','Mosul',1],['Antioch','Damascus'],['Damascus','Fustat',1],['Damascus','Kufa',1],['Damascus','Medina'],['Fustat','Medina'],
['Medina','Kufa'],['Medina','Aden'],['Medina','Basra',0,1],['Mosul','Kufa'],['Mosul','Rayy'],['Kufa','Basra'],['Kufa','Rayy'],['Basra','Rayy'],['Basra','Siraf',1],['Rayy','Siraf'],['Rayy','Nishapur',1],['Nishapur','Siraf'],['Nishapur','Merv',1],
['Merv','Bukhara'],['Merv','Balkh'],['Bukhara','Samarkand',1],['Samarkand','Balkh'],['Samarkand','Talas'],['Samarkand','Kashgar',1,1],['Balkh','Kabul'],['Nishapur','Kabul',0,0,14],['Kabul','Multan'],['Kabul','Khotan',0,1],['Nishapur','Daybul',0,1],
['Talas','Kashgar',0,1],['Talas','Kucha',0,0,-10],['Kashgar','Kucha'],['Kashgar','Khotan'],['Khotan','Kucha',0,1],['Kucha','Gaochang'],['Gaochang','Dunhuang',1],['Khotan','Dunhuang',0,1],['Khotan','Lhasa',0,1],
['Dunhuang','Liangzhou',1],['Dunhuang','Lhasa',0,1],['Liangzhou','Chang’an',1],['Chang’an','Luoyang',1],['Liangzhou','Chengdu'],['Chang’an','Chengdu'],['Luoyang','Yangzhou'],['Luoyang','Guangzhou'],['Yangzhou','Guangzhou'],['Chengdu','Guangzhou'],['Chengdu','Jiaozhou'],['Chengdu','Lhasa',0,1],
['Guangzhou','Jiaozhou'],['Guangzhou','Champa',0,1],['Jiaozhou','Champa'],['Jiaozhou','Sri Ksetra'],['Champa','Kedah',0,1],['Sri Ksetra','Kedah'],['Sri Ksetra','Tamralipti'],['Sri Ksetra','Lhasa'],['Lhasa','Nalanda',0,1],
['Kedah','Anuradhapura',1,1],['Kedah','Tamralipti',0,1,-16],['Anuradhapura','Kanchipuram'],['Anuradhapura','Malabar'],['Malabar','Kanchipuram'],['Malabar','Bharuch'],['Kanchipuram','Bharuch'],['Kanchipuram','Tamralipti'],
['Malabar','Aden',0,1],['Aden','Siraf',0,1],['Siraf','Daybul',0,1],['Daybul','Multan'],['Daybul','Bharuch'],['Daybul','Kannauj'],['Multan','Kannauj'],['Kannauj','Bharuch'],['Kannauj','Nalanda',1],['Nalanda','Tamralipti'],['Bharuch','Tamralipti'],['Multan','Khotan',0,1],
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
const O=[['Constantinople','Samarkand'],['Constantinople','Basra'],['Trebizond','Damascus'],['Trebizond','Nishapur'],['Antioch','Rayy'],['Damascus','Siraf'],['Fustat','Aden'],['Fustat','Mosul'],['Medina','Rayy'],['Medina','Bharuch'],['Aden','Kanchipuram'],['Aden','Damascus'],
['Mosul','Merv'],['Kufa','Nishapur'],['Basra','Bukhara'],['Basra','Daybul'],['Siraf','Malabar'],['Rayy','Samarkand'],['Rayy','Kabul'],['Merv','Kashgar'],['Merv','Multan'],['Bukhara','Kucha'],['Samarkand','Dunhuang'],['Samarkand','Nalanda'],['Balkh','Khotan'],
['Talas','Gaochang'],['Kashgar','Chang’an'],['Khotan','Chengdu'],['Kucha','Liangzhou'],['Dunhuang','Luoyang'],['Liangzhou','Guangzhou'],['Chang’an','Lhasa'],['Chang’an','Champa'],['Chang’an','Nalanda'],['Luoyang','Jiaozhou'],['Yangzhou','Champa'],['Yangzhou','Chengdu'],
['Guangzhou','Kedah'],['Jiaozhou','Tamralipti'],['Sri Ksetra','Kanchipuram'],['Lhasa','Kannauj'],['Kabul','Bharuch'],['Kannauj','Anuradhapura'],['Multan','Tamralipti'],['Daybul','Anuradhapura'],['Siraf','Guangzhou'],['Constantinople','Chang’an'],['Fustat','Malabar']]
 .map(([a,b])=>({a:ix(a),b:ix(b),pts:Math.min(21,D[ix(a)][ix(b)]+1)}));
const data={W:1800,H:960,land:fs.readFileSync(__dirname+'/silkroad_coast.txt','utf8'),cities:C.map(([name,x,y,suyu,side,note])=>({name,x,y,suyu,side,note})),routes:R.map((r,id)=>({id,...r})),orders:O.map((o,id)=>({id,...o}))};
fs.writeFileSync(__dirname+'/../empires/silkroad/data.js','// Generated by dev/make_silkroad.cjs. Coastline from Natural Earth (public domain).\n(function(g){const D='+JSON.stringify(data).replace(/\},\{/g,'},\n{')+';\nif(typeof module!=="undefined")module.exports=D;else (g.QN_DATA=g.QN_DATA||{}).silkroad=D})(typeof self!=="undefined"?self:this);\n');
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
