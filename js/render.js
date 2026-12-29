'use strict';
function handleAim(dt){
if(mode!=='play'||paused||anyShot()||auto)return;
let ix=jx,iy=-jy;
if(keys.has('ArrowLeft')||keys.has('KeyA'))ix-=1;
if(keys.has('ArrowRight')||keys.has('KeyD'))ix+=1;
if(keys.has('ArrowUp')||keys.has('KeyW'))iy+=1;
if(keys.has('ArrowDown')||keys.has('KeyS'))iy-=1;
if(ix||iy){
aimX=Math.max(-9,Math.min(9,aimX+ix*dt*8));aimY=Math.max(.8,Math.min(bounds.y+2,aimY+iy*dt*8));
$('hint').classList.add('hidden');
}
}
function updateVisual(dt){
const flying=anyShot();
const showAim=mode==='play'&&!flying&&!auto&&!studio||aiming&&!flying;
const px=aiming?pullX:aimX/14,py=aiming?pullY:.25;
const restX=SX+(mode==='play'?px*1.3:0),restY=SY-py*.8,restZ=SZ+py*2.2;
for(let n=0;n<NSHOT;n++){
const b=pool[n],m=b.mesh;
if(b.on){
m.visible=true;m.position.set(b.x,b.y,b.z);
const sp=Math.hypot(b.vx,b.vy,b.vz),st=Math.min(.45,sp*.014)-b.squash*.5;
v2.set(b.vx,b.vy,b.vz).normalize();m.quaternion.setFromUnitVectors(UP,v2);
m.scale.set(b.r*(1-st*.45),b.r*(1+st),b.r*(1-st*.45));
m.material.uniforms.uFever.value=b.fever?1:0;m.material.uniforms.uRoll.value=b.age*9-1.2;
b.squash=Math.max(0,b.squash-dt*6);
const T=b.trail;
for(let i=TR-1;i>0;i--){const k=i*3;T[k]=T[k-3];T[k+1]=T[k-2];T[k+2]=T[k-1];}
T[0]=b.x;T[1]=b.y;T[2]=b.z;
}else m.visible=false;
for(let i=0;i<TR;i++){
const s=b.on&&i>1?b.r*(1-i/TR)*.42:0;
dummy.position.set(b.trail[i*3],b.trail[i*3+1],b.trail[i*3+2]);dummy.rotation.set(0,0,0);dummy.scale.set(s,s,s);dummy.updateMatrix();trail.setMatrixAt(n*TR+i,dummy.matrix);
}
}
trail.instanceMatrix.needsUpdate=true;
if(!flying&&(balls>0||auto||mode!=='play'||game==='time')){
const m=pool[0].mesh,u=m.material.uniforms,kind=mode==='play'&&!auto?sel:0,K=BALLS[kind];
m.visible=true;m.position.set(restX,restY,restZ);m.quaternion.identity();u.uRoll.value=aiming?-.25-py*.3:Math.sin(uTime.value*2.2)*.1;m.rotation.z=aiming?Math.sin(uTime.value*40)*.06*py:0;
const w=(feverReady?1.2+Math.sin(uTime.value*12)*.08:1)*K.r;
m.scale.set(w,w*(1-py*.18),w*(1+py*.25));
u.uFever.value=feverReady?1:0;
const c=kind===0&&save?.skin?COSMETIC.skin[save.skin].c:null;
if(c){u.uCol.value.setRGB(c[0]*.3,c[1]*.3,c[2]*.3);u.uGlow.value.setRGB(c[0],c[1],c[2]);}
else{u.uCol.value.setRGB(K.c[0],K.c[1],K.c[2]);u.uGlow.value.setRGB(K.g[0],K.g[1],K.g[2]);}
}
for(let q=0;q<2;q++){
const bd=bands[q],ex=flying?SX:restX,ey=flying?2.8:restY,ez=flying?SZ:restZ;
v1.set(bd.x,2.95,SZ);v2.set(ex,ey,ez).sub(v1);
const len=v2.length();
bd.m.position.copy(v1).addScaledVector(v2,.5);bd.m.scale.set(1,len,1);bd.m.quaternion.setFromUnitVectors(UP,v2.normalize());
}
dots.visible=showAim;
if(showAim){
const tf=.72,vx=(aimX-SX)/tf,vz=-SZ/tf,vy=(aimY-SY)/tf+.5*GRAV*tf;
for(let i=0;i<26;i++){
const t=((i+(uTime.value*3)%1)/26)*tf*.92,s=1-i/40;
dummy.position.set(SX+vx*t,SY+vy*t-.5*GRAV*t*t,SZ+vz*t);dummy.rotation.set(0,0,0);dummy.scale.set(s,s,s);dummy.updateMatrix();dots.setMatrixAt(i,dummy.matrix);
}
dots.instanceMatrix.needsUpdate=true;
}
}
function stepEffects(dt){
let sim=dt;
if(hitT>0){hitT-=dt;sim=dt*.04;}
else if(slowT>0){slowT-=dt;sim=dt*.28;}
uTime.value+=dt;
stepExtra(sim,dt);
simulate(sim);
updateVisual(sim);
shakeA*=Math.exp(-dt*6);punch*=Math.exp(-dt*5);flashA*=Math.exp(-dt*9);chromaA*=Math.exp(-dt*4);boomA*=Math.exp(-dt*3);
floorMat.uniforms.uBoom.value=opt.flash?boomA:0;
glare*=Math.exp(-dt*3);
trailK+=((slowT>0?.8:0)-trailK)*Math.min(1,dt*8);
}

let hudScore=-1,hudPct=-1,hudBalls=-1,hudGauge=-1,hudLv=-1;
function updateHud(){
if(score!==hudScore){hudScore=score;$('score').textContent=score.toLocaleString();}
const p=Math.floor(destroyed/TOTAL()*100);
if(p!==hudPct){hudPct=p;$('pct').textContent=p+'%';$('dbar').style.transform='scaleX('+p/100+')';}
if(balls!==hudBalls){hudBalls=balls;const e=$('balls');e.textContent='';for(let i=0;i<balls;i++)e.appendChild(document.createElement('s'));}
const g=Math.round(gauge*100);
if(g!==hudGauge){hudGauge=g;$('fbar').style.transform='scaleX('+g/100+')';}
const lv=game==='camp'?level:game==='time'?1000+Math.ceil(timeLeft):2000+round;
if(lv!==hudLv){hudLv=lv;$('lv').textContent=game==='camp'?'🏰 '+(Math.floor(level/10)+1)+'-'+(level%10+1):game==='time'?'⏱ '+Math.ceil(timeLeft):game==='endless'?'∞ '+(round+1):'📅';}
}
function render(dt){
const T=TIERS[tier];
renderer.setRenderTarget(sceneRT);renderer.render(scene,camera);
let src=sceneRT.texture;
if(trailK>.05&&dt>0){
const prev=accum[accI],next=accum[accI^=1];
trailMat.uniforms.tA.value=src;trailMat.uniforms.tB.value=prev.texture;trailMat.uniforms.uK.value=trailLive?Math.pow(trailK,dt*60):0;
pass(trailMat,next);src=next.texture;trailLive=true;
}else trailLive=false;
const levels=opt.bloom?T.levels:0;
if(levels){
brightMat.uniforms.t.value=src;pass(brightMat,blurA[0]);
let input=blurA[0].texture;
for(let i=0;i<levels;i++){
blurMat.uniforms.t.value=input;blurMat.uniforms.d.value.set(1.4/blurA[i].width,0);pass(blurMat,blurB[i]);
blurMat.uniforms.t.value=blurB[i].texture;blurMat.uniforms.d.value.set(0,1.4/blurA[i].height);pass(blurMat,blurA[i]);
input=blurA[i].texture;
}
}
finalMat.uniforms.t.value=src;
finalMat.uniforms.b1.value=blurA[Math.min(1,Math.max(0,levels-1))].texture;
finalMat.uniforms.b2.value=blurA[Math.max(0,levels-1)].texture;
finalMat.uniforms.uBloom.value=levels?.2/(1+Math.min(1.4,glare*.35)):0;
finalMat.uniforms.uFlash.value=opt.flash?flashA:0;
finalMat.uniforms.uChroma.value=opt.flash?chromaA:0;
pass(finalMat,null);
}

let last=0,fAcc=0,fN=0,warm=2,titleT=0;
function frame(now){
requestAnimationFrame(frame);
const raw=last?(now-last)/1000:1/60;last=now;
if(shooting)return;
const dt=Math.min(.05,raw);
if(!document.hidden&&raw<.25){
if(warm>0)warm-=raw;
else{fAcc+=raw;fN++;if(fAcc>2){if(fAcc/fN>1/50&&tier<3){tier++;resize();warm=1;}fAcc=0;fN=0;}}
}
if(toastT>0){toastT-=dt;if(toastT<=0)$('toast').style.opacity=0;}
stepHooks(dt);
if(hookT>0){hookT-=dt;if(hookT<=0)$('hook').style.opacity=0;}
if(barT>0&&studio){barT-=dt;if(barT<=0)$('studio').classList.add('hidden');}
updateFx2d(dt);
if(paused){render(0);return;}
if(mode!=='play'){
titleT-=dt;
baseYaw=Math.sin(uTime.value*.25)*.35;
if(titleT<=0){
titleT=2.6;
if(destroyed/TOTAL()>.55){buildStage((level=(level+7)%100));}
else if(!anyShot()){pickTarget();setShot(pool[0],Math.random()<.3?(Math.random()*7)|0:0,SX,SY,SZ,(aimX-SX)/.72,(aimY-SY)/.72+.36*GRAV,-SZ/.72,Math.random()<.2);play(snd.throw,.6,1);}
}
}
handleAim(dt);
autoStep(dt);
stepEffects(dt);
updateLogic(dt);
placeCamera(dt);
if(mode==='play'&&!studio)updateHud();
render(dt);
}
