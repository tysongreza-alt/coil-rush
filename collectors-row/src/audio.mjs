let ctx,ambience;
export function unlock(){try{ctx??=new (window.AudioContext||window.webkitAudioContext)();if(ctx.state==='suspended')ctx.resume().catch(()=>{})}catch{}}
function tone(hz,start,duration,volume,wave){
 if(!ctx||ctx.state!=='running')return;const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+start;
 o.type=wave;o.frequency.value=hz;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(volume,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+duration);
 o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+duration+.01);o.onended=()=>{o.disconnect();g.disconnect()};
}
export function cue(kind,enabled){
 if(!enabled)return;const notes=kind==='rare'?[392,493.88,587.33,783.99]:kind==='sale'?[659.25,880]:kind==='pack'?[196,293.66,392]:[523.25];
 notes.forEach((n,i)=>tone(n,i*.075,.21,.043,'sine'));
}
export function music(enabled){
 if(!enabled||document.hidden||!ctx){clearInterval(ambience);ambience=null;return}
 if(ambience)return;let step=0;const melody=[196,246.94,293.66,369.99,220,261.63,329.63,293.66];
 const play=()=>{tone(melody[step%8],0,1.8,.012,'sine');if(step%4===0)tone(step%8?110:98,0,3.1,.012,'triangle');step++};
 play();ambience=setInterval(play,1250);
}
