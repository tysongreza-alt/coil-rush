import {fresh} from './sim.mjs';
import {PRODUCTS,STAFF,SETS,BY_ID,splitKey,key} from './content.mjs';
export const LEGACY='collectors-row-mythborn-v1';
const prefix='collectors-row-mythborn-v2.';
export const slotKey=i=>prefix+'slot'+i;
export const SLOT=prefix+'active';
function ok(v){if(!v)throw Error('This save failed validation. Your current shop is safe.')}
const integer=(v,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const validProduct=k=>Object.hasOwn(PRODUCTS,k);
const validKey=k=>{if(typeof k!=='string'||!/^([a-z]+-)+\d+~[012]$/.test(k))return false;return !!splitKey(k).card};
function map(v,check){ok(object(v)&&Object.entries(v).every(([k,x])=>check(k,x)))}
function array(v,test,max){ok(Array.isArray(v)&&v.length<=max&&v.every(test))}
export function validate(s){
 ok(object(s)&&s.version===2&&typeof s.name==='string'&&s.name.trim().length>0&&s.name.length<=42);
 for(const k of ['cash','xp','sold','revenue','wages','purchases','investment','packCosts','last','reserve','opened','tournaments'])ok(integer(s[k]));
 ok(integer(s.profit,-Number.MAX_SAFE_INTEGER)&&integer(s.seed,0,4294967295)&&integer(s.capacity,1,1000000));
 ok(integer(s.tables,0,6)&&integer(s.guests,0,256)&&[0,1,2,4].includes(s.speed)&&SETS.includes(s.machineSet)&&[5,10,25,50].includes(s.machineEvery));
 for(const k of ['open','autoBuy','autoList','machine','autoOpen','sound','music','motion','battery','tutorial'])ok(typeof s[k]==='boolean');
 map(s.inventory,(k,v)=>validProduct(k)&&integer(v));
 map(s.prices,(k,v)=>validProduct(k)&&integer(v,PRODUCTS[k].cost,PRODUCTS[k].retail*3));
 map(s.cards,(k,v)=>validKey(k)&&integer(v));map(s.found,(k,v)=>validKey(k)&&integer(v));
 array(s.shelves,x=>object(x)&&(x.p===null||validProduct(x.p))&&integer(x.n,0,s.capacity)&&(x.p||!x.n)&&integer(x.pos,0,17)&&typeof x.rot==='boolean',18);
 ok(s.shelves.length&&new Set(s.shelves.map(x=>x.pos)).size===s.shelves.length);
 array(s.staff,k=>Object.hasOwn(STAFF,k),3);ok(new Set(s.staff).size===s.staff.length);array(s.trained,k=>s.staff.includes(k)&&k==='cashier',1);
 array(s.locks,validKey,300);array(s.events,x=>typeof x==='string'&&x.length<=500,24);
 array(s.case,x=>object(x)&&validKey(x.k)&&integer(x.ask,1)&&!s.locks.includes(x.k),8);
 for(const e of s.case)ok((s.cards[e.k]||0)>s.case.filter(x=>x.k===e.k).length);
 if(s.layoutUndo!==null){array(s.layoutUndo,x=>Array.isArray(x)&&integer(x[0],0,17)&&typeof x[1]==='boolean',18);ok(new Set(s.layoutUndo.map(x=>x[0])).size===s.layoutUndo.length)}
 if(s.crew===undefined)s.crew={cashier:0,stocker:0,buyer:0,rack:0,restockedAt:0,orderedAt:0};
 ok(object(s.crew)&&['cashier','stocker','buyer','rack','restockedAt','orderedAt'].every(k=>integer(s.crew[k])));
 if(s.firstRefill===undefined)s.firstRefill=s.sold>=12;
 ok(typeof s.firstRefill==='boolean');
 if(s.stampStart===undefined){s.stampStart=s.sold;s.stampClaims=0}
 ok(integer(s.stampStart,0,s.sold)&&integer(s.stampClaims,0,Math.floor((s.sold-s.stampStart+5)/10)));
 return s;
}
export function decode(raw){
 const old=typeof raw==='string'?JSON.parse(raw):raw;if(old?.version!==1)return validate(old);
 ok(integer(old.last)&&Array.isArray(old.shelves)&&old.shelves.length&&object(old.inventory)&&object(old.cards)&&object(old.price)&&Array.isArray(old.staff));
 const s=fresh(old.last);
 for(const k of ['cash','profit','revenue']){ok(Number.isFinite(old[k]));s[k]=Math.round(old[k]*100)}
 for(const k of ['xp','sold','inventory','staff','capacity','open','autoBuy'])s[k]=old[k];
 s.speed=old.speed===3?4:old.speed;s.shelves=old.shelves.map((x,pos)=>({...x,pos,rot:false}));
 s.prices=Object.fromEntries(Object.entries(old.price).map(([k,v])=>[k,Math.round(v*100)]));
 for(const [id,n] of Object.entries(old.cards)){ok(/^\d+$/.test(id)&&integer(+id,0,71));const set=SETS[Math.floor(+id/18)],num=1+Math.floor((+id%18)/3),f=+id%3;
 const k=key((set==='origins'?'':'proof-')+set+'-'+num,f);s.cards[k]=n;if(n)s.found[k]=old.last}
 s.events=['Migrated from 0.1.1',...(old.events||[])].slice(0,24);return validate(s);
}
export function loadSlot(storage,i,now=Date.now()){
 const k=slotKey(i),keys=[k,k+'.a',k+'.b',...(i===1?[LEGACY]:[])];let corrupt=false;
 for(const source of keys){const raw=storage.getItem(source);if(raw===null)continue;
 try{return {state:decode(raw),recovered:source!==k,source}}catch{corrupt=true}}
 if(corrupt)throw Error('This slot could not be recovered. Import a backup or open another slot.');
 return {state:fresh(now),recovered:false,source:null};
}
export function persist(storage,i,s){
 const serialized=JSON.stringify(validate(s)),k=slotKey(i),previous=storage.getItem(k),a=storage.getItem(k+'.a');
 if(previous&&previous!==serialized){
 let valid=false;try{decode(previous);valid=true}catch{}
 if(valid){if(a){let good=false;try{decode(a);good=true}catch{}if(good)storage.setItem(k+'.b',a)}storage.setItem(k+'.a',previous)}
 }
 storage.setItem(k,serialized);
}

const openingPass='collectors-row.opening-day.04';
export const priorShop=i=>slotKey(i)+'.before-opening-day';
export function openingDay(storage,i,now=Date.now()){
 const loaded=loadSlot(storage,i,now);
 if(storage.getItem(openingPass))return loaded;
 if(loaded.state.openingPass!==openingPass){
  if(loaded.source&&!storage.getItem(priorShop(i)))storage.setItem(priorShop(i),JSON.stringify(loaded.state));
  const next=fresh(now);next.openingPass=openingPass;
  persist(storage,i,next);
 }
 storage.setItem(openingPass,'1');
 return loadSlot(storage,i,now);
}
