/* Pressing Days original pixel-art renderer. Dynamic props reflect owned equipment, queues and crew. */
(()=>{'use strict';
const c=document.querySelector('#scene'),g=c.getContext('2d'),E=window.PressEngine,W=480,H=330;
g.imageSmoothingEnabled=false;
const R=(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
const P=(a,k)=>{g.fillStyle=k;g.beginPath();a.forEach(([x,y],i)=>i?g.lineTo(Math.round(x),Math.round(y)):g.moveTo(Math.round(x),Math.round(y)));g.closePath();g.fill()};
const O=(x,y,rx,ry,k)=>{g.fillStyle=k;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill()};
const txt=(s,x,y,k='#e3d3ae',size=8)=>{g.fillStyle=k;g.font='bold '+size+'px monospace';g.fillText(s,x,y)};
const shade=(x,y,w,h)=>{P([[x+6,y+h-6],[x+w+10,y+h-6],[x+w+23,y+h+7],[x+16,y+h+7]],'#18272855')};
function box(x,y,w,h,d,front,top,side){R(x,y,w,h,'#172426');R(x+1,y+1,w-2,h-2,front);P([[x,y],[x+d,y-d],[x+w+d,y-d],[x+w,y]],top);P([[x+w,y],[x+w+d,y-d],[x+w+d,y+h-d],[x+w,y+h]],side);R(x+2,y+2,w-4,1,'#ffffff24')}
function bolt(x,y){R(x,y,2,2,'#b3b3a0');R(x+1,y+1,1,1,'#526264')}
function vinyl(x,y,k='#222a34',r=9){O(x,y+1,r+1,Math.round(r*.47)+1,'#101719');O(x,y,r,Math.round(r*.47),k);O(x,y,r-3,Math.max(2,Math.round(r*.32)),'#657276');O(x,y,r-4,Math.max(1,Math.round(r*.29)),'#273139');O(x,y,2.6,1.6,'#ddae67');R(x,y,1,1,'#202a2a')}
function crate(x,y,w=20,h=18){shade(x,y,w,h);box(x,y,w,h,5,'#9c7046','#d2ae75','#674a36');R(x+2,y+3,w-4,2,'#d0a06b');R(x+2,y+h-5,w-4,2,'#634632');R(x+3,y+5,2,h-9,'#b58b57');R(x+w-5,y+5,2,h-9,'#b58b57');R(x+w/2-5,y+7,10,4,'#e3c998');R(x+w/2-3,y+8,6,1,'#8b7055')}
function bench(x,y,w=65){shade(x,y,w,26);R(x+4,y+7,5,25,'#263738');R(x+w-6,y+7,5,25,'#263738');R(x+7,y+24,w-11,4,'#505953');box(x,y,w,9,7,'#a36e47','#cfad79','#6b4e3a');R(x+2,y+2,w-4,2,'#e1bd86')}
function poster(x,y,w,h,k,kind=0){box(x,y,w,h,1,'#443c3b','#bfa779','#3a3433');R(x+2,y+2,w-4,h-4,k);if(kind===0){O(x+w/2,y+h*.48,w*.28,h*.27,'#ddb785');O(x+w/2,y+h*.48,w*.18,h*.17,'#57404c');R(x+5,y+h-6,w-10,2,'#ead5ad')}else if(kind===1){P([[x+3,y+h-8],[x+w*.45,y+5],[x+w*.73,y+h-8]],'#cfb075');P([[x+w*.35,y+h-8],[x+w*.8,y+9],[x+w-3,y+h-8]],'#a16e59');R(x+5,y+h-5,w-10,1,'#d9c29b')}else{for(let i=0;i<4;i++)R(x+4+i*4,y+5+i*2,3,h-12-i*2,'#d6ae7b');R(x+4,y+h-4,w-8,1,'#bda980')}}
const stations=[{x:27,y:92,w:137,h:80},{x:181,y:92,w:106,h:80},{x:310,y:92,w:138,h:80},{x:48,y:226,w:171,h:66},{x:280,y:226,w:163,h:66}];
const path=[{x:100,y:174},{x:233,y:174},{x:375,y:174},{x:130,y:222},{x:362,y:222},{x:457,y:196}];
function background(workshop){
 R(0,0,W,H,'#142528');R(7,5,466,76,workshop?'#687879':'#63524b');R(7,78,466,7,'#282e2c');R(7,78,466,2,'#bca377');
 for(let y=8;y<76;y+=12){R(8,y,464,1,'#443d3d');for(let x=8+(y%24?0:15);x<471;x+=29)R(x,y,1,12,'#4b4341')}
 R(7,85,466,235,workshop?'#677476':'#7b7668');
 for(let y=85;y<320;y+=21)for(let x=7;x<473;x+=28){R(x,y,28,21,((x/28+y/21)%2>1)?'#746f64':'#817a6b');R(x,y,28,1,'#5f5e55');R(x,y,1,21,'#656159');R(x+1,y+1,26,1,'#9f937b33')}
 for(let i=0;i<215;i++){let x=10+(i*73)%460,y=87+(i*59)%230;R(x,y,i%3+1,1,i%2?'#aca18466':'#5a5c5a70')}
 // Exterior evening sky, window, poster wall and storage.
 box(19,18,65,46,3,'#46423d','#a99573','#302f31');R(24,22,55,38,'#a9b09e');R(24,22,55,9,'#769ba3');P([[24,44],[38,33],[50,42],[61,29],[79,38],[79,59],[24,59]],'#818b79');R(49,22,3,38,'#534c43');R(24,40,55,3,'#534c43');R(18,63,67,4,'#c3ac84');
 P([[26,68],[81,68],[159,148],[64,148]],'#ffdca01a');
 poster(102,15,29,48,'#436168',0);poster(139,22,25,36,'#8c544c',1);poster(171,17,25,42,'#444c6a',2);
 box(211,26,62,42,3,'#9c7f57','#d2ad78','#605443');R(215,30,54,31,'#554e40');for(let yy=32;yy<61;yy+=4)for(let xx=216;xx<269;xx+=4)R(xx,yy,1,1,'#a98e64');R(222,34,3,20,'#bbc0ad');R(219,33,9,4,'#bbc0ad');R(224,48,2,14,'#a86c4e');R(244,34,6,20,'#b7b98f');R(241,32,12,5,'#b7b98f');R(258,46,4,12,'#c7a16f');
 box(289,15,62,53,4,'#544839','#a68a5f','#363b37');for(let yy=22;yy<63;yy+=17){R(293,yy,54,12,'#222f32');for(let xx=295;xx<344;xx+=7)R(xx,yy+2,4,9,['#a97652','#5a777a','#c6a87a'][((xx+yy)%3)]);R(292,yy+12,56,3,'#b18c63')}
 box(375,11,80,72,1,'#656d68','#91998c','#4b514d');for(let yy=17;yy<76;yy+=10){R(379,yy,72,1,'#424e4c');R(379,yy+1,72,1,'#8e9284')}R(409,65,16,3,'#d4bf8e');R(370,80,90,3,'#3a4848');
 R(90,0,3,13,'#272b2c');P([[83,14],[101,14],[108,23],[76,23]],'#384b4c');R(80,23,24,3,'#ffe0a0');R(327,0,3,13,'#272b2c');P([[320,14],[338,14],[345,23],[313,23]],'#384b4c');R(317,23,24,3,'#ffe0a0');
 // Floor paint and freight routes.
 for(const [x,y,w,h] of [[24,91,144,87],[178,91,111,87],[307,91,143,87],[44,223,180,77],[276,223,174,77]]){
 R(x,y,w,h,'#4c545147');R(x,y,w,1,'#c4a66d');R(x,y+h,w,1,'#c4a66d');R(x,y,1,h,'#c4a66d');R(x+w,y,1,h,'#c4a66d');
 for(let k=0;k<15;k+=5){R(x+k,y+h-3,3,3,'#e1bd70');R(x+w-k-3,y+h-3,3,3,'#e1bd70')}
 }
 R(19,200,443,2,'#b7ac86');for(let x=22;x<462;x+=16){R(x,201,9,1,'#d6c299')}
 crate(10,181,22,16);crate(436,188,25,18);crate(11,304,23,12);crate(443,306,21,12);
 txt('PD / 01',13,316,'#d5c49a',7);txt('KEEP AISLE CLEAR',183,215,'#d0bea0',7);
 for(const x of [92,329]){let gl=g.createRadialGradient(x,43,0,x,43,112);gl.addColorStop(0,'#ffddad25');gl.addColorStop(1,'#ffddad00');g.fillStyle=gl;g.fillRect(x-112,3,224,170)}
}
function hydraulic(x,y,active,t,modern,kind,progress){
 const w=52,h=51,body=modern?'#406a70':'#466b67',top=modern?'#87aaac':'#88a596';
 shade(x,y,w,h);box(x,y,w,h,7,body,top,'#294b4c');R(x+5,y+6,36,33,'#15272b');R(x+8,y+8,30,26,'#253d40');R(x+7,y+35,32,5,'#b6b6a2');R(x+8,y+36,30,1,'#e1dbc0');
 const phase=active?Math.min(3,Math.floor(progress*4)):0,stroke=phase===1?7:phase===2?12:phase===3?5:0;
 R(x+18,y+5,10,9,'#a9b6ad');R(x+20,y+11,6,14+stroke,'#859b99');R(x+10,y+14+stroke,28,4,'#b7c2ad');R(x+11,y+18+stroke,26,2,'#566e6c');
 if(active&&phase!==2)vinyl(x+24,y+34,kind==='color'?'#8b6587':'#242d37',10);
 box(x+40,y+8,9,23,3,'#365052','#7d9991','#223537');R(x+42,y+11,5,4,active?'#a9e8a5':'#e5b67a');R(x+42,y+18,5,3,'#d7be82');R(x+42,y+23,5,3,'#88634e');
 R(x+4,y+43,43,5,'#294446');for(const a of [7,14,21,28,35])R(x+a,y+44,2,3,'#65827b');bolt(x+3,y+3);bolt(x+45,y+3);bolt(x+3,y+45);bolt(x+46,y+45);R(x+4,y+49,8,5,'#243236');R(x+40,y+49,8,5,'#243236');
 if(active&&phase===2){R(x+13,y+29,2,2,'#e9dbaf');R(x+33,y+26,2,2,'#f7d39c')}
}
function rack(x,y,count,large){
 const w=large?87:68;shade(x,y,w,51);box(x,y,w,51,5,'#526d6c','#879b91','#314c4e');R(x+4,y+4,w-7,43,'#22383a');
 const cols=large?5:4;for(let row=0;row<4;row++){R(x+5,y+9+row*11,w-10,3,'#93a196');R(x+5,y+9+row*11,w-10,1,'#c2c7aa');for(let k=0;k<cols;k++)if(row*cols+k<count)vinyl(x+12+k*13,y+7+row*11,'#252e35',6)}
 R(x+3,y+2,2,47,'#acb7a3');R(x+w-4,y+2,2,47,'#acb7a3');for(let i=0;i<3;i++)bolt(x+w-4,y+8+i*13);
}
function turntable(x,y,active,t){box(x,y,39,15,5,'#434d4f','#b1aaa0','#273739');vinyl(x+17,y+3,'#262c36',11);R(x+28,y-3,2,10,'#c2c8b7');R(x+25,y+7,5,2,'#d9d5b7');R(x+33,y+9,3,3,active?'#b3d697':'#a47855');if(active)R(x+17+(Math.floor(t/180)%3)-1,y+1,2,1,'#8d9b99')}
function monitor(x,y,active,t){box(x,y,30,19,3,'#2c4041','#7e9691','#203438');R(x+3,y+3,24,12,'#254b4e');for(let j=0;j<10;j++){const h=active?2+((Math.floor(t/150)+j*3)%7):1;R(x+4+j*2,y+13-h,1,h,'#99d6ab')}R(x+14,y+20,4,5,'#455955')}
function sleeve(x,y,k='#a16c54'){box(x,y,20,16,3,k,'#d5b98b','#6c5142');O(x+10,y+7,6,5,'#29383d');O(x+10,y+7,2,2,'#d9b47e');R(x+3,y+13,14,1,'#ddc495')}
function shipping(x,y,active){bench(x,y,62);crate(x+4,y-10,23,16);crate(x+32,y-6,23,15);R(x+8,y-6,12,4,'#eee1b4');R(x+10,y-5,7,1,'#756747');if(active)R(x+36,y-1,12,2,'#e7c78a')}
function human(x,y,kind,working,t,walking){
 const colors=['#467c80','#bd8155','#6782a0','#a16a83','#839a60'];const k=colors[kind];
 O(x,y+1,8,3,'#26353877');const step=walking?Math.floor(t/115)%2:0;
 R(x-5,y-24,10,9,'#2a2b2d');R(x-4,y-22,8,8,'#dca47b');R(x-5,y-24,10,3,kind===1?'#d0a65e':kind===2?'#54443f':kind===3?'#8d5140':'#413b33');R(x-3,y-19,1,1,'#283235');R(x+2,y-19,1,1,'#283235');R(x-1,y-16,3,1,'#945c4c');
 R(x-6,y-14,12,9,'#25383c');R(x-5,y-14,10,8,k);R(x-4,y-13,8,1,'#ffffff33');R(x-7,y-13,2,7,'#c68e69');R(x+5,y-13,2,working?5:7,'#c68e69');R(x-4,y-5,3,5+step,'#31434a');R(x+1,y-5,3,6-step,'#31434a');R(x-5,y+step,4,2,'#1a2528');R(x+1,y+1-step,4,2,'#1a2528');if(working&&Math.floor(t/220)%2===0)R(x+6,y-11,3,2,'#dca47b');
 txt(['YOU','MARA','ELLIS','RILEY','JULES'][kind],x-14,y+11,'#f5ddaa',7);
}
let actors=[],flows=[],lastReceipt=undefined,payAt=0,ownerStage=3;
function transfer(moves){const now=performance.now();for(let i=0;i<5;i++)if(moves[i])flows.push({i,now,n:moves[i]});flows=flows.slice(-15)}
function worker(k,dest,t,active){
 const [x,y]=dest;const a=actors[k]??(actors[k]={x,y,t,tx:x,ty:y,route:[]});
 // Workstations face common aisles. Cross between rows via the central aisle.
 if(a.tx!==x||a.ty!==y){a.tx=x;a.ty=y;const cross=(a.y<250)!==(y<250);a.route=cross||Math.abs(a.y-y)>4?[[250,a.y<250?189:309],[250,y],[x,y]]:[[x,y]];}
 let budget=Math.max(0,Math.min(120,t-a.t))*.24;
 while(a.route.length&&budget>0){const [nx,ny]=a.route[0],dx=nx-a.x,dy=ny-a.y,d=Math.hypot(dx,dy);if(d<=budget){a.x=nx;a.y=ny;budget-=d;a.route.shift()}else{a.x+=dx/d*budget;a.y+=dy/d*budget;budget=0}}
 a.t=t;human(Math.round(a.x),Math.round(a.y),k,active&&!a.route.length,t,a.route.length>0);
}
function render(s,t){
 background(s.tier!==0);const a=stations.map((_,i)=>E.queue(s,i)),on=a.map((n,i)=>E.stationRunning(s,i)),kind=s.jobs[0]?.kind;
 hydraulic(36,102,on[0],t,false,kind,E.liveProgress(s,0));
 if(s.levels[0])hydraulic(98,102,on[0],t+170,true,kind,E.liveProgress(s,0));else{crate(112,128,25,21);crate(118,112,15,14);txt('PVC',114,138,'#ead2a1',7)}
 rack(190+(s.levels[1]?0:8),104,a[1],s.levels[1]>0);
 bench(320,134,116);turntable(326,125,on[2],t);monitor(385,113,on[2],t);if(s.levels[2])turntable(373,137,on[2],t+180);else{R(397,143,25,5,'#d8b480');R(398,144,22,1,'#927c59')}
 bench(59,243,70);sleeve(64,231);sleeve(88,233,'#56757e');if(on[3])vinyl(119,243,'#262d33',8);
 if(s.levels[3]){bench(141,243,66);sleeve(146,231,'#906c87');sleeve(172,233,'#bc8157');if(on[3])vinyl(196,242,'#282d36',8)}else{crate(159,244,33,24);crate(167,230,22,16)}
 shipping(293,245,on[4]);if(s.levels[4])shipping(369,245,on[4]);else{crate(383,245,31,22);crate(392,229,21,17)}
 // Status lamps, actual buffer stacks, physical equipment and the material route.
 for(let i=0;i<5;i++){const p=stations[i];R(p.x+4,p.y+4,6,6,'#263335');R(p.x+5,p.y+5,4,4,E.taskInfo(s,i).ready?'#bde3a3':on[i]?'#78b8c0':E.taskInfo(s,i).state==='blocked'?'#ecac6f':'#a29375');if(E.isAuto(s,i))R(p.x+12,p.y+5,4,4,'#71c8d4');if(a[i]&&i!==1)for(let j=0;j<Math.min(5,Math.ceil(a[i]/(i===4?10:4)));j++){if(i===4)box(p.x+p.w-23-j*16,p.y+p.h-22,12,9,3,'#b18959','#e0be84','#70573e');else vinyl(p.x+p.w-14,p.y+p.h-12-j*3,kind==='color'?'#966f97':'#2c3237',6)}if(s.levels[i]>1)for(let j=0;j<s.levels[i]-1;j++)R(p.x+19+j*5,p.y+6,3,3,'#dfc278')}
 ownerStage=s.ownerStage??0;const current=ownerStage,positions=[[87,189],[232,189],[386,189],[140,309],[368,309]];
 worker(0,positions[current],t,!!on[current]&&!E.isAuto(s,current));
 if(s.helper)worker(1,positions[on[0]?0:1].map((v,i)=>v+(i===0?28:0)),t,on[0]||on[1]);
 for(let k=0;k<3;k++)if(s.crew?.[k])worker(k+2,positions[k+2].map((v,i)=>v+(i===0?28:0)),t,on[k+2]);
 // Only actual stage completions create moving vinyl and packed cartons.
 const now=performance.now();flows=flows.filter(f=>now-f.now<1150);
 for(const f of flows){const p=path[f.i],q=path[f.i+1],v=Math.min(1,(now-f.now)/1100);
 let pts=[p,{x:p.x,y:200},{x:q.x,y:200},q];
 let lengths=pts.slice(1).map((b,i)=>Math.hypot(b.x-pts[i].x,b.y-pts[i].y)),distance=v*lengths.reduce((a,b)=>a+b,0),j=0;while(j<lengths.length-1&&distance>lengths[j])distance-=lengths[j++];let z=Math.min(1,distance/Math.max(1,lengths[j])),x=pts[j].x+(pts[j+1].x-pts[j].x)*z,y=pts[j].y+(pts[j+1].y-pts[j].y)*z;
 R(x-7,y+3,18,3,'#3b4b4c');R(x+8,y-5,2,8,'#8a9f99');O(x-4,y+7,2,2,'#293339');O(x+7,y+7,2,2,'#293339');
 if(f.i===4){box(x-4,y-6,12,8,3,'#b18959','#e0be84','#70573e')}else for(let k=0;k<Math.min(f.n,3);k++)vinyl(x,y-k*2,kind==='color'?'#9a7098':'#222a34',6);if(f.n>1)txt('+'+f.n,x+7,y-7,'#ffe1a1',9)}
 if(s.receipt?.id!==lastReceipt){if(s.receipt&&lastReceipt!==undefined)payAt=now;lastReceipt=s.receipt?.id??null}
 if(payAt&&now-payAt<2800){const y=196-(now-payAt)/100;txt('SHIPMENT PAID!',309,y,'#c3e5a3',11)}
 const v=g.createRadialGradient(240,150,120,240,150,300);v.addColorStop(0,'#152d3000');v.addColorStop(1,'#14232755');g.fillStyle=v;g.fillRect(0,0,W,H);
}
window.PressArt={render,stations,transfer,W,H};
})();
