'use strict';
let dragId=null,dsx=0,dsy=0,dragMoved=false,pullX=0,pullY=0;
canvas.addEventListener('pointerdown',e=>{
initAudio();
if(studio)showBar();
if(mode!=='play'||paused||dragId!==null)return;
if(anyShot()){if(!auto)splitShot();return;}
dragId=e.pointerId;dsx=e.clientX;dsy=e.clientY;dragMoved=false;
try{canvas.setPointerCapture(e.pointerId);}catch(err){}
});
canvas.addEventListener('pointermove',e=>{
if(e.pointerId!==dragId||anyShot()||auto)return;
const S=Math.max(120,Math.min(W,H)*.34)/opt.sens,dx=(dsx-e.clientX)/S,dy=(e.clientY-dsy)/S;
if(!dragMoved&&Math.hypot(dx,dy)<.07)return;
dragMoved=true;aiming=true;
pullX=Math.max(-1.2,Math.min(1.2,dx));pullY=Math.max(0,Math.min(1.3,dy));
aimX=Math.max(-9,Math.min(9,pullX*9));aimY=.8+pullY*Math.max(10,bounds.y*.85);
});
function endDrag(e,fire){
if(e.pointerId!==dragId)return;
dragId=null;
if(fire&&dragMoved&&aiming&&!auto&&Math.hypot(pullX,pullY)>.09)launch();
aiming=false;pullX=pullY=0;
}
canvas.addEventListener('pointerup',e=>endDrag(e,true));
canvas.addEventListener('pointercancel',e=>endDrag(e,false));

const joy=$('joy'),knob=$('knob');
let joyId=null,jx=0,jy=0;
function joyMove(e){
const r=joy.getBoundingClientRect();
let x=(e.clientX-r.left-r.width/2)/(r.width/2),y=(e.clientY-r.top-r.height/2)/(r.height/2);
const l=Math.hypot(x,y);if(l>1){x/=l;y/=l;}
jx=x;jy=y;knob.style.transform='translate('+x*40+'px,'+y*40+'px)';
}
function joyEnd(e){if(e.pointerId!==joyId)return;joyId=null;jx=jy=0;knob.style.transform='';}
joy.addEventListener('pointerdown',e=>{initAudio();joyId=e.pointerId;try{joy.setPointerCapture(e.pointerId);}catch(err){}joyMove(e);});
joy.addEventListener('pointermove',e=>{if(e.pointerId===joyId)joyMove(e);});
joy.addEventListener('pointerup',joyEnd); joy.addEventListener('pointercancel',joyEnd);
$('fire').addEventListener('pointerdown',e=>{e.preventDefault();initAudio();launch();});

const keys=new Set();
addEventListener('keydown',e=>{
const k=e.code;
if(shooting||!$('modal').classList.contains('hidden'))return;
if(k==='Escape'){if(!$('gallery').classList.contains('hidden'))$('gallery').classList.add('hidden');else if(studio)exitStudio();else if(paused)closeSettings();else if(mode==='play')openSettings();else if(mode==='slots')setMode('title');else if(mode==='sub')subBackFn();return;}
if(k==='Space'||k==='Enter'){
if(e.target.tagName==='BUTTON')return;
e.preventDefault();
if(paused||shooting)return;initAudio();
if(mode==='title')openSlots();
else if(mode==='sub')return;
else if(!$('result').classList.contains('hidden')){if($('bNext').classList.contains('hidden'))retry();else startStage(level+1);}
else if(!e.repeat)launch();
}
if(k==='KeyR'&&!studio)retry();
if(mode==='play'&&k.startsWith('Digit')){const q=+k.slice(5)-1;if(q>=0&&q<BALLS.length)selectBall(q);}
if(k==='KeyC'){if(studio)showBar();else enterStudio();}
if(k.startsWith('Arrow'))e.preventDefault();
keys.add(k);
});
document.addEventListener('click',e=>{if(e.detail>0)e.target.closest?.('button')?.blur();});
addEventListener('keyup',e=>keys.delete(e.code));
addEventListener('blur',()=>{keys.clear();jx=jy=0;dragId=null;aiming=false;});
addEventListener('contextmenu',e=>{if(e.target.tagName!=='IMG')e.preventDefault();});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play'&&!auto&&!studio&&!paused&&$('result').classList.contains('hidden'))openSettings();if(!ac)return;if(document.hidden)ac.suspend();else ac.resume();});
document.addEventListener('pointerdown',()=>{if(ac&&ac.state!=='running')ac.resume();});
