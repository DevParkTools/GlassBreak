'use strict';
const boxGeo=model('block');
const typeAttr=new THREE.InstancedBufferAttribute(new Float32Array(NB),1);
boxGeo.setAttribute('aType',typeAttr);
const glassMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uTime,tTile:{value:tTile},tEnv:{value:tEnv}},
vertexShader:`attribute float aType;varying vec2 vUv;varying vec3 vN,vV,vW,vC;varying float vT;
void main(){vec3 an=abs(normal);vUv=(an.x>=an.y&&an.x>=an.z?vec2(-position.z*sign(normal.x),position.y):an.y>=an.z?vec2(position.x,-position.z*sign(normal.y)):vec2(position.x*sign(normal.z),position.y))/.96+.5;vT=aType;vC=instanceColor;vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(instanceMatrix)*normal);vV=cameraPosition-w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
fragmentShader:`uniform float uTime;uniform sampler2D tTile,tEnv;${EQ}varying vec2 vUv;varying vec3 vN,vV,vW,vC;varying float vT;
void main(){vec3 n=normalize(vN),v=normalize(vV);float f=pow(1.-abs(dot(n,v)),2.);
vec2 d=min(vUv,1.-vUv);float e=1.-smoothstep(.0,.085,min(d.x,d.y));
vec3 ir=.5+.5*cos(6.283*(f*.9+vW.y*.07+vW.x*.05+uTime*.08+vec3(0.,.33,.67)));
float spec=pow(max(dot(reflect(-v,n),normalize(vec3(.4,.8,.6))),0.),24.);
float streak=smoothstep(.07,.0,abs(vUv.x+vUv.y-.62))*.35;
vec3 c=vC*(.42+.3*max(n.y,0.)+.2*max(n.z,0.))+ir*(f*.55+e*.3)+vC*e*.4+spec*.6+streak*.4;
c=c*1.1+vC*.16;float a=.55+f*.3+e*.45+spec*.5+streak;
vec3 env=texture2D(tEnv,eq(reflect(-v,n))).rgb;c+=env*(.1+f*.3);a+=dot(env,vec3(.08));
int t=int(vT+.5);
if(t>0){float fl=float(t),col=mod(fl,4.),row=floor(fl/4.),pu=.5+.5*sin(uTime*5.+vW.x+vW.y);
vec4 tc=texture2D(tTile,vec2((col+clamp(vUv.x,.01,.99))/4.,1.-(row+1.-clamp(vUv.y,.01,.99))/4.));
float gl=t==13||t==1?.45:t==4||t==5||t==11||t==12?.3:.14;
if(t==10)c=vC*.4+env*.5;else if(t==1)c=vec3(1.,.72,.2)*(.55+pu*.3)+env*.4;
vec3 tl=tc.rgb*(1.+gl*pu*.4)+env*f*.5+spec*.5+e*vC*.35;
if(t==13)tl+=smoothstep(.12,.0,abs(vUv.x+vUv.y-fract(uTime*.7)*3.+.5))*1.4;
c=mix(c,tl,tc.a);a=mix(max(a,.6),.97,tc.a);}
gl_FragColor=vec4(c,clamp(a,0.,1.));}`});
const blocks=new THREE.InstancedMesh(boxGeo,glassMat,NB);
blocks.frustumCulled=false;
for(let i=0;i<NB;i++)blocks.setColorAt(i,tmpC.setRGB(1,1,1));
scene.add(blocks);

const sky=new THREE.Mesh(new THREE.SphereGeometry(200,48,32),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{uTime,uHue:{value:0},tSky:{value:null}},
vertexShader:`varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
fragmentShader:`uniform float uTime,uHue;uniform sampler2D tSky;varying vec3 vP;
float hs(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+1.),f.x),f.y);}
void main(){vec3 d=normalize(vP);vec3 tint=.5+.5*cos(6.283*(uHue+vec3(0.,.33,.67)));float a=atan(d.x,-d.z),y=d.y;
vec3 c=texture2D(tSky,vec2(a/6.2831853+uTime*.0006,(max(y,-.09)+.1)/1.1)).rgb;
float m1=.13+.13*abs(fract(a*1.91)-.5)*2.+.03*ns(vec2(a*14.,1.)),m2=.05+.07*ns(vec2(a*4.,7.))+.02*ns(vec2(a*17.,3.));
vec3 rock=mix(vec3(.42,.52,.68),vec3(.88,.92,.96),smoothstep(m1-.052,m1-.046,y+.02*ns(vec2(a*30.,5.))));
c=mix(rock*(.86+.14*step(.5,fract(a*1.91))),c,smoothstep(m1-.003,m1+.003,y));
c=mix(mix(vec3(.3,.58,.24),vec3(.44,.7,.3),smoothstep(0.,.12,y)),c,smoothstep(m2-.003,m2+.003,y));
gl_FragColor=vec4(c,1.);}`}));
scene.add(sky);

const floorMat=new THREE.ShaderMaterial({uniforms:{uTime,uBoom:{value:0},uHue:sky.material.uniforms.uHue},
vertexShader:`varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
fragmentShader:`uniform float uTime,uBoom,uHue;varying vec3 vW;
float hs(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
void main(){vec2 p=vW.xz;float r=length(p);
vec3 c=mix(vec3(.38,.66,.24),vec3(.45,.73,.28),step(.5,fract((p.x+p.y)*.09)));
c*=.93+.1*hs(floor(p*6.));vec2 q=fract(p*.8)-.5,id=floor(p*.8);float k=hs(id);
if(k>.9)c=mix(mix(vec3(.95,.95,.9),vec3(1.,.8,.3),step(.95,k)),c,smoothstep(.1,.13,length(q)));
c=mix(vec3(.72,.55,.34)*(.92+.12*hs(floor(p*5.))),c,smoothstep(10.4,10.9,r+.3*sin(atan(p.y,p.x)*13.)));
c+=vec3(.5,.35,.1)*uBoom*exp(-r*.14)*.12;
c=mix(c,vec3(.36,.63,.27),smoothstep(26.,80.,r));
gl_FragColor=vec4(c,1.);}`});
const floor=new THREE.Mesh(new THREE.PlaneGeometry(400,400),floorMat);
floor.rotation.x=-Math.PI/2; scene.add(floor);

const addMat=c=>new THREE.MeshBasicMaterial({color:c,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false});
const shardGeo=shaded(model('shard'));
shardGeo.scale(1.15,1.15,1.15);
const shardMat=addMat(0xffffff); shardMat.blending=THREE.NormalBlending; shardMat.opacity=.62; shardMat.vertexColors=true; shardMat.side=THREE.DoubleSide;
function makePool(n,geo,mat){
const mesh=new THREE.InstancedMesh(geo,mat,n);mesh.frustumCulled=false;
for(let i=0;i<n;i++)mesh.setColorAt(i,tmpC.setRGB(1,1,1));
mesh.count=0;scene.add(mesh);
return{mesh,n,c:0,p:new Float32Array(n*3),v:new Float32Array(n*3),r:new Float32Array(n),w:new Float32Array(n),l:new Float32Array(n),m:new Float32Array(n),s:new Float32Array(n),col:mesh.instanceColor.array,head:0};
}
const shards=makePool(SHARDS,shardGeo,shardMat);
const sparks=makePool(SPARKS,new THREE.BoxGeometry(.07,.07,.5),addMat(0xffffff));
function emit(P,x,y,z,vx,vy,vz,life,size,r,g,b){
let i;
if(P.c<P.n)i=P.c++;else{i=P.head;P.head=(P.head+1)%P.n;}
const k=i*3;
P.p[k]=x;P.p[k+1]=y;P.p[k+2]=z;P.v[k]=vx;P.v[k+1]=vy;P.v[k+2]=vz;
P.r[i]=Math.random()*6.3;P.w[i]=(Math.random()-.5)*16;P.l[i]=P.m[i]=life;P.s[i]=size;
P.col[k]=r;P.col[k+1]=g;P.col[k+2]=b;
}
function updatePool(P,dt,streak){
const p=P.p,v=P.v;
for(let i=0;i<P.c;i++){
P.l[i]-=dt;
if(P.l[i]<=0){
const j=--P.c;
if(i!==j){
const a=i*3,b=j*3;
for(let q=0;q<3;q++){p[a+q]=p[b+q];v[a+q]=v[b+q];P.col[a+q]=P.col[b+q];}
P.r[i]=P.r[j];P.w[i]=P.w[j];P.l[i]=P.l[j];P.m[i]=P.m[j];P.s[i]=P.s[j];
i--;
}
continue;
}
const k=i*3;
v[k+1]-=GRAV*(streak?.35:.6)*dt;
p[k]+=v[k]*dt;p[k+1]+=v[k+1]*dt;p[k+2]+=v[k+2]*dt;
if(p[k+1]<.08){p[k+1]=.08;v[k+1]*=-.4;v[k]*=.7;v[k+2]*=.7;}
P.r[i]+=P.w[i]*dt;
dummy.position.set(p[k],p[k+1],p[k+2]);
const s=P.s[i]*Math.min(1,P.l[i]/P.m[i]*2);
if(streak){
v1.set(p[k]+v[k],p[k+1]+v[k+1],p[k+2]+v[k+2]);dummy.lookAt(v1);
dummy.scale.set(s,s,s*(1+Math.hypot(v[k],v[k+1],v[k+2])*.09));
}else{dummy.rotation.set(P.r[i],P.r[i]*.7,P.r[i]*1.3);dummy.scale.set(s,s,s);}
dummy.updateMatrix();P.mesh.setMatrixAt(i,dummy.matrix);
}
P.mesh.count=P.c;
P.mesh.instanceMatrix.needsUpdate=true;P.mesh.instanceColor.needsUpdate=true;
}

const ringGeo=new THREE.RingGeometry(.86,1,56);
const rings=[];
for(let i=0;i<8;i++){const m=new THREE.Mesh(ringGeo,addMat(0xffffff));m.material.side=THREE.DoubleSide;m.visible=false;scene.add(m);rings.push({m,t:0,size:1});}
let ringI=0;
function ring(x,y,z,size,hex){const r=rings[ringI=(ringI+1)%8];r.t=0;r.size=size;r.m.position.set(x,y,z);r.m.rotation.x=0;r.m.material.color.setHex(hex);r.m.visible=true;}

const SX=0,SY=2.4,SZ=13;
const sling=new THREE.Group(); scene.add(sling);
const postMat=new THREE.MeshBasicMaterial({color:0xa8703c}),tipMat=new THREE.MeshBasicMaterial({color:0x9ff4ff});
const bandGeo=new THREE.CylinderGeometry(.07,.07,1,8);
const litMat=tint=>new THREE.ShaderMaterial({uniforms:{tEnv:{value:tEnv},uTint:{value:tint},uTime},
vertexShader:`attribute vec4 color;varying vec4 vC;varying vec3 vN,vV;void main(){vC=color;vec4 w=modelMatrix*vec4(position,1.);vN=normalize(mat3(modelMatrix)*normal);vV=cameraPosition-w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
fragmentShader:`uniform sampler2D tEnv;uniform vec3 uTint;uniform float uTime;varying vec4 vC;varying vec3 vN,vV;${EQ}
void main(){vec3 n=normalize(vN),v=normalize(vV);float f=pow(1.-max(dot(n,v),0.),3.);vec3 base=vC.rgb;
if(vC.a<.02&&base.b>base.r)base=mix(base,uTint*(length(base)*1.6+.25),.92);
vec3 env=texture2D(tEnv,eq(reflect(-v,n))).rgb;
vec3 c=base*(.4+.8*max(dot(n,normalize(vec3(.4,.8,.6))),0.))+base*vec3(.6,.35,1.)*max(dot(n,normalize(vec3(-.8,.1,-.3))),0.)+env*(.16+f*.7)*(.5+base);
c+=base*vC.a*(1.25+.35*sin(uTime*3.));gl_FragColor=vec4(c,1.);}`});
const bands=[];
const slingMesh=new THREE.Mesh(model('sling'),litMat(postMat.color)); slingMesh.position.set(0,0,SZ); sling.add(slingMesh);
const arenaMesh=new THREE.Mesh(model('arena'),litMat(new THREE.Color(0xb58a5a))); scene.add(arenaMesh);
for(const sx of[-1.5,1.5]){
const b=new THREE.Mesh(bandGeo,new THREE.MeshBasicMaterial({color:0xc8402e}));sling.add(b);bands.push({m:b,x:sx});
}

function goatModel(){
const list=[],W=[245,241,232],F=[250,246,238],H=[122,84,52],K=[38,28,34],P_=[240,160,160],Y=[255,214,70],put=(geo,c,x,y,z,sx,sy,sz,rx,ry,rz)=>{const q=geo.toNonIndexed();dummy.position.set(x,y,z);dummy.rotation.set(rx||0,ry||0,rz||0);dummy.scale.set(sx,sy,sz);dummy.updateMatrix();q.applyMatrix4(dummy.matrix);list.push([q,c]);};
const S=new THREE.SphereGeometry(1,14,10),S2=new THREE.SphereGeometry(1,8,6),C=new THREE.CylinderGeometry(1,.8,1,8),N=new THREE.ConeGeometry(1,1,8),T=new THREE.TorusGeometry(1,.3,7,12,2.5);
put(S,W,0,0,.35,.82,.76,.95);for(let i=0;i<9;i++)put(S2,W,Math.sin(i*2.4)*.55,.3+.3*Math.cos(i*1.7),.35+(i%3-1)*.45,.36,.32,.36);
put(S,F,0,.62,-.75,.46,.5,.5);put(S,F,0,.42,-1.18,.32,.3,.4);put(S2,P_,0,.46,-1.55,.17,.11,.07);
put(N,[226,212,184],0,-.02,-1.2,.17,.6,.15,Math.PI);
for(const s of[-1,1]){put(T,H,s*.26,.98,-.5,.36,.5,.4,0,Math.PI/2,.35);put(S2,F,s*.62,.62,-.62,.3,.12,.16,0,s*.3,s*-.35);put(S2,Y,s*.26,.76,-1.12,.13,.15,.09);put(S2,K,s*.26,.76,-1.2,.1,.05,.05);
for(const z of[-.25,.95]){put(C,W,s*.42,-.72,z,.15,.6,.15);put(C,K,s*.42,-1.06,z,.16,.16,.16);}}
put(S2,W,0,.42,1.32,.14,.3,.16,-.7);
let n=0;for(const[q]of list)n+=q.attributes.position.count;
const p=new Float32Array(n*3),m=new Float32Array(n*3),c=new Uint8Array(n*4);let o=0;
for(const[q,k]of list){p.set(q.attributes.position.array,o*3);m.set(q.attributes.normal.array,o*3);for(let i=0;i<q.attributes.position.count;i++)c.set([k[0],k[1],k[2],0],(o+i)*4);o+=q.attributes.position.count;}
const out=new THREE.BufferGeometry();out.setAttribute('position',new THREE.BufferAttribute(p,3));out.setAttribute('normal',new THREE.BufferAttribute(m,3));out.setAttribute('color',new THREE.BufferAttribute(c,4,true));out.scale(.92,.92,.92);return out;
}
const sphereGeo=goatModel();
const BV=`attribute vec4 color;uniform float uTime,uRoll;varying vec4 vC;varying vec3 vN,vV;void main(){float a=uRoll,k=cos(a),q=sin(a);mat3 R=mat3(1.,0.,0.,0.,k,q,0.,-q,k);vC=color;vec4 w=modelMatrix*vec4(R*position,1.);vN=normalize(mat3(modelMatrix)*(R*normal));vV=cameraPosition-w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const BF=`uniform float uTime,uFever;uniform vec3 uCol,uGlow;uniform sampler2D tEnv;varying vec4 vC;varying vec3 vN,vV;${EQ}
void main(){vec3 n=normalize(vN),v=normalize(vV);float f=pow(1.-max(dot(n,v),0.),2.);
float s=pow(max(dot(reflect(-v,n),normalize(vec3(-.3,.8,.5))),0.),18.);
vec3 env=texture2D(tEnv,eq(reflect(-v,n))).rgb;
vec3 base=vC.rgb*mix(vec3(1.),min(uGlow,vec3(1.3))*.8+.15,.6);
vec3 c=base*(.5+max(dot(n,normalize(vec3(-.3,.8,.5))),0.)*.55)+f*base*.25+s*.08;
vec3 ir=.5+.5*cos(6.283*(uTime*.25+n.y+vec3(0.,.33,.67)));
c=mix(c,c*.45+ir*.6+f*.3,uFever);gl_FragColor=vec4(c,1.);}`;
const NSHOT=5,TR=14;
const pool=[];
for(let i=0;i<NSHOT;i++){
const mat=new THREE.ShaderMaterial({uniforms:{uTime,uRoll:{value:0},uFever:{value:0},uCol:{value:new THREE.Color()},uGlow:{value:new THREE.Color()},tEnv:{value:tEnv}},vertexShader:BV,fragmentShader:BF});
mat.uniforms.uTime=uTime;
const mesh=new THREE.Mesh(sphereGeo,mat);mesh.visible=false;scene.add(mesh);
pool.push({on:false,x:0,y:0,z:0,vx:0,vy:0,vz:0,r:.65,age:0,energy:0,kind:0,fever:false,squash:0,hit:false,rest:0,breaks:0,split:false,mesh,trail:new Float32Array(TR*3)});
}
const trail=new THREE.InstancedMesh(new THREE.SphereGeometry(1,10,8),addMat(0xffffff),TR*NSHOT);
trail.material.opacity=.55; trail.material.blending=THREE.NormalBlending; trail.frustumCulled=false;
for(let i=0;i<TR*NSHOT;i++)trail.setColorAt(i,tmpC.setHSL((i%TR)/TR*.6+.5,1,.6*(1-(i%TR)/TR)));
scene.add(trail);
const dots=new THREE.InstancedMesh(new THREE.SphereGeometry(.13,8,6),new THREE.MeshBasicMaterial({color:0xffffff}),26);
dots.frustumCulled=false; scene.add(dots);

const rt=(w,h,o)=>new THREE.WebGLRenderTarget(w,h,Object.assign({type:THREE.HalfFloatType,depthBuffer:false},o));
const sceneRT=rt(2,2,{depthBuffer:true,samples:4});
const accum=[rt(2,2),rt(2,2)];
const blurA=[rt(2,2),rt(2,2),rt(2,2)],blurB=[rt(2,2),rt(2,2),rt(2,2)];
const postCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),postScene=new THREE.Scene();
const triGeo=new THREE.BufferGeometry();
triGeo.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
triGeo.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,2,0,0,2],2));
const quad=new THREE.Mesh(triGeo); quad.frustumCulled=false; postScene.add(quad);
const post=(uniforms,fs)=>new THREE.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position,1.);}`,fragmentShader:fs});
const trailMat=post({tA:{value:null},tB:{value:null},uK:{value:0}},`uniform sampler2D tA,tB;uniform float uK;varying vec2 vUv;void main(){gl_FragColor=vec4(max(texture2D(tA,vUv).rgb,texture2D(tB,vUv).rgb*uK),1.);}`);
const brightMat=post({t:{value:null}},`uniform sampler2D t;varying vec2 vUv;void main(){vec3 c=min(texture2D(t,vUv).rgb,vec3(8.));float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.95,1.8,l),1.);}`);
const blurMat=post({t:{value:null},d:{value:new THREE.Vector2()}},`uniform sampler2D t;uniform vec2 d;varying vec2 vUv;void main(){vec3 c=texture2D(t,vUv).rgb*.227;c+=(texture2D(t,vUv+d*1.385).rgb+texture2D(t,vUv-d*1.385).rgb)*.316;c+=(texture2D(t,vUv+d*3.231).rgb+texture2D(t,vUv-d*3.231).rgb)*.07;gl_FragColor=vec4(c,1.);}`);
const finalMat=post({t:{value:null},b0:{value:blurA[0].texture},b1:{value:blurA[1].texture},b2:{value:blurA[2].texture},uBloom:{value:1},uFlash:{value:0},uChroma:{value:0},uW:{value:new THREE.Vector3(.5,.5,0)},uA:{value:0},uAsp:{value:1},uFev:{value:0},uT:{value:0},uRad:{value:0},uRc:{value:new THREE.Vector2(.5,.5)}},`uniform sampler2D t,b0,b1,b2;uniform vec2 uRc;uniform float uRad,uBloom,uFlash,uChroma,uA,uAsp,uFev,uT;uniform vec3 uW;varying vec2 vUv;
void main(){vec2 q=vUv-.5;vec3 c;vec2 uv=vUv;
if(uA>.001){vec2 d=(vUv-uW.xy)*vec2(uAsp,1.);float l=length(d),w=exp(-pow((l-uW.z)*14.,2.))*uA;uv-=d/max(l,.001)*w*.035;c=vec3(0.);}
if(uChroma>.001){vec2 o=q*uChroma*.003;c=vec3(texture2D(t,uv+o).r,texture2D(t,uv).g,texture2D(t,uv-o).b);}else c=texture2D(t,uv).rgb;
if(uRad>.03){vec2 rd=vUv-uRc;vec2 s=rd*uRad*smoothstep(.06,.5,length(rd))*.024;for(int i=1;i<8;i++)c+=texture2D(t,uv-s*float(i)).rgb;c*=.125;}
c+=(texture2D(b0,vUv).rgb*.6+texture2D(b1,vUv).rgb*.55+texture2D(b2,vUv).rgb*.55)*uBloom;
c+=vec3(1.,.93,1.)*uFlash*.15;
c+=(.5+.5*cos(6.283*(atan(q.y,q.x)/6.283+uT*.7+vec3(0.,.33,.67))))*smoothstep(.12,.5,dot(q,q))*uFev*.12;
vec3 hi=1.-exp(-max(c-.82,0.)*1.6);c=min(c,vec3(.82))+hi*.18;
c*=1.-dot(q,q)*.2;gl_FragColor=vec4(c,1.);}`);
function pass(mat,target){quad.material=mat;renderer.setRenderTarget(target);renderer.render(postScene,postCam);}
