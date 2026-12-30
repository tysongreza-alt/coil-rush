const E=require('./engine'),Old=require('./engine_v03'),assert=require('node:assert/strict');
function first(mode){let s=E.fresh();assert(E.accept(s,s.offers[0].id));let n=0,firstPress=0;while(!s.orders&&n++<500){if(mode==='active'||mode==='casual'&&n%15===1)E.liveAssist(s);let m=E.liveSecond(s);if(m[0]&&!firstPress)firstPress=n;E.check(s);for(let i=1;i<5;i++)assert(E.queue(s,i)<=E.buffer(s,i))}assert.equal(s.cash,37980);assert.equal(s.receipt.profit,12980);return {seconds:n,firstPress,manualUnits:s.manualUnits}}
const firsts=Object.fromEntries(['active','casual','passive'].map(m=>[m,first(m)]));
assert(firsts.active.seconds<firsts.passive.seconds);assert(firsts.passive.seconds/firsts.active.seconds<1.8);
let old=Old.fresh();Old.accept(old,1);for(let i=0;i<25;i++)Old.liveSecond(old);const before=JSON.parse(Old.encode(old));let migrated=E.decode(Old.encode(old));assert.equal(migrated.cash,before.cash);assert.deepEqual(migrated.jobs,before.jobs);assert.equal(migrated.orders,before.orders);while(!migrated.orders)E.liveSecond(migrated);assert.equal(migrated.cash,37980);assert.equal(migrated.clients['Signal Fires'],1);
assert(E.upgrade(migrated,0));assert.equal(E.slots(migrated),2);assert.equal(migrated.levels[0],1);assert.equal(E.liveRates(migrated)[0],2700);assert(!E.crewHire(migrated,0));
function sim(seed,mode){
 let s=E.fresh(seed),hireAt,pressAt,firstReceipt=0;
 for(let t=0;t<15000;t++){
  if(E.canMove(s)){let lvl=[...s.levels],crew=[...s.crew];assert(E.move(s));assert.deepEqual(s.levels,lvl);assert.deepEqual(s.crew,crew);return {t,hireAt,pressAt,firstReceipt,orders:s.orders,units:s.units,cash:s.cash}}
  if(!s.jobs.length){
   if(s.orders&&!s.levels[0]&&s.cash>=E.upgradeCost(s,0)+22020){assert(E.upgrade(s,0));pressAt=t}
   if(s.orders>=3&&!s.helper&&s.cash>=E.HIRE_COST+22020){assert(E.hire(s));hireAt=t}
   if(!E.gate(s)&&s.orders>=2){let i=E.liveRates(s).indexOf(Math.min(...E.liveRates(s)));if(!s.levels[i]&&s.cash>=E.upgradeCost(s,i)+28000)E.upgrade(s,i)}
   const j=s.offers.find(j=>j.qualification&&j.cost<=s.cash)||s.offers.find(j=>j.cost<=s.cash);assert(j,'affordable offer');assert(E.accept(s,j.id));
  }else if(s.jobs.length<E.slots(s)&&!E.gate(s)&&s.cash>45000){const j=s.offers.find(o=>o.cost<=s.cash-22020);if(j)E.accept(s,j.id)}
  if(mode==='active'||mode==='casual'&&t%15===0)E.liveAssist(s);
  E.liveSecond(s);
  if(s.orders===1&&!firstReceipt)firstReceipt=t;
  if(t%53===0)s=E.decode(E.encode(s));
 }
 throw Error('stuck');
}
const res={};for(let m of ['active','casual','passive']){let arr=Array.from({length:24},(_,i)=>sim(i+1,m));let a=arr.map(x=>x.t/60).sort((a,b)=>a-b);res[m]={min:a[0],median:(a[11]+a[12])/2,max:a[23],hireMedian:arr.map(x=>x.hireAt/60).sort((a,b)=>a-b)[12]}}
let staff=E.fresh();let n=0;while(staff.orders<8&&n++<10000){if(!staff.jobs.length){let j=staff.offers.find(o=>o.cost<=staff.cash);assert(j);E.accept(staff,j.id)}E.liveSecond(staff)}assert(staff.orders>=8);assert(E.hire(staff));for(let i=0;i<3;i++)assert(E.crewHire(staff,i));let j=staff.offers.find(o=>o.cost<=staff.cash&&!o.qualification);assert(j);E.accept(staff,j.id);staff.lastWall=1;let paid=staff.orders;E.liveResume(staff,28800001);assert.equal(staff.orders,paid+1);const cash=staff.cash;E.liveResume(staff,28800001);assert.equal(staff.cash,cash);assert.equal(staff.paid.length,new Set(staff.paid).size);
console.log(JSON.stringify({firsts,garageRuns:72,res,offlineComplete:true,migration:true},null,2));
