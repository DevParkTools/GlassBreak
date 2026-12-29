'use strict';
const Look=(()=>{
const skyFx=GFX.sky(renderer,scene);
skyFx.mesh.visible=false;
sky.material.uniforms.tSky.value=skyFx.mat.uniforms.tSky.value;
const sunDir=new THREE.Vector3(.3,.34,-1).normalize();
const flare=GFX.flare(scene,sunDir,0xffe2a8,.5);
const hm=GFX.heightMap(64,4711,4);
const hills=new THREE.Mesh(GFX.terrain(380,110,76,22,(x,z)=>{const k=THREE.MathUtils.smoothstep(55-z,8,80);return hm(x/190+.5,z/110+.5)*24*k*(.55+.45*Math.min(1,Math.abs(x)/90))+.03;}),new THREE.ShaderMaterial({uniforms:{tN:{value:GFX.noiseTex}},
vertexShader:`varying vec3 vN,vW;void main(){vN=normal;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
fragmentShader:`uniform sampler2D tN;varying vec3 vN,vW;void main(){vec3 n=normalize(vN),w=pow(abs(n),vec3(4.));w/=w.x+w.y+w.z;vec3 q=vW*.03;
float t=texture2D(tN,q.zy).r*w.x+texture2D(tN,q.xz).r*w.y+texture2D(tN,q.xy).r*w.z;
float l=.72+.42*max(dot(n,normalize(vec3(.4,.8,.45))),0.);
vec3 c=mix(vec3(.31,.58,.24),vec3(.5,.74,.32),smoothstep(.2,.8,t));c=mix(c,vec3(.6,.62,.5),smoothstep(.86,.7,n.y)*.6);
c=mix(vec3(.36,.63,.27),c*l,smoothstep(.1,3.5,vW.y));c=mix(c,vec3(.66,.82,.84),smoothstep(70.,190.,length(vW))*.6);gl_FragColor=vec4(c,1.);}`}));
hills.position.set(0,0,-104);
scene.add(hills);
const ribbons=[];
for(let i=0;i<NSHOT;i++)ribbons.push(GFX.ribbon(scene,20,.42,0xffb347));
const tint=new THREE.Color();
const css=(r,g,b)=>'rgb('+Math.round(r*255)+','+Math.round(g*255)+','+Math.round(b*255)+')';
return{
stage(h,w){
const c=k=>(.5+.5*Math.cos(6.283*(h+k)))*.8+.1,m=(a,b)=>a*.72+b*.28;
skyFx.bake({top:css(m(.18,c(0)),m(.52,c(.33)),m(.84,c(.67))),bottom:'#cfe4e2',sunColor:'#ffd9a0',sun:[.3,.34,-1],cover:.42+(w%4)*.07});
},
step(dt){
const lv=GFX.level();
flare.mesh.visible=lv<2;
for(let i=0;i<NSHOT;i++){
const b=pool[i];
if(b.on&&lv<3){
if(dt>0)ribbons[i].push(b.x,b.y,b.z,dt);
ribbons[i].mat.uniforms.uCol.value.copy(tint.setHex(b.fever?0xff5ad0:0xffa63a));
}else if(ribbons[i].mesh.visible)ribbons[i].stop();
}
}
};
})();
