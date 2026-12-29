'use strict';
let barT=0,hookT=3.2;
function showHook(t,text){hookT=t;const h=$('hook');h.textContent=text||HOOKS[0];h.style.opacity=1;h.classList.remove('beat');void h.offsetWidth;h.classList.add('beat');}
const HOOKS=['유리성만 보면 못 참는 염소'];
const SHOTRANKS=[[.7,'🐐 산을 지배한 염소'],[.45,'🔨 이마가 쇠인 염소'],[.25,'👊 뿔이 간지러운 염소'],[0,'🐣 풀 뜯으러 온 염소']];
const rankOf=v=>SHOTRANKS.find(r=>v>=r[0])[1];
let firstPct=-1,duel=null,duelOn=false,homeT=2.6,homeN=0,reelT=0,reelN=0;
const q=new URLSearchParams(location.search),qs=Number(q.get('s')),qp=Number(q.get('p'));
if(Number.isInteger(qs)&&qs>=1&&qs<=100&&Number.isInteger(qp)&&qp>=1&&qp<=100)duel={level:qs-1,pct:qp};
const duelText=()=>'친구 염소는 '+duel.pct+'% 부쉈습니다';
function stepHooks(dt){
if(mode==='title'&&!studio){homeT-=dt;if(homeT<=0){homeT=2.6;homeN=(homeN+1)%HOOKS.length;if(duel)showHook(3,duelText());}return;}
if(!reel||!capOn)return;
reelT+=dt;
if(reelN===0&&reelT>5){reelN=1;showHook(2,'염소가 화났습니다');}
else if(reelN===1&&reelT>11){reelN=2;showHook(4,'고집 센 친구를 태그하세요');}
}
function showBar(){$('studio').classList.remove('hidden');barT=3;}
function enterStudio(){
initAudio();studio=true;ratio='916';closeSettings();
if(mode!=='play'){game='camp';mode='play';$('title').classList.add('hidden');$('slots').classList.add('hidden');$('sub').classList.add('hidden');startStage(level);}
$('result').classList.add('hidden');$('hook').style.opacity=0;hookT=0;
showUI();resize();showBar();markStudio();
}
function exitStudio(){
studio=false;auto=false;reel=false;baseYaw=0;ratio='full';$('studio').classList.add('hidden');$('hook').style.opacity=0;
resize();goTitle();
}
function markStudio(){for(const b of $('studio').children){const s=b.dataset.s;b.classList.toggle('on',s===ratio||(s==='auto'&&auto&&!reel)||(s==='reel'&&reel)||(s==='cap'&&capOn));}}
function startReel(){
auto=true;reel=true;autoN=0;autoT=.05;score=0;game='camp';
startStage(94);
reelT=reelN=0;
baseYaw=.16;fitCamera();
if(capOn)showHook(2.2);
$('studio').classList.add('hidden');barT=0;
}
$('studio').onclick=e=>{
const s=e.target.dataset.s;
if(!s||shooting)return;
barT=3;
if(s==='full'||s==='1'||s==='916'){ratio=s;resize();}
else if(s==='auto'){game='camp';auto=!auto||reel;reel=false;baseYaw=0;autoT=.1;fitCamera();if(!auto)startStage(level);}
else if(s==='reel')startReel();
else if(s==='cap'){capOn=!capOn;if(!capOn){hookT=0;$('hook').style.opacity=0;}}
else if(s==='shot')shoot8();
else if(s==='exit'){exitStudio();return;}
markStudio();
};
$('bCam').onclick=$('bCam2').onclick=enterStudio;

let shots=[];
function shoot8(){
if(shooting)return;
shooting=true;
const keep={auto,reel,level,game};
mute=true;auto=false;reel=false;
for(const u of shots)URL.revokeObjectURL(u);
shots=[];$('grid').textContent='';
const oW=W,oH=H,oRatio=ratio;
ratio='1';W=H=1080;camera.aspect=1;setBuffers(1080,1080);
game='camp';
const stages=[0,13,29,34,52,66,81,95],yaws=[0,.42,-.3,.55,-.5,.22,-.18,.36],times=[.95,1.2,.82,1.05,1.3,.9,1.55,.98];
const work=i=>{
if(i>=8){
shooting=false;ratio=oRatio;W=oW;H=oH;mute=false;auto=keep.auto;reel=keep.reel;baseYaw=0;
game=keep.game;startStage(keep.level);resize();markStudio();$('gallery').classList.remove('hidden');return;
}
baseYaw=yaws[i];buildStage(stages[i]);
aimX=[0,-3,0,2,0,0,-3,3][i];aimY=[4,8,7,7,6,9,6,6][i];
auto=true;autoN=1;feverReady=i%2===0||i===5;slowT=hitT=shakeA=punch=flashA=0;
clearShots();launch();
for(let t=0;t<times[i];t+=1/60){stepEffects(1/60);}
auto=false;
camera.zoom=1+(i%3)*.08;shakeA=0;
placeCamera(0);camera.zoom=1+(i%3)*.08;camera.updateProjectionMatrix();camera.projectionMatrix.elements[8]-=shiftX*camera.zoom;camera.projectionMatrix.elements[9]-=shiftY*camera.zoom;
flashA=0;chromaA*=.3;trailK=0;
render(0);
renderer.domElement.toBlob(blob=>{
const url=URL.createObjectURL(blob);shots.push(url);
const img=new Image();img.src=url;img.alt='장면 '+(i+1);$('grid').appendChild(img);
download(url,'glassbreak_'+(i+1)+'.png');
setTimeout(()=>work(i+1),250);
},'image/png');
};
work(0);
}
$('bSaveAll').onclick=()=>shots.forEach((u,i)=>setTimeout(()=>download(u,'glassbreak_'+(i+1)+'.png'),i*250));
$('bGalClose').onclick=()=>$('gallery').classList.add('hidden');
