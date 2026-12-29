'use strict';
const hex=(h,l)=>tmpC.setHSL(((h%1)+1)%1,.85,l);
let curHue=.55;
function cellOf(x,y,z){return(x+9)+GX*(y+GY*(z+3));}
function B(x,y,z,core){
if(x<-9||x>9||y<0||y>=GY||z<-3||z>3||nBlocks>=NB)return;
const c=cellOf(x,y,z);
if(grid[c]>=0){if(core)btype[grid[c]]=BOMB;return;}
const i=nBlocks++;
grid[c]=i;bcell[i]=c;bx[i]=x;by[i]=y+.5;bz[i]=z;bstate[i]=1;btype[i]=core?BOMB:0;bhp[i]=1;
hex(curHue+y*.028+x*.012,.6);bcr[i]=tmpC.r;bcg[i]=tmpC.g;bcb[i]=tmpC.b;
}
function tower(cx,cz,h,hw){for(let y=0;y<h;y++)for(let x=-hw;x<=hw;x++)for(let z=-hw;z<=hw;z++)if(Math.abs(x)===hw||Math.abs(z)===hw||y%4===3)B(cx+x,y,cz+z);}
function spire(cx,cz,y,hw){for(let k=hw;k>=0;k--){for(let x=-k;x<=k;x++)for(let z=-k;z<=k;z++)B(cx+x,y,cz+z);y++;}B(cx,y,cz);B(cx,y+1,cz,true);}
function wall(x0,x1,h,z){for(let x=x0;x<=x1;x++){for(let y=0;y<h;y++)B(x,y,z);if((x-x0)%2===0)B(x,h,z);}}
function beam(x0,x1,y,z){for(let x=x0;x<=x1;x++)B(x,y,z);}
function core(x,y,z){B(x,y,z,true);}
const STAGES=[
['새벽 성문',()=>{tower(-4,0,8,1);tower(4,0,8,1);spire(-4,0,8,1);spire(4,0,8,1);wall(-2,2,6,1);wall(-2,2,6,0);beam(-3,3,7,0);core(0,4,1);core(0,0,1);core(0,7,1);core(-4,3,1);core(4,3,1);}],
['쌍둥이 첨탑',()=>{tower(-3,0,12,1);tower(3,0,12,1);spire(-3,0,12,2);spire(3,0,12,2);beam(-1,1,7,0);beam(-1,1,8,0);core(0,8,1);core(-3,5,1);core(3,5,1);}],
['무지개 아치',()=>{for(let x=-7;x<=7;x++){const h=Math.round(Math.sqrt(Math.max(0,56-x*x))*1.5);for(let y=Math.max(0,h-3);y<=h;y++){B(x,y,0);B(x,y,1);}if(Math.abs(x)>5)for(let y=0;y<h;y++){B(x,y,0);B(x,y,1);}}tower(0,0,5,1);spire(0,0,5,1);core(0,11,1);core(-6,3,1);core(6,3,1);}],
['수정 계단',()=>{for(let s=0;s<6;s++){const x=-8+s*3;for(let dx=0;dx<3;dx++)for(let y=0;y<3+s*2;y++){B(x+dx,y,0);if(dx!==1||y%3===2)B(x+dx,y,-1);}core(x+1,1+s,1);core(x+1,2+s*2,0);}}],
['왕관 요새',()=>{for(const x of[-6,6]){tower(x,0,9,1);spire(x,0,9,1);}tower(0,-1,11,2);spire(0,-1,11,2);wall(-4,-3,5,1);wall(3,4,5,1);core(0,4,1);core(-6,4,1);core(6,4,1);}],
['유리 등대',()=>{tower(0,0,13,2);tower(0,0,17,1);spire(0,0,17,2);wall(-7,-3,3,0);wall(3,7,3,0);core(0,2,2);core(0,9,2);core(-5,0,1);core(5,0,1);}],
['거울 다리',()=>{for(const x of[-8,-3,2,7]){for(let y=0;y<7;y++){B(x,y,0);B(x+1,y,0);B(x,y,1);B(x+1,y,1);}spire(x,0,9,1);core(x,3,2);core(x+1,7,1);}for(let x=-8;x<=8;x++){B(x,7,0);B(x,7,1);B(x,8,0);B(x,8,1);}}],
['오로라 궁',()=>{for(const x of[-7,-3,3,7]){const h=Math.abs(x)===3?11:8;tower(x,0,h,1);spire(x,0,h,1);core(x,3,1);}for(let x=-1;x<=1;x++)for(let y=0;y<6;y++){B(x,y,-1);B(x,y,0);}beam(-1,1,10,0);for(let y=6;y<10;y++)B(0,y,0);core(0,10,0);core(0,2,1);beam(-7,7,5,0);core(-5,5,1);core(5,5,1);core(-5,2,0);core(5,2,0);core(-2,3,0);core(2,3,0);core(-7,8,1);core(7,8,1);}]
];
let seed=1;
function rnd(){seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^(seed>>>15),1|seed);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;}
function ri(a,b){return a+Math.floor(rnd()*(b-a+1));}
function slab(x0,x1,y,z0,z1){for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++)B(x,y,z);}
function col(x,z,h){for(let y=0;y<h;y++)B(x,y,z);}
function art(rows){const H=rows.length;for(let r=0;r<H;r++)for(let k=0;k<rows[r].length;k++){const ch=rows[r][k];if(ch==='.')continue;const x=k-(rows[r].length>>1),y=H-1-r;B(x,y,0,ch==='*');if(ch!=='*')B(x,y,-1);}}
STAGES.push(
['대피라미드',()=>{for(let y=0;y<9;y++){const w=8-y,d=Math.min(3,w);for(let x=-w;x<=w;x++)for(let z=-d;z<=d;z++)if(Math.abs(x)===w||Math.abs(z)===d||y%3===0)B(x,y,z);}core(0,1,0);core(0,9,0);core(0,4,0);}],
['구층 탑',()=>{let y=0;for(let k=0;k<4;k++){const w=k<2?2:1,h=ri(3,4);for(let j=0;j<h;j++,y++)for(let x=-w;x<=w;x++)for(let z=-w;z<=w;z++)if(Math.abs(x)===w||Math.abs(z)===w)B(x,y,z);slab(-w-1,w+1,y,-w,w);y++;core(0,y-1,0);}B(0,y,0,true);for(const x of[-6,6]){tower(x,0,5,1);core(x,5,0);slab(x-1,x+1,4,-1,1);}}],
['원형 경기장',()=>{for(let i=0;i<9;i++){const x=-8+i*2,z=Math.round(2-4*Math.abs(i-4)/4);col(x,z,6);col(x,-2,8);core(x,7,-2);}for(const y of[4,8]){beam(-8,8,y-1,-2);}for(let i=0;i<9;i++){const x=-8+i*2,z=Math.round(2-4*Math.abs(i-4)/4);B(x,6,z);}core(0,1,0);core(-4,1,0);core(4,1,0);}],
['수정 숲',()=>{for(let x=-8;x<=8;x+=ri(2,3)){const h=ri(5,13),z=ri(-1,1);col(x,z,h);col(x+1,z,h-ri(1,3));slab(x-1,x+2,h,z-1,z+1);if(rnd()<.7)core(x,h+1,z);slab(x,x+1,ri(1,h-2),z,z);}}],
['유리 돔',()=>{for(let x=-8;x<=8;x++)for(let y=0;y<=11;y++){const d=Math.hypot(x,y*1.35);if(d<=9&&d>7){B(x,y,0);B(x,y,-1);B(x,y,-2);}}tower(0,0,4,1);core(0,4,1);core(-4,0,1);core(4,0,1);core(0,7,0);}],
['거대 고리',()=>{slab(-5,5,0,-1,1);slab(-3,3,1,-1,1);for(let x=-7;x<=7;x++)for(let y=2;y<=16;y++){const d=Math.hypot(x,y-8.5);if(d<=7.3&&d>4.8){B(x,y,0);B(x,y,1);}}col(0,0,9);col(-1,0,5);col(1,0,5);core(0,9,0);core(-6,9,1);core(6,9,1);core(0,15,1);}],
['쌍봉 산맥',()=>{const a=ri(7,11),b=ri(7,11);for(let x=-9;x<=9;x++){const h=Math.max(2,Math.round(Math.max(a-Math.abs(x+4)*1.7,b-Math.abs(x-4)*1.7)));for(let y=0;y<h;y++){B(x,y,0);if(y<h-2)B(x,y,-1);if(y<h-4)B(x,y,1);}if(x%3===0)core(x,h-1,1);}}],
['격자 요새',()=>{const h=ri(10,13);for(let x=-6;x<=6;x++)for(let y=0;y<h;y++)for(let z=-1;z<=1;z++){const a=x%3===0,b=y%3===0,c=z!==0;if((a&&c)||(a&&b)||(b&&c))B(x,y,z);}core(-3,3,0);core(3,6,0);core(0,9,0);core(0,0,0);}],
['유리 심장',()=>art(['..###...###..','.#####.#####.','######*######','#############','###*#####*###','.###########.','..#########..','...###*###...','....#####....','.....###.....','....#####....','..#########..'])],
['큰 별',()=>art(['.......*.......','......###......','.....#####.....','###############','.######*######.','...#########...','....##*#*##....','...###...###...','..###.....###..','..##.......##..','.###########.##','###############'])],
['황금 왕관',()=>art(['*.....*.....*','#.....#.....#','##...###...##','###.#####.###','###.##*##.###','#############','##*###*###*##','#############','.###########.','..#########..'])],
['반짝 나무',()=>art(['......*......','.....###.....','....##*##....','...#######...','....#####....','..##*###*##..','.###########.','...#######...','.####*#*####.','#############','.....###.....','.....###.....','...#######...'])],
['로켓 발사대',()=>art(['.....*.....','....###....','...#####...','...##*##...','...#####...','...#####...','...##*##...','..#######..','.###.#.###.','###..#..###','##..###..##','###########'])],
['하늘 고래',()=>art(['........*.........','......#.#.#.......','....#########....#','..#############.##','.##*############*#','###############.##','######*####*##....','.############.....','...########.......','.....###..........','.....###..........','...#######........'])],
['요정 버섯',()=>art(['....#####....','..###*#*###..','.###########.','###*#####*###','#############','...#######...','....##*##....','....#####....','....#####....','...##*#*##...','..#########..'])],
['왕보석',()=>art(['...#########...','..###########..','.##*###*###*##.','###############','.#############.','..###########..','...####*####...','....#######....','.....#####.....','......###......','....#######....','..###########..'])],
['모래시계',()=>art(['###########','.#*#####*#.','..#######..','...##*##...','....###....','.....#.....','....###....','...#####...','..##*#*##..','.#########.','###########'])],
['눈꽃 수정',()=>art(['......*......','..#..###..#..','..##.###.##..','...#######...','.###########.','*####*#*####*','.###########.','...#######...','..##.###.##..','..#..###..#..','....#####....','..#########..'])],
['작은 마을',()=>art(['...*.........*...','..###.......###..','.#####..*..#####.','#######.#.#######','.##*##.###.##*##.','.#####.###.#####.','.#.#.#.#*#.#.#.#.','.#.#.#####.#.#.#.','#################'])],
['수정 성채',()=>art(['*...*...*...*...*','#...#...#...#...#','##.###.###.###.##','#################','###*###*#*###*###','#################','##..###...###..##','##*.##..*..##.*##','##..##.....##..##','#################'])]
);
const BOSS_ART=['.....#####.....','....##*#*##....','....#######....','.....#####.....','###..#####..###','##*########*###','###.##...##.###','.#..#.....#..#.','....#.....#....','....##...##....','...###...###...','..####...####..'];
const WORLDS=[['동네 뒷산','🌅',.52,[BOMB]],['약수터 절벽','💠',.62,[ARMOR]],['눈 덮인 고개','❄️',.5,[ICE]],['찜질방 언덕','🌋',.98,[TNT]],['천둥 바위','⚡',.7,[VOLT]],['별 보는 언덕','🌌',.58,[PRISM]],['모래 언덕','🏜️',.08,[PLUS]],['칼바람 봉우리','🎐',.38,[VOID]],['길 잃은 골짜기','🕳️',.8,[OBS]],['염소 출입 금지 성','👑',.12,[BOMB,ARMOR,ICE,TNT,VOLT,PRISM,PLUS,VOID,OBS]]];
let bossIdx=-1,bossHp=0,bossMax=0,gemTotal=0;
function sprinkle(t,n){for(let k=0,g=0;k<n&&g<n*30;g++){const i=Math.floor(rnd()*nBlocks);if(btype[i]!==0||(t===OBS&&by[i]<1.5))continue;btype[i]=t;bhp[i]=t===ARMOR?2:1;k++;}}
function buildStage(n){
grid.fill(-1);bstate.fill(0);nBlocks=0;destroyed=0;moving=0;dirty=false;fxN=0;bossIdx=-1;bossHp=bossMax=0;
shards.c=sparks.c=0;shards.mesh.count=sparks.mesh.count=0;clearShots();
const w=Math.floor(n/10)%10,k=n%10,boss=k===9&&game==='camp';
seed=game==='daily'?daySeed():game==='camp'||game==='demo'?n*977+31:(Versus.rand()*1e9)|0;
const W0=game==='camp'?w:ri(0,9);
curHue=(WORLDS[W0][2]+k*.022)%1;sky.material.uniforms.uHue.value=curHue+.15;Look.stage(curHue+.15,W0);
if(boss){
art(BOSS_ART);
for(const x of[-9,9]){col(x,0,5+(w>>1));core(x,5+(w>>1),0);}
const c=grid[cellOf(0,8,0)];
if(c>=0){bossIdx=c;btype[c]=BOSS;bossMax=bossHp=2+Math.ceil(w/3);bhp[c]=bossHp;}
}else{
const shape=game==='camp'||game==='demo'?(n*7)%STAGES.length:ri(0,STAGES.length-1);
STAGES[shape][1]();
}
checkSupport(true);
if(boss){bossIdx=-1;for(let i=0;i<nBlocks;i++)if(btype[i]===BOSS)bossIdx=i;if(bossIdx<0){bossIdx=nBlocks-1;btype[bossIdx]=BOSS;bhp[bossIdx]=bossMax;}}
if(!(game==='camp'&&n===0)){
const kinds=WORLDS[W0][3];
if(W0===9)for(const t of kinds)sprinkle(t,t===ARMOR||t===ICE||t===OBS?8:2);
else{
const t=kinds[0],cnt=[5,14+k,Math.round(nBlocks*.16),4+(k>>1),3+(k>>2),2+(k>>2),3,2+(k>>2),8+k][W0];
sprinkle(t,cnt);
if(t===ICE)for(let i=0;i<nBlocks;i++)if(btype[i]===0&&by[i]%3<1&&rnd()<.3)btype[i]=ICE;
if(W0>1){sprinkle(1+((W0+k)%2?0:W0>3?3:0),2);if(W0>4)sprinkle(ARMOR,5);}
}
}
sprinkle(GEM,3);
if(game!=='demo')sprinkle(GOLD,1+upg('gold'));
gemTotal=0;
let mx=6,my=6;
for(let i=0;i<nBlocks;i++){mx=Math.max(mx,Math.abs(bx[i])+1);my=Math.max(my,by[i]+1);if(btype[i]===GEM)gemTotal++;bcd[i]=0;}
bounds.x=mx;bounds.y=my;
for(let i=0;i<NB;i++){typeAttr.array[i]=btype[i];tmpC.setRGB(bcr[i],bcg[i],bcb[i]);blocks.setColorAt(i,tmpC);setBlock(i);}
blocks.count=nBlocks;
typeAttr.needsUpdate=true;blocks.instanceColor.needsUpdate=true;blocks.instanceMatrix.needsUpdate=true;
for(const q of rings)q.m.visible=false;
for(const q of pillars)q.m.visible=false;
setWeather(W0);fireT=0;startIntro();
fitCamera();
}
function setBlock(i){
if(!bstate[i]){dummy.scale.set(0,0,0);dummy.position.set(0,-5,0);dummy.rotation.set(0,0,0);}
else{dummy.scale.set(1,1,1);dummy.position.set(bx[i],by[i],bz[i]);dummy.rotation.set(brx[i],0,brz[i]);}
dummy.updateMatrix();blocks.setMatrixAt(i,dummy.matrix);
}
const nb=[1,-1,GX,-GX,GX*GY,-GX*GY];
