'use strict';
const ART=window.ART;
const bin=t=>{const a=atob(t),u=new Uint8Array(a.length);for(let i=0;i<a.length;i++)u[i]=a.charCodeAt(i);return u.buffer;};
const half=v=>{const e=v>>10&31,f=v&1023,sg=v>>15?-1:1;return e?sg*Math.pow(2,e-15)*(1+f/1024):sg*f*Math.pow(2,-24);};
function model(name){
const d=ART.m[name],g=new THREE.BufferGeometry(),h=new Uint16Array(bin(d.p)),p=new Float32Array(h.length);
for(let i=0;i<h.length;i++)p[i]=half(h[i]);
g.setAttribute('position',new THREE.BufferAttribute(p,3));
g.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(bin(d.n)),3,true));
if(d.c)g.setAttribute('color',new THREE.BufferAttribute(new Uint8Array(bin(d.c)),4,true));
return g;
}
function shaded(g){
const n=g.getAttribute('normal'),c=new Float32Array(n.count*3);
for(let i=0;i<n.count;i++){const v=.35+1.5*Math.pow(Math.max(0,n.getX(i)*.4+n.getY(i)*.7+n.getZ(i)*.59),2)+.35*Math.max(0,-n.getX(i));c[i*3]=c[i*3+1]=c[i*3+2]=v;}
g.setAttribute('color',new THREE.BufferAttribute(c,3));return g;
}
const texL=new THREE.TextureLoader();
const tex=(k,o)=>Object.assign(texL.load(ART[k]),{anisotropy:8},o);
const flatTex={generateMipmaps:false,minFilter:THREE.LinearFilter,wrapS:THREE.RepeatWrapping};
const tTile=tex('tile'),tEnv=tex('env',flatTex);
const EQ=`vec2 eq(vec3 d){return vec2(atan(d.x,-d.z)/6.2832+.5,asin(clamp(d.y,-1.,1.))/3.1416+.5);}`;
