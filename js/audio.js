'use strict';
const store={get(k){try{return JSON.parse(localStorage.getItem(k));}catch(e){return null;}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}},del(k){try{localStorage.removeItem(k);}catch(e){}}};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const opt=Object.assign({snd:true,bloom:true,shake:!calm,flash:!calm,mus:true,vib:true,sens:1,size:1,alpha:1,lefty:false},store.get('gb_opt')??{});
if(opt.sfx===undefined)opt.sfx=opt.snd?1:0;
if(opt.bgm===undefined)opt.bgm=opt.snd&&opt.mus?1:0;

let ac=null,master=null,bgm=null,bgmGain=null,lastSfx=0,mute=false;
const snd={};
function makeBuf(sec,fn){const sr=ac.sampleRate,n=Math.floor(sec*sr),b=ac.createBuffer(1,n,sr),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=fn(i/sr,i);return b;}
function initAudio(){
if(ac){if(ac.state==='suspended')ac.resume();return;}
const AC=window.AudioContext||window.webkitAudioContext;
if(!AC)return;
ac=new AC();master=ac.createGain();master.gain.value=.8;master.connect(ac.destination);
const TAU=Math.PI*2,noise=()=>Math.random()*2-1;
snd.glass=[0,1,2,3].map(k=>{const f=[];for(let i=0;i<6;i++)f.push(1800+Math.random()*5200+k*180);let prev=0;return makeBuf(.55,t=>{const n=noise(),h=n-prev;prev=n;let s=h*.3*Math.exp(-t*22);for(let i=0;i<6;i++){const u=t-i*.018;if(u>0)s+=Math.sin(TAU*f[i]*u)*Math.exp(-u*(14+i*3))*.11;}return s;});});
let lp=0;
snd.boom=makeBuf(1.1,t=>{lp+=(noise()-lp)*.06;return(Math.sin(TAU*(90*t-32*t*t))*.8+lp*1.6)*Math.exp(-t*3.6)*.8;});
snd.throw=makeBuf(.35,t=>{lp+=(noise()-lp)*(.03+t);return lp*Math.sin(Math.PI*t/.35)*.7;});
snd.fever=makeBuf(.8,t=>{const s=[523,659,784,1047,1319][Math.min(4,Math.floor(t/.09))];return(Math.sin(TAU*s*t)+.4*Math.sin(TAU*s*2.01*t))*.22*Math.min(1,(.8-t)*3);});
const scale=[220,261.63,293.66,329.63,392,440,523.25,587.33],seq=[0,3,5,7,5,3,4,2,1,3,5,6,5,3,2,1],roots=[110,87.31,130.81,98];
const step=.25,loop=step*64;
snd.bgm=makeBuf(loop,t=>{const i=Math.floor(t/step),u=t-i*step,bar=Math.floor(i/16),f=scale[seq[i%16]]*(bar===3?1.122:1)*2;
const lead=Math.sin(TAU*f*u)*Math.exp(-u*9)*.13+Math.sin(TAU*f*2*u)*Math.exp(-u*16)*.04;
const bu=t%1,bass=Math.sin(TAU*roots[bar]*bu)*Math.exp(-bu*2.5)*Math.min(1,bu*60)*.16;
const ku=t%.5,kick=Math.sin(TAU*(70*ku-90*ku*ku))*Math.exp(-ku*16)*(ku<.2?.18:0);
return lead+bass+kick;});
bgm=ac.createBufferSource();bgm.buffer=snd.bgm;bgm.loop=true;bgmGain=ac.createGain();bgmGain.gain.value=opt.bgm*.55;bgm.connect(bgmGain).connect(master);bgm.start();
snd.chime=makeBuf(.6,t=>{let v=0;for(let i=0;i<3;i++){const u=t-i*.07;if(u>0)v+=Math.sin(TAU*[784,988,1175][i]*u)*Math.exp(-u*7)*.2;}return v;});
snd.coin=makeBuf(.3,t=>(Math.sin(TAU*(t<.07?988:1319)*t)+.3*Math.sin(TAU*2637*t))*Math.exp(-t*11)*.3);
}
function play(buf,vol,rate){
if(!ac||!opt.sfx||mute||!buf)return;
const s=ac.createBufferSource(),g=ac.createGain();s.buffer=buf;s.playbackRate.value=rate;g.gain.value=vol*opt.sfx;s.connect(g).connect(master);s.start();
}
function glassSfx(){const n=performance.now();if(n-lastSfx<45||!snd.glass)return;lastSfx=n;play(snd.glass[(Math.random()*4)|0],.5,.8+Math.min(combo,70)*.012+Math.random()*.2);}
