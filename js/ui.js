'use strict';
const COSMETIC={
skin:[['흰 털',[1,1,1],0],['루비',[1.6,.2,.3],60],['에메랄드',[.2,1.5,.6],60],['황금',[1.6,1.1,.2],150],['자수정',[1.1,.3,1.6],100],['벚꽃',[1.6,.7,1],100],['민트',[.4,1.6,1.4],80],['용암',[1.8,.5,0],200],['달빛',[1.3,1.3,1.6],250],['흑요',[.5,0,.9],300]].map(([n,c,p])=>({n,c,p})),
trail:[['무지개',.5,.6,0],['불꽃',.0,.13,80],['바다',.5,.14,80],['숲',.25,.12,80],['노을',.88,.18,120],['은하',.66,.25,160],['황금',.12,.03,200],['눈꽃',.55,.02,240]].map(([n,h,w,p])=>({n,h,w,p,c:[h,w]})),
sling:[['기본',0xa8703c,0],['장미',0xa83a6a,50],['청록',0x1f8f8a,50],['황금',0xb08a20,150],['숲',0x2f7a3a,50],['노을',0xb0562a,80],['은빛',0x8a92b0,120],['심야',0x1c1f5c,200]].map(([n,hx,p])=>({n,hx,p}))};
function applyCosmetic(){
const t=COSMETIC.trail[save?.trail??0];
for(let i=0;i<TR*NSHOT;i++){const q=(i%TR)/TR;trail.setColorAt(i,tmpC.setHSL((t.h+q*t.w)%1,1,.6*(1-q)));}
trail.instanceColor.needsUpdate=true;
postMat.color.setHex(COSMETIC.sling[save?.sling??0].hx);
}

function syncBallBar(){
const bar=$('ballBar').children;
for(let k=0;k<bar.length;k++){bar[k].classList.toggle('on',k===sel);bar[k].classList.toggle('used',!!(used>>k&1));bar[k].classList.toggle('hidden',!unlocked(k));}
$('ballBar').classList.toggle('hidden',!unlocked(1));
}
function selectBall(k){if(!unlocked(k)||used>>k&1||auto)return;sel=k;syncBallBar();toast(BALLS[k].i+' '+BALLS[k].n);}
BALLS.forEach((b,k)=>{const e=document.createElement('button');e.textContent=b.i;e.setAttribute('aria-label',b.n);e.onclick=()=>selectBall(k);$('ballBar').appendChild(e);});

function startStage(n){
claimChest();perk.power=perk.blast=0;perk.coin=1;announced=0;
firstPct=-1;level=n;round=0;buildStage(level);
balls=ballsFor(n);
GOAL=game==='camp'?.6+Math.floor(n/10)*.025:.6;
const marks=document.querySelectorAll('.bar b');marks[0].style.left=GOAL*100+'%';marks[1].style.left=Math.max(.8,GOAL+.08)*100+'%';marks[2].style.left='97%';gauge=0;feverReady=false;combo=0;maxCombo=0;shotsUsed=0;settle=0;paused=false;slowT=hitT=0;used=0;sel=0;gems=0;timeLeft=60;
if(!auto)score=0;
aimDefault();syncBallBar();hudLv=-1;hudBalls=-1;$('pop').classList.remove('go');
$('result').classList.add('hidden');$('skip').classList.add('hidden');showUI();
$('hint').classList.toggle('hidden',!(mode==='play'&&!studio&&game==='camp'&&n===0));
$('mission').textContent=game==='camp'?(bossMax>0?'👹 수호 수정을 맞히세요':(save?.mis[n]?'✅ ':'')+missionText()):'';
}
function play_(g,n){game=g;setMode('play');startStage(n);}
const SCREENS=[...document.querySelectorAll('.screen')],pages={};
let fitQueued=false;
function fit(sc){
const box=sc.querySelector('.box');if(!box||sc.classList.contains('hidden'))return;
box.style.zoom='';box.querySelector(':scope>.pager, :scope>div>.pager')?.remove();
const cs=getComputedStyle(sc),avail=sc.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom);
const lists=[...box.querySelectorAll('.list')];
for(const l of lists){l.style.display='';for(const e of l.children)e.style.display='';if(l.previousElementSibling?.tagName==='H2')l.previousElementSibling.style.display='';}
const zoomOf=()=>parseFloat(box.style.zoom)||1,over=()=>box.offsetHeight*zoomOf()>avail+1;
if(lists.length&&avail<560&&over())box.style.zoom=.74;
if(lists.length&&over()){
const key=sc.id+lists.length+[...($('subTitle').textContent)].slice(0,2).join('');
const bar=document.createElement('div');bar.className='pager';
const prev=document.createElement('button'),label=document.createElement('span'),next=document.createElement('button');
prev.textContent='〈';next.textContent='〉';label.textContent='1 / 1';bar.append(prev,label,next);
lists[lists.length-1].after(bar);
let list=[];
const show=(l,from,to)=>{for(const q of lists){const on=q===l;q.style.display=on?'':'none';if(q.previousElementSibling?.tagName==='H2')q.previousElementSibling.style.display=on?'':'none';}
for(let i=0;i<l.children.length;i++)l.children[i].style.display=i>=from&&i<to?'':'none';};
for(const l of lists){
const cols=getComputedStyle(l).gridTemplateColumns.split(' ').length;
let per=l.children.length;show(l,0,per);
while(over()&&per>cols){per=Math.max(cols,(Math.ceil(per/cols)-1)*cols);show(l,0,per);}
for(let i=0;i<l.children.length;i+=per)list.push([l,i,i+per]);
}
const go=n=>{const i=Math.max(0,Math.min(list.length-1,n));pages[key]=i;show(...list[i]);label.textContent=(i+1)+' / '+list.length;prev.disabled=!i;next.disabled=i===list.length-1;};
prev.onclick=()=>go(pages[key]-1);next.onclick=()=>go(pages[key]+1);
go(pages[key]??0);
if(list.length<2)bar.remove();
}
for(let k=0;k<4&&over();k++)box.style.zoom=Math.max(.35,Math.min(zoomOf()*.97,avail/box.offsetHeight*.995));
}
const fitObs=new MutationObserver(()=>queueFit());
const watch=()=>{for(const sc of SCREENS)fitObs.observe(sc,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});};
function queueFit(){if(fitQueued)return;fitQueued=true;queueMicrotask(()=>{fitQueued=false;fitObs.disconnect();for(const sc of SCREENS)fit(sc);watch();});}
watch();
addEventListener('resize',()=>setTimeout(queueFit,60));
addEventListener('load',queueFit);
document.addEventListener('load',queueFit,true);
function setMode(m){
mode=m;
if(m!=='title'){hookT=0;$('hook').style.opacity=0;}
stageEl.classList.toggle('home',m==='title');
$('title').classList.toggle('hidden',m!=='title');
$('slots').classList.toggle('hidden',m!=='slots');
$('sub').classList.toggle('hidden',m!=='sub');
if(m!=='play'){$('result').classList.add('hidden');$('skip').classList.add('hidden');$('hint').classList.add('hidden');}
showUI();fitCamera();
}
function showUI(){
const playing=mode==='play'&&!studio&&$('result').classList.contains('hidden');
$('hud').classList.toggle('hidden',!playing);
$('pad').classList.toggle('hidden',!(playing&&TOUCH));
if(studio){$('hint').classList.add('hidden');$('skip').classList.add('hidden');}
}
function goTitle(){claimChest();duelOn=false;if(duel)showHook(3.2,duelText());auto=false;reel=false;game='demo';startStage(0);setMode('title');}
function goHome(){claimChest();duelOn=false;if(studio||!save){goTitle();return;}persist();auto=false;game='demo';startStage(save.level);openMenu();}
let subBackFn=null;
function openSub(title,back){$('subTitle').textContent=title;const b=$('subBody');b.textContent='';subBackFn=back;setMode('sub');$('sub').scrollTop=0;return b;}
function el(tag,cls,html,parent){const e=document.createElement(tag);if(cls)e.className=cls;if(html!==undefined)e.innerHTML=html;parent.appendChild(e);return e;}
function openMenu(){
const b=openSub('🪙 '+coins+' · ⭐ '+stats.stars,openSlots),m=el('div','menu',undefined,b);
const add=(i,n,sm,fn)=>{el('button','','<b>'+i+'</b><span>'+n+'</span><small>'+sm+'</small>',m).onclick=fn;};
add('🗺️','모험',stats.clears?Math.min(100,Object.keys(save.best).filter(k=>save.best[k]).length)+' / 100':'100 스테이지',()=>openMap(Math.floor(save.level/10)));
add('∞','끝없는 탑','최고 '+(save.endless??0)+'층',()=>play_('endless',0));
add('⏱','타임 어택','최고 '+stats.timeBest.toLocaleString(),()=>play_('time',0));
add('📅','오늘의 도전',save.daily===daySeed()?'✅ 완료':'+80 🪙',()=>play_('daily',0));
add('⚒️','강화',UPS.some(u=>upg(u[0])<u[4]&&coins>=u[5]*(upg(u[0])+1))?'지금 가능!':'영구 성장',openUpgrade);
add('📜','임무',questReady()?'보상 받기!':'오늘의 3개',openQuests);
add('🎡','룰렛',spinsLeft()?'무료 '+spinsLeft()+'회':'3승마다 +1',openWheel);
add('📖','도감','수정 '+crystals()+'/10',openGuide);
add('🛍️','상점','털 색·잔상·새총',openShop);
add('🏆','업적',Object.keys(save.ach).length+' / '+ACH.length,openAch);
const badge=(k,n)=>{if(n){m.children[k].classList.add('badge');m.children[k].dataset.n=n;}};
badge(5,questReady());badge(6,spinsLeft());
const lv=plv(),lo=400*(lv-1)*(lv-1),hi=400*lv*lv,head=document.createElement('div');
head.style.width='100%';head.innerHTML='<b>Lv.'+lv+' '+rankName()+'</b><span class="meter"><i style="width:'+((save.xp??0)-lo)/(hi-lo)*100+'%"></i></span>';
b.insertBefore(head,m);persist();dailyCheck();
}
function openMap(w){
worldTab=w;
const b=openSub(WORLDS[w][1]+' '+WORLDS[w][0],openMenu),tabs=el('div','tabs',undefined,b);
WORLDS.forEach((q,i)=>{const t=el('button',i===w?'on':'',q[1],tabs);t.onclick=()=>openMap(i);t.setAttribute('aria-label',q[0]);if(i*10>save.level)t.style.opacity=.4;});
const g=el('div','lv',undefined,b);
for(let k=0;k<10;k++){
const n=w*10+k,st=save.best[n]??0,e=el('button','',(k===9?'👹':k+1)+'<small>'+'★'.repeat(st)+'☆'.repeat(3-st)+'</small>',g);
e.disabled=n>save.level;e.onclick=()=>play_('camp',n);
}
}
function openShop(){
const b=openSub('🛍️ 🪙 '+coins,openMenu);
for(const[kind,label]of[['skin','🐐 털 색'],['trail','✨ 잔상'],['sling','🏹 새총']]){
el('h2','',label,b);
const list=el('div','list',undefined,b);
COSMETIC[kind].forEach((it,i)=>{
const own=i===0||save.owned[kind+i],on=(save[kind]??0)===i;
const color=kind==='skin'?'rgb('+it.c.map(v=>Math.min(255,v*170)|0).join(',')+')':kind==='trail'?'hsl('+it.h*360+',90%,60%)':'#'+it.hx.toString(16).padStart(6,'0');
const e=el('button','item'+(on?' got':''),'<span class="swatch" style="background:'+color+'"></span><span>'+it.n+'<br>'+(on?'✅ 사용 중':own?'보유':'🪙 '+it.p)+'</span>',list);
e.onclick=()=>{
if(!own){if(coins<it.p){toast('🪙 '+(it.p-coins)+' 부족해요');return;}coins-=it.p;save.owned[kind+i]=1;play(snd.fever,.8,1.5);}
save[kind]=i;applyCosmetic();persist();const top=$('sub').scrollTop;openShop();$('sub').scrollTop=top;
};
});
}
el('h2','','🔓 특별한 염소',b);
const list=el('div','list',undefined,b);
BALLS.slice(1).forEach((q,i)=>el('div','item'+(unlocked(i+1)?' got':' dim'),'<b>'+q.i+'</b><span>'+q.n+'<br>'+(unlocked(i+1)?'열림':'⭐ '+q.need)+'</span>',list));
}
function openAch(){
const b=openSub('🏆 '+Object.keys(save.ach).length+' / '+ACH.length,openMenu),list=el('div','list',undefined,b);
for(const a of ACH)el('div','item'+(save.ach[a.id]?' got':' dim'),'<b>'+a.i+'</b><span>'+a.n+' '+a.v.toLocaleString()+'<br>'+Math.min(a.v,stats[a.k]).toLocaleString()+' / '+a.v.toLocaleString()+'</span>',list);
}
function loadSlot(i,d){
slot=i;save=d??{level:0,best:[],score:0};
save.best=save.best??[];save.up=save.up??{};save.cry=save.cry??{};save.mis=save.mis??{};save.ach=save.ach??{};save.owned=save.owned??{};
for(const k in stats)stats[k]=save.stats?.[k]??0;
if(!stats.wins)stats.wins=stats.clears;
if(!save.stats){stats.stars=save.best.reduce((a,v)=>a+(v??0),0);stats.clears=save.best.filter(v=>v).length;}
save.level=Math.min(99,save.level??0);coins=save.coins??0;
applyCosmetic();persist();
}
function openSlots(){
const list=$('slotList');list.textContent='';
for(let i=0;i<3;i++){
const d=store.get('gb_slot'+i),row=document.createElement('div');row.className='slot';
const b=document.createElement('button');b.className='pick';
const stars=d?(d.best??[]).reduce((a,v)=>a+(v??0),0):0;
b.innerHTML='<span>'+['💎','🔮','👑'][i]+' '+(i+1)+'번</span><span>'+(d?'🏰 '+((d.level??0)+1)+' · ★ '+stars:'새로 시작 ＋')+'</span>';
b.onclick=()=>{initAudio();loadSlot(i,d);if(duel){duelOn=true;play_('camp',duel.level);showHook(2.6,'목표 '+duel.pct+'% 넘기기');}else if(!d){play_('camp',0);}else{game='demo';startStage(save.level);openMenu();}};
row.appendChild(b);
if(d){
const x=document.createElement('button');x.textContent='🗑';x.setAttribute('aria-label','삭제');
let armed=false;
x.onclick=()=>{if(!armed){armed=true;x.textContent='삭제?';return;}store.del('gb_slot'+i);openSlots();};
row.appendChild(x);
}
list.appendChild(row);
}
setMode('slots');
}
function openSettings(){paused=true;syncTogs();$('settings').classList.remove('hidden');}
function closeSettings(){paused=false;$('settings').classList.add('hidden');}
function syncTogs(){for(const b of document.querySelectorAll('.tog'))b.classList.toggle('on',opt[b.dataset.k]);}
for(const b of document.querySelectorAll('.tog'))b.onclick=()=>{const k=b.dataset.k;opt[k]=!opt[k];store.set('gb_opt',opt);syncTogs();if(master)master.gain.value=opt.snd?.8:0;if(bgmGain)bgmGain.gain.value=opt.mus?.55:0;};
function retry(){if(mode==='play'){persist();startStage(level);}}

$('bStart').onclick=()=>{initAudio();openSlots();};
$('bBack').onclick=()=>setMode('title');
$('subBack').onclick=()=>subBackFn();
$('bSet').onclick=$('bSet2').onclick=openSettings;
$('bClose').onclick=closeSettings;
$('bCode').onclick=()=>exportSave();
$('chest').onclick=()=>claimChest();
$('bHome').onclick=$('bMenu').onclick=goHome;
$('bRetry').onclick=$('bAgain').onclick=retry;
$('bNext').onclick=()=>startStage(level+1);
$('skip').onclick=()=>finish();
$('bShare').onclick=()=>{
$('card').toBlob(async blob=>{
if(!blob)return;
const me=Math.floor(destroyed/TOTAL()*100),link=location.origin+location.pathname+(game==='camp'&&me>0?'?s='+(level+1)+'&p='+Math.min(100,me):'');
const text='우리 집 염소는 이만큼 부쉈습니다. '+link;
const file=new File([blob],'glassbreak.png',{type:'image/png'});
if(navigator.canShare?.({files:[file]})){
try{await navigator.share({files:[file],text});return;}catch(e){if(e.name==='AbortError')return;}
}
download(URL.createObjectURL(blob),'glassbreak.png');
try{await navigator.clipboard.writeText(text);toast('🔗 도전 링크를 복사했어요');}catch(e){toast('카드를 저장했어요');}
});
};
function download(url,name){const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();}
