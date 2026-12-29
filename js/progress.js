'use strict';
const UPS=[['power','💪','파워','이마가 단단해집니다',5,120],['blast','💥','폭발','폭발 범위가 넓어져요',5,140],['fever','🔥','피버','게이지가 빨리 차요',5,100],['coin','🪙','코인','코인을 더 받아요',5,160],['gold','💰','황금','황금 블록이 늘어요',3,200],['ball','🎱','여분 염소','시작 염소 +1',2,900]];
const perk={power:0,blast:0,coin:1};
const upg=k=>save?.up?.[k]??0;
const crystals=()=>save?.cry?Object.keys(save.cry).length:0;
function gain(n){const v=Math.round(n*(1+.1*upg('coin')+.05*crystals())*perk.coin);coins+=v;return v;}
const RANKS=['아기 염소','뿔 난 염소','고집 센 염소','못 말리는 염소','출입 금지 염소','전설의 박치기왕'];
const plv=()=>Math.floor(Math.sqrt((save?.xp??0)/400))+1;
const rankName=()=>RANKS[Math.min(RANKS.length-1,(plv()-1)/4|0)];
function addXp(n){
const a=plv();save.xp=(save.xp??0)+Math.round(n);const b=plv();
if(b>a){coins+=(b-a)*100;toast('⬆️ Lv.'+b+' · 🪙 +'+(b-a)*100);play(snd.chime,1,1.5);confetti(W/2,H*.25,50);}
}
function openModal(title,build){
$('mTitle').textContent=title;const b=$('mBody');b.textContent='';build(b);$('modal').classList.remove('hidden');paused=true;
}
function closeModal(){$('modal').classList.add('hidden');paused=!$('settings').classList.contains('hidden');}
const LOGIN=[50,80,120,150,200,250,500];
function dailyCheck(){
if(!save||save.login?.day===daySeed())return;
const count=(save.login?.count??0),slotIdx=count%7;
openModal('📅 출석 보상',b=>{
const g=el('div','week',undefined,b);
LOGIN.forEach((v,i)=>el('div',i<slotIdx?'got':i===slotIdx?'now':'','<small>'+(i+1)+'일</small><b>'+(i===6?'🎁':'🪙')+'</b><small>'+v+'</small>',g));
const btn=el('button','main','받기',b);
btn.onclick=()=>{if(save.login?.day===daySeed())return;save.login={day:daySeed(),count:count+1};coins+=LOGIN[slotIdx];persist();play(snd.coin,1,1);confetti(W/2,H/2,60);coinFly(W/2,H/2,16);closeModal();openMenu();};
});
}
const QUESTS=[['broken','유리 600개 부수기',600,100],['booms','폭발 20번 일으키기',20,100],['wins','성 3번 함락하기',3,150],['gems','보석 6개 깨기',6,120],['shots','염소 15번 날리기',15,80],['golds','황금 블록 2개 깨기',2,120]];
function quests(){
if(save.dq?.day!==daySeed()){
const d=daySeed(),list=[0,1,2].map(k=>(d+k*2)%QUESTS.length);
save.dq={day:d,list,base:list.map(q=>stats[QUESTS[q][0]]),got:[]};
}
return save.dq;
}
const questReady=()=>{const d=quests();return d.list.filter((q,k)=>!d.got[k]&&stats[QUESTS[q][0]]-d.base[k]>=QUESTS[q][2]).length;};
function openQuests(){
const b=openSub('📜 오늘의 임무',openMenu),d=quests(),list=el('div','list',undefined,b);
d.list.forEach((q,k)=>{
const [key,name,need,pay]=QUESTS[q],v=Math.min(need,stats[key]-d.base[k]),done=v>=need;
const e=el('button','item'+(done&&!d.got[k]?' got glow':d.got[k]?' dim':''),'<span style="flex:1">'+name+'<br><span class="meter"><i style="width:'+v/need*100+'%"></i></span>'+v+' / '+need+'</span><span>'+(d.got[k]?'✅':'🪙 '+pay)+'</span>',list);
e.onclick=()=>{if(!done||d.got[k])return;d.got[k]=1;gain(pay);addXp(150);persist();play(snd.coin,1,1.2);confetti(W/2,H/2,40);coinFly(W/2,H/2,10);openQuests();};
});
}
const WHEEL=[[40,24],[80,22],[60,20],[150,12],[100,14],[300,5],[200,8],[1000,1]];
let spinning=false;
const spinsLeft=()=>(save.spinDay===daySeed()?0:1)+(save.tickets??0);
function openWheel(){
const b=openSub('🎡 행운 룰렛',()=>{if(!spinning)openMenu();});
const wrap=el('div','wheelWrap','<i>▼</i><canvas width="480" height="480"></canvas>',b),cv=wrap.querySelector('canvas'),c=cv.getContext('2d');
WHEEL.forEach(([v],i)=>{
c.save();c.translate(240,240);c.rotate(i*Math.PI/4-Math.PI/2-Math.PI/8);
c.beginPath();c.moveTo(0,0);c.arc(0,0,232,0,Math.PI/4);c.closePath();c.fillStyle=v===1000?'#ffb400':i%2?'#5a35d0':'#c0398f';c.fill();c.strokeStyle='#fff';c.lineWidth=3;c.stroke();
c.rotate(Math.PI/8);c.fillStyle='#fff';c.font='900 34px system-ui,sans-serif';c.textAlign='right';c.fillText('🪙'+v,212,12);c.restore();
});
const btn=el('button','main','',b),label=()=>{btn.textContent=spinsLeft()?'돌리기 ('+spinsLeft()+')':'3번 승리하면 +1';btn.disabled=!spinsLeft();};
label();el('div','','하루 1번 무료 · 3승마다 티켓 1장',b);
btn.onclick=()=>{
if(spinning||!spinsLeft())return;
spinning=true;
if(save.spinDay!==daySeed())save.spinDay=daySeed();else save.tickets--;
let r=Math.random()*WHEEL.reduce((a,w)=>a+w[1],0),i=0;while(r>=WHEEL[i][1])r-=WHEEL[i++][1];
const got=gain(WHEEL[i][0]);persist();
let t=0;const tick=setInterval(()=>{play(snd.coin,.3,1.8);if(++t>18)clearInterval(tick);},150);
cv.style.transform='rotate('+(360*6-i*45)+'deg)';btn.disabled=true;
setTimeout(()=>{spinning=false;if(!cv.isConnected)return;play(snd.fever,1,1.2);confetti(W/2,H/2,i===7?160:70);coinFly(W/2,H/2,14);$('subTitle').textContent='🎉 +'+got;label();},3300);
};
}
function openUpgrade(){
const b=openSub('⚒️ 강화 · 🪙 '+coins,openMenu),list=el('div','list',undefined,b);
for(const [k,i,n,desc,max,base] of UPS){
const lv=upg(k),price=base*(lv+1),full=lv>=max;
const e=el('button','item'+(full?' got':coins>=price?' glow':' dim'),'<b>'+i+'</b><span style="flex:1">'+n+' <em>'+'●'.repeat(lv)+'○'.repeat(max-lv)+'</em><br>'+desc+'</span><span>'+(full?'MAX':'🪙 '+price)+'</span>',list);
e.onclick=()=>{
if(full)return;
if(coins<price){toast('🪙 '+(price-coins)+' 부족해요');return;}
coins-=price;save.up[k]=lv+1;persist();play(snd.chime,1,1+lv*.12);confetti(W/2,H/2,36);vib(30);const top=$('sub').scrollTop;openUpgrade();$('sub').scrollTop=top;
};
}
}
const GUIDE=[['💣','폭탄','주변을 한꺼번에 터뜨려요'],['🛡️','강화 유리','두 번 맞혀야 깨져요'],['❄️','얼음','붙은 얼음이 함께 깨져요'],['🧨','화약','가로 한 줄을 날려요'],['⚡','번개','가까운 블록에 번개가 튀어요'],['🌈','프리즘','세로 기둥을 지워요'],['➕','보너스','염소가 한 마리 늘어요'],['🕳️','소용돌이','주변을 빨아들여요'],['⬛','흑요석','운석·관통·피버로만 깨져요'],['💎','보석','코인 +10'],['💰','황금','코인 대박'],['👹','수호 수정','보스. 여러 번 맞히세요']];
function openGuide(){
const b=openSub('📖 도감',openMenu);
el('h2','','🔮 월드 수정 '+crystals()+' / 10',b);el('div','','보스를 잡으면 모아요 · 하나당 코인 +5%',b);
const gems=el('div','tabs',undefined,b);
WORLDS.forEach((q,i)=>el('div','crystal'+(save.cry[i]?' got':''),q[1],gems));
el('h2','','🧱 블록',b);
const list=el('div','list',undefined,b);
for(const [i,n,d] of GUIDE)el('div','item','<b>'+i+'</b><span>'+n+'<br>'+d+'</span>',list);
}
const PERKS=[['🎱','염소 +3',()=>{balls+=3;}],['💥','폭발 범위 +25%',()=>{perk.blast++;}],['💪','파워 +30%',()=>{perk.power++;}],['🪙','코인 2배',()=>{perk.coin*=2;}],['🔥','즉시 피버',()=>{feverReady=true;gauge=1;}],['🔁','특별한 염소 재충전',()=>{used=0;syncBallBar();}],['💰','지금 코인 +150',()=>{gain(150);}]];
function offerPerks(){
const pick=[];while(pick.length<3){const k=Math.random()*PERKS.length|0;if(!pick.includes(k))pick.push(k);}
openModal('✨ '+round+'층 돌파! 하나 고르세요',b=>{
const g=el('div','cards',undefined,b);
pick.forEach((k,n)=>{const e=el('button','','<b>'+PERKS[k][0]+'</b><span>'+PERKS[k][1]+'</span>',g);e.style.animationDelay=n*.1+'s';e.onclick=()=>{PERKS[k][2]();play(snd.chime,1,1.4);closeModal();hudBalls=-1;};});
});
}
function showChest(on,first){
const e=$('chest');
pendingChest=on?(first?150:Math.random()<.03?600:Math.random()<.14?220:40+(Math.random()*70|0)):0;
e.classList.toggle('hidden',!on);e.classList.remove('open');e.innerHTML='<b>🎁</b><span>눌러서 열기</span>';
}
function claimChest(){
if(!pendingChest)return;
const v=gain(pendingChest),big=pendingChest>=220;pendingChest=0;persist();
const e=$('chest');e.classList.add('open');e.innerHTML='<b>'+(big?'💰':'🪙')+'</b><span>'+(big?'대박! ':'')+'+'+v+'</span>';
play(snd.coin,1,1);if(big)play(snd.fever,1,1.3);
const r=e.getBoundingClientRect(),s=stageEl.getBoundingClientRect(),x=r.left-s.left+r.width/2,y=r.top-s.top;
confetti(x,y,big?150:60);coinFly(x,y,big?30:14);vib(big?80:30);
}
function exportSave(){
if(!save){toast('저장 칸을 먼저 고르세요');return;}
persist();
openModal('💾 세이브 코드',b=>{
const t=el('textarea','',undefined,b);t.value=btoa(JSON.stringify(save));t.rows=4;
const row=el('div','row',undefined,b);
el('button','','복사',row).onclick=()=>{t.select();navigator.clipboard?.writeText(t.value).then(()=>toast('복사했어요'),()=>toast('직접 복사해 주세요'));};
el('button','','이 코드 불러오기',row).onclick=()=>{
let d=null;
try{d=JSON.parse(atob(t.value.trim()));}catch(e){d=null;}
if(!d||!Array.isArray(d.best)){toast('코드가 올바르지 않아요');return;}
store.set('gb_slot'+slot,d);loadSlot(slot,d);closeModal();closeSettings();goTitle();toast('불러왔어요');
};
el('button','main','닫기',row).onclick=closeModal;
});
}
