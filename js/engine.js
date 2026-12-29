'use strict';
THREE.ColorManagement.enabled=false;

const $=id=>document.getElementById(id);
const stageEl=$('stage'),canvas=$('gl'),rootEl=$('root');
const renderer=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});
renderer.outputColorSpace=THREE.LinearSRGBColorSpace;
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(48,1,.5,400);
const TOUCH=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;

const NB=900,GX=19,GY=22,GZ=7,NC=GX*GY*GZ,GRAV=22,SHARDS=1800,SPARKS=900;
let GOAL=.6;
const grid=new Int16Array(NC).fill(-1);
const bx=new Float32Array(NB),by=new Float32Array(NB),bz=new Float32Array(NB);
const bvx=new Float32Array(NB),bvy=new Float32Array(NB),bvz=new Float32Array(NB);
const brx=new Float32Array(NB),brz=new Float32Array(NB),bwx=new Float32Array(NB),bwz=new Float32Array(NB);
const bstate=new Uint8Array(NB),bdelay=new Float32Array(NB),bcell=new Int32Array(NB);
const bcr=new Float32Array(NB),bcg=new Float32Array(NB),bcb=new Float32Array(NB);
const btype=new Uint8Array(NB),bhp=new Uint8Array(NB),bcd=new Float32Array(NB);
const BOMB=1,ARMOR=2,ICE=3,TNT=4,VOLT=5,PRISM=6,PLUS=7,VOID=8,OBS=9,GEM=10,BOSS=11,CRACK=12;
const cost=new Uint8Array(NC),queue=new Int32Array(NC*8);
let nBlocks=0,destroyed=0,moving=0,dirty=false;
const bounds={x:6,y:10};

const dummy=new THREE.Object3D(),tmpC=new THREE.Color(),v1=new THREE.Vector3(),v2=new THREE.Vector3(),UP=new THREE.Vector3(0,1,0);
const uTime={value:0};
