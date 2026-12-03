import {PRODUCTS as P,SETS,STAFF,FINISH,VERSION,level,fmt,splitKey,quote} from './content.mjs';
import {updateFloor,floorSale,resetFloor} from './floor.mjs';
import {crewActivity} from './shift.mjs';
import {openReward,stockStarterDecks,workStockroom,fresh,sale,restock,fillShelf,assign,order,purchase,openPacks,bulkQuote,listCard,available,marketPeriod,league,move,away,log,buyLot,consignment} from './sim.mjs';
import {SLOT,slotKey,decode,loadSlot,persist,openingDay,priorShop} from './saves.mjs';
import {btn,esc,icon,navs,select,stats,shop,supply,packs,album,office,shelfPanel,casePanel,inspect,productPanel,cardHTML} from './view.mjs';
import {cue,unlock,music} from './audio.mjs';
const $=id=>document.getElementById(id),dialog=$('dialog');
const v={slot:1,tab:'Shop',shelf:0,set:'origins',query:'',search:'',albumSet:'all',own:'all',rarity:'all',finish:'any',sort:'number'};
let s=null,modal='',target='',draws=[],flip=0,pending=null,registration,noticeTimer,recovery=false;
function toast(t){$('toast').textContent=t;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('toast').textContent='',3300)}
function render(){if(!s)return;v.shelf=Math.min(v.shelf,s.shelves.length-1);$('cash').textContent=fmt(s.cash);
 document.body.classList.toggle('still',!s.motion||s.battery||!s.open||!s.speed||document.hidden);
 $('nav').innerHTML=navs.map(n=>'<button data-a="tab" data-id="'+n+'" '+(n===v.tab?'aria-current="page"':'')+'>'+icon(n)+n+'</button>').join('');
 const previousFloor=document.getElementById('shop-floor');
 $('main').innerHTML=({Shop:shop,Supply:supply,Packs:packs,Album:album,Office:office})[v.tab](s,v);
 const newFloor=document.getElementById('shop-floor');
 if(previousFloor&&newFloor){
   previousFloor.querySelector('.floor-places').replaceWith(newFloor.querySelector('.floor-places'));
   newFloor.replaceWith(previousFloor);
 }
 updateFloor(s,v.shelf);music(s.music)}
function close(){if(dialog.open)dialog.close();modal='';target=''}
dialog.addEventListener('close',()=>{if(!dialog.open){modal='';target=''}});
$('dismiss').onclick=close;
function show(type,id=''){modal=type;target=id;let title,html;const actions=x=>'<div class="actions">'+x+'</div>';
 switch(type){
 case 'shelf':title='Shelf management';html=shelfPanel(s,v);break;
 case 'case':title='Glass display case';html=casePanel(s);break;
 case 'product':title='Wholesale order';html=productPanel(s,id);break;
 case 'inspect':title=splitKey(id).card.name;html=inspect(s,id);break;
 case 'zoom':{const c=splitKey(id).card;title=c.name;html='<img class="artzoom" src="art/cards/'+c.image+'.webp" alt="'+esc(c.name)+'">'+actions(btn('inspect','Card details',id));break}
 case 'listing':{const {card,finish}=splitKey(id);title='List '+card.name;html='<p class="note">'+FINISH[finish]+' · '+available(s,id)+' extra copies available.</p><div class="fields"><label>Asking price ($)<input id="singleAsk" type="number" min=".01" step=".01" value="'+(quote(card,finish,marketPeriod(s))/100).toFixed(2)+'"></label></div>'+actions(btn('post','Place in case',id,'primary'));break}
 case 'reveal':{const entry=draws[flip],{card,finish}=splitKey(entry.k);title='Card '+(flip+1)+' of '+draws.length;html='<div class="inspect packflip">'+cardHTML(card,finish)+'</div><div class="between"><b>'+(entry.isNew?'New discovery':'Additional copy')+'</b><span>'+fmt(quote(card,finish,marketPeriod(s)))+'</span></div><p class="flavor">'+esc(card.flavor)+'</p>'+actions(btn('next',flip+1===draws.length?'Finish':'Reveal next','','gold')+btn('summary','Show highlights'));break}
 case 'summary':{title='Opening highlights';const val=k=>{const {card,finish}=splitKey(k);return quote(card,finish,marketPeriod(s))};
 const best=[...new Set(draws.map(x=>x.k))].sort((a,b)=>val(b)-val(a)).slice(0,6);html=stats([['Packs',draws.length/5],['Cards',draws.length],['New finishes',draws.filter(x=>x.isNew).length]])+'<div class="sectionspace albumgrid">'+best.map(k=>{const {card,finish}=splitKey(k);return '<button class="cardbtn" data-a="inspect" data-id="'+k+'">'+cardHTML(card,finish)+'</button>'}).join('')+'</div>'+actions(btn('close','Back to shopkeeping','','primary'));break}
 case 'leagueMenu':title='League table';html='<h3>Lantern League</h3><p class="note">Each shop sale brings a potential guest. Seat four players per table, supply two Origins prize packs per table and collect $2.50 per seat.</p><div class="rule">'+stats([['Tables',s.tables],['Guests ready',s.guests],['Events hosted',s.tournaments]])+'</div>'+actions(btn('table','Install table · '+fmt(18000*(1+s.tables))+' · Lv 3','','',level(s)<3||s.tables>=6||s.cash<18000*(s.tables+1))+btn('league','Host league night','','primary',!s.open||!s.tables||s.guests<4*s.tables||(s.inventory.origins||0)<2*s.tables));break;
 case 'settingsAuto':title='Automation rules';html='<p class="note">The buyer orders twelve units when assigned products run low. The bench opens one owned pack at your chosen sales interval. Each respects the cash reserve.</p><div class="fields"><label>Minimum reserve ($)<input id="reserve" type="number" min="0" step=".01" value="'+s.reserve/100+'"></label>'+select('autoBuy',[['0','Off'],['1','Enabled']],String(+s.autoBuy),'Buyer · requires Nell')+select('autoOpen',[['0','Off'],['1','Enabled']],String(+s.autoOpen),'Opening bench · requires equipment')+select('machineSet',SETS.map(id=>[id,P[id].name]),s.machineSet,'Bench set')+select('machineEvery',[5,10,25,50].map(n=>[String(n),n+' sales']),String(s.machineEvery),'Open one pack every')+'</div>'+actions(btn('saveRules','Save rules','','primary'));break;
 case 'settings':title='Shop settings';html='<div class="fields"><label>Shop name<input id="shopname" maxlength="42" value="'+esc(s.name)+'"></label></div>'+actions(btn('rename','Save name'))+
 '<div class="rule"><b>Simulation</b>'+actions([0,1,2,4].map(n=>btn('speed',n?n+'×':'Pause',n,s.speed===n?'selected':'')).join('')+btn('toggle','Shop '+(s.open?'open':'closed'),'open'))+'</div><div class="rule"><b>Preferences</b>'+actions([['sound','Sound effects'],['music','Music'],['motion','Animations'],['battery','Battery saver'],['tutorial','Notebook hints']].map(([k,l])=>btn('toggle',l+' · '+(s[k]?'on':'off'),k)).join(''))+'</div><div class="rule"><p class="note">Collector’s Row '+VERSION+'</p>'+actions(btn('backup','Save backups')+btn('update','Check for updates'))+'</div>';break;
 case 'backup':title='Save backups';html='<p>Your active shop is in slot '+v.slot+'. Export a copy to Files before changing devices or switching from Safari to the Home Screen icon. Import that file in the new location.</p><p class="note">Browser storage can be cleared. Two rotating recovery copies share that storage.</p>'+actions([1,2,3].map(i=>btn('slot','Shop '+i,i,i===v.slot?'selected':'',i===v.slot)).join(''))+actions(btn('export','Export shop','','primary')+btn('import','Import backup'))+actions(btn('resetConfirm','Start a fresh shop','','danger')+(localStorage.getItem(priorShop(v.slot))?btn('previousShop','Restore pre-restart shop'):''));break;
 case 'resetConfirm':title='Reset shop '+v.slot+'?';html='<p>This replaces '+esc(s.name)+' in this slot with a new shop. Your current shop will be backed up on this device.</p>'+actions(btn('backup','Keep shop')+btn('reset','Reset this shop','','danger'));break;
 case 'importConfirm':title='Restore backup?';html='<p>Replace slot '+v.slot+' with '+esc(pending.name)+' and '+fmt(pending.cash)+' in shop cash?</p>'+actions(btn('close','Cancel')+btn('restore','Restore shop','','primary'));break;
 case 'bulkConfirm':{const offer=bulkQuote(s);title='Sell duplicate cards?';html='<p>Sell '+offer.n+' available copies for '+fmt(offer.total)+' in shop cash?</p>'+actions(btn('case','Keep cards')+btn('sellBulk','Sell duplicates','','primary'));break}
 }
 $('dialogtitle').textContent=title;$('detail').innerHTML=html;if(!dialog.open)dialog.showModal();dialog.scrollTop=0;
}
const exclusive=fn=>navigator.locks?navigator.locks.request('mythborn-shop-slot-'+v.slot,fn):Promise.resolve().then(fn);
function change(fn,{passive=false}={}){
 return exclusive(()=>{
 const state=loadSlot(localStorage,v.slot).state,now=Date.now();
 const elapsed=now-state.last;
 let receipt;const capture=e=>{receipt=e};
 if(passive&&elapsed<5000/(state.speed||1))return null;
 if(passive&&!state.staff.length)return null;
 if(passive&&(!state.open||!state.speed))return null;
 if(elapsed>=60000)away(state,now);
 else if(state.open&&state.speed&&state.staff.length&&elapsed>=5000/state.speed){
 const ticks=Math.min(48,Math.floor(elapsed/(5000/state.speed)));let lastSale;
 for(let i=0;i<ticks;i++){
  if(state.staff.includes('cashier'))lastSale=sale(state,now,capture,true)||lastSale;else workStockroom(state,now);
 }
 if(lastSale)log(state,'Mara sold '+receipt.name+' · +'+fmt(receipt.net)+' cash after wages');
 state.last+=ticks*(5000/state.speed);
 }
 if(!state.staff.length||!state.open||!state.speed)state.last=Math.max(state.last,now);
 const result=fn(state,now,capture);persist(localStorage,v.slot,state);s=state;return {result,receipt};
 });
}
function repaint(){render();if(dialog.open&&modal)show(modal,target)}
async function start(i,newOpening=false){
 v.slot=i;await exclusive(()=>{const loaded=newOpening?openingDay(localStorage,i):loadSlot(localStorage,i),n=away(loaded.state,Date.now());persist(localStorage,i,loaded.state);s=loaded.state;
 if(n)toast('Welcome back · '+n+' sales while away');else if(loaded.recovered)toast('Shop restored from '+(loaded.source.includes('v1')?'your original save':'a recovery copy'));});
 localStorage.setItem(SLOT,String(i));resetFloor();v.shelf=0;v.set='origins';recovery=false;close();render();
}
function blocked(e){recovery=true;s=null;$('cash').textContent='Save recovery';$('nav').innerHTML='';$('main').innerHTML='<section class="paper"><h2>Recover your shop</h2><p class="note">'+esc(e.message)+'</p><div class="actions">'+btn('import','Choose save file')+[1,2,3].filter(i=>i!==v.slot).map(i=>btn('slot','Open shop '+i,i)).join('')+'</div></section>'}
async function action(a,id){
 if(a==='slot'){try{await start(+id);toast('Opened shop '+id)}catch(e){close();blocked(e)}return}
 if(a==='previousShop'){pending=decode(localStorage.getItem(priorShop(v.slot)));show('importConfirm');return}
 if(a==='import'){$('file').value='';$('file').click();return}
 if(a==='restore'){await exclusive(()=>{pending.last=Math.max(pending.last,Date.now());persist(localStorage,v.slot,pending)});pending=null;await start(v.slot);toast('Shop restored');return}
 if(!s)return;
 if(s.sound||s.music||a==='toggle'&&['music','sound'].includes(id))unlock();
 switch(a){
 case 'tab':close();v.tab=id;render();window.scrollTo(0,0);return;
 case 'close':close();return;
 case 'room':{const index=s.shelves.findIndex(x=>Math.floor(x.pos/6)===Number(id));if(index>=0){v.shelf=index;render()}return}
 case 'shelves':show('shelf');return;
 case 'shelf':v.shelf=+id;render();show('shelf');return;
 case 'list':show('listing',id);return;
 case 'bulk':show('bulkConfirm');return;
 case 'next':if(++flip>=draws.length)show('summary');else{cue(splitKey(draws[flip].k).card.rarity==='mythic'?'rare':'tick',s.sound);show('reveal')}return;
 case 'summary':case 'case':case 'inspect':case 'zoom':case 'product':case 'settings':case 'settingsAuto':case 'backup':case 'leagueMenu':case 'resetConfirm':show(a,id);return;
 case 'export':{const url=URL.createObjectURL(new Blob([JSON.stringify(loadSlot(localStorage,v.slot).state,null,2)],{type:'application/json'})),link=document.createElement('a');link.href=url;link.download='mythborn-shop-'+v.slot+'-'+new Date().toISOString().slice(0,10)+'.json';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);return}
 case 'update':try{
 if(!registration){toast('Update check requires an online, installed service worker.');return}
 await registration.update();
 if(registration.installing)await new Promise((resolve,reject)=>{const w=registration.installing;const check=()=>{if(['installed','activated'].includes(w.state))resolve();if(w.state==='redundant')reject(Error('Update download failed.'))};w.addEventListener('statechange',check);check()});
 if(registration.waiting){registration.waiting.postMessage({type:'ACTIVATE'});let retried=false;const reload=()=>{if(!retried){retried=true;location.reload()}};navigator.serviceWorker.addEventListener('controllerchange',reload,{once:true});setTimeout(()=>{if(!retried)toast('Update is ready. Close other game tabs and reopen.')},4000)}
 else toast('Current release · '+VERSION);
 }catch{toast('Could not check for updates. Your current build is available.')}return;
 }
 let after=null,keep=modal;
 const changed=await change((state,now,capture)=>{
 const integerMoney=(field)=>{const raw=$(field).value.trim(),n=Math.round(Number(raw)*100);if(!raw||!Number.isSafeInteger(n)||n<0)throw Error('Enter a valid amount.');return n};
 let msg='';
 switch(a){
 case 'serve':{const item=sale(state,now,capture);msg=item?'Sold '+item:(state.open?'No purchase. Check shelf stock, case values or retail prices.':'Open the shop in settings.');if(!item)return msg;if(state.staff.length&&capture)msg='You sold '+item;break}
 case 'fillOne':{const n=fillShelf(state,v.shelf);if(n)state.firstRefill=true;msg=n+' items stocked on shelf '+(v.shelf+1);break}
 case 'restock':{const n=restock(state);if(n)state.firstRefill=true;msg=n+' items moved from storage to shelves';break}
 case 'deckRack':msg=stockStarterDecks(state);break;
 case 'quickOrder':msg=order(state,id,Math.min(12,Math.floor(state.cash/P[id].cost)));break;
 case 'assign':msg=assign(state,v.shelf,$('assignment').value);break;
 case 'move':case 'rotate':move(state,v.shelf,+id||0,a==='rotate');break;
 case 'undo':if(state.layoutUndo&&state.layoutUndo.length===state.shelves.length){state.layoutUndo.forEach(([pos,rot],i)=>Object.assign(state.shelves[i],{pos,rot}));state.layoutUndo=null}break;
 case 'order12':case 'order':msg=order(state,id,a==='order12'?12:Number($('orderQty').value));if(a==='order')after='close';break;
 case 'price':{const n=integerMoney('askRetail');if(n<P[id].cost||n>P[id].retail*3)throw Error('Price must be between cost and three times market.');state.prices[id]=n;msg='Retail price saved';after='close';break}
 case 'reward':draws=openReward(state,now);flip=0;msg='Stamp card redeemed · 1 Origins booster';after='reveal';break;
 case 'firstPack':v.set='origins';id='1';
 case 'open':draws=openPacks(state,v.set,+id,now);flip=0;msg='Opened '+id+' × '+P[v.set].name;after=+id===1?'reveal':'summary';break;
 case 'lock':if(state.locks.includes(id))state.locks=state.locks.filter(k=>k!==id);else{if(!state.cards[id])throw Error('Discover this card first.');state.locks.push(id);state.case=state.case.filter(x=>x.k!==id)}break;
 case 'proof':{const {card,finish}=splitKey(id),cost=2*quote(card,finish,marketPeriod(state));if(!card.archive||level(state)<P[card.set].level||state.cash<cost)throw Error('This proof is unavailable.');state.cash-=cost;state.profit-=cost;state.purchases+=cost;state.cards[id]=(state.cards[id]||0)+1;state.found[id]??=now;msg='Acquired '+card.name;break}
 case 'post':msg=listCard(state,id,integerMoney('singleAsk'));after='case';break;
 case 'buyLot':msg=buyLot(state,id,now);break;
 case 'consign':msg=consignment(state);break;
 case 'unlist':{const index=state.case.findIndex(x=>x.k+'|'+x.ask===id);if(index<0)throw Error('This listing has already sold.');state.case.splice(index,1);break}
 case 'toggleAutoList':state.autoList=!state.autoList;break;
 case 'sellBulk':{const offer=bulkQuote(state,true);msg='Sold '+offer.n+' extras · '+fmt(offer.total);after='case';break}
 case 'hire':case 'expand':case 'capacity':case 'train':case 'machine':case 'table':msg=purchase(state,a,id);if(a==='expand')state.layoutUndo=null;if(a==='hire'){state.last=Math.max(now,state.last);workStockroom(state,now);}break;
 case 'league':msg=league(state);break;
 case 'saveRules':state.reserve=integerMoney('reserve');if($('autoBuy').value==='1'&&!state.staff.includes('buyer'))throw Error('Hire Nell to enable purchasing.');if($('autoOpen').value==='1'&&!state.machine)throw Error('Install an opening bench first.');
 state.autoBuy=$('autoBuy').value==='1';state.autoOpen=$('autoOpen').value==='1';state.machineSet=$('machineSet').value;state.machineEvery=+$('machineEvery').value;msg='Automation rules saved';after='close';break;
 case 'toggle':if(!['open','sound','music','motion','battery','tutorial'].includes(id))throw Error('Unknown setting');state[id]=!state[id];if(id==='open')state.last=Math.max(now,state.last);break;
 case 'speed':state.speed=+id;state.last=Math.max(now,state.last);break;
 case 'rename':{const name=$('shopname').value.trim();if(!name)throw Error('Enter a shop name.');state.name=name;msg='Shop renamed';break}
 case 'reset':localStorage.setItem(priorShop(v.slot),JSON.stringify(state));Object.assign(state,fresh(now));resetFloor();v.shelf=0;v.set='origins';v.tab='Shop';after='close';msg='New shop opened';break;
 default:throw Error('Unknown shop action.');
 }
 if(msg)log(state,msg);return msg;
 });
 render();floorSale(changed?.receipt);if(after==='close')close();else if(after)show(after);else if(dialog.open&&keep)show(keep,target);
 if(changed?.result&&!['open','firstPack','reward'].includes(a)&&!(a==='serve'&&changed.receipt&&v.tab==='Shop'))toast(changed.result);
 cue((['open','firstPack','reward'].includes(a))?'pack':a==='serve'?'sale':'tick',s.sound);
 if((['open','firstPack','reward'].includes(a))&&s.motion&&navigator.vibrate)navigator.vibrate(18);
}
document.addEventListener('click',e=>{const b=e.target.closest('button[data-a]');if(b&&!b.disabled)action(b.dataset.a,b.dataset.id||'').catch(err=>toast(err.message||'Operation could not be saved.'))});
document.addEventListener('change',e=>{const k=e.target.id;if(k==='packset'){v.set=e.target.value;render()}
 if(['albumSet','own','rarity','finish','sort'].includes(k)){v[k]=e.target.value;render()}});
document.addEventListener('input',e=>{const k=e.target.id;if(!['albumSearch','supplySearch'].includes(k))return;
 const pos=e.target.selectionStart;v[k==='albumSearch'?'query':'search']=e.target.value;render();$(k).focus();$(k).setSelectionRange(pos,pos)});
$('file').addEventListener('change',async()=>{try{const file=$('file').files[0];if(!file)return;if(file.size>5000000)throw Error('Save file exceeds 5 MB.');pending=decode(await file.text());show('importConfirm')}catch(e){toast(e.message)}});
async function tick(){
 if(!s||document.hidden||recovery||!s.staff.length||!s.speed||!s.open)return;
 for(const node of document.querySelectorAll('[data-crew]'))node.textContent=crewActivity(s,node.dataset.crew,Date.now());
 try{const updated=await change(()=>null,{passive:true});if(updated){
 $('cash').textContent=fmt(s.cash);
 if(!dialog.open&&v.tab==='Shop'){render();floorSale(updated.receipt)}
 }}catch(e){toast(e.message)}
}
setInterval(tick,1000);
document.addEventListener('visibilitychange',()=>{if(s){music(s.music);document.body.classList.toggle('still',document.hidden||!s.motion||s.battery||!s.speed||!s.open);if(!document.hidden)tick()}});
window.addEventListener('storage',e=>{if(e.key===slotKey(v.slot)&&e.newValue&&!recovery){try{s=decode(e.newValue);$('cash').textContent=fmt(s.cash);if(!dialog.open)render()}catch{}}});
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).then(r=>{registration=r}).catch(()=>{});
try{const slot=Number(localStorage.getItem(SLOT));const freshLink=location.hash==='#opening-day-04';
 await start([1,2,3].includes(slot)?slot:1,freshLink);
 if(freshLink)history.replaceState(null,'',location.pathname+location.search)}catch(e){blocked(e)}
