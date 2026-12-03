import {PRODUCTS,SETS,STAFF,POOLS,BY_ID,level,price,key,splitKey,quote,fmt} from './content.mjs';
export const MAX_AWAY=8*3600000;
export const POS=[[38,64],[56,73],[29,77],[66,59],[48,50],[49,87]];
export function fresh(now=Date.now(),seed=Math.floor(Math.random()*4294967296)){
 return {version:2,name:'Lantern House',cash:50000,xp:0,sold:0,revenue:0,profit:0,wages:0,purchases:0,investment:0,packCosts:0,
 inventory:{origins:36},shelves:[{p:'origins',n:12,pos:0,rot:false},{p:null,n:0,pos:1,rot:false}],capacity:12,prices:{},
 staff:[],trained:[],cards:{},locks:[],found:{},case:[],events:[],open:true,speed:1,last:now,seed:seed>>>0,
 crew:{cashier:0,stocker:0,buyer:0,rack:0,restockedAt:0,orderedAt:0},firstRefill:false,stampStart:0,stampClaims:0,autoBuy:false,autoList:false,reserve:20000,machine:false,machineSet:'origins',autoOpen:false,machineEvery:10,
 tables:0,guests:0,tournaments:0,opened:0,layoutUndo:null,sound:false,music:false,motion:true,battery:false,tutorial:true};
}
export function random(s){s.seed=(Math.imul(1664525,s.seed)+1013904223)>>>0;return s.seed/4294967296}
function need(ok,msg){if(!ok)throw Error(msg)}
function spend(s,n){need(s.cash>=n,'More shop cash needed.');s.cash-=n}
export function log(s,msg){s.events.unshift(msg);s.events.length=Math.min(24,s.events.length)}
function checkQty(n,max){need(Number.isInteger(n)&&n>=1&&n<=max,'Choose a valid quantity.')}
export function order(s,id,n){
 const p=PRODUCTS[id];need(p&&level(s)>=p.level,'This product is still locked.');checkQty(n,1000);spend(s,p.cost*n);
 s.inventory[id]=(s.inventory[id]||0)+n;s.purchases+=p.cost*n;return 'Received '+n+' × '+p.name;
}
export function fillShelf(s,index){
 const shelf=s.shelves[index];
 if(!shelf?.p)return 0;
 const n=Math.min(s.capacity-shelf.n,s.inventory[shelf.p]||0);
 if(n>0){shelf.n+=n;s.inventory[shelf.p]-=n}
 return n;
}
export function restock(s){
 return s.shelves.reduce((count,_,index)=>count+fillShelf(s,index),0);
}
export function assign(s,i,id){
 const shelf=s.shelves[i];need(shelf&&(!id||(PRODUCTS[id]&&level(s)>=PRODUCTS[id].level)),'Choose an available product.');
 if(shelf.p)s.inventory[shelf.p]=(s.inventory[shelf.p]||0)+shelf.n;
 shelf.p=id||null;shelf.n=0;restock(s);return 'Shelf assignment saved';
}
export function openPacks(s,set,n,now=Date.now()){
 need(SETS.includes(set),'Choose a booster.');checkQty(n,s.machine?1000:25);need((s.inventory[set]||0)>=n,'Order more packs for the stockroom.');
 s.inventory[set]-=n;s.profit-=PRODUCTS[set].cost*n;s.packCosts+=PRODUCTS[set].cost*n;
 return revealCards(s,set,n,now);
}
export function stampBook(s){
 const earned=s.sold-s.stampStart,books=Math.floor((earned+5)/10);
 return {ready:books-s.stampClaims,remaining:5+books*10-earned};
}
export function openReward(s,now){
 need(stampBook(s).ready>0,'Finish a stamp card first.');
 s.stampClaims++;
 return revealCards(s,'origins',1,now);
}
function revealCards(s,set,n,now){
 const result=[];
 for(let i=0;i<n*5;i++){const r=random(s),tier=r<.63?'common':r<.92?'uncommon':r<.995?'rare':'mythic';
 const pool=POOLS[set][tier],card=pool[Math.floor(random(s)*pool.length)],v=random(s),f=v<.01?2:v<.09?1:0,k=key(card.id,f);
 const isNew=!s.found[k];s.found[k]??=now;s.cards[k]=(s.cards[k]||0)+1;result.push({k,isNew});}
 s.opened+=n;s.xp+=Math.max(1,Math.floor(n/2));return result;
}
export const marketPeriod=s=>Math.floor(s.sold/40);
export const available=(s,k)=>s.locks.includes(k)?0:Math.max(0,(s.cards[k]||0)-1-s.case.filter(x=>x.k===k).length);
export function listCard(s,k,ask){
 need(available(s,k)>0,'The first copy and locked cards stay in your album.');need(s.case.length<8,'Your case is full.');
 const {card,finish}=splitKey(k),q=quote(card,finish,marketPeriod(s));ask=ask??q;
 need(Number.isSafeInteger(ask)&&ask>=1&&ask<=q*3,'Choose a price within three times the market.');
 s.case.push({k,ask});return 'Placed in the glass case';
}
function bestDuplicate(s){return Object.keys(s.cards).filter(k=>available(s,k)>0).sort((a,b)=>{
 const x=splitKey(a),y=splitKey(b);return quote(y.card,y.finish,marketPeriod(s))-quote(x.card,x.finish,marketPeriod(s))})[0]}
export function bulkQuote(s,apply=false){
 let total=0,n=0;for(const k of Object.keys(s.cards)){const d=available(s,k);if(!d)continue;
 const {card,finish}=splitKey(k);total+=d*Math.max(1,Math.floor(quote(card,finish,marketPeriod(s))*.68));n+=d;if(apply)s.cards[k]-=d}
 if(apply){s.cash+=total;s.revenue+=total;s.profit+=total}return {n,total};
}
export function supplyNeeds(s){
 return [...new Set(s.shelves.map(x=>x.p).filter(Boolean))].filter(id=>
  s.shelves.reduce((n,r)=>n+(r.p===id?r.n:0),s.inventory[id]||0)<s.capacity);
}
export function workStockroom(s,now){
 if(!s.open||!s.speed)return;
 if(s.autoBuy&&s.staff.includes('buyer'))for(const id of supplyNeeds(s)){
  if(s.cash-PRODUCTS[id].cost*12<s.reserve)continue;
  order(s,id,12);s.crew.buyer+=12;s.crew.orderedAt=now;
 }
 if(s.staff.includes('stocker'))s.shelves.forEach((rack,index)=>{
  const n=fillShelf(s,index);
  if(n){s.crew.stocker+=n;s.crew.rack=index;s.crew.restockedAt=now}
 });
}
export function sale(s,now=Date.now(),onSale,automatic=false){
 if(!s.open)return null;workStockroom(s,now);
 if(s.autoList&&s.case.length<8){const k=bestDuplicate(s);if(k)listCard(s,k)}
 const shelves=s.shelves.filter(x=>x.n>0);let wage=s.staff.reduce((a,id)=>a+STAFF[id].wage,0);
 let revenue,cost=0,name,shelfIndex=-1;
 if(s.case.length&&(!shelves.length||random(s)<.36)){
 const index=Math.floor(random(s)*s.case.length),entry=s.case[index],{card,finish}=splitKey(entry.k);
 if(random(s)>Math.min(1,(quote(card,finish,marketPeriod(s))/entry.ask)**2))return null;
 revenue=entry.ask;wage=Math.min(wage,Math.floor(revenue*.10));name=card.name;s.case.splice(index,1);s.cards[entry.k]--;
 }else{
 if(!shelves.length)return null;const shelf=shelves[Math.floor(random(s)*shelves.length)],p=PRODUCTS[shelf.p];
 revenue=price(s,p);cost=p.cost;if(random(s)>Math.min(1,(p.retail/revenue)**2)||revenue<=wage)return null;
 name=p.name;shelfIndex=s.shelves.indexOf(shelf);shelf.n--;
 }
 s.cash+=revenue-wage;s.revenue+=revenue;s.wages+=wage;s.profit+=revenue-cost-wage;s.sold++;s.guests=Math.min(256,s.guests+1);s.xp++;
 if(s.machine&&s.autoOpen&&s.sold%s.machineEvery===0&&s.cash>=s.reserve&&(s.inventory[s.machineSet]||0)>0)openPacks(s,s.machineSet,1,now);
 if(automatic)s.crew.cashier++;
 if(onSale)onSale({name,shelf:shelfIndex,net:revenue-wage});
 return name+' · '+fmt(revenue);
}
export function away(s,now){
 const elapsed=Math.min(MAX_AWAY,Math.max(0,now-s.last));s.last=Math.max(now,s.last);
 if(!s.open||!s.speed||!s.staff.includes('cashier')||elapsed<60000)return 0;
 const n=Math.floor(elapsed/(s.trained.includes('cashier')?12000:24000)),before=s.sold;
 for(let i=0;i<n;i++)sale(s,now,undefined,true);if(s.sold>before)log(s,'While away · '+(s.sold-before)+' sales');return s.sold-before;
}
export function purchase(s,type,id){
 let cost,msg,apply;
 switch(type){
 case 'hire':{const e=STAFF[id];need(e&&!s.staff.includes(id)&&level(s)>=e.level,'This hire is unavailable.');cost=e.cost;msg=e.name+' joined the shop';apply=()=>{s.staff.push(id);if(id==='buyer')s.autoBuy=true};break}
 case 'train':need(id==='cashier'&&s.staff.includes(id)&&!s.trained.includes(id),'Training unavailable.');cost=18000;msg='Cashier trained for faster away service';apply=()=>s.trained.push(id);break;
 case 'expand':need(s.shelves.length<18,'All shelf bays are installed.');cost=8000*s.shelves.length;msg='New shelf installed';apply=()=>s.shelves.push({p:null,n:0,pos:Array.from({length:18},(_,i)=>i).find(i=>!s.shelves.some(x=>x.pos===i)),rot:false});break;
 case 'capacity':need(s.capacity<300,'Shelves are fully upgraded.');cost=1500*s.capacity;msg='Added six spaces to every shelf';apply=()=>{s.capacity+=6;restock(s)};break;
 case 'machine':need(!s.machine&&level(s)>=4,'Requires level 4.');cost=32000;msg='Opening bench installed';apply=()=>{s.machine=true};break;
 case 'table':need(s.tables<6&&level(s)>=3,'Requires level 3 and an available table bay.');cost=18000*(s.tables+1);msg='League table installed';apply=()=>s.tables++;break;
 default:throw Error('Unknown upgrade');
 }
 spend(s,cost);s.investment+=cost;apply();return msg;
}
export function league(s){
 const seats=4*s.tables,prizes=s.tables*2;need(s.open&&seats>0&&s.guests>=seats&&(s.inventory.origins||0)>=prizes,'Fill the seats and provide Origins prize packs.');
 s.inventory.origins-=prizes;s.guests-=seats;s.cash+=seats*250;s.revenue+=seats*250;s.profit+=seats*250-prizes*200;
 s.tournaments++;s.xp+=seats;return 'League night · '+seats+' guests · '+fmt(seats*250)+' ticket sales';
}
export function move(s,i,delta,rotate=false){
 const shelf=s.shelves[i];need(shelf,'Unknown shelf');s.layoutUndo=s.shelves.map(x=>[x.pos,x.rot]);
 if(rotate){shelf.rot=!shelf.rot;return}
 const target=(shelf.pos+delta+Math.max(6,s.shelves.length))%Math.max(6,s.shelves.length);
 const other=s.shelves.find(x=>x.pos===target);if(other)other.pos=shelf.pos;shelf.pos=target;
}

export function tradeLot(s){
 const sets=SETS.filter(id=>PRODUCTS[id].level<=level(s));
 const rotation=Math.floor(s.sold/8),set=sets[rotation%sets.length];
 const pool=POOLS[set].rare,card=pool[Math.floor(rotation/sets.length)%pool.length];
 const k=key(card.id,0),market=quote(card,0,marketPeriod(s));
 return {k,card,market,cost:4*Math.ceil(market*.76),quantity:4};
}
export function buyLot(s,expected,now=Date.now()){
 const lot=tradeLot(s);need(lot.k===expected,'The trade offer changed. Check the new listing.');
 spend(s,lot.cost);s.profit-=lot.cost;s.purchases+=lot.cost;
 s.cards[lot.k]=(s.cards[lot.k]||0)+lot.quantity;s.found[lot.k]??=now;
 return 'Bought four copies of '+lot.card.name+' · '+fmt(lot.cost);
}
export function needsConsignment(s){
 return s.cash<PRODUCTS.origins.cost&&!Object.values(s.inventory).some(n=>n>0)&&!s.shelves.some(x=>x.n>0)&&!s.case.length;
}
export function consignment(s){
 need(s.open&&needsConsignment(s),'Supplier consignment is available when stock and working cash run out.');
 // Supplier retains title. One $4 sale repays the $2 advance at checkout.
 s.cash+=200;s.revenue+=400;s.profit+=200;s.sold++;s.xp++;s.guests=Math.min(256,s.guests+1);
 return 'Sold one supplier-owned pack · $2.00 retained to buy stock';
}

export function stockStarterDecks(s){
 const rack=s.shelves.findIndex(r=>!r.p);
 need(rack>=0&&level(s)>=2,'An empty rack and level 2 are required.');
 const needed=Math.max(0,6-(s.inventory.deck||0));
 if(needed)order(s,'deck',needed);
 assign(s,rack,'deck');
 return 'Starter decks on rack '+(rack+1)+' · '+fmt(price(s,PRODUCTS.deck))+' each';
}
