
/* TYGR original vertical slice. Discrete deterministic manufacturing, cents and units. */
(function(root,factory){if(typeof module==='object')module.exports=factory();else root.PressEngine=factory()})(globalThis,()=>{
'use strict';
const NAMES=['Press','Cooling','Inspection','Sleeving','Dispatch'];
const TIERS=[
{name:'The garage',qty:60,rates:[6,9,8,6,10],orders:8,units:420,move:30000,upgrade:8500,slots:1,products:['standard']},
{name:'The workshop',qty:155,rates:[15,20,18,15,22],orders:14,units:1850,move:170000,upgrade:21000,slots:2,products:['standard','volume','color']}
];
const PRODUCTS={standard:[1,700,300,55,[100,100,100,100,100],35],volume:[1.28,650,285,50,[95,100,100,92,90],39],color:[.88,850,370,70,[112,110,104,104,100],40]};
const ARTISTS=[['Signal Fires','Static on the Line'],['The Hollow Hours','After the Last Train'],['June & the Wires','Paper Satellites'],['Night Orchard','Blue Hour'],['Glass County','Borrowed Light'],['Velvet Circuit','Side Streets']];
const U=[12,10,8,6,4],VERSION=1,HIRE_COST=15000;
const MACHINES=[
 {name:'Second hydraulic press',detail:'Install a second press',bonus:.50,cost:8500},
 {name:'Double cooling rack',detail:'Add cooling shelves and a transfer trolley',bonus:.50,cost:8000},
 {name:'Listening bench',detail:'Install a second inspection turntable',bonus:.45,cost:8500},
 {name:'Sleeving workstation',detail:'Add a dedicated sleeve-loading bench',bonus:.50,cost:8500},
 {name:'Packing station',detail:'Add a carton workbench and dispatch shelves',bonus:.45,cost:7500}
];
const CREW=[{name:'Ellis',role:'Quality technician',cost:18000,unlock:5,stage:2},{name:'Riley',role:'Sleeving specialist',cost:21000,unlock:6,stage:3},{name:'Jules',role:'Shipping clerk',cost:24000,unlock:7,stage:4}];
function slots(s){return tier(s).slots+(s.levels[0]>0?1:0)}
function isAuto(s,i){return i<2?!!s.helper:!!s.crew?.[i-2]}
function gearBonus(s,i){return s.levels[i]?(MACHINES[i].bonus+sum(U.slice(1,s.levels[i]))/100):0}
function loyalty(s,artist){return Math.min(3,s.clients?.[artist]||0)}
function crewHire(s,i){const c=CREW[i];if(!c||s.crew[i]||s.orders<c.unlock||s.cash<c.cost)return false;debit(s,c.cost);s.crew[i]=true;event(s,c.name+' joined as '+c.role);affordable(s);return true}

const sum=a=>a.reduce((x,y)=>x+y,0);
const clone=o=>JSON.parse(JSON.stringify(o));
const assert=(b,m)=>{if(!b)throw Error(m)};
function fresh(seed=41327){
 const s={version:VERSION,economyRev:5,ownerStage:0,crew:[false,false,false],clients:{},seed:seed>>>0,cash:25000,revenue:0,spend:0,tier:0,active:0,away:0,awayUnits:0,orders:0,units:0,phaseOrders:0,phaseUnits:0,mix:{},qual:0,helper:false,levels:[0,0,0,0,0],carry:[0,0,0,0,0],jobs:[],offers:[],nextId:1,receipt:null,paid:[],archive:[],assistAt:-999,assistStage:0,assists:0,lastWall:0,started:false,seenIntro:false,events:[]};
 board(s);return s;
}
function rand(s){s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;return s.seed/4294967296;}
function tier(s){return TIERS[s.tier]}
function event(s,message){s.events.push({minute:s.active,message});if(s.events.length>12)s.events.shift()}
function design(s,kind,qty,qualification=false,consign=false){
 const [mult,price,raw,pack,work,loss]=PRODUCTS[kind];const rejects=consign?0:Math.round(qty*loss/1000),inputs=qty+rejects;
 const cost=consign?0:Math.round((inputs*raw+qty*pack)*1.2);
 let id=s.nextId++,artist=ARTISTS[(id-1)%ARTISTS.length];
 const repeat=loyalty(s,artist[0]);return {id,kind,target:qty,inputs,price:consign?60:Math.round(price*(1+repeat*.02)),cost,work:[...work],loss:rejects,qualification,consign,artist:artist[0],release:artist[1],q:[inputs,0,0,0,0],shipped:0,rejected:0,inspected:0};
}
function board(s){
 if(s.offers.length)return;
 if(!s.started){s.offers=[design(s,'standard',50)];return}
 const t=tier(s),a=[];
 if(!s.qual&&s.phaseOrders>=4&&!s.jobs.some(j=>j.qualification))a.push(design(s,s.tier?'color':'standard',Math.max(50,Math.round(t.qty*.7)),true));
 while(a.length<3){
  const i=a.length,k=t.products[i%t.products.length],p=PRODUCTS[k],qty=Math.max(50,Math.round(t.qty*p[0]*(s.tier===0?[.83,1.18,1.5][i]:[.8,1,1.25][i])*(.95+rand(s)*.10)));
  const j=design(s,k,qty);j.orderType=i===0?'Small batch':i===1?'Standard run':'Extended run';if(i===0)j.price=Math.round(j.price*.97);if(i===2)j.price=Math.round(j.price*1.05);a.push(j);
 }
 if(!a.some(j=>j.cost<=s.cash)&&!s.jobs.length){
  const n=50;
  const cheap=design(s,'standard',n);a[2]=cheap.cost<=s.cash?cheap:design(s,'standard',50,false,true);
 }
 s.offers=a;
}
function affordable(s){
 if(s.jobs.length||s.offers.some(j=>j.cost<=s.cash))return;
 const n=50,cheap=design(s,'standard',n);
 s.offers[Math.max(0,s.offers.length-1)]=cheap.cost<=s.cash?cheap:design(s,'standard',50,false,true);
}
function gate(s){const t=tier(s);return s.phaseOrders>=t.orders&&s.phaseUnits>=t.units&&t.products.every(k=>s.mix[k])&&s.qual>=1&&s.helper;}
function canMove(s){return s.tier===0&&gate(s)&&!s.jobs.length&&s.cash>=tier(s).move+Math.round(TIERS[1].qty*320*.65)}
function debit(s,n){assert(Number.isSafeInteger(n)&&n>=0&&n<=s.cash,'cash');s.cash-=n;s.spend+=n}
function accept(s,id){const j=s.offers.find(j=>j.id===id);if(!j||s.jobs.length>=slots(s)||j.cost>s.cash)return false;
 debit(s,j.cost);if(!s.jobs.length){s.manualTask=null;s.manualBank=[6000,0,0,0,0];s.liveCarry=[0,0,0,0,0]}const job=clone(j);initJob(job);s.jobs.push(job);s.offers=s.offers.filter(o=>o.id!==id);s.started=true;if(!s.offers.length)board(s);event(s,'Accepted '+j.artist);return true;}
function rates(s){return tier(s).rates.map((r,i)=>r*100*(1+sum(U.slice(0,s.levels[i]))/100))}
function upgradeCost(s,i){return Math.round(MACHINES[i].cost*(s.tier?2.45:1)*1.5**s.levels[i])}
function upgrade(s,i){if(!Number.isInteger(i)||i<0||i>4||s.orders===0||s.levels[i]>=5||s.cash<upgradeCost(s,i))return false;debit(s,upgradeCost(s,i));s.levels[i]++;event(s,s.levels[i]===1?MACHINES[i].name+' installed':NAMES[i]+' serviced');affordable(s);return true;}
function hire(s){if(s.helper||s.orders<3||s.cash<HIRE_COST)return false;debit(s,HIRE_COST);s.helper=true;event(s,'Mara joined: press and cooling automated');affordable(s);return true;}
function bottleneck(s){const r=rates(s);const pending=NAMES.map((_,i)=>i).filter(i=>s.jobs.some(j=>j.q[i]>0));return pending.length?pending.reduce((a,b)=>r[a]<=r[b]?a:b):0;}
function assist(s,i=bottleneck(s)){if(s.active-s.assistAt<3||!s.jobs.some(j=>j.q[i]>0)||i<0||i>4)return false;s.assistAt=s.active;s.assistStage=i;s.assists++;event(s,'Helping '+NAMES[i].toLowerCase());return true;}
function credit(s,j,offline){assert(!s.paid.includes(j.id)&&j.shipped===j.target&&!sum(j.q)&&j.rejected===j.loss,'invalid shipment');assert(!(offline&&j.qualification),'offline qualification');
 const payout=j.price*j.target;s.cash+=payout;s.revenue+=payout;s.orders++;s.units+=j.target;s.phaseOrders++;s.phaseUnits+=j.target;s.mix[j.kind]=(s.mix[j.kind]||0)+1;if(j.qualification)s.qual++;
 s.clients[j.artist]=(s.clients[j.artist]||0)+1;s.paid.push(j.id);s.receipt={id:j.id,artist:j.artist,release:j.release,qty:j.target,payout,cost:j.cost,profit:payout-j.cost,qualification:j.qualification};
 if(!s.archive.some(a=>a.release===j.release))s.archive.push({artist:j.artist,release:j.release,kind:j.kind});
 s.jobs=s.jobs.filter(a=>a.id!==j.id);event(s,'Shipped '+j.target+' records');s.offers=[];board(s);
}
function check(s){
 assert(Number.isSafeInteger(s.cash)&&s.cash>=0&&s.cash===25000+s.revenue-s.spend,'ledger');
 assert(s.jobs.length<=slots(s),'slots');assert(new Set(s.paid).size===s.paid.length,'duplicate');
 for(const j of s.jobs){assert(j.q.every(n=>Number.isSafeInteger(n)&&n>=0)&&sum(j.q)+j.rejected+j.shipped===j.inputs&&j.shipped<=j.target&&j.rejected<=j.loss&&!s.paid.includes(j.id),'material')}
 for(const j of s.jobs){if(j.pressRun!==undefined)assert(j.pressRun>=0&&j.pressRun<=j.q[0]&&j.packRun>=0&&j.packRun<=j.q[3]&&j.dispatchLeft>=0,'batch state')}
 return true;
}
function tick(s,offline=false){
 if(offline)s.away++;else s.active++;
 if(!s.jobs.length)return;
 let caps=rates(s);
 if(offline)caps=caps.map((r,i)=>s.helper&&i<2?r:0);
 else if(s.active-s.assistAt<=2){caps=caps.map(r=>r*1.25);caps[s.assistStage]+=tier(s).rates[s.assistStage]*40;}
 for(let i=4;i>=0;i--){
  let cap=caps[i]?caps[i]+Math.min(s.carry[i],149):0;
  for(const j of s.jobs){
   if(!cap||offline&&i===4&&j.qualification)continue;
   let n=Math.min(j.q[i],Math.floor(cap/j.work[i]));
   if(offline&&i===4)n=Math.min(n,Math.max(0,Math.floor(tier(s).units*.35)-s.awayUnits));
   if(!n)continue;
   cap-=n*j.work[i];j.q[i]-=n;
   if(i===2){let old=j.inspected;j.inspected+=n;let r=Math.floor(j.inspected*j.loss/j.inputs)-Math.floor(old*j.loss/j.inputs);j.rejected+=r;j.q[i+1]+=n-r;}
   else if(i===4){j.shipped+=n;if(offline)s.awayUnits+=n;}
   else j.q[i+1]+=n;
  }
  s.carry[i]=cap<Math.max(...s.jobs.map(j=>j.work[i]))?Math.min(cap,149):0;
 }
 for(const j of [...s.jobs])if(j.shipped===j.target&&!sum(j.q))credit(s,j,offline);
 check(s);
}
function move(s){if(!canMove(s))return false;debit(s,tier(s).move);s.tier=1;s.phaseOrders=0;s.phaseUnits=0;s.mix={};s.qual=0;s.awayUnits=0;s.carry=[0,0,0,0,0];s.assistAt=-999;s.liveCarry=[0,0,0,0,0];s.liveAssistAt=-999999;s.manualTask=null;s.manualBank=[0,0,0,0,0];s.offers=[];board(s);event(s,'Welcome to your independent workshop');return true;}
function resume(s,now){if(!Number.isFinite(now)||now<=s.lastWall)return 0;
 const elapsed=s.lastWall?Math.min(480,Math.floor((now-s.lastWall)/60000)):0;
 s.lastWall=now;let n=0;
 for(let i=0;i<elapsed;i++){if(!s.helper||!s.jobs.some(j=>j.q[0]||j.q[1]))break;tick(s,true);n++}
 return n;
}
// Live shop-floor workflow. Only explicit batch starts and staffed stations can advance manual stages.
const LIVE_BASE=[[24,32,30,25,28],[44,58,50,44,62]],BUFFERS=[Infinity,10,10,10,Infinity],BATCH=10;
function initJob(j){for(const k of ['pressRun','pressSize','packRun','packSize','dispatchLeft','dispatchTotal'])if(!Number.isSafeInteger(j[k])||j[k]<0)j[k]=0}
function initLive(s){
 if(!Number.isSafeInteger(s.liveSec))s.liveSec=Math.max(0,Math.round(s.active*60));
 if(!Array.isArray(s.liveCarry)||s.liveCarry.length!==5)s.liveCarry=[0,0,0,0,0];
 if(!Number.isSafeInteger(s.ownerStage))s.ownerStage=0;
 s.jobs.forEach(initJob);
}
function queue(s,i){return sum(s.jobs.map(j=>j.q[i]))}
function buffer(s,i){return BUFFERS[i]+(s.levels[i]>0?10:0)+(s.tier?10:0)}
function room(s,i){return i===4?Infinity:Math.max(0,buffer(s,i+1)-queue(s,i+1))}
function liveRates(s,offline=false){
 return LIVE_BASE[s.tier].map((r,i)=>offline&&!isAuto(s,i)?0:r*100*(1+gearBonus(s,i))*(isAuto(s,i)?1.25:1));
}
function readyToShip(j){return j.q[4]>0&&j.q[4]+j.shipped===j.target&&j.q.slice(0,4).every(n=>n===0)&&j.rejected===j.loss}
function packed(j){return j.q[4]+j.shipped}
function batchSize(n){return n<=BATCH+2?n:BATCH}
function candidate(s,i){
 if(i===0&&!s.helper&&s.jobs.filter(j=>j.pressRun>0).length<1+(s.levels[0]>0?1:0)&&room(s,0)>0)
  return s.jobs.find(j=>j.q[0]>0&&!j.pressRun);
 if(i===3&&!s.crew[1]&&s.jobs.filter(j=>j.packRun>0).length<1+(s.levels[3]>0?1:0))
  return s.jobs.find(j=>!j.packRun&&j.q[3]>0&&(j.q[3]>=BATCH||j.q.slice(0,3).every(n=>n===0)||queue(s,3)>=buffer(s,3)));
 if(i===4)return s.jobs.find(j=>readyToShip(j)&&!j.dispatchLeft&&(!s.crew[2]||j.qualification));
 return undefined;
}
function taskInfo(s,i){
 initLive(s);const j=candidate(s,i),n=queue(s,i);
 if(j){const count=i===0?batchSize(j.q[0]):i===3?Math.min(BATCH,j.q[3]):j.q[4];return {ready:true,id:j.id,artist:j.artist,count,state:'ready',label:i===0?'START '+count:i===3?'PACK '+count:'SHIP '+count,
  detail:i===0?'Start a '+count+'-disc pressing batch for '+j.artist+'.':i===3?'Sleeve and box '+count+' checked records for '+j.artist+'.':'Dispatch '+count+' packed records for '+j.artist+' and receive payment.'}}
 const active=s.jobs.find(j=>i===0&&j.pressRun>0||i===3&&j.packRun>0||i===4&&j.dispatchLeft>0);
 if(active&&i<4&&!room(s,i))return {ready:false,state:'blocked',count:n,label:i===0?'PRESS PAUSED':'PACK PAUSED',detail:'Batch paused: next station is full.'};
 if(active){const left=i===0?active.pressRun:i===3?active.packRun:active.dispatchLeft,total=i===0?active.pressSize:i===3?active.packSize:active.dispatchTotal;
  return {ready:false,state:'working',count:n,id:active.id,artist:active.artist,progress:1-left/Math.max(1,total),label:i===0?'PRESS '+(total-left)+'/'+total:i===3?'PACK '+(total-left)+'/'+total:'LOADING '+left+'s',detail:i===4?'Loading the completed order. Payment follows dispatch.':(i===0?'Pressing':'Packing')+' batch for '+active.artist+' ('+(total-left)+'/'+total+').' }}
 if(n&&i<4&&!room(s,i))return {ready:false,state:'blocked',count:n,label:'FULL • '+n,detail:'Next station is full. Free the downstream queue.'};
 if(i===0)return {ready:false,state:s.helper&&n?'working':'idle',count:n,label:s.helper&&n?'MARA • '+n:'PRESS',detail:s.helper?'Mara automatically starts pressing batches.':'No material waiting at the press.'};
 if(i===1||i===2)return {ready:false,state:n?'working':'idle',count:n,label:(i===1?'COOL ':'CHECK ')+n,detail:n?(i===1?'Fresh records are cooling.':'Records are being checked for defects.'):'Waiting for records from the previous station.'};
 if(i===3)return {ready:false,state:s.crew[1]&&n?'working':'idle',count:n,label:s.crew[1]&&n?'RILEY • '+n:'PACK '+n+'/10',detail:s.crew[1]?'Riley sleeves and packs automatically.':'Wait for 10 inspected records, or the final smaller batch.'};
 return {ready:false,state:'idle',count:n,label:'SHIP '+n,detail:'Dispatch becomes available when the whole order is packed.'};
}
function dispatchTime(s,j){return Math.max(4,Math.ceil(j.q[4]*3/(liveRates(s)[4]/100)))}
function startBatch(s,i){
 initLive(s);if(![0,3,4].includes(i))return false;
 const j=candidate(s,i);if(!j)return false;
 if(i===0)j.pressRun=j.pressSize=batchSize(j.q[0]);
 if(i===3)j.packRun=j.packSize=Math.min(BATCH,j.q[3]);
 if(i===4)j.dispatchLeft=j.dispatchTotal=dispatchTime(s,j);
 s.ownerStage=i;s.assists++;event(s,(i===0?'Started pressing':i===3?'Started packing':'Loading shipment')+' for '+j.artist);return true;
}
function stationRunning(s,i){
 if(i===4)return s.jobs.some(j=>j.dispatchLeft>0);
 if(!room(s,i)||!queue(s,i))return false;
 if(i===0)return s.helper||s.jobs.some(j=>j.pressRun>0);
 if(i===3)return s.crew[1]||s.jobs.some(j=>j.packRun>0);
 return true;
}
function process(j,i,n,offline,s){
 j.q[i]-=n;
 if(i===2){const old=j.inspected;j.inspected+=n;const reject=Math.floor(j.inspected*j.loss/j.inputs)-Math.floor(old*j.loss/j.inputs);j.rejected+=reject;j.q[i+1]+=n-reject;}
 else if(i===4){j.shipped+=n;if(offline)s.awayUnits+=n}
 else j.q[i+1]+=n;
}
function liveSecond(s,offline=false){
 initLive(s);const moves=[0,0,0,0,0];
 if(!offline){s.liveSec++;s.active=Math.floor(s.liveSec/60)}
 if(!s.jobs.length)return moves;
 const caps=liveRates(s,offline);
 // One complete contract shipment, not a trickle of fictitious individual deliveries.
 for(const j of [...s.jobs]){
  if(!readyToShip(j)||offline&&(j.qualification||!s.crew[2]))continue;
  if(!j.dispatchLeft&&s.crew[2]&&!j.qualification)j.dispatchLeft=j.dispatchTotal=dispatchTime(s,j);
  if(!j.dispatchLeft)continue;
  if(offline&&s.awayUnits+j.q[4]>Math.floor(tier(s).units*.35))continue;
  if(--j.dispatchLeft===0){const n=j.q[4];process(j,4,n,offline,s);moves[4]+=n;credit(s,j,offline)}
 }
 for(let i=3;i>=0;i--){
  if(!caps[i])continue;
  const available=s.jobs.filter(j=>j.q[i]>0&&(i!==0||s.helper||j.pressRun>0)&&(i!==3||s.crew[1]||j.packRun>0));
  if(!available.length){s.liveCarry[i]=0;continue}
  let cap=s.liveCarry[i]+Math.round(caps[i]);
  for(const j of available){
   const cost=j.work[i]*60,limit=i===0&&!s.helper?j.pressRun:i===3&&!s.crew[1]?j.packRun:Infinity;
   const n=Math.min(j.q[i],room(s,i),limit,Math.floor(cap/cost));if(!n)continue;
   cap-=n*cost;process(j,i,n,offline,s);moves[i]+=n;
   if(i===0&&j.pressRun)j.pressRun=Math.max(0,j.pressRun-n);
   if(i===3&&j.packRun)j.packRun=Math.max(0,j.packRun-n);
  }
  const next=available.find(j=>j.q[i]>0&&(i!==0||s.helper||j.pressRun>0)&&(i!==3||s.crew[1]||j.packRun>0));
  s.liveCarry[i]=next?Math.min(cap,next.work[i]*60-1):0;
 }
 check(s);return moves;
}
function liveResume(s,now){
 initLive(s);if(!Number.isFinite(now)||now<=s.lastWall)return 0;
 const elapsed=s.lastWall?Math.min(480*60,Math.floor((now-s.lastWall)/1000)):0;
 s.lastWall=now;let n=0;if(elapsed)s.awayUnits=0;
 for(let i=0;i<elapsed;i++){if(![0,1,2,3].some(k=>isAuto(s,k)&&stationRunning(s,k))&&!s.jobs.some(j=>s.crew[2]&&!j.qualification&&readyToShip(j)&&s.awayUnits+j.q[4]<=Math.floor(tier(s).units*.35)))break;liveSecond(s,true);n++}
 s.away+=n/60;return n;
}
function liveProgress(s,i){initLive(s);const j=s.jobs.find(j=>j.q[i]>0);if(!j||!stationRunning(s,i))return 0;return Math.min(1,s.liveCarry[i]/(j.work[i]*60))}
function migrate(s){
 if(!s.economyRev||s.economyRev<2){if(s.offers.some(j=>j.target<50||j.price!==PRODUCTS[j.kind][1]&&!j.consign)){s.offers=[];board(s)}}
 if(!s.economyRev||s.economyRev<4){s.crew=[false,false,false];s.clients={};for(const a of s.archive||[])s.clients[a.artist]=1}
 if(!Array.isArray(s.crew)||s.crew.length!==3)s.crew=[false,false,false];
 if(!s.clients||typeof s.clients!=='object')s.clients={};
 if(s.economyRev!==5){s.economyRev=5;s.manualTask=null;s.manualBank=[];s.liveCarry=[0,0,0,0,0];s.ownerStage=0}
 initLive(s);return s;
}
function encode(s){check(s);return JSON.stringify(s)}
function decode(v){const s=JSON.parse(v);assert(s.version===VERSION&&Number.isInteger(s.tier)&&s.tier>=0&&s.tier<TIERS.length,'save version');assert(s.levels.length===5&&s.levels.every(n=>Number.isInteger(n)&&n>=0&&n<=5),'levels');check(s);return migrate(s)}
return {NAMES,TIERS,PRODUCTS,ARTISTS,HIRE_COST,fresh,tier,board,gate,canMove,accept,rates,upgradeCost,upgrade,hire,bottleneck,assist,tick,move,resume,encode,decode,check,liveSecond,liveResume,liveProgress,liveRates,queue,room,taskInfo,startBatch,stationRunning,readyToShip,packed,BUFFERS,BATCH,MACHINES,CREW,slots,isAuto,gearBonus,loyalty,crewHire,buffer};
});

