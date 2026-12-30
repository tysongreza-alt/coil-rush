const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),E=require('./engine');
class Elem {constructor(){this.hidden=false;this.dataset={};this.style={};this.innerHTML='';this.textContent='';this.className='';this.classList={remove(){}}}setAttribute(){}append(b){nodes[b.id]=b}closest(){return this}getContext(){return canvas}}
const canvas=new Proxy({}, {get(o,k){if(k==='createRadialGradient')return()=>({addColorStop(){}});if(k in o)return o[k];return()=>{}},set(o,k,v){o[k]=v;return true}});
const nodes={},get=id=>nodes[id]??=new Elem(),listeners={},store=new Map,intervals=[];
let elapsed=0,frames=[];
const document={getElementById:get,querySelector:()=>get('scene'),querySelectorAll:()=>[],createElement:()=>new Elem,addEventListener:(n,fn)=>listeners[n]=fn,hidden:false};
const window={PressEngine:E,scrollTo(){},addEventListener(){}},location={search:'?playtest=1'};
const env={window,document,location,URLSearchParams,performance:{now:()=>elapsed},localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},setInterval:fn=>intervals.push(fn),setTimeout:()=>0,clearTimeout(){},matchMedia:()=>({matches:false}),requestAnimationFrame:f=>frames.push(f),confirm:()=>true,console,Date,Intl};
for(const f of ['art.js','ui.js'])vm.runInNewContext(fs.readFileSync(f,'utf8'),env);
function frame(){elapsed+=100;let f=frames.shift();f(elapsed)}
function click(dataset){const b=new Elem();b.dataset=dataset;listeners.click({target:b})}
frame();assert.equal(get('cash').textContent,'$250.00');get('begin').onclick();assert.match(get('orders').innerHTML,/Book/);click({act:'accept',id:'1'});assert.equal(get('cash').textContent,'$29.80');assert.match(get('orderBanner').innerHTML,/Signal Fires/);assert.match(get('nextAction').textContent,/Tap PRESS/);assert.equal(get('machine0').textContent,'START 10');
get('step').onclick();assert.equal(get('pressedCount').textContent,'0 / 52');click({stage:'0'});assert.match(get('productionNote').textContent,/Press loaded with 10 discs/);assert.match(get('machine0').textContent,/PRESS 0\/10/);get('step').onclick();frame();assert.match(get('packedCount').textContent,/^0 /);assert.match(get('machine3').textContent,/PACK 10/);
for(let n=0;n<30&&get('cash').textContent!=='$379.80';n++){for(const i of [0,3,4]){if(get('machine'+i).className.includes('ready'))click({stage:String(i)})}get('step').onclick();frame()}
assert.equal(get('cash').textContent,'$379.80');assert.match(get('workPanel').innerHTML,/Second hydraulic press/);
click({act:'upgrade',i:'0'});assert.equal(get('cash').textContent,'$294.80');frame();
let s=E.decode(store.get('tygr.press.days.v1.test'));assert.equal(s.levels[0],1);assert.equal(E.slots(s),2);
click({tab:'orders'});assert.match(get('orders').innerHTML,/2 of 2/);click({tab:'upgrades'});assert.match(get('upgrades').innerHTML,/Pressing catalog/);assert.match(get('upgrades').innerHTML,/Mara/);assert.ok(!fs.readFileSync('template.html','utf8').includes('id="liveHelp"'));console.log('PASS: onboarding, explicit physical tasks, manual batch gates, render paths, delivery, second press, slots, catalog and save');
