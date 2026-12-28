// Plays full games between computer rivals and checks the rules hold. EMPIRE=rome node dev/sim.cjs [games]
const E=require('../engine.js');const N=+process.argv[2]||200;
let seed=1;const R=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
function game(levels,sd){const s=E.newGame(levels.map((l,i)=>({name:'P'+i,kind:'ai',level:l,color:i})),sd);let turns=0;
 while(s.phase!=='over'){let p=s.players.findIndex(q=>q.pending.length);if(p<0)p=s.turn;
  const a=E.choose(E.viewFor(s,p),p,R);E.act(s,p,a);if(++turns>3000)throw Error('stuck');
  let cards=E.total(s.discard)+s.deck.length+s.market.filter(c=>c>=0).length;s.players.forEach(q=>{cards+=E.total(q.hand);if(q.hand.some(x=>x<0)||q.tiles<0)throw Error('negative')});
  if(cards!==110)throw Error('cards '+cards);
  if(s.orderDeck.length+s.players.reduce((n,q)=>n+q.orders.length+q.pending.length,0)!==E.D.orders.length)throw Error('orders');}
 return [s,turns];}
for(const lv of [['easy','normal'],['normal','hard'],['easy','hard'],['normal','normal','normal'],['easy','normal','hard'],['easy','normal','hard','hard'],['hard','hard','hard','hard']]){
 const w=lv.map(()=>0),sc=lv.map(()=>0),st={t:0,q:0,done:0,ord:0,passes:0,left:0},seat=lv.map(()=>0);let first=0;
 for(let g=0;g<N;g++){const rot=lv.map((_,i)=>(i+g)%lv.length);const [s,t]=game(rot.map(i=>lv[i]),g*7919+3);
  st.t+=t/lv.length;s.winners.forEach(i=>w[rot[i]]+=1/s.winners.length);
  s.final.forEach((f,i)=>{sc[rot[i]]+=f.total;st.q+=f.quarters>0;st.done+=f.done;st.ord+=s.players[i].orders.length;st.left+=s.players[i].tiles});}
 const k=N*lv.length;console.log(lv.join('/').padEnd(26),'win%',w.map(x=>(x/N*100).toFixed(0)).join('/'),'avg',sc.map(x=>(x/N).toFixed(0)).join('/'),'| actions/player',(st.t/N).toFixed(0),'orders',(st.done/k).toFixed(1)+'/'+(st.ord/k).toFixed(1),'quarters',(st.q/k*100).toFixed(0)+'%','tiles left',(st.left/k).toFixed(1));}
