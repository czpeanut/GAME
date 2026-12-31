// 失去理智（第二章後段）：精神衝擊的眩光雜音、腎上腺素狀態、追擊倒地的人、肢體變形與血汙
import * as T from 'three';
import {clamp,damp,rand,pick,angDiff,lerp,smooth} from './util.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const ROAR=['你們沒有上戰場！！','你們竟然連小孩都打！！','你們這群底層！！','你們這群垃圾！！','他才幾歲！！他才幾歲！！','站起來！！給我站起來！！','他們做錯了什麼！！','他只是想過去！！','啊啊啊啊——！！','看我！！看著我！！','誰開的槍！！說！！','躲啊！！你再躲啊！！','敲門啊！！你們怎麼不敲門！！'];
const LIMB=['elL','elR','knL','knR'],BN={elL:['faL',0,-1],elR:['faR',0,1],knL:['shL',1,1],knR:['shR',1,-1]};
// 斷掉的手腳：之後的姿勢都帶著不自然的角度
export function breakLimb(e,n){n=n||pick(LIMB);const K=e.brk=e.brk||{};if(K[BN[n][0]]&&Object.keys(K).length>2)return;const s=BN[n][2]*(Math.random()<.3?-1:1);K[BN[n][0]]=new T.Quaternion().setFromEuler(new T.Euler(rand(-.35,.35)+(BN[n][1]?-.35:.35),rand(-.5,.5),s*rand(.7,1.25)));if(!K.chest&&Math.random()<.5)K.chest=new T.Quaternion().setFromEuler(new T.Euler(rand(-.12,.2),rand(-.3,.3),rand(-.22,.22)))}
export function bloody(e,k){e.bl=Math.max(e.bl||0,Math.min(.66,(e.bl||0)+k*.38))}
// 雜音與眩光；k 0～1
function noise(G,k){const a=G.audio;a.loop('fr1',k*.055,{f:3350,osc:'sine'});a.loop('fr2',k*k*.035,{f:5230,osc:'sine'});a.loop('fr3',k*k*.55,{f:1500,t:'bandpass',q:.6});a.loop('fr4',k*.4,{f:90,b:1})}
export async function shock(G,look,onPeak){const p=G.player;G.cine={look,fov:34};G.obj('');G.audio.play('heart',{});let t=0;
 const f=dt=>{if(G.world!==w)return;t+=dt;const k=clamp((t-1.1)/5.2);noise(G,k);if(k<1)G.white=Math.max(G.white,Math.pow(k,1.7)*1.05);p.daze=Math.max(p.daze,k*.55);p.fovK=(p.fovK||0)-dt*k*5},w=G.world;w.tick.push(f);
 for(let i=0;i<5;i++){await G.wait(1.15-i*.08);G.audio.play('heart',{});p.shake(.12+i*.06)}
 await G.ev(()=>t>6.4);G.white=1.5;onPeak&&onPeak();let h=0;w.tick.push(dt=>{if((h+=dt)<1.1)G.white=1.3});await G.wait(1.0);w.tick.splice(w.tick.indexOf(f),1);G.cine=null;return()=>noise(G,0)}
export function startFury(G,o={}){const p=G.player,w=G.world,F={on:1,spl:o.spl||.12,t:0,rT:1.4,hb:0,used:[],n:0};G.fury=F;
 F.end=()=>{F.on=0;if(G.fury===F)G.fury=null;noise(G,0);p.furyK=0};
 F.roar=(s)=>{let L=ROAR.filter(x=>!F.used.includes(x));if(!L.length){F.used.length=0;L=ROAR}s=s||pick(L);F.used.push(s);F.rT=rand(3.2,5);G.lastBark=G.time;G.ui.bark('陳佑任',s);G.audio.play('shout',{v:1.4});G.audio.play('howl',{v:.9,f:96});p.shake(.22)};
 // 掃到地上的人：倒地、爬行、已經不動的都打得到
 F.cand=(s,W)=>{const L=[];for(const e of G.enemies){if(!e.dead||e.gone||!e.rd||!e.b)continue;const c=e.rd.p.neck,dx=c.x-p.pos.x,dz=c.z-p.pos.z,d=Math.hypot(dx,dz);if(d>W.reach+.35||d<.05||Math.abs(e.pos.y-p.pos.y)>1.4)continue;const an=angDiff(p.yaw,Math.atan2(-dx,-dz));if(Math.abs(an)>.85)continue;L.push({e,d:d+Math.abs(an),an,k:.35})}L.sort((a,b)=>a.d-b.d);return L.slice(0,1)};
 F.body=(e,hv)=>{const r=e.rd,f=p.fwd(V());f.y=0;f.normalize();const q=pick(['neck','pel','head','elL','elR','knL','knR']),P=r.p[q],at=P.clone();for(const n in r.o){const d=r.p[n].distanceTo(P),k=Math.exp(-d*2.6);r.o[n].addScaledVector(f,-(hv?.05:.032)*k);r.o[n].y-=(hv?.055:.034)*k*rand(.6,1.2)}r.rest=false;r.still=0;r.t=Math.min(r.t,1.2);e.rest=false;breakLimb(e,LIMB.includes(q)?q:null);bloody(e,.16);F.n++;
  const A=G.audio;A.play('flesh',{cut:p.cur=='machete'||p.cur=='axe'||p.cur=='cleaver',v:1.2});A.play('bone',{v:hv?1:.6});G.fx.blood(at,V(rand(-.5,.5),.7,rand(-.5,.5)),hv?26:16,hv?1.2:.95);const h=w.ground(at.x,at.z,at.y+.6);if(h>-50)G.fx.decal('blood',V(at.x+rand(-.6,.6),h+.012,at.z+rand(-.6,.6)),V(0,1,0),rand(.5,1.1));F.splash(.10);G.hitstop(hv?.09:.055);p.shake(hv?.5:.3);p.jolt(2.6,rand(-2,2),rand(-2,2));p.vmJolt=.06;G.vib(22)};
 F.splash=k=>{F.spl=Math.min(.70,F.spl+k*.8)};
 F.hit=(e,r,hv,pt,dir)=>{bloody(e,hv?.42:.26);if(r.killed||e.rd||Math.random()<.4)breakLimb(e);F.splash(r.killed?.16:.08);G.fx.blood(pt,V(dir.x,.5,dir.z),hv?26:14,1.3);const g=w.ground(e.pos.x,e.pos.z,e.pos.y+.6);if(g>-50)G.fx.decal('blood',V(e.pos.x+dir.x*rand(.4,1.4),g+.012,e.pos.z+dir.z*rand(.4,1.4)),V(0,1,0),rand(.6,1.4));const W=w.ray(pt,V(dir.x,.05,dir.z).normalize(),2.6);if(W&&!W.b.see)G.fx.decal('blood',W.p,W.n,rand(.6,1.2));if(r.killed)p.hp=Math.min(100,p.hp+9);if(F.rT<1.2||Math.random()<.18)F.roar()};
 w.tick.push(dt=>{if(!F.on||G.world!==w)return;F.t+=dt;F.spl=Math.max(.12,F.spl-dt*.035);p.furyK=damp(p.furyK||0,1,2,dt);p.sta=100;p.staT=0;if(p.dead)return;if(G.cine)return;F.hb-=dt;if(F.hb<0){F.hb=.62;G.audio.play('heart',{})}F.rT-=dt;if(F.rT<0&&!F.mute&&G.enemies.some(e=>!e.dead&&!e.gone&&e.pos.distanceTo(p.pos)<16))F.roar();
  // 只剩手上的東西：不用槍
  if(!F.free&&p.st=='idle'&&!p.busy()&&p.isGunCur?.())p.equip(p.inv.melee[0])});
 return F}
// 失去理智後自己走過去：沿路徑前進，視線跟著腳步，玩家不用操作。到點或 stop() 才交還控制
export function autoWalk(G,x,z,o={}){const p=G.player,W=G.world;let pa=null,i=1,t=0,rt=0,sx=p.pos.x,sz=p.pos.z,st=0,end;const pr=new Promise(r=>end=r);p.want=false;p.sprint=false;G.sight=1;
 const A=G.auto={mz:0,pr,replan(){rt=0;pa=null;st=0;sx=p.pos.x;sz=p.pos.z},stop(){if(G.auto===A){G.auto=null;G.sight=0;G.input.pressed.clear();G.input.dx=G.input.dy=0}end()},
  step(dt){t+=dt;if((rt-=dt)<0||!pa){rt=1.5;pa=W.path(p.pos,{x,z});i=1}
   // 卡住就重新找路；真的過不去便直接推進一小段
   if(Math.hypot(p.pos.x-sx,p.pos.z-sz)>.35){sx=p.pos.x;sz=p.pos.z;st=0}else if((st+=dt)>1.6){st=0;const n=pa?.[Math.min(i+1,pa.length-1)];if(n){p.pos.x=n.x;p.pos.z=n.z}rt=0}
   if(Math.hypot(x-p.pos.x,z-p.pos.z)<(o.r||1)){A.mz=0;A.stop();return}
   while(pa&&i<pa.length-1&&Math.hypot(pa[i].x-p.pos.x,pa[i].z-p.pos.z)<.7)i++;const n=pa?.[i]||{x,z},f=pa?.[Math.min(i+3,pa.length-1)]||n,ty=Math.atan2(-(n.x-p.pos.x),-(n.z-p.pos.z)),d=angDiff(p.yaw,ty);
   p.yaw+=d*(1-Math.exp(-3.4*dt))+Math.sin(t*1.3)*.0016;p.pitch=damp(p.pitch,-.07+Math.sin(t*.9)*.025,2.2,dt);A.mz=lerp(o.v0||.62,o.v1||1,smooth(0,9,t))*clamp(1.25-Math.abs(d)*1.1,.12,1)}};return pr}
