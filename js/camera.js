'use strict';
let shooting=false,tier=0,accI=0,slowT=0,hitT=0,shakeA=0,punch=0,flashA=0,chromaA=0,boomA=0,trailK=0,trailLive=false,glare=0;
const TIERS=[{pr:2,levels:3,msaa:4,fx:1},{pr:1.5,levels:3,msaa:2,fx:.7},{pr:1.15,levels:2,msaa:0,fx:.5},{pr:.85,levels:0,msaa:0,fx:.35}];
let W=1,H=1,shiftX=0,shiftY=0,camD=40;
const tgt=new THREE.Vector3(),camDir=new THREE.Vector3();
let camYaw=0,baseYaw=0,studio=false,ratio='full';

function resize(){
if(shooting)return;
const vw=rootEl.clientWidth,vh=rootEl.clientHeight;
let cw=vw,ch=vh;
const ar=studio&&ratio!=='full'?(ratio==='1'?1:9/16):0;
if(ar){if(vw/vh>ar){ch=vh;cw=vh*ar;}else{cw=vw;ch=vw/ar;}}
stageEl.style.width=cw+'px';stageEl.style.height=ch+'px';
W=cw;H=ch;
const T=TIERS[tier];
let pr=Math.min(devicePixelRatio||1,T.pr);
let dw=Math.round(cw*pr),dh=Math.round(ch*pr);
if(ar){dw=1080;dh=ratio==='1'?1080:1920;}
setBuffers(dw,dh);
stageEl.classList.toggle('land',cw>ch);
fxc.width=Math.round(cw*DPR);fxc.height=Math.round(ch*DPR);g2.setTransform(DPR,0,0,DPR,0,0);fxDirty=true;
camera.aspect=cw/ch;
fitCamera();
}
function setBuffers(dw,dh){
const T=TIERS[tier];
renderer.setPixelRatio(1);renderer.setSize(dw,dh,false);wxMat.uniforms.uPx.value=dh/900;
if(sceneRT.samples!==T.msaa){sceneRT.samples=T.msaa;sceneRT.dispose();}
sceneRT.setSize(dw,dh);accum[0].setSize(dw,dh);accum[1].setSize(dw,dh);
for(let i=0;i<3;i++){const w=Math.max(2,dw>>(i+1)),h=Math.max(2,dh>>(i+1));blurA[i].setSize(w,h);blurB[i].setSize(w,h);}
}
const fitPts=[];
for(let i=0;i<12;i++)fitPts.push(new THREE.Vector3());
function fitCamera(){
const land=W>H;
camera.fov=land?42:54;camera.zoom=1;camera.updateProjectionMatrix();
let top=8,bot=8,side=6;
if(studio){top=H*.08;bot=H*.08;side=W*.03;}
else if(mode==='play'){const extra=unlocked(1)?1:0;top=land?Math.min(72+extra*32,H*.33):Math.min(168+extra*42,H*.28);bot=TOUCH?(land?12:Math.min(150,H*.19)):16;if(land){side=TOUCH?Math.min(150,W*.17):60;}}
else{top=H*.25;bot=H*(land?.2:.3);}
const x0=-1+2*side/W,x1=1-2*side/W,y0=-1+2*bot/H,y1=1-2*top/H;
let n=0;
for(const x of[-bounds.x,bounds.x])for(const y of[0,bounds.y])for(const z of[-3,3])fitPts[n++].set(x,y,z);
for(const x of[-2,2])for(const y of[land?1.4:.2,3.2])fitPts[n++].set(x,y,SZ);
tgt.set(0,bounds.y*.4,4);
camDir.set(Math.sin(baseYaw),land?.25:.46,Math.cos(baseYaw)).normalize();
let lo=12,hi=220,mnx=0,mxx=0,mny=0,mxy=0;
for(let it=0;it<22;it++){
const d=it===21?hi:(lo+hi)/2;
camera.position.copy(camDir).multiplyScalar(d).add(tgt);camera.lookAt(tgt);camera.updateMatrixWorld();
mnx=mny=1e9;mxx=mxy=-1e9;let ok=true;
for(let i=0;i<12;i++){v1.copy(fitPts[i]).applyMatrix4(camera.matrixWorldInverse);if(v1.z>-1){ok=false;break;}v1.applyMatrix4(camera.projectionMatrix);mnx=Math.min(mnx,v1.x);mxx=Math.max(mxx,v1.x);mny=Math.min(mny,v1.y);mxy=Math.max(mxy,v1.y);}
if(ok&&mxx-mnx<=x1-x0&&mxy-mny<=y1-y0)hi=d;else lo=d;
}
camD=hi;
shiftX=(x0+x1)/2-(mnx+mxx)/2;shiftY=(y0+y1)/2-(mny+mxy)/2;
}
function placeCamera(dt){
const slow=slowT>0;
camYaw+=((slow?.3*(pool[0].x>0?-1:1):0)-camYaw)*Math.min(1,dt*3.5);
const yaw=baseYaw+camYaw,y=W>H?.25:.46;
camDir.set(Math.sin(yaw),y,Math.cos(yaw)).normalize();
camera.position.copy(camDir).multiplyScalar(camD).add(tgt);camera.lookAt(tgt);
if(shakeA>.001&&opt.shake){camera.position.x+=(Math.random()-.5)*shakeA*.35;camera.position.y+=(Math.random()-.5)*shakeA*.35;}
const z=1+punch+(slow?.1:0);
camera.zoom+=(z-camera.zoom)*Math.min(1,dt*9);
camera.updateProjectionMatrix();
camera.projectionMatrix.elements[8]-=shiftX*camera.zoom;camera.projectionMatrix.elements[9]-=shiftY*camera.zoom;
camera.updateMatrixWorld();
}
