// Builds ../empires/inca/data.js: lengths from distance, balanced goods colours, order values. Run: node dev/make_inca.cjs
const fs=require('fs');
// name, x (north→south), y (west is down), suyu, label side, note
const C=[
['Quito',90,420,'Chinchay','n','Northern capital of the empire in its last decades and a base for Huayna Capac and Atahualpa.'],
['Tumpis',185,655,'Chinchay','s','Coastal town known today as Tumbes. Francisco Pizarro’s expedition reached it in 1528.'],
['Tumipampa',245,480,'Chinchay','n','A royal city built under Tupac Inca and Huayna Capac, beneath modern Cuenca in Ecuador.'],
['Chachapoya',385,235,'Chinchay','n','Cloud-forest land of the Chachapoya, who built the walled settlement of Kuelap long before the Inca arrived.'],
['Cajamarca',420,455,'Chinchay','n','Highland centre where Pizarro’s men captured Atahualpa in November 1532.'],
['Chan Chan',400,668,'Chinchay','s','Adobe capital of the Chimú kingdom, which the Inca conquered around 1470.'],
['Chavín',545,555,'Chinchay','s','Temple of Chavín de Huántar, already about two thousand years old in Inca times.'],
['Huánuco Pampa',565,340,'Chinchay','n','A planned administrative city with hundreds of round and square storehouses on the hill above it.'],
['Pachacamac',655,675,'Chinchay','s','Seaside oracle visited by pilgrims from across the Andes for centuries before and during Inca rule.'],
['Hatun Xauxa',715,480,'Chinchay','n','Storehouse city in the Mantaro valley. Its warehouses were still being used after the conquest.'],
['Tambo Colorado',785,665,'Chinchay','s','Adobe way station on the coast road. Red, yellow and white paint still shows on its walls.'],
['Vilcaswaman',845,475,'Chinchay','n','Provincial capital with a stepped ushnu platform where the ruler could preside over ceremonies.'],
['Vilcabamba',800,215,'Anti','n','Forest refuge of the last independent Inca rulers, held until 1572.'],
['Machu Picchu',905,305,'Anti','n','Mountain estate usually linked to the ruler Pachacuti, built in the 1400s.'],
['Nazca',890,712,'Kunti','s','Desert region of the giant ground drawings, made by the Nazca people long before the Inca.'],
['Cusco',985,435,'Cusco','n','The Inca capital, where the roads to the four quarters of Tawantinsuyu met.'],
['Paucartambo',1050,265,'Anti','n','Gateway from the highlands down to the eastern forests, which supplied coca and feathers.'],
['Chala',1015,685,'Kunti','s','Fishing coast tied to Cusco by road. Runners are said to have brought fresh fish to the capital.'],
['Coropuna',1105,560,'Kunti','s','Snow-capped volcano honoured as one of the great shrines of the southwest.'],
['Hatun Qolla',1145,395,'Qulla','n','Capital of the Qolla people, near Lake Titicaca, before the Inca took the region.'],
['Copacabana',1215,255,'Qulla','n','Lakeshore stop for pilgrims crossing to the Island of the Sun in Lake Titicaca.'],
['Tiwanaku',1275,385,'Qulla','s','Monumental city that flourished centuries before the Inca, who admired its ruins.'],
['Arica',1235,640,'Qulla','s','Oasis port at the edge of the Atacama Desert.'],
['Inkallaqta',1355,205,'Qulla','n','Fortified centre near Cochabamba with one of the largest roofed halls the Inca built.'],
['Samaipata',1490,115,'Qulla','n','Carved ceremonial rock at the eastern edge of the empire.'],
['Paria',1395,370,'Qulla','n','Road hub and storage centre on the high plain, near modern Oruro.'],
['Porco',1510,290,'Qulla','n','Silver mines worked by the Inca, near Potosí.'],
['Atacama',1425,545,'Qulla','s','Oasis settlements around San Pedro, in one of the driest deserts on Earth.'],
['Tilcara',1620,325,'Qulla','n','Hilltop pukara in the Humahuaca gorge of northwest Argentina.'],
['Shinkal',1670,455,'Qulla','n','Inca administrative centre in Catamarca, Argentina, with a large central plaza.'],
['Copiapó',1555,620,'Qulla','s','Green valley where Inca metalworkers ran copper furnaces.'],
['Mapocho',1735,600,'Qulla','s','Southern settlement in the valley of present-day Santiago, Chile.'],
];
const ix=n=>{const i=C.findIndex(c=>c[0].startsWith(n));if(i<0)throw n;return i};
// from, to, double?, llamas needed (rope bridge), bend
const E=[
['Quito','Tumpis',0,0,-30],['Quito','Tumipampa',1],['Quito','Chachapoya',0,0,-60],['Tumpis','Tumipampa'],['Tumpis','Chan Chan'],
['Tumipampa','Cajamarca',1],['Tumipampa','Chachapoya'],['Chachapoya','Cajamarca'],['Chachapoya','Huánuco'],['Cajamarca','Chan Chan'],
['Cajamarca','Huánuco',1],['Cajamarca','Chavín'],['Chan Chan','Chavín'],['Chan Chan','Pachacamac',0,0,55],['Chavín','Huánuco',0,1],['Chavín','Pachacamac'],
['Chavín','Hatun X'],['Huánuco','Hatun X',1],['Huánuco','Vilcabamba',0,0,-25],['Pachacamac','Hatun X',1],['Pachacamac','Tambo'],['Hatun X','Vilcas',1],
['Hatun X','Vilcabamba',0,1],['Vilcas','Tambo'],['Vilcas','Cusco',1,1],['Vilcas','Machu',0,1],['Vilcabamba','Machu'],['Machu','Cusco'],['Machu','Paucar'],
['Tambo','Nazca'],['Vilcas','Nazca'],['Nazca','Chala'],['Cusco','Paucar'],['Cusco','Chala'],['Cusco','Coropuna'],['Cusco','Hatun Q',1],
['Paucar','Copacabana'],['Paucar','Hatun Q'],['Chala','Coropuna'],['Chala','Arica',0,0,40],['Coropuna','Hatun Q'],['Coropuna','Arica'],['Hatun Q','Copacabana'],
['Hatun Q','Tiwanaku'],['Copacabana','Tiwanaku'],['Copacabana','Inkallaqta'],['Tiwanaku','Paria',1],['Tiwanaku','Arica'],['Inkallaqta','Paria'],
['Inkallaqta','Samaipata'],['Samaipata','Porco'],['Samaipata','Tilcara',0,0,-45],['Paria','Porco'],['Paria','Atacama'],['Arica','Atacama'],['Arica','Copiapó',0,0,75],
['Porco','Tilcara'],['Porco','Atacama',0,1],['Tilcara','Atacama'],['Tilcara','Shinkal'],['Atacama','Copiapó'],['Atacama','Shinkal'],['Shinkal','Copiapó'],
['Shinkal','Mapocho',0,1],['Copiapó','Mapocho'],['Inkallaqta','Porco'],
];
let R=[];
for(const [a,b,dbl=0,br=0,bend=0] of E){const A=ix(a),B=ix(b);
 const chord=Math.hypot(C[A][1]-C[B][1],C[A][2]-C[B][2]);const L=chord+bend*bend*8/3/chord*.4;
 const len=Math.max(1,Math.min(6,Math.round((L-50)/42)));
 for(let k=0;k<=dbl;k++)R.push({a:A,b:B,len,color:-2,llamas:br,bend,lane:dbl?(k?1:-1):0});}
// Road lengths are settled above. Now stretch the board north-south of the coast so the roads have room.
for(const c of C)c[2]=Math.round(70+(c[2]-115)*1.34);
// bridges stay grey; roughly a quarter of the rest are grey too
R.forEach((r,i)=>{if(r.llamas||(!r.lane&&(i*7)%5===0)||(r.lane&&r.len===1))r.color=-1});
const tot=Array(8).fill(0),cnt={};
const order=R.map((r,i)=>i).filter(i=>R[i].color===-2).sort((x,y)=>R[y].len-R[x].len||x-y);
for(const i of order){const r=R[i];let best=null;
 for(let c=0;c<8;c++){let s=tot[c]*1+(cnt[c+'_'+r.len]||0)*2;
  for(const o of R)if(o.color===c){if([o.a,o.b].some(v=>v===r.a||v===r.b))s+=2.5;if(o.a===r.a&&o.b===r.b)s+=99}
  if(!best||s<best[0])best=[s,c]}
 r.color=best[1];tot[best[1]]+=r.len;cnt[best[1]+'_'+r.len]=(cnt[best[1]+'_'+r.len]||0)+1;}
// all-pairs distance
const n=C.length,D=[...Array(n)].map((_,i)=>[...Array(n)].map((_,j)=>i===j?0:1e9));
for(const r of R)D[r.a][r.b]=D[r.b][r.a]=Math.min(D[r.a][r.b],r.len);
for(let k=0;k<n;k++)for(let i=0;i<n;i++)for(let j=0;j<n;j++)D[i][j]=Math.min(D[i][j],D[i][k]+D[k][j]);
const O=[['Quito','Cusco'],['Quito','Pachacamac'],['Quito','Tiwanaku'],['Quito','Chan Chan'],['Tumpis','Huánuco'],['Tumpis','Vilcas'],['Tumipampa','Hatun X'],
['Tumipampa','Machu'],['Chachapoya','Pachacamac'],['Chachapoya','Nazca'],['Cajamarca','Cusco'],['Cajamarca','Vilcabamba'],['Chan Chan','Vilcas'],['Chan Chan','Machu'],
['Chavín','Cusco'],['Chavín','Coropuna'],['Huánuco','Tambo'],['Huánuco','Hatun Q'],['Pachacamac','Cusco'],['Pachacamac','Copacabana'],['Hatun X','Chala'],
['Vilcabamba','Arica'],['Machu','Tiwanaku'],['Nazca','Paucar'],['Nazca','Paria'],['Cusco','Porco'],['Cusco','Samaipata'],['Cusco','Atacama'],['Paucar','Inkallaqta'],
['Chala','Tiwanaku'],['Coropuna','Samaipata'],['Hatun Q','Atacama'],['Copacabana','Copiapó'],['Copacabana','Tilcara'],['Arica','Porco'],['Arica','Mapocho'],
['Tiwanaku','Shinkal'],['Paria','Mapocho'],['Samaipata','Shinkal'],['Inkallaqta','Copiapó'],['Cusco','Mapocho'],['Vilcas','Tilcara']]
 .map(([a,b])=>({a:ix(a),b:ix(b),pts:D[ix(a)][ix(b)]}));
const data={W:1800,H:960,cities:C.map(([name,x,y,suyu,side,note])=>({name,x,y,suyu,side,note})),routes:R.map((r,id)=>({id,...r})),orders:O.map((o,id)=>({id,...o}))};
fs.writeFileSync(__dirname+'/../empires/inca/data.js','// Generated by dev/make_inca.cjs\n(function(g){const D='+JSON.stringify(data).replace(/\},\{/g,'},\n{')+';\nif(typeof module!=="undefined")module.exports=D;else (g.QN_DATA=g.QN_DATA||{}).inca=D})(typeof self!=="undefined"?self:this);\n');
// --- checks
const seg=(p,q,r,s)=>{const o=(a,b,c)=>Math.sign((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]));return o(p,q,r)!==o(p,q,s)&&o(r,s,p)!==o(r,s,q)};
const pts=r=>{const A=C[r.a],B=C[r.b],dx=B[1]-A[1],dy=B[2]-A[2],d=Math.hypot(dx,dy),mx=(A[1]+B[1])/2-dy/d*r.bend*-2,my=(A[2]+B[2])/2+dx/d*r.bend*2*1;
 return [...Array(13)].map((_,i)=>{const t=i/12,u=1-t;return [u*u*A[1]+2*u*t*mx+t*t*B[1],u*u*A[2]+2*u*t*my+t*t*B[2]]})};
const PP=R.map(pts);
for(let i=0;i<R.length;i++)for(let j=i+1;j<R.length;j++){const a=R[i],b=R[j];if([a.a,a.b].some(v=>v===b.a||v===b.b))continue;
 let x=false;for(let p=0;p<12&&!x;p++)for(let q=0;q<12&&!x;q++)x=seg(PP[i][p],PP[i][p+1],PP[j][q],PP[j][q+1]);if(x)console.log('CROSS',C[a.a][0],C[a.b][0],'x',C[b.a][0],C[b.b][0]);}
R.forEach((r,i)=>C.forEach((c,k)=>{if(k!==r.a&&k!==r.b){const m=Math.min(...PP[i].map(p=>Math.hypot(p[0]-c[1],p[1]-c[2])));if(m<45)console.log('NEAR',C[r.a][0],C[r.b][0],'by',c[0],m|0)}}));
R.forEach((r,i)=>{let L=0;for(let k=0;k<12;k++)L+=Math.hypot(PP[i][k+1][0]-PP[i][k][0],PP[i][k+1][1]-PP[i][k][1]);const cell=(L-44)/r.len;if(cell<34||cell>84)console.log('CELL',C[r.a][0],C[r.b][0],r.len,cell|0)});
const h={};R.forEach(r=>h[r.len]=(h[r.len]||0)+1);console.log('routes',R.length,'total',R.reduce((s,r)=>s+r.len,0),'lens',h,'colours',tot,'grey',R.filter(r=>r.color<0).length);
console.log('orders',O.map(o=>o.pts).sort((a,b)=>a-b).join(' '));
