'use strict';
let mode='title',game='camp',slot=0,level=0,save=null,score=0,balls=5,gauge=0,feverReady=false,combo=0,comboT=0,settle=0,shotsUsed=0,auto=false,autoT=0,autoN=0,reel=false,capOn=true,aimX=0,aimY=5,aiming=false,paused=false,maxCombo=0;
let sel=0,used=0,coins=0,gems=0,timeLeft=60,round=0,worldTab=0;
const stats={wins:0,golds:0,broken:0,booms:0,shots:0,gems:0,clears:0,stars:0,bosses:0,combo:0,endless:0,timeBest:0,daily:0,missions:0};
const TOTAL=()=>nBlocks||1;
const today=new Date();
function daySeed(){return today.getFullYear()*10000+(today.getMonth()+1)*100+today.getDate();}

const BALLS=[
{i:'⚫',n:'그냥 염소',need:0,r:.65,e:22,c:[.3,.3,.3],g:[1,1,1]},
{i:'🔱',n:'세쌍둥이 염소',need:6,r:.6,e:16,c:[.1,.3,.12],g:[.6,1.2,.5]},
{i:'💣',n:'다혈질 염소',need:15,r:.75,e:99,c:[.35,.08,.05],g:[1.4,.6,.2]},
{i:'🗡️',n:'뿔 큰 염소',need:30,r:.95,e:999,c:[.3,.3,.4],g:[1.2,1.2,1.4]},
{i:'⚡',n:'정전기 염소',need:50,r:.65,e:20,c:[.05,.1,.4],g:[.4,1.3,1.6]},
{i:'☄️',n:'살찐 염소',need:75,r:1.35,e:90,c:[.5,.18,.03],g:[1.6,.7,.1]},
{i:'🕳️',n:'다 먹는 염소',need:105,r:.7,e:99,c:[.04,0,.09],g:[1.1,.2,1.5]}
];
const unlocked=k=>stats.stars>=BALLS[k].need;

function anyShot(){for(let i=0;i<NSHOT;i++)if(pool[i].on)return true;return false;}
function clearShots(){for(let i=0;i<NSHOT;i++)pool[i].on=false;}
function setShot(b,kind,x,y,z,vx,vy,vz,fever){
const K=BALLS[kind];
b.on=true;b.kind=kind;b.x=x;b.y=y;b.z=z;b.vx=vx;b.vy=vy;b.vz=vz;b.age=0;b.hit=false;b.rest=0;b.breaks=0;b.fever=fever;b.split=kind===1;
b.r=fever?K.r*1.6:K.r;b.energy=Math.round((fever?Math.max(70,K.e):K.e)*(mode==='play'&&!auto?1+.1*upg('power')+.3*perk.power:1));
for(let i=0;i<TR;i++){b.trail[i*3]=x;b.trail[i*3+1]=y;b.trail[i*3+2]=z;}
b.mesh.material.uniforms.uCol.value.setRGB(K.c[0],K.c[1],K.c[2]);
b.mesh.material.uniforms.uGlow.value.setRGB(K.g[0],K.g[1],K.g[2]);
if(kind===0&&!fever&&save&&save.skin){const c=COSMETIC.skin[save.skin].c;b.mesh.material.uniforms.uCol.value.setRGB(c[0]*.3,c[1]*.3,c[2]*.3);b.mesh.material.uniforms.uGlow.value.setRGB(c[0],c[1],c[2]);}
}
function splitShot(){
for(let i=0;i<NSHOT;i++){
const a=pool[i];
if(!a.on||!a.split||a.hit)continue;
a.split=false;
let n=0;
for(let j=0;j<NSHOT&&n<4;j++){
const b=pool[j];
if(b.on)continue;
const side=[-7,7,-3.5,3.5][n],up=[0,0,4,4][n];n++;
setShot(b,1,a.x,a.y,a.z,a.vx+side,a.vy+up,a.vz,a.fever);b.split=false;
}
burst(a.x,a.y,a.z,30);play(snd.throw,1,1.7);
return true;
}
return false;
}
function launch(){
if(paused||mode!=='play')return false;
if(anyShot())return splitShot();
finishIntro();
if(!auto&&((balls<=0&&game!=='time')||!$('result').classList.contains('hidden')))return false;
let kind=sel;
if(auto)kind=reel?[0,2,0,5,4,6,1,2][autoN%8]:autoN%3===0?(Math.random()*7)|0:0;
else if(kind&&(used>>kind&1||!unlocked(kind)))kind=0;
const tf=reel&&autoN<2?.42:.72;
setShot(pool[0],kind,SX,SY,SZ,(aimX-SX)/tf,(aimY-SY)/tf+.5*GRAV*tf,(0-SZ)/tf,feverReady);
if(feverReady){feverReady=false;gauge=0;}
if(!auto){if(game!=='time')balls--;shotsUsed++;stats.shots++;if(kind){if(game!=='time')used|=1<<kind;sel=game==='time'?kind:0;syncBallBar();}}
settle=0;
play(snd.throw,1,kind===5?.6:1);
$('hint').classList.add('hidden');
return true;
}
function pop(t){if(studio)return;const e=$('pop');e.textContent=t;e.classList.remove('go');void e.offsetWidth;e.classList.add('go');}
let toastT=0;
function toast(t){$('toast').textContent=t;$('toast').style.opacity=1;toastT=2.4;}
function impact(b,speed){
if(b.hit)return;
b.hit=true;hitT=.075;vib(25);shockwave(b.x,b.y,b.z);slow(b.fever?1.1:.38);shakeA=Math.min(1,speed*.022);punch=.07;chromaA=.8;
if(b.fever){queueBoom(b.x,b.y,b.z-1,4.6,.02);queueBoom(b.x-3,b.y+2,0,3,.22);queueBoom(b.x+3,b.y+1,0,3,.34);}
if(b.kind===2){queueBoom(b.x,b.y,b.z-1,4.2,0);endShot(b);}
else if(b.kind===6){queueFx(1,b.x,b.y,b.z-1,2.5,0);queueFx(1,b.x,b.y,b.z-1,3.8,.2);queueFx(1,b.x,b.y,b.z-1,5,.42);queueBoom(b.x,b.y,b.z-1,3,.62);endShot(b);}
else if(b.kind===5){queueBoom(b.x,b.y,b.z-1,3.2,.02);}
else if(!b.fever)queueBoom(b.x,b.y,b.z-.8,game==='camp'&&level>=30?1.6:2.1,.05);
}
function endShot(b){
b.on=false;
for(let k=0;k<20;k++)emit(sparks,b.x,b.y,b.z,(Math.random()-.5)*9,Math.random()*8,(Math.random()-.5)*9,.4,1,.6,.8,1);
}
function stepBall(b,dt){
const steps=4,h=dt/steps;
for(let s=0;s<steps&&b.on;s++){
b.vy-=GRAV*h;b.x+=b.vx*h;b.y+=b.vy*h;b.z+=b.vz*h;
const r=b.r;
if(b.y<r){
b.y=r;
if(b.vy<-3){b.squash=1;ring(b.x,.12,b.z,2.4,0x8fe8ff);rings[ringI].m.rotation.x=-Math.PI/2;}
b.vy*=-.45;b.vx*=.9;b.vz*=.9;
}
if(b.x<-16||b.x>16){b.vx*=-.6;b.x=Math.max(-16,Math.min(16,b.x));}
const x0=Math.round(b.x-r-.5),x1=Math.round(b.x+r+.5),y0=Math.floor(b.y-r-.5),y1=Math.floor(b.y+r+.5),z0=Math.round(b.z-r-.5),z1=Math.round(b.z+r+.5);
for(let x=Math.max(-9,x0);x<=Math.min(9,x1);x++)for(let y=Math.max(0,y0);y<=Math.min(GY-1,y1);y++)for(let z=Math.max(-3,z0);z<=Math.min(3,z1);z++){
const i=grid[cellOf(x,y,z)];
if(i<0||!b.on)continue;
const dx=b.x-Math.max(bx[i]-.5,Math.min(b.x,bx[i]+.5)),dy=b.y-Math.max(by[i]-.5,Math.min(b.y,by[i]+.5)),dz=b.z-Math.max(bz[i]-.5,Math.min(b.z,bz[i]+.5)),d2=dx*dx+dy*dy+dz*dz;
if(d2>r*r)continue;
const sp=Math.hypot(b.vx,b.vy,b.vz),t=btype[i],hard=(t===OBS&&b.kind!==5&&b.kind!==3&&!b.fever);
let through=false;
if(sp>6&&b.energy>0&&!hard){
impact(b,sp);b.squash=.6;
if(!b.on)continue;
if((b.kind===3||b.kind===5)&&t!==BOSS)bhp[i]=1;
through=damage(i,b.vx*.35,b.vy*.25,b.vz*.35);
if(through){
b.energy--;b.breaks++;
if(b.kind===4&&b.breaks%4===1&&b.breaks<20)queueFx(2,b.x,b.y,b.z,4,.03);
if(b.kind===3&&b.breaks%6===1&&b.breaks<40)queueBoom(b.x,b.y,b.z,2.3,.02);
if(b.kind!==3&&b.kind!==5){b.vx*=.965;b.vy*=.975;b.vz*=.955;}
}
}else if(sp>6){impact(b,sp);if(!b.on)continue;}
if(!through){
const d=Math.sqrt(d2)||1,nx=d2?dx/d:0,ny=d2?dy/d:1,nz=d2?dz/d:0,dot=b.vx*nx+b.vy*ny+b.vz*nz;
if(dot<0){b.vx-=1.5*dot*nx;b.vy-=1.5*dot*ny;b.vz-=1.5*dot*nz;b.squash=Math.min(1,-dot*.1);}
b.x+=nx*(r-d);b.y+=ny*(r-d);b.z+=nz*(r-d);
}
}
}
b.age+=dt;
if(Math.hypot(b.vx,b.vz)<2&&b.y<b.r+.3)b.rest+=dt;
if(b.on&&(b.age>2.8||b.rest>.25||b.z<-12||b.z>30))endShot(b);
}
function simulate(dt){
for(let e=0;e<fxN;e++){
fxT[e]-=dt;
if(fxT[e]<=0){
const k=fxK[e],x=fxX[e],y=fxY[e],z=fxZ[e],r=fxR[e];
fxN--;fxK[e]=fxK[fxN];fxX[e]=fxX[fxN];fxY[e]=fxY[fxN];fxZ[e]=fxZ[fxN];fxR[e]=fxR[fxN];fxT[e]=fxT[fxN];e--;
runFx(k,x,y,z,r);
}
}
for(let i=0;i<NSHOT;i++)if(pool[i].on)stepBall(pool[i],dt);
if(moving>0){
for(let i=0;i<nBlocks;i++){
const st=bstate[i];
if(st===3){
bdelay[i]-=dt;
if(bdelay[i]<=0){bstate[i]=2;bvx[i]=(Math.random()-.5)*2.4;bvy[i]=0;bvz[i]=(Math.random()-.2)*2.4;bwx[i]=(Math.random()-.5)*5;bwz[i]=(Math.random()-.5)*5;}
}else if(st===2){
bvy[i]-=GRAV*dt;bx[i]+=bvx[i]*dt;by[i]+=bvy[i]*dt;bz[i]+=bvz[i]*dt;brx[i]+=bwx[i]*dt;brz[i]+=bwz[i]*dt;
let hit=by[i]<.5;
if(!hit&&bvy[i]<-7){
const gx=Math.round(bx[i]),gy=Math.floor(by[i]-.5),gz=Math.round(bz[i]);
if(gx>=-9&&gx<=9&&gy>=0&&gy<GY&&gz>=-3&&gz<=3){
const j=grid[cellOf(gx,gy,gz)];
if(j>=0){hit=true;if(Math.random()<.45&&btype[j]!==BOSS)damage(j,0,-3,0);}
}
}
if(hit)shatter(i,bvx[i],4,bvz[i]);else setBlock(i);
}
}
blocks.instanceMatrix.needsUpdate=true;
}
if(dirty){dirty=false;checkSupport(false);}
updatePool(shards,dt,false);updatePool(sparks,dt,true);
for(const q of rings){
if(!q.m.visible)continue;
q.t+=dt*2.2;
if(q.t>=1){q.m.visible=false;q.m.rotation.x=0;continue;}
const s=q.size*(1-(1-q.t)*(1-q.t));
q.m.scale.set(s,s,s);q.m.material.opacity=1-q.t;
}
}
function aimDefault(){aimX=0;aimY=Math.min(5,bounds.y*.45);}
function pickTarget(){
let pick=-1,seen=0;
for(let pass2=0;pass2<2&&pick<0;pass2++){
for(let i=0;i<nBlocks;i++){
if(bstate[i]!==1||(pass2===0&&!(btype[i]&&btype[i]!==OBS&&btype[i]!==GEM&&btype[i]!==ARMOR)))continue;
seen++;if(Math.random()*seen<1)pick=i;
}
}
if(bossIdx>=0&&bstate[bossIdx]===1&&Math.random()<.45)pick=bossIdx;
if(pick<0){aimDefault();return;}
aimX=bx[pick];aimY=by[pick];
}
function autoStep(dt){
if(!auto||paused||mode!=='play')return;
autoT-=dt;
if(autoT>0)return;
if(anyShot()){if(autoT<-.3)splitShot();return;}
if(destroyed/TOTAL()>.65){
if(moving>0||fxN>0)return;
level=(level+(reel?13:7))%100;buildStage(level);autoT=.25;return;
}
pickTarget();
autoN++;
if(reel?(autoN===1||autoN%3===0):autoN%4===0){feverReady=true;pop('피버!');play(snd.fever,.9,1);}
if(launch())autoT=1.05;
}
const bossDown=()=>bossMax>0&&bossHp<=0;
function missionText(){return['🐐 세 번 안에 성공','🔗 40연쇄 달성','💎 보석 전부 깨기','💥 90% 부수기'][level%4];}
function missionDone(pct){return[shotsUsed<=3,maxCombo>=40,gems>=gemTotal,pct>=.9][level%4];}
function updateLogic(dt){
if(comboT>0){comboT-=dt;if(comboT<=0){if(combo>=25)pop(combo+' 연쇄!');maxCombo=Math.max(maxCombo,combo);stats.combo=Math.max(stats.combo,combo);combo=0;checkAch();}}
if(mode!=='play'||auto||paused||!$('result').classList.contains('hidden'))return;
const pct=destroyed/TOTAL(),quiet=!anyShot()&&!moving&&!fxN;
if(firstPct<0&&shotsUsed===1&&quiet&&!studio){firstPct=destroyed/TOTAL();showHook(2.2,'첫 방 '+Math.floor(firstPct*100)+'% · '+rankOf(firstPct));}
if(game==='time'){
if(!studio&&!Versus.on&&shotsUsed>0)timeLeft-=dt;
if(timeLeft<=0){timeLeft=0;finish();}
else if(pct>=.65&&quiet){round++;stats.clears++;pop('다음 성!');buildStage(Math.floor(Versus.rand()*100));}
return;
}
const goal=bossMax>0?bossDown():pct>=GOAL;
$('skip').classList.toggle('hidden',!(game!=='endless'&&goal&&balls>0&&!anyShot()&&!studio));
if(!quiet||shotsUsed===0)return;
if(game==='endless'){
if(pct>=.75||(balls<=0&&pct>=GOAL)){settle+=dt;if(settle>.6){round++;stats.clears++;stats.endless=Math.max(stats.endless,round);balls=Math.min(9,balls+2);used=0;gain(20);addXp(120);buildStage(Math.floor(Math.random()*100));shotsUsed=0;settle=0;syncBallBar();checkAch();persist();confetti(W/2,H*.3,60);offerPerks();}}
else if(balls<=0){settle+=dt;if(settle>.45)finish();}
return;
}
if(balls<=0||pct>=.999||bossDown()){settle+=dt;if(settle>(bossDown()?1.2:.45))finish();}
}
function starsOf(p){return p>=.97?3:p>=Math.max(.8,GOAL+.08)?2:p>=GOAL?1:0;}
function ballsFor(n){return game==='daily'?3:(game!=='camp'||n<30?5:n<70?4:3)+upg('ball');}
function stageName(){return game==='camp'?WORLDS[Math.floor(level/10)][0]+' '+(level%10+1):game==='endless'?'끝없는 탑 '+(round+1)+'층':game==='time'?'타임 어택':'오늘의 도전';}
function persist(){if(!save)return;save.coins=coins;save.stats=stats;store.set('gb_slot'+slot,save);}
function finish(){
maxCombo=Math.max(maxCombo,combo);stats.combo=Math.max(stats.combo,maxCombo);
const pct=destroyed/TOTAL();
let st=bossMax>0?(bossDown()?(balls>=3?3:balls>=1?2:1):0):starsOf(pct),bonus=st?balls*1000:0,title=st?'염소가 만족했습니다':'염소가 아직 노려봅니다',extra='';
score+=bonus;
const first=!stats.wins;
if(duelOn&&game==='camp'){const me=Math.floor(pct*100);title=me>duel.pct?'도전 성공! '+me+'% > '+duel.pct+'%':'아직 '+(duel.pct-me+1)+'% 모자라요';}
if(!st){const need=Math.ceil((GOAL-pct)*100);if(bossMax===0&&need>0&&need<=12&&game==='camp')title='아깝다! '+need+'%만 더';else if(bossMax>0&&bossHp<=1)title='아깝다! 한 번만 더';save.streak=0;}
if(st&&(game==='camp'||game==='daily')){stats.wins++;save.streak=(save.streak??0)+1;if(stats.wins%3===0)save.tickets=(save.tickets??0)+1;if(save.streak>1){extra+=' 🔥'+save.streak+'연승';gain(5*Math.min(10,save.streak));}if(bossMax>0)save.cry[Math.floor(level/10)]=1;}
addXp(destroyed/2+st*100);
if(game==='camp'&&st&&!(duelOn&&level>save.level)){
const old=save.best[level]??0;
if(st>old){stats.stars+=st-old;gain((st-old)*10);}
if(!old){stats.clears++;if(bossMax>0)stats.bosses++;}
save.best[level]=Math.max(old,st);
save.level=Math.max(save.level,Math.min(99,level+1));
if(!save.mis[level]&&missionDone(pct)){save.mis[level]=1;stats.missions++;extra+=' 🎯 +'+gain(30);}
for(let k=1;k<BALLS.length;k++)if(BALLS[k].need<=stats.stars&&BALLS[k].need>stats.stars-(st-old))toast(BALLS[k].i+' '+BALLS[k].n+'가 합류했습니다');
}else if(game==='endless'){st=starsOf(pct);title='∞ '+round+'층 돌파';save.endless=Math.max(save.endless??0,round);gain(round*15);}
else if(game==='time'){st=Math.min(3,round);title='성 '+round+'개 파괴';stats.timeBest=Math.max(stats.timeBest,score);gain(round*20);}
else if(game==='daily'&&st){if(save.daily!==daySeed()){save.daily=daySeed();stats.daily++;extra+=' 📅 +'+gain(80);}}
save.score=Math.max(save.score??0,score);
if(st)play(snd.fever,.9,1.2);
$('rTitle').textContent=title+(extra?' '+extra:'');
$('stars').innerHTML=[0,1,2].map(k=>'<span style="animation-delay:'+(.25+k*.28)+'s">'+(k<st?'★':'☆')+'</span>').join('');
showChest(!!st,first);
if(st){for(let k=0;k<st;k++)setTimeout(()=>play(snd.chime,.9,1+k*.2),250+k*280);setTimeout(()=>{confetti(W*.2,H*.3,45);confetti(W*.8,H*.3,45);},400);fireT=2;}
$('bNext').classList.toggle('hidden',!(game==='camp'&&st&&level<99&&!(duelOn&&level>=save.level)));
$('skip').classList.add('hidden');
checkAch();persist();
drawCard(pct,st);
$('result').classList.remove('hidden');hookT=0;$('hook').style.opacity=0;$('pop').classList.remove('go');showUI();
}
function drawCard(pct,st){
render(0);
const c=$('card'),g=c.getContext('2d'),src=renderer.domElement,s=Math.min(src.width,src.height);
g.drawImage(src,(src.width-s)/2,(src.height-s)/2,s,s,0,0,1080,1080);
const gr=g.createLinearGradient(0,0,0,1080);
gr.addColorStop(0,'rgba(60,28,10,.85)');gr.addColorStop(.35,'rgba(60,28,10,.15)');gr.addColorStop(.62,'rgba(60,28,10,.2)');gr.addColorStop(1,'rgba(60,28,10,.92)');
g.fillStyle=gr;g.fillRect(0,0,1080,1080);
const F='Pretendard,"Apple SD Gothic Neo","Noto Sans KR","Noto Sans CJK KR","Malgun Gothic",sans-serif';
g.textAlign='center';g.fillStyle='#fff';
g.font='400 130px Title,'+F;g.lineWidth=22;g.lineJoin='round';g.strokeStyle='#2b2118';g.strokeText('염소 박치기',540,150);g.fillStyle='#ffd23a';g.fillText('염소 박치기',540,150);g.fillStyle='#fff';
g.font='700 42px '+F;g.fillText(stageName(),540,228);
g.font='900 210px '+F;g.fillText(game==='endless'||game==='time'?score.toLocaleString():Math.floor(pct*100)+'%',540,800,1000);
if(firstPct>=0){g.font='900 56px '+F;g.fillText('첫 방 '+Math.floor(firstPct*100)+'% · '+rankOf(firstPct),540,580,1000);}
g.fillStyle='#ffd84d';g.font='900 84px '+F;g.fillText('★'.repeat(st)+'☆'.repeat(3-st),540,890);
g.fillStyle='#fff';g.font='800 46px '+F;g.fillText(score.toLocaleString()+'점 · 최대 '+maxCombo+'연쇄',540,960);
g.fillStyle='#8ff0ff';g.font='800 46px '+F;g.fillText('고집 센 친구를 태그하세요 👇',540,1035);
}

const ACH=[];
[['💎','유리 조각','broken',[100,1000,5000,20000,50000]],['🏰','성 함락','clears',[1,10,25,50,75,100]],['⭐','별 수집','stars',[10,50,100,200,300]],['👹','수호자 격파','bosses',[1,3,5,10]],['🔗','연쇄','combo',[20,50,100,200]],['🎱','박치기','shots',[10,100,500]],['💠','보석 사냥','gems',[10,50,200]],['💥','폭발','booms',[10,100,500]],['∞','탑 등반','endless',[3,10,20]],['⏱','타임 점수','timeBest',[20000,80000]],['📅','오늘의 도전','daily',[1,7]],['🎯','미션','missions',[5,25,60]],['🥇','승리','wins',[10,50,200]],['💰','황금 사냥','golds',[5,30,100]]].forEach(([i,n,k,list])=>list.forEach(v=>ACH.push({i,n,k,v,id:k+v})));
function checkAch(){
if(!save||auto)return;
for(let q=0;q<ACH.length;q++){
const a=ACH[q];
if(save.ach[a.id]||stats[a.k]<a.v)continue;
save.ach[a.id]=1;coins+=50;toast('🏆 '+a.n+' '+a.v.toLocaleString()+' · +50');
}
}
