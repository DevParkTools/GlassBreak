'use strict';
const wxGeo=new THREE.BufferGeometry();
{const p=new Float32Array(320*3);for(let i=0;i<320*3;i++)p[i]=Math.random();wxGeo.setAttribute('position',new THREE.BufferAttribute(p,3));}
const wxMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uTime,uCol:{value:new THREE.Color()},uV:{value:1},uS:{value:1},uPx:{value:20}},
vertexShader:`uniform float uTime,uV,uS,uPx;varying float vA;void main(){vec3 p=position;float y=fract(p.y+uTime*uV*(.6+p.x*.8)/30.);vec3 w=vec3((p.x-.5)*60.+sin(uTime*.7+p.z*40.)*1.5,y*30.,(p.z-.5)*44.-4.);vec4 mv=viewMatrix*vec4(w,1.);vA=sin(y*3.1416)*(.55+.45*sin(uTime*3.+p.z*90.));gl_Position=projectionMatrix*mv;gl_PointSize=uPx*uS*(.5+p.x)*14./-mv.z;}`,
fragmentShader:`uniform vec3 uCol;varying float vA;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(uCol,smoothstep(.5,.05,d)*vA*.8);}`});
const wx=new THREE.Points(wxGeo,wxMat); wx.frustumCulled=false; scene.add(wx);
const WEATHER=[[0xff9ac8,-2,1.3],[0x70e0ff,2,1],[0xe8f6ff,-2.5,1.1],[0xff7030,3.5,.9],[0xa0c8ff,-14,.6],[0x9a8cff,.5,1.4],[0xffc060,-1,.7],[0x60ffc0,1.2,1.6],[0xb040ff,1.8,1.5],[0xffe070,-1.6,1.1]];
function setWeather(w){const [c,v,s]=WEATHER[w];wxMat.uniforms.uCol.value.setHex(c);wxMat.uniforms.uV.value=v;wxMat.uniforms.uS.value=s;}
const orbit=new THREE.InstancedMesh(shaded(model('gem')),addMat(0xffffff),26); orbit.material.vertexColors=true;
orbit.material.opacity=.22; orbit.frustumCulled=false;
for(let i=0;i<26;i++){const a=i/26*6.283,r=26+(i%4)*4;dummy.position.set(Math.cos(a)*r,3+(i*7%13),Math.sin(a)*r);dummy.rotation.set(0,a,.3);dummy.scale.set(.6+(i%3)*.3,1.8+(i%5)*.5,.6+(i%3)*.3);dummy.updateMatrix();orbit.setMatrixAt(i,dummy.matrix);orbit.setColorAt(i,tmpC.setHSL(i/26,.8,.6));}
scene.add(orbit);
const pillarGeo=new THREE.CylinderGeometry(.9,1.6,40,16,1,true);
const pillars=[];
for(let i=0;i<6;i++){const m=new THREE.Mesh(pillarGeo,addMat(0xffffff));m.material.side=THREE.DoubleSide;m.visible=false;scene.add(m);pillars.push({m,t:0});}
let pillarI=0;
function pillar(x,z,color){const p=pillars[pillarI=(pillarI+1)%6];p.t=0;p.m.position.set(x,20,z);p.m.material.color.setHex(color);p.m.visible=true;}
function shockwave(x,y,z){if(!opt.shake)return;const p=sx3(x,y,z);finalMat.uniforms.uW.value.set((p.x+1)/2,(p.y+1)/2,0);waveR=0;waveA=1;}
function startIntro(){introT=mode==='play'&&!studio&&!shooting&&!auto?0:-1;if(introT===0){stepIntro(0);play(snd.chime,.5,.6);}}
function stepIntro(dt){
introT+=dt;
for(let i=0;i<nBlocks;i++){
if(!bstate[i])continue;
const p=Math.max(0,Math.min(1,(introT-by[i]*.03-(i%7)*.012)/.4)),q=1-p;
dummy.position.set(bx[i],by[i]+q*q*q*18,bz[i]);dummy.rotation.set(q*1.6,q*2,0);const s=p>0?1:0;dummy.scale.set(s,s,s);dummy.updateMatrix();blocks.setMatrixAt(i,dummy.matrix);
}
blocks.instanceMatrix.needsUpdate=true;
if(introT>1.25)finishIntro();
}
function finishIntro(){
if(introT<0)return;
introT=-1;for(let i=0;i<nBlocks;i++)setBlock(i);blocks.instanceMatrix.needsUpdate=true;
}
let fireT=0;
function stepExtra(dt,real){
if(introT>=0)stepIntro(real);
orbit.rotation.y+=real*.05;
for(const p of pillars){if(!p.m.visible)continue;p.t+=real*1.4;if(p.t>=1){p.m.visible=false;continue;}const s=1-p.t*.6;p.m.scale.set(s,1,s);p.m.material.opacity=(1-p.t)*.5;}
const u=finalMat.uniforms;
if(waveA>0){waveR+=real*1.5;waveA=Math.max(0,waveA-real*1.8);}
u.uW.value.z=waveR;u.uA.value=waveA;u.uAsp.value=W/H;u.uT.value=uTime.value;
const fev=feverReady&&mode==='play'&&opt.flash?.6:0;
u.uFev.value+=(fev-u.uFev.value)*Math.min(1,real*5);
if(bgm)bgm.playbackRate.value=feverReady&&mode==='play'?1.14:1;
if(fireT>0){
fireT-=real;
if((fireT*4|0)!==((fireT+real)*4|0)){
const x=(Math.random()-.5)*18,y=8+Math.random()*9;
ring(x,y,-4,3,0xffd27a);burst(x,y,-4,40);confetti(Math.random()*W,H*(.15+Math.random()*.25),16);play(snd.boom,.25,1.8+Math.random());
}
}
}
new ResizeObserver(resize).observe(rootEl);
addEventListener('pagehide',()=>persist());
addEventListener('orientationchange',()=>setTimeout(resize,200));
game='demo';
startStage(0);
stageEl.classList.add('home');
resize();
if(duel)showHook(3.2,duelText());
requestAnimationFrame(frame);
