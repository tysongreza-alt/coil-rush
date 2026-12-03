// One orthographic projection for the shop, merchandise, staff and touch targets.
// World coordinates are floor tiles; z is height above the floor.
import {fmt} from './content.mjs';

const W = 720, H = 590;
const project = (x,y,z=0) => [181 + x*53 - y*15, 150 + x*9 + y*34 - z*46];
const palette = {
  origins:'#37887a', frost:'#558cb5', ember:'#bf674b', void:'#7d6aa1',
  sleeves:'#e0a956', deck:'#a178a3', box:'#7183ad', deluxe:'#b58a49'
};
const bays = [[1.7,3.15],[4.35,3.15],[1.7,5.4],[4.35,5.4],[1.7,7.3],[4.35,7.3]];
const till = [7.12,2.0], display = [7.28,5.1], league = [2.15,1.12];
const receiving=[.62,8.70];
const aisleX = 5.82;
const skin = ['#e4b08a','#b77b54','#e6be96','#895b48','#d59b76'];
const coats = ['#de8f48','#597aba','#b85d72','#519889','#9864a1'];
const hair = ['#48382e','#493c36','#a76538','#292f34','#58433b'];
const tints = new Map();

function tint(hex,factor){
  const k = hex+factor;
  if(!tints.has(k)){
    const v=parseInt(hex.slice(1),16);
    const adjust=n=>Math.min(255,Math.round(n*factor));
    tints.set(k,'rgb('+[v>>16,(v>>8)&255,v&255].map(adjust).join(',')+')');
  }
  return tints.get(k);
}
function poly(ctx,pts,fill,stroke){
  ctx.beginPath();
  pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
  ctx.closePath();ctx.fillStyle=fill;ctx.fill();
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=.8;ctx.stroke()}
}
function quad(ctx,x,y,z,w,d,color){
  poly(ctx,[project(x,y,z),project(x+w,y,z),project(x+w,y+d,z),project(x,y+d,z)],color);
}
function block(ctx,x,y,z,w,d,h,c){
  const p=(a,b,t)=>project(x+a,y+b,z+t);
  poly(ctx,[p(0,d,0),p(w,d,0),p(w,d,h),p(0,d,h)],tint(c,.88));
  poly(ctx,[p(w,0,0),p(w,d,0),p(w,d,h),p(w,0,h)],tint(c,.69));
  poly(ctx,[p(0,0,h),p(w,0,h),p(w,d,h),p(0,d,h)],tint(c,1.11));
}
function face(ctx,x,y,z,w,h,color){
  poly(ctx,[project(x,y,z),project(x+w,y,z),project(x+w,y,z+h),project(x,y,z+h)],color);
}
function shadow(ctx,x,y,rx,ry,strength=.19){
  const [a,b]=project(x,y);ctx.save();ctx.translate(a,b);ctx.scale(rx,ry);
  const grad=ctx.createRadialGradient(0,0,.1,0,0,1);
  grad.addColorStop(0,'rgba(35,42,40,'+strength+')');grad.addColorStop(1,'rgba(35,42,40,0)');
  ctx.fillStyle=grad;ctx.beginPath();ctx.arc(0,0,1,0,2*Math.PI);ctx.fill();ctx.restore();
}
function oval(ctx,x,y,z,w,h,color){
  const [a,b]=project(x,y,z);ctx.beginPath();ctx.ellipse(a,b,w,h,0,0,2*Math.PI);
  ctx.fillStyle=color;ctx.fill();
}
function sign(ctx,text,x,y,z,size,color){
  const [a,b]=project(x,y,z);
  ctx.save();ctx.translate(a,b);ctx.transform(1,9/53,0,1,0,0);
  ctx.fillStyle=color;ctx.font='800 '+size+'px system-ui,sans-serif';ctx.textAlign='center';
  ctx.fillText(text,0,0);ctx.restore();
}
function tree(ctx,x,y){
  shadow(ctx,x,y,30,10);block(ctx,x-.31,y-.29,.02,.62,.58,.48,'#bd9269');
  block(ctx,x-.09,y-.08,.48,.18,.18,.8,'#836545');
  const [a,b]=project(x,y,1.45);
  for(const [dx,dy,r,c] of [[-9,2,14,'#477969'],[9,1,14,'#4d8c73'],[-2,-11,15,'#67a37e'],[-8,-13,9,'#7cb789']]){
    ctx.fillStyle=c;ctx.beginPath();ctx.arc(a+dx,b+dy,r,0,2*Math.PI);ctx.fill();
  }
}
function floorBase(ctx){
  const sky=ctx.createLinearGradient(0,0,W,H);
  sky.addColorStop(0,'#cedcd3');sky.addColorStop(.65,'#dce2d5');sky.addColorStop(1,'#c0cdc2');
  ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
  // Pavement continues through the entrance around the raised timber floor.
  shadow(ctx,4.25,5.5,302,162,.28);
  block(ctx,-.48,-.36,-.34,9.18,9.91,.29,'#91a198');
  for(let y=0;y<10;y++) for(let x=0;x<10;x++){
    const xx=-.45+x*.91,yy=-.33+y*.98;
    quad(ctx,xx,yy,-.043,.897,.963,(x+y)%3===0?'#c4c8ba':'#cfd1c4');
  }
  block(ctx,0,0,0,8.2,8.5,.135,'#a9865f');
  const woods=['#dfc595','#e5cda3','#ead5ae','#dbc49b','#e3c89e'];
  for(let y=0;y<21;y++){
    const step=8.2/5.5,offset=y%2*step/2;
    for(let i=-1;i<7;i++){
      const x=Math.max(0,i*step+offset),end=Math.min(8.2,(i+1)*step+offset);
      if(end-x>.05)quad(ctx,x,y*8.5/21,.14,end-x-.014,8.5/21-.014,woods[(i+7+y*3)%5]);
    }
  }
  block(ctx,-.12,-.15,.14,8.45,.20,2.45,'#d6d3b9');
  block(ctx,-.12,-.1,.14,.2,8.7,2.45,'#c1c7b0');
  block(ctx,-.12,-.13,2.55,8.46,.24,.13,'#486659');
  block(ctx,-.13,-.13,2.55,.25,8.74,.13,'#557466');
  block(ctx,0,.04,.16,8.2,.07,.56,'#4e7366');
  block(ctx,.07,0,.16,.07,8.5,.56,'#608476');
  for(let i=0;i<8;i++)block(ctx,i+.12,.08,.18,.04,.04,.51,'#7b9781');
  // Two mullioned windows with a tree line and bright sky behind the glass.
  for(const x of [.38,5.32]){
    face(ctx,x,.075,.91,2.33,1.32,'#4c685d');face(ctx,x+.08,.081,.99,2.17,1.16,'#b0d7d7');
    for(let i=0;i<6;i++){const pos=x+.12+i*.35;face(ctx,pos,.083,1,.32,.22+(.15*(i%3)),'#83b5a7')}
    block(ctx,x+1.10,.09,.94,.07,.07,1.22,'#f3e7c7');
    block(ctx,x,.09,1.65,2.32,.07,.055,'#f4e8d1');block(ctx,x-.08,.04,.86,2.52,.25,.12,'#ad8760');
  }
  block(ctx,2.86,.065,1.10,2.26,.12,1.02,'#34594f');
  face(ctx,2.98,.19,1.21,2.02,.79,'#24493f');sign(ctx,'MYTHBORN',3.98,.21,1.63,15,'#f1d591');
  sign(ctx,'T R A D I N G   C A R D S',3.98,.21,1.39,5.5,'#f6ecd4');
  // Original collector banners, framed perpendicular to the back-wall signs.
  for(const [i,c] of ['#487f85','#845c82','#ac7447'].entries()){
    const y=1.2+i*1.84;
    block(ctx,.10,y,1.13,.045,.94,1.0,'#956e44');
    block(ctx,.15,y+.07,1.20,.04,.80,.86,c);
    poly(ctx,[project(.2,y+.46,1.91),project(.2,y+.70,1.67),project(.2,y+.46,1.42),project(.2,y+.23,1.67)],'#edd69b');
  }
  // Window light and a woven rug anchor the register corner.
  quad(ctx,.3,.65,.15,1.9,2,'#e9d6ae');
  quad(ctx,5.75,.72,.15,2.03,2.77,'#7b9986');
  quad(ctx,5.85,.82,.16,1.83,2.56,'#aeb69a');
  quad(ctx,5.94,.91,.17,1.65,2.38,'#809f8e');
  block(ctx,0,8.42,.14,4.83,.12,.2,'#a88962');
  quad(ctx,5.65,7.95,.16,1.65,.55,'#577a68');
  sign(ctx,'WELCOME',6.49,8.4,.21,6,'#f0e4bc');
  tree(ctx,8.34,8.0);
}
function shelf(ctx,bay,shelf,index,cap){
  const [x,y]=bay,w=shelf.rot?.85:1.75,d=shelf.rot?1.17:.76;
  const left=x-w/2,back=y-d/2;
  shadow(ctx,x+.06,y+.28,50,14);block(ctx,left,back,.15,w,d,.16,'#6f6b58');
  block(ctx,left,back,.31,w,.12,1.20,'#577a69');
  for(const side of [left,left+w-.08])block(ctx,side,back,.30,.08,d,1.23,'#a8855b');
  const visible=Math.ceil(12*Math.min(1,shelf.n/cap)),color=palette[shelf.p]||'#698278';
  for(let tier=0;tier<3;tier++){
    const z=.35+tier*.38;
    block(ctx,left,back,z,w,d,.08,'#ccab76');
    for(let j=0;j<4;j++){
      if(tier*4+j>=visible)break;
      const pw=(w-.22)/4,px=left+.12+j*pw;
      block(ctx,px,y-.01,z+.085,pw*.77,.12,.27,color);
      face(ctx,px+.022,y+.114,z+.1,pw*.62,.035,'#cfb888');
      face(ctx,px+.022,y+.114,z+.30,pw*.62,.026,'#ebdbad');
      face(ctx,px+pw*.23,y+.115,z+.17,pw*.25,.081,'#efe0ac');
    }
  }
  block(ctx,left,back,1.53,w,.14,.16,'#4e7160');
  sign(ctx,'BAY '+String(index+1).padStart(2,'0'),x,back+.151,1.56,7,'#fff0ce');
}
function register(ctx){
  const [x,y]=till;
  shadow(ctx,x,y+.1,58,16);block(ctx,x-1,y-.38,.16,1.93,.88,.87,'#537c6e');
  for(let i=0;i<8;i++)face(ctx,x-.91+i*.23,y+.508,.24,.05,.65,'#789582');
  block(ctx,x-1.05,y-.43,1.03,2.02,.98,.13,'#d8b282');
  block(ctx,x+.2,y-.1,1.17,.49,.32,.07,'#42564f');
  block(ctx,x+.39,y-.04,1.23,.1,.12,.26,'#495650');
  block(ctx,x+.10,y-.11,1.47,.66,.095,.41,'#344543');
  face(ctx,x+.15,y-.009,1.53,.56,.28,'#93c5b3');sign(ctx,'TILL',x+.43,y,1.58,8,'#31544a');
  block(ctx,x-.68,y+.01,1.17,.43,.27,.07,'#b69364');
}
function cabinet(ctx,s){
  const [x,y]=display;
  shadow(ctx,x,y+.2,48,14);block(ctx,x-.67,y-.38,.15,1.35,.8,.55,'#567b71');
  block(ctx,x-.67,y-.38,.7,1.35,.8,.07,'#bda174');
  quad(ctx,x-.61,y-.30,.78,1.21,.64,'#374f4c');
  for(let i=0;i<s.case.length;i++)quad(ctx,x-.52+(i%4)*.27,y-.22+Math.floor(i/4)*.3,.8,.20,.23,['#e0b967','#ac88ac','#86bdc8'][i%3]);
  for(const px of [x-.67,x+.63])for(const py of [y-.38,y+.38])block(ctx,px,py,.76,.038,.038,.49,'#bcac88');
  quad(ctx,x-.67,y-.38,1.26,1.35,.8,'rgba(173,222,224,.42)');
  face(ctx,x-.67,y+.42,.77,1.35,.49,'rgba(162,215,211,.25)');
}
function gameTable(ctx,count){
  const [x,y]=league;
  if(!count){
    quad(ctx,x-.86,y-.35,.151,1.72,.77,'#c1bc9c');
    quad(ctx,x-.77,y-.26,.152,1.54,.59,'#dbcaab');return;
  }
  shadow(ctx,x,y+.2,53,13);
  for(const px of [x-.70,x+.62])for(const py of [y-.27,y+.27])block(ctx,px,py,.16,.11,.11,.50,'#806648');
  block(ctx,x-.83,y-.40,.65,1.67,.82,.11,'#b79160');
  quad(ctx,x-.75,y-.32,.765,1.50,.66,'#487864');
  for(let i=0;i<Math.min(4,count+1);i++)quad(ctx,x-.58+i*.28,y-.13,.77,.14,.25,'#dfcb9e');
  for(const px of [x-.49,x+.49])block(ctx,px-.16,y+.60,.16,.32,.31,.36,'#ba945f');
}
function deliveries(ctx,total){
  const [x,y]=receiving;
  shadow(ctx,x,y,38,12);
  block(ctx,x-.63,y-.32,.15,1.27,.67,.12,'#90795a');
  const n=Math.min(4,Math.ceil(total/12));
  for(let i=0;i<n;i++){
    const xx=x-.55+(i%2)*.55,yy=y-.23,z=.28+Math.floor(i/2)*.41;
    block(ctx,xx,yy,z,.52,.44,.40,'#bf8f5d');
    quad(ctx,xx+.2,yy,z+.404,.11,.44,'#ead29b');
    face(ctx,xx+.06,yy+.445,z+.12,.18,.12,'#f2e5bf');
  }
}
function person(ctx,actor,clock){
  const [x,y]=project(actor.x,actor.y,.17),role=actor.staff,style=actor.style;
  const stride=actor.moving?Math.sin(clock*8+style):0;
  const coat=role?'#196168':coats[style%coats.length],tone=skin[style%skin.length];
  ctx.save();ctx.translate(x,y);
  const ellipse=(x,y,w,h,color)=>{ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,Math.PI*2);ctx.fillStyle=color;ctx.fill()};
  const line=(x1,y1,x2,y2,width,color)=>{ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.lineWidth=width;ctx.lineCap='round';ctx.strokeStyle=color;ctx.stroke()};
  ellipse(0,0,18,5,'rgba(34,46,39,.19)');
  if(role){ctx.fillStyle='#23777a';ctx.fillRect(-10,-2,20,4)}
  else{ctx.strokeStyle='#a16325';ctx.lineWidth=2.6;ctx.beginPath();ctx.ellipse(0,-1,16,4,0,0,Math.PI*2);ctx.stroke()}
  for(const sign of [-1,1]){
    const foot=sign*stride*3;
    line(sign*5,-17,sign*6+foot,-4,7,role?'#223f47':'#46495a');
    ellipse(sign*6+foot+1,-3,5,2.8,'#353d3c');
  }
  ctx.translate(0,-Math.abs(stride)*1.8);
  poly(ctx,[[-9,-34],[8,-34],[12,-16],[6,-13],[-8,-14],[-12,-17]],coat,'#3c4b47');
  if(role){
    poly(ctx,[[-6,-32],[-3,-28],[4,-28],[7,-33],[7,-17],[-7,-17]],'#ead294');
    ctx.fillStyle='#195d63';ctx.fillRect(-4,-22,8,4);
  }else{
    line(-8,-31,6,-17,2.8,'#ece1be');
    ellipse(-7,-17,4,5,'#705037');
  }
  for(const sign of [-1,1]){
    const lift=actor.working?(2+Math.sin(clock*9)*2):stride*sign*2;
    line(sign*9,-30,sign*12,-20-lift,6,coat);ellipse(sign*12,-19-lift,3.5,4,tone);
  }
  if(role==='stocker'&&actor.working){
    poly(ctx,[[-8,-24],[6,-26],[13,-23],[0,-20]],'#e0b779');
    poly(ctx,[[-8,-24],[0,-20],[0,-12],[-8,-15]],'#aa7849');
    poly(ctx,[[0,-20],[13,-23],[13,-16],[0,-12]],'#c4975e');
  }
  if(role==='buyer'){ctx.fillStyle='#594631';ctx.fillRect(7,-28,10,14);ctx.fillStyle='#f5e9bd';ctx.fillRect(8,-26,8,10)}
  ellipse(.5,-41,10,11,tone);ellipse(-9,-40,2,3,tone);
  const h=hair[style%hair.length];ellipse(0,-46,10.5,6.8,h);
  poly(ctx,[[-10,-46],[9,-47],[7,-43],[2,-44],[-3,-42],[-8,-39]],h);
  if(role){ellipse(-.6,-48,11,5.6,'#1c6971');line(-9,-46,11,-46,3.5,'#103f4d');ctx.fillStyle='#f9dc88';ctx.fillRect(3,-51,3,3)}
  for(const dx of [-2,5])ellipse(dx,-40,1,1.4,'#44382c');
  line(.5,-36.5,3,-36,1.1,'#945f48');
  if(actor.bag&&!role){ctx.fillStyle='#bd8950';ctx.fillRect(9,-18,10,11);line(11,-18,11,-21,1.6,'#765b3a');line(11,-21,17,-21,1.6,'#765b3a');line(17,-21,17,-18,1.6,'#765b3a')}
  ctx.restore();
}
function roleBadge(ctx,x,y,label,staff,offsetX,offsetY){
 const [px,py]=project(x,y,.17),cx=px+offsetX,cy=py+offsetY;
 ctx.save();ctx.font='bold 19px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
 const w=ctx.measureText(label).width+18,h=26;
 ctx.strokeStyle=staff?'#165761':'#9d6536';ctx.lineWidth=2.6;ctx.beginPath();ctx.moveTo(px,py-54);ctx.lineTo(cx,cy+6);ctx.stroke();
 ctx.fillStyle=staff?'#155963':'#fff0c9';ctx.beginPath();ctx.roundRect(cx-w/2,cy-h/2,w,h,staff?5:13);ctx.fill();ctx.stroke();
 ctx.fillStyle=staff?'#fff6d9':'#673c1e';ctx.fillText(label,cx,cy+1);ctx.restore();
}

function floorPage(s,selected){return Math.floor(s.shelves[selected]?.pos/6)||0}
function pageShelves(s,page){
  return s.shelves.map((shelf,index)=>({shelf,index,bay:bays[shelf.pos%6]}))
    .filter(({shelf})=>Math.floor(shelf.pos/6)===page);
}
function hit(label,action,id,x,y,z,visible){
  const [a,b]=project(x,y,z);
  return '<button class="floor-hit" style="left:'+a/W*100+'%;top:'+b/H*100+'%" data-a="'+action+'" data-id="'+id+'" aria-label="'+label+'"><span>'+visible+'</span></button>';
}
export function floorMarkup(s,selected){
  const room=floorPage(s,selected),racks=pageShelves(s,room);
  return '<div class="miniature" id="shop-floor"><canvas aria-hidden="true"></canvas>'+
    '<div class="floor-places">'+racks.map(({shelf,index,bay:[x,y]})=>hit('Manage shelf '+(index+1),'shelf',index,x,y,1.92,shelf.p?'Rack '+(index+1):'Empty')).join('')+
    hit('Serve a customer','serve','',...till,.82,'Till')+
    hit('Browse glass case','case','',...display,1.55,'Singles')+
    (s.tables?hit('Visit the league table','leagueMenu','',...league,2.03,'League'):'')+
    hit('Order from the stockroom','tab','Supply',...receiving,.17,'Stock')+
    '</div></div>';
}

let current=null;
const motionQuery=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const linePosition=n=>[6.25,2.82+n*.60];
const entrance=[6.58,8.81];

class Floor {
  constructor(){
    this.clock=0;
    this.nextId=0;
    this.actors=[];
    this.receipts=[];
    this.lastTime=0;
    this.visible=true;
    this.page=-1;
    this.base=document.createElement('canvas');
    this.onVisibility=()=>this.schedule();
    document.addEventListener('visibilitychange',this.onVisibility);
  }
  addActor(pos,phase){
    const actor={id:this.nextId++,style:this.nextId%5,x:pos[0],y:pos[1],phase,path:[],moving:false,bag:phase==='queue',wait:0};
    this.actors.push(actor);
    return actor;
  }
  attach(el,state,selected){
    this.state=state;
    const page=floorPage(state,selected);
    if(page!==this.page){
      this.page=page;this.actors=[];this.receipts=[];this.nextArrival=0;
      this.addActor(linePosition(0),'queue');
      this.addActor([aisleX,5.5],'arriving');
    }
    if(this.el!==el){
      this.detach();
      this.el=el;this.canvas=el.querySelector('canvas');
      this.context=this.canvas.getContext('2d',{alpha:false});
      if(!this.context)return;
      this.resize=new ResizeObserver(()=>this.size());
      this.resize.observe(el);
      this.visibility=new IntersectionObserver(entries=>{this.visible=entries[0].isIntersecting;this.schedule()});
      this.visibility.observe(el);
      this.size();
      this.canvas.addEventListener('click',e=>{
        const rect=this.canvas.getBoundingClientRect(),x=(e.clientX-rect.left)/rect.width*W,y=(e.clientY-rect.top)/rect.height*H;
        const customer=this.actors.find(a=>{const [px,py]=project(a.x,a.y,.65);return Math.hypot(x-px,y-py)<27});
        if(customer&&this.state.open){this.el.querySelector('[data-a=serve]')?.click();return}
        const fixtures=[
          ...pageShelves(this.state,this.page).map(({bay,index})=>[bay,'shelf',index,1,49,39]),
          [till,'serve','',.95,56,43],[display,'case','',.82,46,38],[receiving,'tab','Supply',.7,38,32]
        ];
        if(this.state.tables)fixtures.push([league,'leagueMenu','',.65,45,26]);
        const hit=fixtures.find(([p,,,z,w,h])=>{
          const [px,py]=project(...p,z);return Math.abs(x-px)<=w&&Math.abs(y-py)<=h;
        });
        if(hit)this.el.querySelector('[data-a="'+hit[1]+'"][data-id="'+hit[2]+'"]')?.click();
      });
    }
    this.paint();this.schedule();
  }
  detach(){
    cancelAnimationFrame(this.frame);this.frame=0;
    this.resize?.disconnect();this.visibility?.disconnect();this.el=null;this.lastTime=0;
  }
  size(){
    if(!this.el||!this.context)return;
    const scale=Math.max(1.5,Math.min(2,window.devicePixelRatio||1))*Math.max(.5,this.el.clientWidth/W);
    const width=Math.round(W*scale),height=Math.round(H*scale);
    if(this.canvas.width!==width||this.canvas.height!==height||!this.base.width){
      this.canvas.width=this.base.width=width;this.canvas.height=this.base.height=height;
      const ctx=this.base.getContext('2d');ctx.setTransform(width/W,0,0,height/H,0,0);floorBase(ctx);
    }
    this.paint();
  }
  schedule(){
    cancelAnimationFrame(this.frame);this.frame=0;this.lastTime=0;
    if(!this.el||!this.context||document.hidden||!this.visible||!this.state.motion||motionQuery()||!this.state.open||!this.state.speed)return;
    const loop=t=>{
      const gap=t-this.lastTime;
      if(this.lastTime===0||gap>=(this.state.battery?120:33)){
        const dt=this.lastTime?Math.min(.18,gap/1000):0;this.lastTime=t;
        this.step(dt*this.state.speed);this.paint();
      }
      this.frame=requestAnimationFrame(loop);
    };
    this.frame=requestAnimationFrame(loop);
  }
  advance(actor,dt){
    let remaining=dt*1.65;
    while(actor.path.length&&remaining>0){
      const [x,y]=actor.path[0],dx=x-actor.x,dy=y-actor.y,d=Math.hypot(dx,dy);
      if(d<remaining+.001){actor.x=x;actor.y=y;remaining-=d;actor.path.shift()}
      else {actor.x+=dx/d*remaining;actor.y+=dy/d*remaining;remaining=0}
    }
    actor.moving=actor.path.length>0;
  }
  step(dt){
    this.clock+=dt;
    const s=this.state,ready=this.actors.filter(a=>a.phase==='queue');
    const stocked=pageShelves(s,this.page).filter(x=>x.shelf.n>0);
    const trading=stocked.length>0||s.case.length>0;
    for(const a of this.actors){
      if(a.phase==='queue'){
        const p=linePosition(ready.indexOf(a));
        a.path=Math.hypot(a.x-p[0],a.y-p[1])>.04?[p]:[];
      }else if(!a.path.length){
        if(a.phase==='arriving'){
          const choice=stocked[a.id%Math.max(1,stocked.length)];
          const [x,y]=choice?.bay??(s.case.length?display:[4.35,3.15]);
          a.path=[[aisleX,a.y],[aisleX,y+.80],[x+.26,y+.80]];a.phase='browse';a.wait=1.25;
        }else if(a.phase==='browse'){
          a.wait-=dt;
          if(a.wait<=0){
            a.bag=trading;a.phase=trading?'toTill':'leaving';
            a.path=trading?[[aisleX,a.y],[aisleX,3.42],linePosition(ready.length)]:[[aisleX,a.y],[aisleX,8.38],entrance];
          }
        }else if(a.phase==='toTill'){a.phase='queue';ready.push(a)}
        else if(a.phase==='leaving'){a.done=true}
      }
      this.advance(a,dt);
    }
    this.actors=this.actors.filter(a=>!a.done);
    this.nextArrival-=dt;
    if(this.nextArrival<=0&&this.actors.filter(a=>a.phase!=='leaving').length<3){
      this.addActor(entrance,'arriving');this.nextArrival=3.3;
    }
    this.receipts=this.receipts.filter(r=>this.clock-r.time<1.35);
  }
  sale(event){
    const a=this.actors.find(a=>a.phase==='queue')||this.addActor(linePosition(0),'queue');
    if(a){
      a.phase='leaving';a.bag=true;a.path=[[7.8,3.25],[7.9,4.0],[6.45,4.0],[6.45,8.35],entrance];
    }
    if(!this.actors.some(v=>v.phase==='queue')){
      const next=this.actors.find(v=>v.phase==='toTill');
      if(next){next.phase='queue';next.x=linePosition(0)[0];next.y=linePosition(0)[1];next.path=[]}
      else this.addActor(linePosition(0),'queue');
    }
    const exiting=this.actors.filter(v=>v.phase==='leaving');
    if(exiting.length>4)this.actors=this.actors.filter(v=>v!==exiting[0]);
    this.receipts.push({time:this.clock,amount:event.net,location:event.shelf<0?display:Math.floor(this.state.shelves[event.shelf].pos/6)===this.page?bays[this.state.shelves[event.shelf].pos%6]:null});
    if(this.receipts.length>4)this.receipts.shift();
    if(!this.state.motion||motionQuery()){this.receipts.length=0;this.actors=this.actors.filter(a=>a.phase!=='leaving')}
    this.paint();
  }
  paint(){
    if(!this.el||!this.context||!this.base.width)return;
    const ctx=this.context,canvas=this.canvas,s=this.state;
    ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(this.base,0,0);
    ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
    const list=[];
    const add=(x,y,draw)=>list.push({depth:x*.265+y,draw});
    add(...receiving,c=>deliveries(c,Object.values(s.inventory).reduce((a,n)=>a+n,0)));
    add(...till,c=>register(c));add(...display,c=>cabinet(c,s));add(...league,c=>gameTable(c,s.tables));
    for(const {shelf:r,index,bay} of pageShelves(s,this.page))add(...bay,c=>shelf(c,bay,r,index,s.capacity));
    const labels=[];
    if(s.open){
      for(const a of this.actors)add(a.x,a.y,c=>person(c,a,this.clock));
      const front=this.actors.find(a=>a.phase==='queue');
      if(front)labels.push([front.x,front.y,'Customer',false,10,-89]);
      const employee=(role,name,x,y,style,working,dx,dy)=>{
        add(x,y,c=>person(c,{x,y,style,staff:role,working,moving:role==='stocker'&&working},this.clock));
        labels.push([x,y,name,true,dx,dy]);
      };
      if(s.staff.includes('cashier'))employee('cashier','Mara',7.35,1.24,3,this.receipts.length>0,30,-64);
      if(s.staff.includes('stocker')){
        const age=(Date.now()-s.crew.restockedAt)/1000*s.speed;
        const moving=s.motion&&!motionQuery()&&age>=0&&age<4&&s.crew.restockedAt;
        const rack=s.shelves[s.crew.rack],bay=rack&&Math.floor(rack.pos/6)===this.page?bays[rack.pos%6]:null;
        const dest=bay?[bay[0]+.4,bay[1]+.87]:[2.1,7.1];
        const progress=moving?(age<2?age/2:1-(age-2)/2):0;
        const x=1.6+(dest[0]-1.6)*progress,y=7.67+(dest[1]-7.67)*progress;
        employee('stocker','Kit',x,y,0,moving,-26,-65);
      }
      if(s.staff.includes('buyer'))employee('buyer','Nell',.36,6.30,4,Date.now()-s.crew.orderedAt<3200,-19,-64);
    }
    list.sort((a,b)=>a.depth-b.depth).forEach(o=>o.draw(ctx));
    for(const label of labels)roleBadge(ctx,...label);
    for(const r of this.receipts){
      const age=this.clock-r.time;
      if(r.location&&age<.48){
        const f=age/.48,x=r.location[0]*(1-f)+till[0]*f,y=r.location[1]*(1-f)+till[1]*f;
        block(ctx,x,y,1.5+Math.sin(f*Math.PI)*.6,.17,.09,.23,'#e0af52');
      }
      const [x,y]=project(till[0]+.65,till[1],3.35+age*.57);
      ctx.save();ctx.globalAlpha=Math.min(1,(1.35-age)*2);ctx.font='bold 21px system-ui,sans-serif';
      ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='#234737';ctx.strokeText('+'+fmt(r.amount),x,y);
      ctx.fillStyle='#f7e5a2';ctx.fillText('+'+fmt(r.amount),x,y);ctx.restore();
    }
  }
}
export function updateFloor(state,selected){
  const el=document.getElementById('shop-floor');
  if(!el){current?.detach();return}
  current??=new Floor();current.attach(el,state,selected);
}
export function floorSale(event){if(current?.el&&event)current.sale(event)}
export function resetFloor(){if(current){current.detach();current.page=-1;current.actors=[]}}
