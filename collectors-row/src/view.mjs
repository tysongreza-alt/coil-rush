import {floorMarkup} from './floor.mjs';
import {PRODUCTS as P,SETS,STAFF,CARDS,FINISH,ELEMENTS,VERSION,level,price,fmt,key,splitKey,quote} from './content.mjs';
import {available,bulkQuote,marketPeriod,tradeLot,needsConsignment} from './sim.mjs';
export const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paths={Shop:'M3 10l2-6h14l2 6-2 2-3-2-4 2-4-2-3 2zM4 12v8h16v-8M9 20v-6h6v6',Supply:'M3 7l9-4 9 4-9 5zM3 7v11l9 4 9-4V7M12 12v10M7 5l9 5',Packs:'M6 3h12v18H6zM6 6h12M6 18h12M12 8l3 4-3 4-3-4z',Album:'M3 4h7l2 2 2-2h7v15h-7l-2 2-2-2H3zM12 6v15',Office:'M3 20h18M5 16V9h3v7M11 16V4h3v12M17 16v-5h3v5',Case:'M3 5h18v12H3zM3 17l-1 3h20l-1-3M8 8l-2 3M12 8l-3 4',League:'M5 4h14v4c0 5-3 7-7 7s-7-2-7-7zM5 6H2v2c0 3 2 4 5 4m12-6h3v2c0 3-2 4-5 4m-5 3v5m-4 0h8'};
export const icon=n=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[n]+'"/></svg>';
export const navs=['Shop','Supply','Packs','Album','Office'];
export const btn=(a,label,id='',css='',disabled=false)=>'<button data-a="'+a+'" data-id="'+esc(id)+'" class="'+css+'" '+(disabled?'disabled':'')+'>'+label+'</button>';
export const select=(id,values,value,label)=>'<label>'+label+'<select id="'+id+'">'+values.map(([v,l])=>'<option value="'+esc(v)+'" '+(v===value?'selected':'')+'>'+esc(l)+'</option>').join('')+'</select></label>';
export const section=(ey,title,body)=>'<section class="paper"><div class="eyebrow">'+ey+'</div><h3>'+title+'</h3>'+body+'</section>';
export const stats=arr=>'<div class="stats">'+arr.map(([name,v])=>'<div><small>'+name+'</small><strong>'+v+'</strong></div>').join('')+'</div>';
export const productArt=id=>'art/'+(SETS.includes(id)?'booster'+(id==='origins'?'':'-'+id):'product-'+id)+'.webp';
const goods=s=>Object.values(P).filter(p=>p.level<=level(s));
const title=(ey,h,side='')=>'<div class="herohead"><div><div class="eyebrow">'+ey+'</div><h2>'+h+'</h2></div>'+side+'</div>';
function nextUpgrade(s){
  const choices=[
    ['cashier','hire','cashier','Hire Mara','Automatic checkout every 5 shop seconds.',2,STAFF.cashier.cost],
    ['stocker','hire','stocker','Hire Kit','Refills assigned racks from storage.',3,STAFF.stocker.cost],
    ['table','table','','Install a league table','Seat four local players and earn entry fees.',3,18000],
    ['machine','machine','','Build an opening bench','Open larger batches and schedule pack openings.',4,32000],
    ['buyer','hire','buyer','Hire Nell','Reorders low stock above your cash reserve.',6,STAFF.buyer.cost]
  ];
  const choice=choices.find(([k])=>!(s.staff.includes(k)||(k==='table'&&s.tables)||(k==='machine'&&s.machine)));
  if(choice)return choice;
  if(s.shelves.length<18)return ['expand','expand','','Add a display rack','Set up another product on the sales floor.',1,8000*s.shelves.length];
  if(s.capacity<300)return ['capacity','capacity','','Deepen the shelves','Add six stock spaces to every rack.',1,1500*s.capacity];
  return null;
}
function upgradePanel(s){
  const u=nextUpgrade(s);if(!u)return '';
  const [,action,id,name,benefit,required,cost]=u;
  const xpTarget=12*(required-1)**2,locked=level(s)<required,ready=!locked&&s.cash>=cost;
  const current=locked?s.xp:Math.min(s.cash,cost),target=locked?xpTarget:cost;
  const status=locked?'Level '+required+' · '+s.xp+' / '+xpTarget+' XP':ready?'Ready to buy':fmt(s.cash)+' / '+fmt(cost);
  return '<section class="upgrade-board"><div class="upgrade-icon">'+icon(action==='hire'?'Shop':'Office')+'</div><div class="upgrade-text"><small>Next upgrade</small><h3>'+name+'</h3><p>'+benefit+'</p><div class="upgrade-progress"><i style="width:'+Math.min(100,current/target*100)+'%"></i></div><small>'+status+'</small></div>'+
    btn(action,fmt(cost),id,'upgrade-buy',!ready)+'</section>';
}
export function shop(s,v){
  const stock=s.shelves.reduce((sum,r)=>sum+r.n,0),storage=Object.values(s.inventory).reduce((a,n)=>a+n,0);
  const lv=level(s),xpNext=12*lv*lv,base=12*(lv-1)**2,room=1+Math.floor(s.shelves[v.shelf].pos/6);
  const shortage=!stock&&!s.case.length,closed=!s.open;
  const restockable=s.shelves.some(r=>r.p&&r.n<s.capacity&&s.inventory[r.p]>0);
  let primary=btn('serve','Ring up sale','','collect',closed);
  if(needsConsignment(s))primary=btn('consign','Sell consignment pack','','collect',closed);
  else if(shortage&&!restockable&&!s.autoList)primary=btn('tab','Order stock','Supply','collect');
  else if(shortage&&restockable)primary=btn('restock','Stock shelves','','collect');
  const roomCount=1+Math.floor(Math.max(...s.shelves.map(x=>x.pos))/6);
  const switchRoom=roomCount>1?'<div class="floor-room-list">'+Array.from({length:roomCount},(_,i)=>btn('room',i===0?'Shop floor':'Annex '+i,i,room===i+1?'selected':'')).join('')+'</div>':'';
  return '<div class="shop-shell"><section class="floor-board"><div class="floor-heading"><div><small>'+ (room===1?'SHOP FLOOR':'ANNEX '+(room-1))+'</small><h2>'+esc(s.name)+'</h2></div><button class="business-switch" data-a="toggle" data-id="open" aria-label="'+(closed?'Open shop':'Close shop')+'"><i class="'+(closed?'closed':'')+'"></i>'+(closed?'Closed':'Open')+'</button></div>'+
    floorMarkup(s,v.shelf)+switchRoom+
    '<div class="floor-hud"><div><small>On shelves</small><strong>'+stock+'</strong></div><div><small>Storage</small><strong>'+storage+'</strong></div><div><small>Items sold</small><strong>'+s.sold+'</strong></div></div></section>'+
    '<div class="operation-stack"><section class="counter-board"><div class="counter-head"><div><small>CHECKOUT</small><h3>'+ (closed?'Shop closed':s.staff.includes('cashier')?'Mara’s register':'Your register')+'</h3></div><span class="register-mode">'+(s.staff.includes('cashier')?(s.speed?'Auto · '+(5/s.speed)+'s':'Paused'):'Manual')+'</span></div>'+
    '<div class="till-actions">'+primary+btn('restock','Refill shelves','','refill',!restockable)+'</div>'+
    '<p class="receipt-line" id="till-status" role="status">'+esc(s.events[0]||(s.tutorial?'Tap the till to serve. Tap a rack to manage its stock.':'Ready for checkout.'))+'</p></section>'+
    upgradePanel(s)+'<section class="floor-level"><div><strong>Shop level '+lv+'</strong><small>'+s.xp+' / '+xpNext+' XP</small></div><div class="upgrade-progress"><i style="width:'+((s.xp-base)/(xpNext-base)*100)+'%"></i></div></section>'+
    '<div class="floor-tools">'+btn('shelves',icon('Supply')+' Shelves')+btn('case',icon('Case')+' Glass case')+btn('leagueMenu',icon('League')+' League')+'</div></div></div>';
}
export function shelfPanel(s,v){
 const x=s.shelves[v.shelf],opts=[['','Unassigned'],...goods(s).map(p=>[p.id,p.name])];
 return '<div class="shelflist">'+s.shelves.map((_,i)=>btn('shelf','Shelf '+(i+1),i,v.shelf===i?'selected':'')).join('')+'</div><h3>'+(P[x.p]?.name||'Empty shelf')+'</h3><p class="note">'+x.n+' of '+s.capacity+' spaces filled.</p><div class="fields">'+select('assignment',opts,x.p||'','Shelf merchandise')+'</div><div class="actions">'+btn('assign','Assign & refill','','primary')+btn('fillOne','Refill this shelf','','',!x.p||x.n>=s.capacity||!(s.inventory[x.p]>0))+'</div><div class="rule"><b>Floor position '+(x.pos+1)+'</b><div class="actions">'+btn('move','Previous bay',-1)+btn('move','Next bay',1)+btn('rotate','Rotate')+btn('undo','Undo','','',!s.layoutUndo)+'</div></div>';
}
export function supply(s,v){
 const rows=Object.values(P).filter(p=>p.name.toLowerCase().includes(v.search.toLowerCase()));
 return title('Stockroom','Wholesale supply')+'<div class="filters"><input id="supplySearch" aria-label="Search inventory" placeholder="Search products" value="'+esc(v.search)+'"></div><div class="stack">'+rows.map(p=>{
 const shelf=s.shelves.filter(x=>x.p===p.id).reduce((a,x)=>a+x.n,0);
 return '<section class="paper"><div class="item"><img class="tilepic" alt="" src="'+productArt(p.id)+'"><div class="grow"><small>'+p.supplier+' · '+p.type+'</small><h3>'+p.name+'</h3></div></div><div class="rule">'+stats([['Wholesale',fmt(p.cost)],['Retail',fmt(price(s,p))],['Storage / shelf',(s.inventory[p.id]||0)+' / '+shelf]])+'</div><div class="actions">'+(level(s)<p.level?'<small>Available at shop level '+p.level+'</small>':btn('product','Order or price',p.id,'primary')+btn('order12','Buy 12 · '+fmt(p.cost*12),p.id,'',s.cash<p.cost*12))+'</div></section>'}).join('')+(rows.length?'':'<p>No matching products.</p>')+'</div>';
}
export function productPanel(s,id){
 const p=P[id];return '<h3>'+p.name+'</h3><p class="note">Unit cost '+fmt(p.cost)+'. Current margin '+fmt(price(s,p)-p.cost)+' before payroll.</p><div class="fields"><label>Order quantity<input id="orderQty" type="number" inputmode="numeric" min="1" max="1000" value="12"></label></div><div class="actions">'+btn('order','Buy inventory',id,'primary')+'</div><div class="rule fields"><label>Retail price ($)<input id="askRetail" type="number" inputmode="decimal" step=".01" value="'+(price(s,p)/100).toFixed(2)+'"></label></div><p class="note">Market '+fmt(p.retail)+'. Higher prices reduce purchase probability.</p><div class="actions">'+btn('price','Save retail price',id)+'</div>';
}
export function packs(s,v){
 const set=v.set,p=P[set],onHand=s.inventory[set]||0;
 return title('Mythborn trading cards','Opening room')+'<div class="layout"><div class="stack"><section class="feature packhero"><div><div class="eyebrow">Mythborn · '+p.type+'</div><h2>'+p.name+'</h2><p class="note muted">Five illustrated cards per pack</p><div class="sectionspace"><small>In your stockroom</small><h3>'+onHand+' packs</h3></div></div><div class="packshot"><img src="'+productArt(set)+'" alt="'+p.name+' illustrated foil wrapper"></div></section>'+
 section('Opening bench','Choose your packs','<div class="fields">'+select('packset',SETS.filter(id=>level(s)>=P[id].level||(s.inventory[id]||0)>0).map(id=>[id,P[id].name]),set,'Card set')+'</div><div class="actions">'+[1,10,25,...(s.machine?[50,100,500,1000]:[])].map(n=>btn('open','Open '+n,n,n===1?'gold':'',onHand<n)).join('')+'</div><div class="actions compact">'+btn('order12','Buy 12 · '+fmt(p.cost*12),set,'',s.cash<p.cost*12||level(s)<p.level)+'</div>')+'</div><div class="stack">'+section('Collector’s guide','Inside each booster','<p class="note">Each of five independent slots draws a rarity, a subject of that rarity and a finish.</p><ul class="ledger"><li>Common · 63%</li><li>Uncommon · 29%</li><li>Rare · 7.5%</li><li>Mythic · 0.5%</li></ul><p class="note">Standard 91% · Foil 8% · Gilded 1%</p>')+'</div></div>';
}
export function cardHTML(c,f){
 return '<div class="card '+['standard','foil','gilded'][f]+'" style="--tint:'+ELEMENTS[c.element]+'"><div class="cardbody"><div class="cardtop"><span>'+c.element+'</span><span>'+FINISH[f]+'</span></div><div class="cardart"><img loading="lazy" alt="'+esc(c.name)+' illustration" src="art/cards/'+c.image+'.webp"></div><div class="cardname">'+esc(c.name)+'</div><div class="cardbottom"><span>'+c.rarity+'</span><span>'+({origins:'AO',frost:'FW',ember:'EF',void:'BV'}[c.set])+' '+String(c.number).padStart(3,'0')+'</span></div></div></div>';
}
export function album(s,v){
 const ordinary=CARDS.filter(c=>!c.archive),keys=Object.keys(s.cards).filter(k=>s.cards[k]>0),owned=new Set(keys.map(k=>k.split('~')[0]));
 const total=keys.reduce((a,k)=>{const {card,finish}=splitKey(k);return a+quote(card,finish,marketPeriod(s))*s.cards[k]},0);
 const items=CARDS.filter(c=>(!c.archive||v.albumSet==='proof')&&(v.albumSet==='all'||(v.albumSet==='proof'?c.archive:c.set===v.albumSet))&&(v.rarity==='all'||c.rarity===v.rarity)&&c.name.toLowerCase().includes(v.query.toLowerCase())).map(c=>{
 const f=v.finish==='any'?([2,1,0].find(f=>s.cards[key(c.id,f)])??0):+v.finish,k=key(c.id,f);
 return {c,f,k,own:s.cards[k]||0,q:quote(c,f,marketPeriod(s)),date:s.found[k]||0}}).filter(x=>v.own==='all'||(v.own==='owned'?x.own:v.own==='missing'?!x.own:s.locks.includes(x.k)));
 if(v.sort==='value')items.sort((a,b)=>b.q-a.q);if(v.sort==='recent')items.sort((a,b)=>b.date-a.date);
 return title('Collector’s archive','Mythborn album')+'<div class="paper">'+stats([['Illustrations',ordinary.filter(c=>owned.has(c.id)).length+' / '+ordinary.length],['Master finishes',keys.filter(k=>!splitKey(k).card.archive).length+' / '+ordinary.length*3],['Collection value',fmt(total)]])+'</div><div class="sectionspace filters"><input id="albumSearch" placeholder="Search card names" aria-label="Search card names" value="'+esc(v.query)+'">'+select('albumSet',[['all','All sets'],...SETS.map(id=>[id,P[id].name]),['proof','Founders’ proofs']],v.albumSet,'Set')+select('own',[['all','All'],['owned','Owned'],['missing','Missing'],['locked','Favorites']],v.own,'Copies')+select('rarity',['all','common','uncommon','rare','mythic'].map(r=>[r,r]),v.rarity,'Rarity')+select('finish',[['any','Best owned'],...FINISH.map((n,i)=>[String(i),n])],v.finish,'Finish')+select('sort',[['number','Collector no.'],['value','Market value'],['recent','Last discovery']],v.sort,'Sort')+'</div><div class="albumgrid">'+items.map(({c,f,k,own})=>'<button class="cardbtn '+(own?'':'unowned')+'" data-a="inspect" data-id="'+k+'">'+cardHTML(c,f)+'<span class="ownedlabel">'+(own?own+' owned':'Undiscovered')+(s.locks.includes(k)?' · Favorite':'')+'</span></button>').join('')+'</div>'+(items.length?'':'<p>No cards match these filters.</p>');
}
export function inspect(s,k){
 const {card:c,finish:f}=splitKey(k),q=quote(c,f,marketPeriod(s)),period=marketPeriod(s);
 const prices=Array.from({length:Math.min(12,period+1)},(_,i)=>quote(c,f,period-Math.min(11,period)+i)),lo=Math.min(...prices),hi=Math.max(...prices);
 return '<div class="inspect">'+cardHTML(c,f)+'</div><div class="eyebrow">'+P[c.set].name+(c.archive?' · Founders’ proof':'')+'</div><h3>'+c.classification+'</h3><p class="flavor">'+esc(c.flavor)+'</p>'+stats([['Market',fmt(q)],['Owned',s.cards[k]||0],['Available',available(s,k)]])+'<div class="actions">'+[0,1,2].map(i=>btn('inspect',FINISH[i],key(c.id,i),i===f?'selected':'')).join('')+'</div><div class="actions">'+btn('zoom','View artwork',k)+btn('lock',s.locks.includes(k)?'Remove favorite':'Favorite & protect',k,'',!s.cards[k])+btn('list','List in case',k,'primary',!available(s,k)||s.case.length>=8)+'</div>'+
 (c.archive?'<div class="actions">'+btn('proof','Buy proof · '+fmt(q*2),k,'',s.cash<q*2||level(s)<P[c.set].level)+'</div>':'')+'<div class="rule"><b>Market history</b><p class="note">'+(prices.length===1?'Opening quote. A new period begins every 40 sales.':'Last '+prices.length+' periods · '+fmt(lo)+' to '+fmt(hi))+'</p>'+(prices.length>1?'<svg class="spark" viewBox="0 0 240 72" role="img" aria-label="Historical card prices"><polyline fill="none" stroke="currentColor" stroke-width="3" points="'+prices.map((p,i)=>(6+i*228/(prices.length-1))+','+(62-(p-lo)*50/Math.max(1,hi-lo))).join(' ')+'"/></svg>':'')+'</div>';
}
export function casePanel(s){
 const lot=tradeLot(s),dup=bulkQuote(s),eligible=Object.keys(s.cards).filter(k=>available(s,k)>0);
 return '<p class="note">Display up to eight extra cards. The first copy of each finish and all favorites stay protected.</p><div class="actions">'+btn('toggleAutoList',(s.autoList?'Disable':'Enable')+' automatic listings')+'</div><h3 class="sectionspace">On display · '+s.case.length+'/8</h3>'+
 (s.case.map((x,i)=>'<div class="item"><div class="grow"><strong>'+splitKey(x.k).card.name+'</strong><small>'+FINISH[splitKey(x.k).finish]+' · '+fmt(x.ask)+'</small></div>'+btn('unlist','Remove',x.k+'|'+x.ask)+'</div>').join('')||'<p class="note">The glass case is empty.</p>')+
 '<div class="rule"><div class="eyebrow">Dealer exchange</div><h3>'+lot.card.name+'</h3><p class="note">Four standard copies for '+fmt(lot.cost)+'. Current case value '+fmt(lot.market)+' each. The offer changes every eight sales. Staff commission on singles is capped at 10% of each price.</p><div class="actions">'+btn('buyLot','Buy four · '+fmt(lot.cost),lot.k,'',s.cash<lot.cost)+'</div></div><h3 class="sectionspace">Available extras</h3>'+eligible.map(k=>'<div class="item"><div class="grow">'+splitKey(k).card.name+'<small>'+FINISH[splitKey(k).finish]+' · '+available(s,k)+' extra</small></div>'+btn('list','List',k,'',s.case.length>=8)+'</div>').join('')+
 (!eligible.length?'<p class="note">Open boosters to find extra copies.</p>':'')+'<div class="rule"><b>Wholesale duplicates</b><p class="note">Receive 68% of market, rounded down to whole cents with a one-cent floor. Listed and favorite copies are excluded.</p><div class="actions">'+btn('bulk','Sell '+dup.n+' extras · '+fmt(dup.total),'','',!dup.n)+'</div></div>';
}
export function office(s,v){
 const staff=Object.entries(STAFF).map(([id,e])=>'<div class="item"><div class="grow"><strong>'+e.name+' · '+e.role+'</strong><small>'+e.desc+' Wage '+fmt(e.wage)+' per sale.</small></div>'+btn('hire',s.staff.includes(id)?'Hired':level(s)<e.level?'Lv '+e.level:fmt(e.cost),id,'',s.staff.includes(id)||level(s)<e.level||s.cash<e.cost)+'</div>').join('');
 return title('Management','Back office')+'<div class="layout"><div class="stack">'+section('Employees','Your team','<div class="rule">'+staff+'</div><div class="actions">'+btn('train',s.trained.includes('cashier')?'Mara trained':'Train Mara · $180','cashier','',!s.staff.includes('cashier')||s.trained.includes('cashier')||s.cash<18000)+'</div>')+
 section('Fixtures & equipment','Improve the shop','<div class="actions">'+btn('expand','Add shelf · '+fmt(8000*s.shelves.length),'','',s.shelves.length>=18||s.cash<8000*s.shelves.length)+btn('capacity','+6 capacity · '+fmt(1500*s.capacity),'','',s.cash<1500*s.capacity||s.capacity>=300)+btn('machine',s.machine?'Opening bench installed':'Opening bench · $320 · Lv 4','','',s.machine||level(s)<4||s.cash<32000)+btn('leagueMenu','League table')+'</div>')+
 section('Automation','Standing instructions','<div class="actions">'+btn('settingsAuto','Configure rules')+'</div>')+'</div><div class="stack">'+section('Business records','Lifetime ledger','<div class="rule">'+stats([['Revenue',fmt(s.revenue)],['Net earnings',fmt(s.profit)],['Payroll',fmt(s.wages)]])+'</div><div class="rule">'+stats([['Purchases',fmt(s.purchases)],['Investments',fmt(s.investment)],['Opened packs',s.opened]])+'</div><p class="note">Earnings deduct the cost of sold or opened stock and wages. Equipment is tracked separately. Imported shops retain previous totals.</p>')+
 section('Shop management','Settings & saves','<div class="actions">'+btn('settings','Open settings')+btn('backup','Save backups')+'</div><p class="note">Version '+VERSION+' · Save slot '+v.slot+'</p>')+'</div></div>';
}
