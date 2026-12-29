'use strict';
const GOLD=13;
const DPR=Math.min(devicePixelRatio||1,1.5);
const fxc=$('fx2d'),g2=fxc.getContext('2d');
const PN=260,pk=new Uint8Array(PN),px_=new Float32Array(PN),py_=new Float32Array(PN),pvx=new Float32Array(PN),pvy=new Float32Array(PN),pl=new Float32Array(PN),pm=new Float32Array(PN),pci=new Uint8Array(PN),ptx=new Array(PN).fill('');
let pn=0,fxDirty=false,popT=0,comboShow=0,comboPulse=0,announced=0,introT=-1,waveA=0,waveR=0,vibT=0,pendingChest=0,coinT=0;
const PAL=['#ff5fc0','#20d6ff','#ffd84d','#8f7bff','#62ffb0','#ffffff','#ff8a50','#ff4060'];
const FP='900 22px system-ui,sans-serif',FB='900 44px system-ui,sans-serif',FS='800 14px system-ui,sans-serif';
const strCache=new Map();
function cached(p,n){const k=p+n;let s=strCache.get(k);if(s===undefined){s=p+n;strCache.set(k,s);}return s;}
const ICH=ART.ic,IMAP=new Map(ICH.map((c,i)=>[c,i]));
IMAP.set('★',IMAP.get('⭐')); IMAP.set('☆',IMAP.get('⭐'));
const IRE=new RegExp('('+[...IMAP.keys()].join('|')+')\uFE0F?','gu'),IHAS=new RegExp(IRE.source,'u');
const ICOLS=8,IROWS=Math.ceil(ICH.length/ICOLS),atlas=new Image(); atlas.src=ART.atlas;
const iconCss=document.createElement('style'); iconCss.textContent='.ic{background-image:url('+ART.atlas+');background-size:'+ICOLS*100+'% '+IROWS*100+'%}#knob{background-image:url('+ART.atlas+');background-size:'+ICOLS*100+'% '+IROWS*100+'%;background-position:'+(IMAP.get('🎱')%8)/7*100+'% '+(IMAP.get('🎱')/8|0)/(IROWS-1)*100+'%}'; document.head.appendChild(iconCss);
function swapIcons(node){
const t=node.nodeValue,p=node.parentNode;
if(!p||!IHAS.test(t)||/^(SCRIPT|STYLE|TEXTAREA)$/.test(p.nodeName))return;
const parts=t.split(IRE),f=document.createDocumentFragment();
for(let i=0;i<parts.length;i++){
if(!(i&1)){if(parts[i])f.appendChild(document.createTextNode(parts[i]));continue;}
const n=IMAP.get(parts[i]),e=document.createElement('i');e.className=parts[i]==='☆'?'ic dim':'ic';e.setAttribute('aria-hidden','true');
e.style.backgroundPosition=(n%ICOLS)/(ICOLS-1)*100+'% '+(n/ICOLS|0)/(IROWS-1)*100+'%';f.appendChild(e);
}
p.replaceChild(f,node);
}
function swapTree(n){
if(n.nodeType===3){swapIcons(n);return;}
if(n.nodeType!==1)return;
const w=document.createTreeWalker(n,NodeFilter.SHOW_TEXT),a=[];let x;while((x=w.nextNode()))a.push(x);
for(const q of a)swapIcons(q);
}
new MutationObserver(l=>{for(const m of l){if(m.type==='characterData')swapIcons(m.target);else for(const n of m.addedNodes)swapTree(n);}}).observe(document.body,{childList:true,subtree:true,characterData:true});
swapTree(document.body);
const C2=CanvasRenderingContext2D.prototype,oFill=C2.fillText,oStroke=C2.strokeText;
function iconText(g,fn,icons,t,x,y,max){
if(!IHAS.test(t)||!atlas.complete){max===undefined?fn.call(g,t,x,y):fn.call(g,t,x,y,max);return;}
const size=+(/([\d.]+)px/.exec(g.font)||[0,20])[1],iw=size*1.12,parts=t.split(IRE),al=g.textAlign;
let w=0;for(let i=0;i<parts.length;i++)w+=i&1?iw:g.measureText(parts[i]).width;
const k=max!==undefined&&w>max?max/w:1,by=g.textBaseline==='middle'?-iw/2:g.textBaseline==='top'?0:-iw*.82;
g.save();g.translate(x,y);g.scale(k,1);g.textAlign='left';
let cx=al==='center'?-w/2:al==='right'||al==='end'?-w:0;
for(let i=0;i<parts.length;i++){
if(i&1){const n=IMAP.get(parts[i]);if(icons){const a=g.globalAlpha;if(parts[i]==='☆')g.globalAlpha=a*.25;g.drawImage(atlas,(n%ICOLS)*96,(n/ICOLS|0)*96,96,96,cx,by,iw,iw);g.globalAlpha=a;}cx+=iw;}
else if(parts[i]){fn.call(g,parts[i],cx,0);cx+=g.measureText(parts[i]).width;}
}
g.restore();
}
C2.fillText=function(t,x,y,m){iconText(this,oFill,true,String(t),x,y,m);};
C2.strokeText=function(t,x,y,m){iconText(this,oStroke,false,String(t),x,y,m);};
const coinImg=document.createElement('canvas'); coinImg.width=coinImg.height=40;
{const c=coinImg.getContext('2d'),gr=c.createRadialGradient(15,13,2,20,20,19);gr.addColorStop(0,'#fff8c0');gr.addColorStop(.5,'#ffcc30');gr.addColorStop(1,'#b36a00');c.fillStyle=gr;c.beginPath();c.arc(20,20,18,0,6.3);c.fill();c.strokeStyle='#fff0a0';c.lineWidth=2.5;c.beginPath();c.arc(20,20,12,0,6.3);c.stroke();}
function part(kind,x,y,vx,vy,life,ci,text){
if(pn>=PN)return;
const i=pn++;pk[i]=kind;px_[i]=x;py_[i]=y;pvx[i]=vx;pvy[i]=vy;pl[i]=pm[i]=life;pci[i]=ci;ptx[i]=text;
}
function confetti(x,y,n){for(let k=0;k<n*TIERS[tier].fx;k++){const a=Math.random()*6.283,v=120+Math.random()*420;part(1,x,y,Math.cos(a)*v,Math.sin(a)*v-220,1.2+Math.random()*.8,(Math.random()*6)|0,'');}}
function coinFly(x,y,n){for(let k=0;k<n;k++)part(0,x+(Math.random()-.5)*60,y+(Math.random()-.5)*40,(Math.random()-.5)*420,-120-Math.random()*320,.8+k*.04,2,'');}
function sx3(x,y,z){v1.set(x,y,z).project(camera);return v1;}
function popAt(x,y,z,text,ci){const p=sx3(x,y,z);part(2,(p.x+1)/2*W,(1-p.y)/2*H,(Math.random()-.5)*40,-90,.8,ci,text);}
function updateFx2d(dt){
popT-=dt;vibT-=dt;coinT-=dt;
if(comboPulse>0)comboPulse-=dt*4;
const show=mode==='play'&&!paused&&!studio&&!auto&&combo>=5&&$('result').classList.contains('hidden');
if(!pn&&!show){if(fxDirty){g2.clearRect(0,0,W,H);fxDirty=false;}return;}
g2.clearRect(0,0,W,H);fxDirty=true;
g2.textAlign='center';g2.lineJoin='round';
for(let i=0;i<pn;i++){
pl[i]-=dt;
if(pl[i]<=0){
const j=--pn;
if(i!==j){pk[i]=pk[j];px_[i]=px_[j];py_[i]=py_[j];pvx[i]=pvx[j];pvy[i]=pvy[j];pl[i]=pl[j];pm[i]=pm[j];pci[i]=pci[j];ptx[i]=ptx[j];i--;}
continue;
}
const k=pk[i],age=pm[i]-pl[i];
if(k===0){
if(age<.3){pvy[i]+=900*dt;}else{pvx[i]+=(W/2-px_[i])*26*dt;pvy[i]+=(26-py_[i])*26*dt;pvx[i]*=1-6*dt;pvy[i]*=1-6*dt;}
}else if(k===1){pvy[i]+=520*dt;pvx[i]*=1-1.4*dt;}
else pvy[i]*=1-2.5*dt;
px_[i]+=pvx[i]*dt;py_[i]+=pvy[i]*dt;
g2.globalAlpha=Math.min(1,pl[i]*3);
if(k===0){const w=22*Math.abs(Math.cos(age*11+i))+3;g2.drawImage(coinImg,px_[i]-w/2,py_[i]-11,w,22);}
else if(k===1){g2.fillStyle=PAL[pci[i]];const w=8*Math.cos(age*9+i);g2.fillRect(px_[i]-w/2,py_[i],w||1,12);}
else{g2.font=FP;g2.lineWidth=5;g2.strokeStyle='#1a0838';g2.strokeText(ptx[i],px_[i],py_[i]);g2.fillStyle=PAL[pci[i]];g2.fillText(ptx[i],px_[i],py_[i]);}
}
g2.globalAlpha=1;
if(show){
const s=1+Math.max(0,comboPulse)*.35,x=W-64,y=H*(W>H?.42:.36);
g2.save();g2.translate(x,y);g2.scale(s,s);g2.rotate(-.08);
g2.font=FB;g2.lineWidth=7;g2.strokeStyle='#2a0b52';
const t=cached('×',combo),c=PAL[combo>=80?7:combo>=50?6:combo>=25?2:1];
g2.strokeText(t,0,0);g2.fillStyle=c;g2.fillText(t,0,0);
g2.font=FS;g2.fillStyle='#fff';g2.fillText('COMBO',0,20);
g2.fillRect(-30,28,60*Math.max(0,comboT/1.2),4);
g2.restore();
}
}
const SHOUT=[[10,'메에!'],[25,'메에에!'],[50,'쿵!'],[90,'뿔났다!'],[140,'이마 무사함!'],[220,'메에에에에!']];
function comboStep(){
comboPulse=1;
if(combo<announced)announced=0;
for(let i=SHOUT.length-1;i>=0;i--){
const [n,t]=SHOUT[i];
if(combo===n&&n>announced){announced=n;pop(t);play(snd.chime,.9,1+i*.14);confetti(W/2,H*.34,14+i*8);vib(20+i*8);if(i>=2){pillar(0,-2,0xff6ac4);slow(.35);}break;}
}
}
function vib(ms){if(mode==='play'&&!auto&&opt.vib&&navigator.vibrate&&vibT<=0){vibT=.12;navigator.vibrate(ms);}}
