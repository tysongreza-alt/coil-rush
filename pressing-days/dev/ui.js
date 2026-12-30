(()=>{'use strict';
const E=window.PressEngine,$=id=>document.getElementById(id),fast=new URLSearchParams(location.search).get('playtest')==='1',key='tygr.press.days.v1'+(fast?'.test':'');
let s,tab='factory',last=performance.now(),selected=null,toastTimer,storageOK=true,loadError=false,latestActivity='',manualFeedback='',manualFeedbackUntil=0;
try{const v=localStorage.getItem(key);s=v?E.decode(v):E.fresh()}catch(e){s=E.fresh();storageOK=false;loadError=true}
const cash=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(n/100);
const labels={standard:'Black vinyl',volume:'Bulk black vinyl',color:'Colored vinyl'},short=['PRESS','COOL','CHECK','SLEEVE','SHIP'];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function save(){try{localStorage.setItem(key,E.encode(s));storageOK=true}catch(e){storageOK=false}}
function stamp(){s.lastWall=Math.max(s.lastWall,Date.now());save()}
function say(message){$('toast').textContent=message;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,3500)}
function recover(){const before=s.units,n=E.liveResume(s,Date.now());if(n)say(s.units>before?'Your crew completed '+(s.units-before)+' records while you were away.':'Your crew worked while you were away. Check the waiting racks.');save()}
if(!loadError)recover();
function tabTo(name){tab=name;for(const id of ['factory','orders','upgrades'])$(id).hidden=id!==name;document.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.tab===name)));render();window.scrollTo(0,0)}
function finish(msg){stamp();render();if(msg)say(msg)}
function accept(id){if(E.accept(s,id)){latestActivity='Materials stocked. Production has started.';selected=null;manualFeedbackUntil=0;last=performance.now();tabTo('factory');finish('Order accepted. Materials stocked.')}else say('Not enough cash or no open order slot.')}
function cover(j){const i=E.ARTISTS.findIndex(a=>a[0]===j.artist);return '<div class="cover art'+Math.max(0,i)+'" aria-label="'+esc(j.release)+' album artwork"><span></span><i></i></div>'}
function goal(){
 const t=E.tier(s);let title='Your first pressing',have=s.jobs[0]?.shipped||0,need=s.jobs[0]?.target||50;
 if(s.orders&&!s.levels[0]){title='Install a second press';have=s.cash;need=E.upgradeCost(s,0)}
 else if(s.orders<3&&s.orders){title='Earn your first employee';have=s.orders;need=3}
 else if(s.orders>=3&&!s.helper){title='Hire Mara';have=s.cash;need=E.HIRE_COST}
 else if(s.helper&&s.phaseOrders<t.orders){title='Build a local reputation';have=s.phaseOrders;need=t.orders}
 else if(s.helper&&s.phaseUnits<t.units){title='Ship enough records to expand';have=s.phaseUnits;need=t.units}
 else if(s.helper&&!s.qual){title='Complete a qualification release';have=0;need=1}
 else if(s.helper&&t.products.some(k=>!s.mix[k])){title='Complete each record format';have=t.products.filter(k=>s.mix[k]).length;need=t.products.length}
 else if(E.canMove(s)){title='Workshop available';have=1;need=1}
 else if(E.gate(s)&&s.tier===0){title='Save for the workshop';have=s.cash;need=t.move+Math.round(E.TIERS[1].qty*320*.65)}
 else if(E.gate(s)){title='Workshop goals complete';have=1;need=1}
 $('goalText').textContent=title;$('goalCount').textContent=['Install a second press','Hire Mara','Save for the workshop'].includes(title)?cash(have)+' / '+cash(need):have+' / '+need;$('goalBar').style.width=Math.min(100,have/need*100)+'%';
}
function estimate(j){return '~'+Math.max(1,Math.round(j.inputs/Math.min(...E.liveRates(s).map((r,i)=>r/j.work[i]))+.25))+' min'}
function recommended(){const rates=E.liveRates(s),i=rates.indexOf(Math.min(...rates));return i}
function factory(){
 const j=s.jobs[0],has=!!j,crew=(s.helper?1:0)+s.crew.filter(Boolean).length;
 $('sceneState').textContent=has?'FACTORY OPEN':'READY FOR WORK';$('staff').textContent=crew?'YOU + '+crew+' CREW':'OWNER • SOLO';
 $('orderBanner').innerHTML=has?'<div class="row">'+cover(j)+'<div class="grow"><strong>'+esc(j.artist)+'</strong><p>'+esc(j.release)+'</p></div><div class="payout"><small>On delivery</small><b>'+cash(j.price*j.target)+'</b></div></div><div class="row order-mini"><strong id="bannerProgress">'+j.shipped+' / '+j.target+' records packed</strong><span>'+s.jobs.length+'/'+E.slots(s)+' orders</span></div><div class="bar"><i id="bannerBar" style="width:'+j.shipped/j.target*100+'%"></i></div>':'<div class="row"><div><strong>'+(!s.orders?'Your first release':'Factory ready')+'</strong><p>'+(!s.orders?'Take a local band’s first booking.':'Book another release to keep your equipment running.')+'</p></div><button class="primary" data-tab="orders">Find orders</button></div>';
 let h='';
 if(E.canMove(s))h+='<div class="panel feature"><div class="eyebrow">Expansion unlocked</div><h2>Move to the workshop</h2><p>More floor space, higher capacity, colored vinyl. Your crew and equipment come with you.</p><button class="primary full" data-act="move">Move · '+cash(E.tier(s).move)+'</button></div>';
 if(has&&s.jobs.length<E.slots(s))h+='<button class="secondary full" data-tab="orders">＋ Book another order · '+(E.slots(s)-s.jobs.length)+' free slot</button>';
 if(s.receipt)h+='<div class="receipt panel"><div class="row">'+cover(s.receipt)+'<div class="grow"><div class="eyebrow">Last shipment</div><h3>'+esc(s.receipt.artist)+'</h3><p>'+s.receipt.qty+' records delivered</p></div><strong class="money">+'+cash(s.receipt.profit)+'</strong></div></div>';
 if(!s.orders&&!has)h+='<div class="panel"><h3>Make your first record</h3><p>Accept a booking, tap green workstations to assist, then reinvest your profit into the garage.</p></div>';
 if(s.orders&&!s.levels[0])h+='<div class="panel featured"><div class="row"><div class="grow"><div class="eyebrow">Next investment</div><h3>Second hydraulic press</h3><p>Adds a press using shared utilities and a second order slot.</p></div><button class="primary" data-act="upgrade" data-i="0" '+(s.cash<E.upgradeCost(s,0)?'disabled':'')+'>'+cash(E.upgradeCost(s,0))+'</button></div></div>';
 else if(s.orders>=3&&!s.helper)h+='<div class="panel featured"><div class="row"><div class="grow"><div class="eyebrow">First hire</div><h3>Mara · Press operator</h3><p>Runs pressing and cooling, even while you’re away.</p></div><button class="primary" data-act="hire" '+(s.cash<E.HIRE_COST?'disabled':'')+'>'+cash(E.HIRE_COST)+'</button></div></div>';
 else if(s.orders){let i=recommended();h+='<div class="panel"><div class="row"><div class="grow"><div class="eyebrow">Production investment</div><h3>'+E.NAMES[i]+' capacity</h3><p>Slowest station: '+(E.liveRates(s)[i]/100).toFixed(1)+' records/min.</p></div><button class="secondary" data-tab="upgrades">Equipment</button></div></div>'}
 if(!storageOK)h+='<p class="notice">Local saving unavailable. Keep this page open.</p>';
 $('workPanel').innerHTML=h;$('livePanel').hidden=!has;
 if(has)updateLive();else updateMachines();
}
function orderUI(){
 const avail=E.slots(s)-s.jobs.length;
 $('orders').innerHTML='<div class="section"><div class="eyebrow">Booking desk</div><h2>Find your next release</h2><p>'+avail+' of '+E.slots(s)+' slots open · Materials paid when booked.</p></div>'+s.jobs.map(j=>'<div class="panel"><div class="row">'+cover(j)+'<div class="grow"><h3>'+esc(j.artist)+'</h3><p>'+j.shipped+'/'+j.target+' dispatched</p></div><b>'+cash(j.price*j.target)+'</b></div></div>').join('')+s.offers.map(j=>'<div class="panel order"><div class="row">'+cover(j)+'<div class="grow"><div class="eyebrow">'+(j.qualification?'Expansion qualification':j.consign?'Consignment recovery':j.orderType||(!s.started?'First pressing':'Local booking'))+'</div><h3>'+esc(j.artist)+'</h3><p>'+esc(j.release)+'</p></div></div><div class="chips"><span class="chip">'+j.target+' records</span><span class="chip">'+labels[j.kind]+'</span><span class="chip">'+estimate(j)+'</span>'+(E.loyalty(s,j.artist)?'<span class="chip loyal">Returning artist</span>':'')+'</div><div class="grid"><div><small>Cost to book</small><strong>'+cash(j.cost)+'</strong></div><div><small>Net profit</small><strong class="money">'+cash(j.price*j.target-j.cost)+'</strong></div></div><button class="primary full" data-act="accept" data-id="'+j.id+'" '+(!avail||s.cash<j.cost?'disabled':'')+'>'+(!avail?'All slots in use':s.cash<j.cost?'Insufficient cash':'Book · '+cash(j.price*j.target)+' payout')+'</button></div>').join('');
}
function upgradeUI(){
 let h='<div class="section"><div class="eyebrow">Workshop supply</div><h2>Build your business</h2><p>Buy equipment, recruit a crew, and build relationships. Order costs include operating overhead.</p></div><div class="section"><h3>Equipment</h3></div>';
 for(let i=0;i<5;i++){const m=E.MACHINES[i],level=s.levels[i],cost=E.upgradeCost(s,i),max=level>=5;
 h+='<div class="panel equipment"><div class="row"><div class="equipmentIcon icon'+i+'" aria-hidden="true"><i></i><span></span></div><div class="grow"><div class="eyebrow">'+(level?'Installed · Level '+level:'Available')+'</div><h3>'+m.name+'</h3><p>'+(level?'Tune installed equipment':m.detail)+'</p></div></div><div class="row inset"><span>'+Math.round(E.liveRates(s)[i]/100)+' records/min now</span><b>'+(max?'Fully tuned':level?'+'+[12,10,8,6,4][level]+'% base capacity':'+'+Math.round(m.bonus*100)+'% base capacity')+'</b></div><button class="secondary full" data-act="upgrade" data-i="'+i+'" '+(!s.orders||max||s.cash<cost?'disabled':'')+'>'+(max?'Fully upgraded':!s.orders?'Ship your first order':(level?'Service · ':'Install · ')+cash(cost))+'</button></div>'}
 h+='<div class="section"><h3>Staff</h3></div><div class="panel"><div class="row"><div class="portrait p1"></div><div class="grow"><h3>Mara</h3><p>Press & cooling operator · '+(s.helper?'On staff':'After 3 deliveries')+'</p><p>+25% capacity; works offline.</p></div><button class="secondary" data-act="hire" '+(s.helper||s.orders<3||s.cash<E.HIRE_COST?'disabled':'')+'>'+(s.helper?'Hired':cash(E.HIRE_COST))+'</button></div></div>';
 for(let i=0;i<E.CREW.length;i++){const c=E.CREW[i];h+='<div class="panel"><div class="row"><div class="portrait p'+(i+2)+'"></div><div class="grow"><h3>'+c.name+'</h3><p>'+c.role+' · '+(s.crew[i]?'On staff':'After '+c.unlock+' deliveries')+'</p><p>+25% capacity; works offline.</p></div><button class="secondary" data-act="crew" data-i="'+i+'" '+(s.crew[i]||s.orders<c.unlock||s.cash<c.cost?'disabled':'')+'>'+(s.crew[i]?'Hired':cash(c.cost))+'</button></div></div>'}
 h+='<div class="section"><h3>Pressing catalog · '+s.archive.length+' / '+E.ARTISTS.length+'</h3><p>Artists return as relationships grow, with modestly better contract rates.</p></div><div class="catalog">'+E.ARTISTS.map(([artist,release])=>{const a=s.archive.find(a=>a.artist===artist);return '<div class="album '+(a?'':'locked')+'">'+cover({artist,release})+'<b>'+esc(artist)+'</b><small>'+(a?esc(release):'Undiscovered')+'</small><span>'+ (a?'★'.repeat(Math.max(1,E.loyalty(s,artist))):'○')+'</span></div>'}).join('')+'</div><div class="panel"><small>Local save · '+(fast?'Accelerated test clock':'Normal clock')+'</small><div class="row"><button class="settings" data-act="clock">Switch clock</button><button class="settings" data-act="reset">Reset test save</button></div></div>';
 $('upgrades').innerHTML=h;
}
function render(){$('cash').textContent=cash(s.cash);$('facility').textContent=E.tier(s).name.toUpperCase();goal();factory();if(tab==='orders')orderUI();if(tab==='upgrades')upgradeUI()}
const verbs=['Press','Transfer','Inspect','Sleeve','Pack'],past=['pressed','cooled','inspected','sleeved','dispatched'];
function pick(){return s.manualTask?.stage??(selected!==null?selected:E.liveBottleneck(s))}
function updateMachines(){const selectedIndex=s.jobs.length?pick():-1;for(let i=0;i<5;i++){const b=$('machine'+i),n=E.queue(s,i),info=E.manualInfo(s,i);if(!b)continue;b.textContent=short[i]+(s.jobs.length?' '+n:'');b.className='machine '+(selectedIndex===i?'selected ':'')+(info.ready?'ready ':n&&!E.room(s,i)?'blocked ':'')+(E.isAuto(s,i)?'auto':'');b.setAttribute('aria-label',E.NAMES[i]+', '+n+' waiting, '+(E.isAuto(s,i)?'staffed':info.reason));}}
function updateLive(){
 const j=s.jobs[0];if(!j)return;
 const i=pick(),n=E.queue(s,i),info=E.manualInfo(s,i),task=s.manualTask,pct=Math.round(E.liveProgress(s,i)*100);
 $('liveTitle').textContent=task?'Working: '+E.NAMES[i]:E.NAMES[i]+' station';
 $('liveCount').textContent=n+' waiting · '+(E.liveRates(s)[i]/100).toFixed(1)+'/min';
 $('liveStatus').textContent=task?'Your batch · '+E.liveCooldown(s)+'s':!n?'No records waiting':!E.room(s,i)?'Next station full':E.isAuto(s,i)?(info.ready?'Crew + you':'Crew operating'):info.reason;
 $('liveFill').style.width=(task?Math.round((1-E.liveCooldown(s)/E.MANUAL_SECONDS)*100):pct)+'%';
 $('liveHelp').textContent=task?'Working · '+E.liveCooldown(s)+'s':info.ready?verbs[i]+' '+info.count+' record'+(info.count===1?'':'s'):'Production in progress';
 $('liveHelp').disabled=!info.ready||!!task;$('liveHelp').dataset.i=i;
 $('liveHint').textContent=task?'Finishes a real batch of waiting records.':info.ready?'Tap to finish a batch in 3 seconds.':'Tap another green station, or find available work.';
 $('liveActivity').textContent=s.liveSec<manualFeedbackUntil?manualFeedback:latestActivity||'Records move through each station as work completes.';
 $('bannerProgress').textContent=j.shipped+' / '+j.target+' records packed';$('bannerBar').style.width=(j.shipped/j.target*100)+'%';
 $('sceneState').textContent=task?'YOU ARE WORKING':s.jobs.some(j=>j.q[0])?'PRODUCTION RUNNING':'FINISHING ORDER';
 updateMachines();
}
function runSeconds(seconds){
 let moved=[0,0,0,0,0],previous=s.receipt?.id,manualBefore=s.manualUnits||0;
 for(let k=0;k<seconds;k++){const a=E.liveSecond(s);for(let i=0;i<5;i++)moved[i]+=a[i]}
 if(moved.some(Boolean)){latestActivity=moved.map((n,i)=>n?n+' '+past[i]:'').filter(Boolean).join(' · ');window.PressArt.transfer(moved);if((s.manualUnits||0)>manualBefore){selected=null;manualFeedback='You completed '+(s.manualUnits-manualBefore)+' extra units of work!';manualFeedbackUntil=s.liveSec+4}}
 if(s.receipt?.id!==previous&&s.receipt){say('Order delivered! +'+cash(s.receipt.profit)+' profit.');stamp();render();return}
 if(s.jobs.length){stamp();updateLive();goal()}else if(seconds>=60||s.liveSec%10===0)stamp();
}
function startTask(i){selected=i;if(E.liveAssist(s,i)){latestActivity='Started a '+E.NAMES[i].toLowerCase()+' batch.';stamp();updateLive()}else if(s.jobs.length){latestActivity=E.NAMES[i]+': '+E.manualInfo(s,i).reason;updateLive()}else{tabTo(s.orders?'upgrades':'orders')}}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;
 if(b.dataset.tab){tabTo(b.dataset.tab);return}
 if(b.dataset.stage!==undefined){startTask(Number(b.dataset.stage));return}
 const a=b.dataset.act,i=Number(b.dataset.i);
 if(a==='accept')accept(Number(b.dataset.id));
 if(a==='assist')startTask(i);
 if(a==='findwork'){selected=null;updateLive()}
 if(a==='hire'&&E.hire(s))finish('Mara joined your crew!');
 if(a==='crew'&&E.crewHire(s,i))finish(E.CREW[i].name+' joined your crew!');
 if(a==='upgrade'&&E.upgrade(s,i)){finish(s.levels[i]===1?E.MACHINES[i].name+' installed!':E.NAMES[i]+' serviced.');if(tab==='upgrades'&&s.levels[i]===1)tabTo('factory')}
 if(a==='move'&&E.move(s)){tabTo('factory');finish('Workshop unlocked!')}
 if(a==='clock'){stamp();location.search=fast?'':'?playtest=1'}
 if(a==='reset'&&confirm('Erase this local playtest save?')){s=E.fresh();latestActivity='';selected=null;manualFeedbackUntil=0;stamp();tabTo('factory');$('intro').hidden=false}
});
$('quick').onclick=()=>{location.search=fast?'':'?playtest=1'};
$('begin').onclick=()=>{s.seenIntro=true;$('intro').hidden=true;stamp();tabTo('orders')};
$('step').onclick=()=>{if(fast){last=performance.now();runSeconds(60)}};
if(fast){$('test').classList.remove('hide');$('quick').textContent='Switch to normal clock'}
for(const [i,p] of window.PressArt.stations.entries()){const b=document.createElement('button');b.className='machine';b.id='machine'+i;b.dataset.stage=i;b.style.left=p.x/window.PressArt.W*100+'%';b.style.top=p.y/window.PressArt.H*100+'%';b.style.width=p.w/window.PressArt.W*100+'%';b.style.height=p.h/window.PressArt.H*100+'%';$('machineButtons').append(b)}
let suspended=document.hidden;
document.addEventListener('visibilitychange',()=>{if(document.hidden){suspended=true;stamp()}else{suspended=false;recover();last=performance.now();render()}});
window.addEventListener('pagehide',()=>{if(!suspended)stamp()});
setInterval(()=>{if(suspended||document.hidden)return;if(performance.now()-last>=1000){last+=1000;if(performance.now()-last>1000)last=performance.now();if(s.seenIntro)runSeconds(fast?60:1)}},200);
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;let prevFrame=0;
function animate(t){if(!document.hidden&&t-prevFrame>65){window.PressArt.render(s,reduced?0:t);prevFrame=t}requestAnimationFrame(animate)}requestAnimationFrame(animate);
$('intro').hidden=s.seenIntro;render();if(loadError)say('Saved game could not be read. Starting a new playtest.');
})();
