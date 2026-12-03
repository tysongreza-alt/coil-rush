import {cards} from './cards.mjs';
export const VERSION='0.4.0';
export const PRODUCTS = Object.fromEntries([
  ['origins','Ancient Origins','Booster pack',200,400,1,'Wren Distribution'],
  ['sleeves','Rune Guard Sleeves','Accessories',300,600,2,'Wren Distribution'],
  ['deck','Origins Starter Deck','Sealed deck',800,1500,2,'Wren Distribution'],
  ['frost','Frostbound Wilds','Booster pack',500,900,3,'North Road'],
  ['box','Origins Booster Box','24-pack sealed box',4800,8500,4,'Wren Distribution'],
  ['ember','Emberfall','Booster pack',1200,2100,6,'Cinder & Co.'],
  ['void','Beyond the Veil','Collector booster',3200,5400,10,'Vesper Guild'],
  ['deluxe','Mythborn Vault','Premium collection box',16000,26000,14,'Vesper Guild']
].map(([id,name,type,cost,retail,level,supplier])=>[id,{id,name,type,cost,retail,level,supplier}]));
export const SETS=['origins','frost','ember','void'];
export const FINISH=['Standard','Foil','Gilded'];
export const STAFF={
 cashier:{name:'Mara Vale',role:'Cashier',cost:12000,wage:35,level:2,desc:'Runs checkout every five shop seconds. Handles away sales.'},
 stocker:{name:'Kit Rowan',role:'Stock associate',cost:25000,wage:18,level:3,desc:'Carries stock from storage to assigned shelves.'},
 buyer:{name:'Nell Alder',role:'Buyer',cost:70000,wage:12,level:6,desc:'Orders 12 units when an assigned product runs low and the cash reserve allows it.'}
};
export const CARDS=cards;
export const BY_ID=Object.fromEntries(cards.map(c=>[c.id,c]));
export const RATES={common:0.63,uncommon:0.29,rare:0.075,mythic:0.005};
export const POOLS=Object.fromEntries(SETS.map(set=>[set,Object.fromEntries(Object.keys(RATES).map(r=>[r,cards.filter(c=>c.set===set&&!c.archive&&c.rarity===r)]))]));
export const ELEMENTS={Solar:'#eac679',Frost:'#94cce5',Ember:'#eb9d73',Verdant:'#a9ce98',Tide:'#73c4bc',Astral:'#c6a8e5'};
export const key=(id,finish)=>id+'~'+finish;
export function splitKey(k){const [id,f]=k.split('~');return {card:BY_ID[id],finish:Number(f)}}
export const level=s=>1+Math.floor(Math.sqrt(s.xp/12));
export const price=(s,p)=>s.prices[p.id]??p.retail;
const currency=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'});
export const fmt=n=>currency.format(n/100);
export const value=(c,f)=>Math.max(1,Math.round(PRODUCTS[c.set].cost*({common:.031,uncommon:.097,rare:.51,mythic:7.5}[c.rarity])*[1,2.8,9][f]));
// A bounded sales index moves each element on its own 12-period cycle.
export function quote(c,f,period){
 const phase=Object.keys(ELEMENTS).indexOf(c.element)*2+c.number%3;
 return Math.max(1,Math.round(value(c,f)*(1+.14*Math.sin((period+phase)*Math.PI/6))));
}
