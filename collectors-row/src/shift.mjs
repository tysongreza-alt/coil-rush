import {PRODUCTS as P, STAFF, level, price, fmt} from './content.mjs';
import {needsConsignment, supplyNeeds, available, stampBook} from './sim.mjs';

const task=(title,detail,action,label,id='',progress=null)=>({title,detail,action,label,id,progress});
const ring=(s,title,detail,progress)=>task(title,detail,'serve',s.staff.includes('cashier')?'Help at checkout':'Serve customer','',progress);
export function shiftTask(s){
 const staffed=id=>s.staff.includes(id);
 const stocked=s.shelves.some(r=>r.n),canFill=s.shelves.some(r=>r.p&&s.inventory[r.p]>0&&r.n<s.capacity);
 if(!s.open)return task('Open for business','Customers and employees are waiting outside.','toggle','Open shop','open');
 if(!s.speed)return task('Resume your shift','The shop clock is paused.','speed','Resume at 1×',1);
 if(!stocked&&!s.case.length&&!(s.autoList&&Object.keys(s.cards).some(k=>available(s,k)>0))){
  if(canFill)return task('The shelves are empty','Bring stock from the back room so customers can buy again.','restock','Fill the shelves');
  if(needsConsignment(s))return task('Get back in business','Sell a supplier’s pack to earn enough for your next one.','consign','Sell supplier pack');
  if(!s.shelves.some(r=>r.p))return task('Give a rack a product','Choose merchandise for a rack. It fills from available stock.','shelves','Set up a rack');
  const id=s.shelves.filter(r=>r.p).map(r=>r.p).sort((a,b)=>P[a].cost-P[b].cost)[0];
  const qty=Math.min(12,Math.floor(s.cash/P[id].cost));
  if(qty)return task('Get a delivery',P[id].name+' is out. This order goes to the stockroom.','quickOrder','Order '+qty+' · '+fmt(qty*P[id].cost),id);
  return task('Find affordable stock','Change a rack to a product you own or can afford.','shelves','Choose merchandise');
 }
 if(s.sold<3)return ring(s,'Serve your first 3 customers','Tap once to sell a pack. Watch the shopper leave with it and your cash go up.',[s.sold,3,'sold']);
 if(!s.firstRefill&&canFill&&!staffed('stocker'))return task('Refill the booster rack','Each sale leaves a gap. Move packs from the back room onto the shelf.','restock','Refill rack');
 if(!s.stampClaims&&stampBook(s).ready&&!staffed('cashier')&&level(s)<2)
  return task('Your first reward pack','Five customers filled your first stamp card. Open the free Origins booster and keep all five cards.','reward','Open reward pack');
 if(!staffed('cashier')){
  if(level(s)>=2&&s.cash>=STAFF.cashier.cost)return task('Give Mara the register','Mara can handle a customer every 5 shop seconds, even while you open packs.','hire','Hire Mara · $120','cashier');
  return ring(s,'Hire your first cashier',level(s)<2?'Each sale earns 1 XP. Reach 12 XP to hire Mara.':'Save $120 to put Mara on checkout.',level(s)<2?[s.xp,12,'XP']:[s.cash,STAFF.cashier.cost,'cash']);
 }
 const deckCost=Math.max(0,6-(s.inventory.deck||0))*P.deck.cost;
 if(s.shelves.some(r=>!r.p)&&!s.shelves.some(r=>r.p==='deck')&&s.cash>=deckCost)
  return task('Put starter decks on sale','Mara runs checkout. Use your empty rack to sell starter decks for '+fmt(price(s,P.deck))+' each.','deckRack',deckCost?'Stock decks · '+fmt(deckCost):'Stock starter decks');
 if(!s.opened&&(s.inventory.origins||0)>0)return task('Open your first booster','Your cashier has the counter. Open a stockroom pack to discover five cards for your album.','firstPack','Open 1 booster');
 for(const [id,role,benefit] of [['stocker','stock associate','Kit fills gaps in the racks using your deliveries.'],['buyer','buyer','Nell orders cartons automatically while protecting your cash reserve.']]){
  if(staffed(id))continue;
  const employee=STAFF[id],name=employee.name.split(' ')[0],xp=12*(employee.level-1)**2;
  if(level(s)>=employee.level&&s.cash>=employee.cost)return task('Hire your '+role,benefit,'hire','Hire '+name+' · '+fmt(employee.cost),id);
  const byXp=s.xp<xp;
  return ring(s,'Work toward hiring '+name,benefit+' '+(byXp?'Reach level '+employee.level+'.':'Save '+fmt(employee.cost)+'.'),byXp?[s.xp,xp,'XP']:[s.cash,employee.cost,'cash']);
 }
 if(!s.tables&&s.cash>=18000)return task('Host a league night','Install a table so four players can enter your first event.','table','Build table · $180');
 if(s.tables&&s.guests>=4*s.tables&&(s.inventory.origins||0)>=2*s.tables)return task('Your league players are ready','Use prize packs to host a paid event and earn shop XP.','league','Host league night');
 if(!s.machine&&s.cash>=32000)return task('Build an opening bench','Open boosters in batches and keep your best pulls.','machine','Build bench · $320');
 return ring(s,'Grow your card shop','Your team handles the floor. Help move the line or visit Packs to build your collection.',null);
}
export function crewActivity(s,id,now){
 const count=s.crew[id],off=!s.open?'Shop closed':!s.speed?'Shift paused':'';
 if(off)return off;
 if(id==='cashier'){
  const canSell=s.shelves.some(r=>r.n)||s.case.length||(s.autoList&&Object.keys(s.cards).some(k=>available(s,k)>0));
  if(!canSell)return 'Waiting for merchandise';
  return 'Next checkout in '+Math.max(0,Math.ceil((s.last+5000/s.speed-now)/1000))+'s';
 }
 if(id==='stocker'){
  if(count&&now-s.crew.restockedAt<4500)return 'Refilled rack '+(s.crew.rack+1);
  if(!s.shelves.some(r=>r.p))return 'Waiting for a rack assignment';
  if(s.shelves.every(r=>!r.p||r.n===s.capacity))return 'Racks full';
  if(s.shelves.some(r=>r.p&&r.n<s.capacity&&s.inventory[r.p]>0))return 'Preparing a refill';
  return 'Waiting for a delivery';
 }
 if(!s.autoBuy)return 'Ordering switched off';
 if(count&&now-s.crew.orderedAt<4500)return 'Delivery received';
 const low=supplyNeeds(s);
 if(!s.shelves.some(r=>r.p))return 'Waiting for a rack assignment';
 if(!low.length)return 'Enough stock on hand';
 return low.some(id=>s.cash-P[id].cost*12>=s.reserve)?'Preparing an order':'Waiting for cash above reserve';
}
