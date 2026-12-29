'use strict';
function checkSupport(initial){
cost.fill(9);
let head=NC*4,tail=NC*4;
for(let x=0;x<GX;x++)for(let z=0;z<GZ;z++){const c=x+GX*GY*z;if(grid[c]>=0&&bstate[grid[c]]===1){cost[c]=0;queue[tail++]=c;}}
while(head<tail){
const c=queue[head++],cx=c%GX,cy=((c/GX)|0)%GY,cz=(c/(GX*GY))|0,base=cost[c];
for(let d=0;d<6;d++){
if((d===0&&cx===GX-1)||(d===1&&cx===0)||(d===2&&cy===GY-1)||(d===3&&cy===0)||(d===4&&cz===GZ-1)||(d===5&&cz===0))continue;
const m=c+nb[d],j=grid[m];
if(j<0||bstate[j]!==1)continue;
const nc=base+(d===2?0:1);
if(nc<cost[m]&&nc<=4){cost[m]=nc;if(d===2&&head>0)queue[--head]=m;else queue[tail++]=m;}
}
}
for(let i=0;i<nBlocks;i++){
if(bstate[i]!==1||cost[bcell[i]]<=4)continue;
grid[bcell[i]]=-1;
if(initial){bstate[i]=0;continue;}
bstate[i]=3;bdelay[i]=.05+by[i]*.022+Math.random()*.08;moving++;
}
if(initial){
let n=0;
for(let i=0;i<nBlocks;i++){
if(!bstate[i])continue;
bx[n]=bx[i];by[n]=by[i];bz[n]=bz[i];btype[n]=btype[i];bhp[n]=bhp[i];bcell[n]=bcell[i];bcr[n]=bcr[i];bcg[n]=bcg[i];bcb[n]=bcb[i];bstate[n]=1;grid[bcell[n]]=n;n++;
}
for(let i=n;i<NB;i++){bstate[i]=0;btype[i]=0;}
nBlocks=n;
for(let i=0;i<n;i++){brx[i]=brz[i]=0;}
}
}

const FXN=256;
const fxX=new Float32Array(FXN),fxY=new Float32Array(FXN),fxZ=new Float32Array(FXN),fxR=new Float32Array(FXN),fxT=new Float32Array(FXN),fxK=new Uint8Array(FXN);
let fxN=0;
function queueFx(k,x,y,z,r,t){if(fxN>=FXN)return;fxK[fxN]=k;fxX[fxN]=x;fxY[fxN]=y;fxZ[fxN]=z;fxR[fxN]=r;fxT[fxN]=t;fxN++;}
function queueBoom(x,y,z,r,t){queueFx(0,x,y,z,r,t);}
function slow(t){slowT=Math.max(slowT,t);}
function burst(x,y,z,n){
const c=n*TIERS[tier].fx/(1+glare*.8);glare+=n/90;
for(let k=0;k<c;k++){
const a=Math.random()*6.283,u=Math.random()*2-1,v=8+Math.random()*16,q=Math.sqrt(1-u*u);
hex(Math.random(),.62);
emit(sparks,x,y,z,Math.cos(a)*q*v,u*v+4,Math.sin(a)*q*v,.5+Math.random()*.6,1.2,tmpC.r,tmpC.g,tmpC.b);
}
}
function arc(x0,y0,z0,x1,y1,z1){
for(let k=1;k<9;k++){
const t=k/9;
emit(sparks,x0+(x1-x0)*t+(Math.random()-.5)*.6,y0+(y1-y0)*t+(Math.random()-.5)*.6,z0+(z1-z0)*t+.7,x1-x0,y1-y0,z1-z0,.3,1.6,.55,.9,1);
}
}
function boom(x,y,z,r){
if(mode==='play'&&!auto)r*=1+.04*upg('blast')+.25*perk.blast;
shockwave(x,y,z);vib(35);
play(snd.boom,.8,.9+Math.random()*.2);
shakeA=Math.min(1.1,shakeA+.6);punch=Math.min(.14,punch+.07);chromaA=Math.max(chromaA,.7);boomA=1;if(mode==='play'&&!auto)stats.booms++;
if(opt.flash)flashA=Math.min(.2,flashA+.12/(1+glare));
hitT=Math.max(hitT,.06);slow(.55);
ring(x,y,z,r*2.4,0xffd27a);ring(x,.1,z,r*3,0x8fe8ff);rings[ringI].m.rotation.x=-Math.PI/2;
burst(x,y,z,90);
for(let i=0;i<nBlocks;i++){
if(!bstate[i])continue;
const dx=bx[i]-x,dy=by[i]-y,dz=bz[i]-z,d=Math.sqrt(dx*dx+dy*dy+dz*dz);
if(d<r)damage(i,dx*4,dy*4+3,dz*4);
}
}
function runFx(k,x,y,z,r){
if(k===0){boom(x,y,z,r);return;}
if(k===1){
ring(x,y,z,r*1.6,0xc050ff);play(snd.throw,.7,.5);
for(let i=0;i<nBlocks;i++){
if(!bstate[i])continue;
const dx=x-bx[i],dy=y-by[i],dz=z-bz[i];
if(dx*dx+dy*dy+dz*dz<r*r)damage(i,dx*5,dy*5,dz*5);
}
return;
}
if(k===2){
play(snd.boom,.4,2.2);if(opt.flash)flashA=Math.min(.3,flashA+.1);
for(let q=0;q<r;q++){
let pick=-1,seen=0;
for(let i=0;i<nBlocks;i++){
if(!bstate[i])continue;
const dx=bx[i]-x,dy=by[i]-y;
if(dx*dx+dy*dy<36){seen++;if(Math.random()*seen<1)pick=i;}
}
if(pick<0)break;
arc(x,y,z,bx[pick],by[pick],bz[pick]);damage(pick,(bx[pick]-x)*3,3,2);
}
return;
}
if(k===3||k===4){
play(snd.boom,.55,k===3?1.5:1.8);shakeA=Math.min(1,shakeA+.3);
ring(x,y,z,4,k===3?0xff7040:0x80ffd0);
for(let i=0;i<nBlocks;i++){
if(!bstate[i])continue;
const a=k===3?by[i]-y:bx[i]-x,b=bz[i]-z;
if(Math.abs(a)<.6&&Math.abs(b)<1.6&&(k===4||Math.abs(bx[i]-x)<r))damage(i,(bx[i]-x)*2,(by[i]-y)*2+3,4);
}
for(let q=-8;q<=8;q++)burst(k===3?x+q:x,k===3?y:y+q*.8,z,3);
return;
}
const gx=Math.round(x),gy=Math.floor(y),gz=Math.round(z);
if(gx<-9||gx>9||gy<0||gy>=GY||gz<-3||gz>3)return;
const j=grid[cellOf(gx,gy,gz)];
if(j>=0&&btype[j]===ICE)shatter(j,0,2,3);
}
function damage(i,vx,vy,vz){
if(!bstate[i])return false;
if(bcd[i]>uTime.value)return false;
if(bhp[i]>1){
bhp[i]--;bcd[i]=uTime.value+.18;
if(btype[i]===ARMOR){typeAttr.array[i]=CRACK;typeAttr.needsUpdate=true;}
burst(bx[i],by[i],bz[i]+.5,14);play(snd.glass&&snd.glass[0],.5,.6);
if(btype[i]===BOSS){bossHp=bhp[i];ring(bx[i],by[i],bz[i]+1,4,0xff4070);shakeA=.7;slow(.5);pop('👹 '+bossHp+'/'+bossMax);}
return false;
}
shatter(i,vx,vy,vz);return true;
}
function shatter(i,vx,vy,vz){
const st=bstate[i];
if(!st)return;
if(st===1)grid[bcell[i]]=-1;else moving--;
const t=btype[i];
bstate[i]=0;destroyed++;dirty=true;
setBlock(i);blocks.instanceMatrix.needsUpdate=true;
const fx=TIERS[tier].fx/(1+Math.min(2,glare*.5)),n=Math.max(2,Math.round(6*fx));
for(let k=0;k<n;k++){
hex(t===ICE?.54+Math.random()*.06:by[i]*.06+bx[i]*.05+k*.11+uTime.value*.2,(t===ICE?.75:.55)+Math.random()*.2);
if(t===OBS)tmpC.setRGB(.5,.2,.9);
emit(shards,bx[i]+Math.random()-.5,by[i]+Math.random()-.5,bz[i]+Math.random()-.5,vx*.6+(Math.random()-.5)*9,vy*.6+Math.random()*7,vz*.6+(Math.random()-.5)*9,.9+Math.random()*1.1,.7+Math.random()*.9,tmpC.r,tmpC.g,tmpC.b);
}
if(Math.random()<fx*.6)emit(sparks,bx[i],by[i],bz[i],(Math.random()-.5)*14,Math.random()*12,(Math.random()-.5)*14,.45,1,.9,.95,1);
glassSfx();
if(mode==='play'){
combo++;comboT=1.2;comboStep();
if(!auto&&popT<=0){popT=.09;popAt(bx[i],by[i],bz[i]+.5,cached('+',(t===BOMB?500:t?300:100)*(1+Math.min(4,(combo/20)|0))),combo>=50?0:combo>=20?2:5);}score+=(t===BOMB?500:t?300:100)*(1+Math.min(4,(combo/20)|0));
if(!feverReady){gauge+=(1+.12*upg('fever'))/(game==='camp'&&level>=30?150:90);if(gauge>=1){gauge=1;feverReady=true;pop('피버!');play(snd.fever,.9,1);}}
if(!auto)stats.broken++;
if(t===GEM){gems++;if(!auto){stats.gems++;popAt(bx[i],by[i],bz[i],cached('💎 +',gain(10)),1);}play(snd.fever,.6,1.6);}
if(t===GOLD){const v=auto?0:gain(25);if(!auto)stats.golds++;pop('💰 +'+v);play(snd.coin,1,1);const q=sx3(bx[i],by[i],bz[i]);coinFly((q.x+1)/2*W,(1-q.y)/2*H,14);pillar(bx[i],bz[i],0xffc830);ring(bx[i],by[i],bz[i]+1,5,0xffd84d);vib(60);slow(.3);}
if(t===PLUS){if(game==='time')timeLeft+=4;else balls++;pop(game==='time'?'⏱ +4':'🎱 +1');play(snd.fever,.8,1.4);}
}
const x=bx[i],y=by[i],z=bz[i];
if(t===BOMB)queueBoom(x,y,z,game==='camp'&&level>=30?2.6:3.1,.09+Math.random()*.08);
else if(t===TNT)queueFx(3,x,y,z,7,.08);
else if(t===VOLT)queueFx(2,x,y,z,10,.05);
else if(t===PRISM)queueFx(4,x,y,z,0,.08);
else if(t===VOID){queueFx(1,x,y,z,1.8,.05);queueFx(1,x,y,z,2.8,.22);queueFx(1,x,y,z,3.8,.4);}
else if(t===BOSS){bossHp=0;pillar(x,z,0xff3070);pillar(x-5,z,0x8f7bff);pillar(x+5,z,0x20d6ff);if(mode==='play'&&!auto)fireT=2.5;queueBoom(x,y,z,5,.05);queueBoom(x-4,y-2,z,4,.3);queueBoom(x+4,y-2,z,4,.5);queueBoom(x,y-5,z,4.5,.7);slow(1.6);pop('👹 격파!');}
else if(t===ICE){queueFx(5,x-1,y,z,0,.05);queueFx(5,x+1,y,z,0,.05);queueFx(5,x,y+1,z,0,.06);queueFx(5,x,y-1,z,0,.06);queueFx(5,x,y,z-1,0,.07);queueFx(5,x,y,z+1,0,.07);}
}
