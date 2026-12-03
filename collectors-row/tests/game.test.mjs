import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {fresh,order,sale,restock,assign,purchase,move,openPacks,bulkQuote,available,listCard,away,league,tradeLot,buyLot,consignment,MAX_AWAY} from '../src/sim.mjs';
import {POOLS,SETS,CARDS,quote,PRODUCTS} from '../src/content.mjs';
import {loadSlot,persist,slotKey,decode,validate,LEGACY} from '../src/saves.mjs';
const fixed=1780000000000,shop=()=>fresh(fixed,419);
const stocked=s=>Object.values(s.inventory).reduce((a,n)=>a+n,0)+s.shelves.reduce((a,x)=>a+x.n,0);
const copies=s=>Object.values(s.cards).reduce((a,n)=>a+n,0);
class Storage{
 data=new Map();
 getItem(k){return this.data.get(k)??null}
 setItem(k,v){this.data.set(k,v)}
}
test('42 distinct illustrated subjects, four complete rarity pools and 18 archived plates',()=>{
 assert.equal(CARDS.filter(c=>!c.archive).length,42);assert.equal(CARDS.length,60);
 assert.equal(new Set(CARDS.filter(c=>!c.archive).map(c=>c.image)).size,42);
 for(const set of SETS)for(const pool of Object.values(POOLS[set]))assert.ok(pool.length&&pool.every(c=>!c.archive));
 for(const c of CARDS)assert.ok(existsSync(new URL('../art/cards/'+c.image+'.webp',import.meta.url)));
});
test('stock conserves through reassignments, moves, rotation and expansion',()=>{
 const s=shop();order(s,'origins',12);assert.equal(s.cash,47600);assign(s,1,'origins');assert.equal(stocked(s),60);
 move(s,1,1);purchase(s,'expand');validate(s);move(s,1,1,true);
 assign(s,0,'');restock(s);assert.equal(stocked(s),60);
 sale(s,fixed);assert.equal(stocked(s),59);assert.equal(s.profit,200);
 const initial=structuredClone(s);for(const n of [0,-1,1.5,1001,Infinity])assert.throws(()=>order(s,'origins',n));
 assert.deepEqual(s,initial);
});
test('listed, favorite and first copies survive bulk liquidation',()=>{
 const s=shop(),k='origins-2~0';s.cards[k]=6;s.found[k]=fixed;listCard(s,k,8);assert.equal(available(s,k),4);
 s.locks=['origins-6~2'];s.cards[s.locks[0]]=3;assert.equal(bulkQuote(s,true).n,4);assert.equal(s.cards[k],2);
 s.shelves.forEach(x=>{x.n=0;x.p=null});s.staff=['cashier','buyer','stocker'];for(let i=0;i<100&&s.case.length;i++)sale(s,fixed);
 assert.equal(s.cards[k],1);assert.equal(s.cards[s.locks[0]],3);assert.equal(s.sold,1);validate(s);
});
test('100,000 seeded draws conserve inventory and produce plausible published odds',()=>{
 const s=shop();s.machine=true;const tally={},fin=[0,0,0];let receipts=0,cost=0;
 for(const set of SETS){s.inventory[set]=5000;for(let n=0;n<5;n++){const draws=openPacks(s,set,1000,fixed);assert.equal(draws.length,5000);
 for(const {k} of draws){const [id,f]=k.split('~');const c=CARDS.find(x=>x.id===id);assert.equal(c.set,set);tally[c.rarity]=(tally[c.rarity]||0)+1;fin[+f]++}}
 cost+=PRODUCTS[set].cost*5000;assert.equal(s.inventory[set],0)}
 assert.equal(copies(s),100000);assert.equal(s.packCosts,cost);receipts=bulkQuote(s,true).total;assert.ok(receipts<cost);
 assert.ok(tally.mythic>400&&tally.mythic<600);assert.ok(Math.abs(tally.common/100000-.63)<.012);
 assert.ok(Math.abs(fin[1]/100000-.08)<.007&&Math.abs(fin[2]/100000-.01)<.003);validate(s);
 console.log('Draw simulation',JSON.stringify({tally,fin,bulkRecovery:(receipts/cost).toFixed(3)}));
});
test('100,000 retail transactions reconcile cash, cost, wages and remaining units',()=>{
 const s=shop();s.xp=450;s.staff=['cashier','stocker','buyer'];s.autoBuy=true;
 for(let i=0;i<100000;i++)assert.ok(sale(s,fixed));
 assert.equal(s.cash,50000+s.revenue-s.wages-s.purchases);assert.equal(s.wages,6500000);assert.equal(s.profit,100000*135);
 assert.equal(stocked(s),48+s.purchases/200-100000);validate(s);
});
test('offline limit, replay, closure, pause, rollback and buyer reserve',()=>{
 const s=shop();s.staff=['cashier','stocker','buyer'];s.xp=400;s.autoBuy=true;s.trained=['cashier'];
 const n=away(s,fixed+3*MAX_AWAY);assert.equal(n,2400);assert.equal(away(s,fixed+3*MAX_AWAY),0);
 assert.equal(away(s,fixed),0);assert.equal(s.last,fixed+3*MAX_AWAY);
 s.speed=0;assert.equal(away(s,s.last+MAX_AWAY),0);s.speed=1;s.open=false;assert.equal(away(s,s.last+MAX_AWAY),0);
 s.open=true;s.reserve=s.cash+100000000;const bought=s.purchases,remain=stocked(s);assert.equal(away(s,s.last+MAX_AWAY),remain);assert.equal(s.purchases,bought);
});
test('automated opening consumes owned packs only at the configured interval',()=>{
 const s=shop();s.machine=true;s.autoOpen=true;s.machineEvery=5;s.staff=['stocker'];
 for(let i=0;i<10;i++)sale(s,fixed);assert.equal(s.opened,2);assert.equal(copies(s),10);assert.equal(stocked(s),48-10-2);
 s.reserve=s.cash+9999999;for(let i=0;i<10;i++)sale(s,fixed);assert.equal(s.opened,2);
});
test('tournaments consume prizes and registrations atomically',()=>{
 const s=shop();s.xp=60;purchase(s,'table');for(let i=0;i<4;i++)sale(s,fixed);
 const cash=s.cash,stock=stocked(s);league(s);assert.equal(s.cash,cash+1000);assert.equal(stocked(s),stock-2);assert.equal(s.guests,0);
 assert.throws(()=>league(s));assert.equal(s.tournaments,1);
});
test('dealer lots fund a singles-only business with real inventory',()=>{
 const s=shop();s.shelves.forEach(x=>x.n=0);s.autoList=true;s.staff=['cashier'];const start=s.cash;
 for(let i=0;i<100;i++){const lot=tradeLot(s);buyLot(s,lot.k,fixed);while(Object.keys(s.cards).some(k=>available(s,k))||s.case.length)sale(s,fixed)}
 assert.ok(s.cash>start);assert.equal(s.sold+copies(s),400);assert.equal(s.cash,start+s.revenue-s.purchases-s.wages);validate(s);
});
test('consignment recovers an empty shop without a repeatable grant',()=>{
 const s=shop();s.cash=0;s.inventory={};s.shelves.forEach(x=>x.n=0);consignment(s);assert.equal(s.cash,200);assert.throws(()=>consignment(s));
 order(s,'origins',1);restock(s);assert.ok(sale(s,fixed));
});
test('every original collectible, inventory balance, wage role and price migrates',()=>{
 const legacy={version:1,cash:312.45,xp:54,sold:70,revenue:488.01,profit:-1.21,last:fixed,
 inventory:{frost:17,origins:3},shelves:[{p:'frost',n:8},{p:null,n:0}],price:{frost:10.75},capacity:18,
 cards:Object.fromEntries(Array.from({length:72},(_,i)=>[i,i+1])),staff:['cashier'],open:true,autoBuy:false,speed:4,events:['Old entry']};
 const db=new Storage();db.setItem(LEGACY,JSON.stringify(legacy));const {state:s}=loadSlot(db,1);assert.equal(s.cash,31245);assert.equal(s.prices.frost,1075);
 assert.equal(s.cards['proof-void-6~2'],72);assert.equal(s.cards['origins-1~0'],1);assert.equal(Object.keys(s.cards).length,72);assert.equal(copies(s),2628);
 persist(db,1,s);assert.deepEqual(loadSlot(db,1).state,s);assert.equal(db.getItem(LEGACY),JSON.stringify(legacy));assert.equal(loadSlot(db,2).state.cash,50000);
});
test('two recovery copies, invalid imports and interrupted writes',()=>{
 const db=new Storage(),s=shop();for(let i=0;i<3;i++){s.cash+=10;persist(db,1,s)}
 const k=slotKey(1);db.setItem(k,'broken');assert.equal(loadSlot(db,1).state.cash,50020);db.setItem(k+'.a','broken');assert.equal(loadSlot(db,1).state.cash,50010);
 db.setItem(k+'.b','broken');assert.throws(()=>loadSlot(db,1));const before=[...db.data];s.cash=-3;assert.throws(()=>persist(db,1,s));assert.deepEqual([...db.data],before);
 for(const mutate of [s=>s.cards['bad']=5,s=>s.inventory.origins=-1,s=>s.staff=['nobody'],s=>s.case=[{k:'origins-1~0',ask:4}],s=>s.version=3]){const x=shop();mutate(x);assert.throws(()=>decode(JSON.stringify(x)))}
 const good=new Storage();persist(good,1,shop());const original=good.getItem(k);
 good.setItem=(name,val)=>{if(name===k)throw Error('QuotaExceeded');good.data.set(name,val)};
 assert.throws(()=>persist(good,1,{...shop(),cash:1111}));assert.equal(good.getItem(k),original);
});
test('deterministic seed and market bounds',()=>{
 const a=shop(),b=shop();assert.deepEqual(openPacks(a,'origins',10,fixed),openPacks(b,'origins',10,fixed));assert.deepEqual(a,b);
 for(const c of CARDS){const prices=Array.from({length:36},(_,n)=>quote(c,2,n));assert.ok(Math.min(...prices)>0);assert.equal(prices[0],prices[12])}
});
test('visible checkout receipt reflects the exact shelf and post-payroll proceeds',()=>{
 const s=shop();s.staff=['cashier'];let receipt;
 const before=s.cash;assert.ok(sale(s,fixed,e=>{receipt=e}));
 assert.equal(receipt.shelf,0);assert.equal(receipt.net,s.cash-before);
 assert.equal(receipt.name,PRODUCTS.origins.name);assert.equal(s.shelves[0].n,11);
 s.open=false;receipt=null;sale(s,fixed,e=>{receipt=e});assert.equal(receipt,null);
});
test('tap-to-refill moves stock only into the selected shelf',async()=>{
 const {fillShelf}=await import('../src/sim.mjs');const s=shop();
 s.shelves[0].n=3;s.shelves[1]={p:'origins',n:1,pos:1,rot:false};
 const count=stocked(s);assert.equal(fillShelf(s,1),11);assert.equal(s.shelves[0].n,3);
 assert.equal(stocked(s),count);assert.equal(fillShelf(s,1),0);
});

test('opening shift teaches selling, refill, earned booster, hiring and stocking better goods',async()=>{
 const {shiftTask}=await import('../src/shift.mjs');
 const {openReward,stockStarterDecks,stampBook}=await import('../src/sim.mjs');
 const s=shop();assert.equal(shiftTask(s).title,'Serve your first 3 customers');
 for(let i=0;i<3;i++)sale(s,fixed);assert.equal(shiftTask(s).action,'restock');
 restock(s);s.firstRefill=true;for(let i=0;i<2;i++)sale(s,fixed);
 assert.equal(shiftTask(s).action,'reward');const before=stocked(s),cash=s.cash,costs=s.packCosts;
 assert.equal(openReward(s,fixed).length,5);assert.equal(stocked(s),before);assert.equal(s.cash,cash);assert.equal(s.packCosts,costs);
 assert.throws(()=>openReward(s,fixed));assert.equal(stampBook(s).remaining,10);
 while(s.xp<12)sale(s,fixed);
 assert.equal(shiftTask(s).id,'cashier');purchase(s,'hire','cashier');
 assert.equal(shiftTask(s).action,'deckRack');stockStarterDecks(s);
 assert.equal(s.shelves[1].n,6);assert.equal(s.shelves[1].p,'deck');validate(s);
});
test('staff counters reflect actual jobs, buyer switch and reserve',async()=>{
 const {workStockroom}=await import('../src/sim.mjs');const {crewActivity}=await import('../src/shift.mjs');
 const s=shop();s.xp=451;s.cash=220000;purchase(s,'hire','buyer');assert.ok(s.autoBuy);
 s.inventory.origins=0;s.shelves[0].n=3;s.reserve=s.cash;
 workStockroom(s,fixed);assert.equal(s.crew.buyer,0);assert.match(crewActivity(s,'buyer',fixed),/reserve/);
 s.reserve=0;purchase(s,'hire','stocker');workStockroom(s,fixed);
 assert.equal(s.crew.buyer,12);assert.equal(s.crew.stocker,9);assert.equal(s.crew.rack,0);
 purchase(s,'hire','cashier');sale(s,fixed);assert.equal(s.crew.cashier,0);sale(s,fixed,null,true);
 assert.equal(s.crew.cashier,1);workStockroom(s,fixed+5000);assert.equal(s.crew.stocker,11);validate(s);
});
test('personal opening day reopens once and protects other shops and the prior save',async()=>{
 const {openingDay,priorShop}=await import('../src/saves.mjs');
 const db=new Storage(),old=shop();sale(old,fixed);old.staff=['cashier'];persist(db,2,old);persist(db,1,old);
 const freshState=openingDay(db,2,fixed+900).state;assert.equal(freshState.sold,0);assert.deepEqual(freshState.staff,[]);
 assert.equal(decode(db.getItem(priorShop(2))).sold,1);assert.equal(loadSlot(db,1).state.sold,1);
 sale(freshState,fixed+999);persist(db,2,freshState);assert.equal(openingDay(db,2).state.sold,1);
 assert.equal(openingDay(db,1).state.sold,1);
});
