// 掃描素材：地表材質、道具、武器（來源 Poly Haven，CC0 公眾領域；data/p 為 NVIDIA SimReady Assets，CC BY 4.0，已修改）
import * as T from 'three';
import {getBin,unb64} from './util.js';
export const TM={concrete:2.2,plaster:2.4,plaster2:2.2,wallold:2.4,tile:1.4,tile2:2,floor:2,floor2:2.2,cfloor:3,asphalt:3.2,dirt:2.6,sand:2.8,grass:2.8,shutter:2,rshutter:2,iron:2,cont:2.4,metal:1.6,paint:1.6,tread:1.2,wood:1.8,wood2:2,brick:2,burn:2.4,mud:3,mosaic:.95,sqtile:1.0,dinggua:1.2};
// 掃描圖的平均反照率校正到合理範圍
export const GAIN={concrete: 1.5, plaster: 2.11, plaster2: 2.02, wallold: 0.87, tile: 2.73, tile2: 0.88, floor: 2.03, floor2: 5.86, cfloor: 5.16, asphalt: 1.56, dirt: 1.52, sand: 2.19, grass: 0.71, shutter: 1.07, rshutter: 10.7, iron: 0.95, cont: 1.03, metal: 5.16, paint: 1.13, tread: 9.43, wood: 2.1, wood2: 3.17, brick: 1.04, burn: 0.98, mud: 1.6, mosaic: 1, sqtile: 1.02, dinggua: .95};
let LOW=false,MB_=0;export const setLow=v=>{LOW=v};
const url=p=>new URL('../data/'+p,import.meta.url);
const decode=async(blob,max)=>{let b=await createImageBitmap(blob,{colorSpaceConversion:'none',premultiplyAlpha:'none'});if(max&&b.width>max){const c=await createImageBitmap(b,{resizeWidth:max,resizeHeight:Math.round(max*b.height/b.width),resizeQuality:'high'});b.close();b=c}return b};
const tex=(b,srgb,flip)=>{const t=new T.Texture(b);t.flipY=false;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=LOW?2:8;if(srgb)t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;t.onUpdate=()=>{t.onUpdate=null;b.close&&b.close()};return t};
const TX={};
export function surf(name){return TX[name]||(TX[name]=(async()=>{const B=await getBin(`t/${name}.json`),h=new Uint32Array(B,0,3);let o=12;const r=await Promise.all([0,1,2].map(async i=>{const s=o;o+=h[i];return tex(await decode(new Blob([new Uint8Array(B,s,h[i])]),LOW?512:0),i==0)}));return{map:r[0],normalMap:r[1],roughnessMap:r[2]}})().catch(e=>{delete TX[name];throw e}))}
const PIN=new Set();export const pin=n=>{PIN.add(n);return surf(n)};
export function dropSurf(keep){for(const k in TX)if(!keep.has(k)&&!PIN.has(k)){TX[k].then(s=>{for(const q in s){s[q].dispose();0}}).catch(()=>{});delete TX[k]}}
const PR={},RD={};let PK=null;
export const ready=n=>RD[n];
export function prop(name){return PR[name]||(PR[name]=(async()=>{const K=await(PK||(PK=fetch(url('props.json')).then(q=>q.json())));const B=K[name]?unb64(K[name]):await getBin(`p/${name}.json`),L=new DataView(B).getUint32(0,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(B,4,L))),o=4+L;const parts=[];for(const p of H.parts){const g=new T.BufferGeometry(),P=new Uint16Array(B,o+p.p,p.nv*4),N=new Int8Array(B,o+p.n,p.nv*4),U=new Uint16Array(B,o+p.u,p.nv*2),I=p.b==2?new Uint16Array(B,o+p.i,p.ni):new Uint32Array(B,o+p.i,p.ni);const v=new Float32Array(p.nv*3),n=new Float32Array(p.nv*3),u=new Float32Array(p.nv*2);for(let i=0;i<p.nv;i++){for(let c=0;c<3;c++){v[i*3+c]=p.lo[c]+P[i*4+c]/65535*(p.hi[c]-p.lo[c]);n[i*3+c]=N[i*4+c]/127}for(let c=0;c<2;c++)u[i*2+c]=p.ul[c]+U[i*2+c]/65535*(p.uh[c]-p.ul[c])}
  g.setAttribute('position',new T.BufferAttribute(v,3));g.setAttribute('normal',new T.BufferAttribute(n,3));g.setAttribute('uv',new T.BufferAttribute(u,2));g.setIndex(new T.BufferAttribute(I,1));const im=async(k,s)=>p[k]?tex(await decode(new Blob([new Uint8Array(B,o+p[k][0],p[k][1])]),LOW&&!name.startsWith('w_')?256:0),s):null;const[d,no,r]=await Promise.all([im('d',1),im('no'),im('r')]);
  parts.push({g,par:{map:d,normalMap:no,roughnessMap:r,metalnessMap:r,metalness:r?1:0,roughness:1,alphaTest:p.a?.42:0,side:p.a||p.ds?T.DoubleSide:T.FrontSide}})}
  return RD[name]={parts,size:H.size,uses:0}})().catch(e=>{delete PR[name];console.warn(e.message);return null}))}
export const all=(names,f,prog)=>{let n=0;const a=[...names];return Promise.all(a.map(x=>f(x).catch(()=>null).then(r=>{prog&&prog(++n/a.length);return r})))};
// 武器：把掃描模型擺成「原點在握把、刃朝 +y、刃口朝 -z」
export const WP={sledge:[['w_sledge'],[0,0,-Math.PI/2],2,[-.045,.13,0]],cleaver:[['w_cleaver'],[0,Math.PI,-Math.PI/2],1.22,[.018,.01,0]],machete:[['w_machete'],[0,Math.PI+.75,0],1,[0,.11,0]],axe:[['w_axe'],[0,Math.PI,0],1.25,[0,-.02,.01]],bat:[['w_bat'],[0,0,0],.88,[0,.075,0]],pipe:[['w_crow'],[0,Math.PI,0],1.25,[0,.12,0]],screwdriver:[['w_screw'],[0,0,0],1.12,[0,.01,0]],pistol:[['w_pistol','w_pslide'],[0,Math.PI/2,0],1,[0,-.012,0]]};
export const weaponProps=()=>Object.values(WP).flatMap(c=>c[0]);
export function weapon(k){const c=WP[k];if(!c||!c[0].every(n=>RD[n]))return null;const o=new T.Group(),w=new T.Group();for(const n of c[0])for(const p of RD[n].parts){if(!p.mat){p.mat=new T.MeshStandardMaterial({...p.par,envMapIntensity:1.3});p.mat._shared=true}const m=new T.Mesh(p.g,p.mat);m.castShadow=true;m._sharedGeo=true;o.add(m)}o.rotation.set(...c[1]);o.scale.setScalar(c[2]);o.position.set(...c[3]);w.add(o);return w}
