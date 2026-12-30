const E=require('./engine'),Old=require('./engine_v03'),Previous=require('./engine_v04'),assert=require('node:assert/strict');
const orderState=j=>({id:j.id,target:j.target,inputs:j.inputs,price:j.price,cost:j.cost,work:j.work,q:j.q,shipped:j.shipped,rejected:j.rejected,inspected:j.inspected});
function actions(s){let n=0;for(const i of [0,3,4])if(E.startBatch(s,i))n++;return n}
function runToPaid(s,limit=1500,step=1){let n=0,taps=0,firstPress=0,before=s.orders;while(s.orders===before&&n++<limit){if((n-1)%step===0)taps+=actions(s);let m=E.liveSecond(s);if(m[0]&&!firstPress)firstPress=n;E.check(s);for(let i=1;i<5;i++)assert(E.queue(s,i)<=E.buffer(s,i))}assert(s.orders>before,'order did not complete');return {seconds:n,taps,firstPress}}
let fresh=E.fresh();assert(E.accept(fresh,1));const initialCash=fresh.cash;for(let i=0;i<60;i++)E.liveSecond(fresh);assert.equal(fresh.jobs[0].q[0],52);assert.equal(fresh.cash,initialCash);assert(!E.startBatch(fresh,1));assert(!E.startBatch(fresh,2));assert(!E.startBatch(fresh,3));assert(!E.startBatch(fresh,4));
assert(E.startBatch(fresh,0));assert(!E.startBatch(fresh,0));for(let i=0;i<60;i++)E.liveSecond(fresh);assert.equal(fresh.jobs[0].q[0],42);assert.equal(fresh.jobs[0].q[3],10);assert.equal(fresh.jobs[0].q[4],0);assert(E.startBatch(fresh,3));assert(!E.startBatch(fresh,3));for(let i=0;i<60;i++)E.liveSecond(fresh);assert.equal(fresh.jobs[0].q[4],10);assert.equal(fresh.cash,initialCash);
const firsts={};for(const [mode,step] of Object.entries({active:1,casual:15,relaxed:30})){const s=E.fresh();assert(E.accept(s,1));firsts[mode]=runToPaid(s,1500,step);assert.equal(s.cash,37980);assert.equal(s.receipt.profit,12980);assert.equal(firsts[mode].taps,11)}
// Full order remains packed indefinitely until shipping, no phantom revenue.
let held=E.fresh();E.accept(held,1);for(let t=0;t<1000&&!E.readyToShip(held.jobs[0]);t++){E.startBatch(held,0);E.startBatch(held,3);E.liveSecond(held)}
assert(E.readyToShip(held.jobs[0]));assert.equal(held.jobs[0].shipped,0);assert.equal(held.jobs[0].q[4],50);for(let i=0;i<60;i++)E.liveSecond(held);assert.equal(held.orders,0);assert(E.startBatch(held,4));assert(!E.startBatch(held,4));for(let i=0;i<60;i++)E.liveSecond(held);assert.equal(held.orders,1);assert.equal(held.cash,37980);
for(const OldEngine of [Old,Previous]){let old=OldEngine.fresh();OldEngine.accept(old,1);for(let i=0;i<55;i++)OldEngine.liveSecond(old);const before=JSON.parse(OldEngine.encode(old));let m=E.decode(OldEngine.encode(old));assert.equal(m.cash,before.cash);assert.deepEqual(m.jobs.map(orderState),before.jobs.map(orderState));runToPaid(m);assert.equal(m.cash,37980);assert.equal(m.clients['Signal Fires'],1);assert(E.upgrade(m,0));assert.equal(E.slots(m),2);assert.equal(E.liveRates(m)[0],3600)}
// Preserve v4 employee roster, installed equipment and existing paid history.
let legacy=Previous.fresh();while(legacy.orders<8){if(!legacy.jobs.length)Previous.accept(legacy,legacy.offers.find(o=>o.cost<=legacy.cash).id);Previous.liveSecond(legacy)}assert(Previous.hire(legacy));assert(Previous.crewHire(legacy,0));assert(Previous.crewHire(legacy,1));assert(Previous.crewHire(legacy,2));assert(Previous.upgrade(legacy,0));const migrated=E.decode(Previous.encode(legacy));assert.deepEqual(migrated.crew,legacy.crew);assert.deepEqual(migrated.clients,legacy.clients);assert.equal(migrated.cash,legacy.cash);assert.equal(migrated.helper,true);assert.deepEqual(migrated.paid,legacy.paid);
function sim(seed,step){
 let s=E.fresh(seed),hireAt,pressAt,firstReceipt=0,taps=0;
 for(let t=0;t<20000;t++){
  if(E.canMove(s)){let lvl=[...s.levels],crew=[...s.crew];assert(E.move(s));assert.deepEqual(s.levels,lvl);assert.deepEqual(s.crew,crew);return {t,hireAt,pressAt,firstReceipt,taps,orders:s.orders,units:s.units,cash:s.cash}}
  if(!s.jobs.length){
   if(s.orders&&!s.levels[0]&&s.cash>=E.upgradeCost(s,0)+22020){assert(E.upgrade(s,0));pressAt=t}
   if(s.orders>=3&&!s.helper&&s.cash>=E.HIRE_COST+22020){assert(E.hire(s));hireAt=t}
   if(!E.gate(s)&&s.orders>=2){let i=E.liveRates(s).slice(0,4).indexOf(Math.min(...E.liveRates(s).slice(0,4)));if(!s.levels[i]&&s.cash>=E.upgradeCost(s,i)+28000)E.upgrade(s,i)}
   const j=s.offers.find(j=>j.qualification&&j.cost<=s.cash)||s.offers.find(j=>j.cost<=s.cash);assert(j,'affordable offer');assert(E.accept(s,j.id));
  }else if(s.jobs.length<E.slots(s)&&!E.gate(s)&&s.cash>45000){const j=s.offers.find(o=>o.cost<=s.cash-22020);if(j)E.accept(s,j.id)}
  if(t%step===0)taps+=actions(s);
  E.liveSecond(s);
  if(s.orders===1&&!firstReceipt)firstReceipt=t;
  if(t%53===0)s=E.decode(E.encode(s));
 }
 throw Error('stuck');
}
const res={};for(const [m,step] of Object.entries({active:1,casual:15,relaxed:30})){let arr=Array.from({length:24},(_,i)=>sim(i+1,step));let a=arr.map(x=>x.t/60).sort((a,b)=>a-b);res[m]={min:a[0],median:(a[11]+a[12])/2,max:a[23],hireMedian:arr.map(x=>x.hireAt/60).sort((a,b)=>a-b)[12],tapsMedian:arr.map(x=>x.taps).sort((a,b)=>a-b)[12]}}
let staff=E.fresh();let n=0;while(staff.orders<8&&n++<10000){if(!staff.jobs.length){let j=staff.offers.find(o=>o.cost<=staff.cash);assert(j);E.accept(staff,j.id)}actions(staff);E.liveSecond(staff)}assert(staff.orders>=8);assert(E.hire(staff));for(let i=0;i<3;i++)assert(E.crewHire(staff,i));let j=staff.offers.find(o=>o.cost<=staff.cash&&!o.qualification);assert(j);E.accept(staff,j.id);assert(!E.startBatch(staff,0));assert(!E.startBatch(staff,3));staff.lastWall=1;let paid=staff.orders;E.liveResume(staff,28800001);assert.equal(staff.orders,paid+1);const cash=staff.cash;E.liveResume(staff,28800001);assert.equal(staff.cash,cash);assert.equal(staff.paid.length,new Set(staff.paid).size);
// Unstaffed line cannot progress offline; partial batch is saved and resumes on return.
let partial=E.fresh();E.accept(partial,1);E.startBatch(partial,0);for(let i=0;i<6;i++)E.liveSecond(partial);partial=E.decode(E.encode(partial));const snap=orderState(partial.jobs[0]);partial.lastWall=1;E.liveResume(partial,28800001);assert.deepEqual(orderState(partial.jobs[0]),snap);runToPaid(partial);
console.log(JSON.stringify({firsts,garageRuns:72,res,offlineComplete:true,migration:true,manualGates:true,shipmentExactlyOnce:true},null,2));
