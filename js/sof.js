// 陸軍特戰隊員：低姿勢移動、隨時指向各自的警戒區、發現目標先身體後頭部兩發點放、換彈、手勢
import * as T from 'three';
import {NPC,MUZ} from './actors.js';
import {gunAim,gunRecoil} from './motion.js';
import {clamp,rand,angDiff,pick} from './util.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),PI=Math.PI,B=V();
// 槍口略低的備戰姿勢；跪姿時收得更緊
function ready(S,o){const d=o.low??.34;S.st='gun';S.grip=true;S.hr=[.05,-.20,0];S.gun={h:[-.10,1.27,.23],d:[0,-Math.sin(d),Math.cos(d)],p:[-.86,-.86,-.2],k:17};const pv=S.pose;S.pose=(T0,ti)=>{pv&&pv(T0,ti);T0.spine=[.15,-.10,0];T0.chest=[.05,-.22,0];T0.head=[-.05,o.scan||0,0]}}
export class Op extends NPC{
 constructor(G,k,x,z,yaw){super(G,k,x,z,yaw,'t91');this.allyCombat=true;this.op=1;this.hp=1e9;this.sec=yaw;this.off=0;this.react=rand(.13,.24);this.sh=0;this.kn=0;this.T=null;this.tt=0;this.cl=0;this.rlT=0;this.sgT=0;this.free=true;this.kills=0}
 hit(h){if(h?.p)this.G.fx.sparks(h.p,V(0,.4,0),2,.5);return{}}
 // 走到定點；face 為抵達後的警戒方向，途中朝行進方向加 off 角度
 order(x,z,face,o={}){if(face!=null)this.nf=face;this.kn=0;this.nk=o.kn||0;this.off=o.off||0;this.ms=o.sp||3.1;const W=this.G.world,k=W.free(x,z,3),q=k>=0?W.pos(k):V(x,0,z);this.path=W.path(this.pos,q);this.pi=1;this.tm=0;if(this.done){this.done();this.done=null}return new Promise(r=>{this.done=r;if(!this.path)this.arrive()})}
 arrive(){this.path=null;if(this.nf!=null)this.sec=this.nf;this.kn=this.nk||0;const d=this.done;this.done=null;d&&d()}
 sign(t=1.1,k=0){this.sgT=t;this.sgK=k}
 say(s){const G=this.G;G.lastBark=G.time;G.ui.bark('特戰隊員',s);this.fc.talk(s);G.audio.play('radio',{l:.4,v:.4})}
 pickT(){const G=this.G,W=G.world,C=G.opC||(G.opC=new Map()),me=this.b.head.getWorldPosition(V());let b=null,bs=1e9;for(const e of G.enemies){if(e.dead||e.gone||e.crit||e.kind=='ifv'||e.kind=='drone'||e.o?.hold)continue;const o=C.get(e);if(o&&o!==this&&!o.gone&&o.T===e)continue;const d=e.pos.distanceTo(this.pos);if(d>42)continue;const a=Math.abs(angDiff(this.yaw,Math.atan2(e.pos.x-this.pos.x,e.pos.z-this.pos.z)));const s=d*.5+a*5;if(s<bs&&(W.los(me,e.chest(V()))||W.los(me,e.headP(V())))){bs=s;b=e}}if(b)C.set(b,this);return b}
 fire(e,head){const G=this.G,o=MUZ.t91,m=this.wm.localToWorld(V(...o)),t=head?e.headP(V()):e.chest(V());const d=t.clone().sub(m).normalize();G.fx.muzzle(m,d,.35);G.fx.tracer(m,t,[2.4,2,1.2]);G.audio.play('sup',{p:this.pos});gunRecoil(this,.42);this.sh++;const h=V(d.x,0,d.z).normalize();G.fx.blood(t,d,head?12:7,head?1:.6);if(!G.cine||e.o?.cineKill)e.hit(head?{dmg:9999,stag:1.5,dir:h,p:t,kind:'bullet',head:true,by:'ally'}:{dmg:Math.min(40,e.hp*.5),stag:.95,dir:h,p:t,kind:'bullet',by:'ally'});if(e.dead)this.kills++}
 update(dt){const G=this.G,p=G.player,W=G.world,S={grip:false};let mx=0,mz=0,sp=0;this.tt+=dt;
  // ---- 目標 ----
  if(this.T&&(this.T.dead||this.T.gone||this.T.crit)){this.T=null;this.dw=rand(.22,.38);this.rk=0}
  if(this.free&&!this.T&&(this.sT=(this.sT||0)-dt)<0){this.sT=.06;const e=this.pickT();if(e){this.T=e;this.tt=0;this.rk=0;this.nx=this.react+clamp(e.pos.distanceTo(this.pos)/110,0,.18);this.rlT=0;this.sgT=0}}
  const e=this.T;this.dw=(this.dw||0)-dt;
  let wy=this.sec;
  if(this.path){const n=(this.tm+=dt)>16?null:this.path[this.pi];if(!n)this.arrive();else{const dx=n.x-this.pos.x,dz=n.z-this.pos.z,d=Math.hypot(dx,dz);if(d<.28){this.pi++}else{mx=dx/d;mz=dz/d;sp=(this.ms||3.1)*(e?.62:1);wy=Math.atan2(dx,dz)+this.off;const last=this.pi>=this.path.length-1&&d<1.1;if(last&&this.nf!=null)wy=this.nf}}}
  if(e){wy=Math.atan2(e.pos.x-this.pos.x,e.pos.z-this.pos.z)}
  this.yaw+=angDiff(this.yaw,wy)*(1-Math.exp(-(e?15:7)*dt));
  if(e){const c=e.chest(V()),d=Math.hypot(c.x-this.pos.x,c.z-this.pos.z),ev=Math.atan2(c.y-(this.pos.y+1.35*this.sc),Math.max(.5,d));gunAim(S,this.wk,ev);S.gun.k=26;S.look={x:e.pos.x,y:e.pos.y+1.45,z:e.pos.z};S.crouch=this.kn?.75:.14;
   if(this.tt>this.nx&&Math.abs(angDiff(this.yaw,wy))<.10&&(!G.cine||e.o?.cineKill)){if(W.los(this.b.head.getWorldPosition(B),e.chest(V()))||W.los(B,e.headP(V()))){this.rk++;const head=this.rk>=2;this.fire(e,head);this.nx=this.tt+(head?.16:.115)}else{this.lz=(this.lz||0)+dt;if(this.lz>.5){this.lz=0;G.opC?.delete(e);this.T=null}}}}
  else if(this.dw>0&&!this.path){gunAim(S,this.wk,0);S.crouch=.14}
  else{const mv=!!this.path,sc=Math.sin(G.time*1.15+this.idleS)*(mv?.20:.34);ready(S,{low:this.lowG?.95:mv?.30:.38,scan:sc});S.crouch=this.kn?.78:mv?.13:.08;
   // 沒有威脅時才換彈
   if(this.sh>13&&!this.rlT){this.rlT=1.5;this.sh=0;G.audio.play('magout',{p:this.pos})}}
  if(this.rlT>0){const q=1.5-this.rlT;this.rlT-=dt;if(this.rlT<=0)this.rlT=0;if(q<.75&&1.5-this.rlT>=.75)G.audio.play('magin',{p:this.pos});if(S.gun){S.gun.h=[-.09,1.30,.20];S.gun.d=[.10,.24,.96];S.gun.roll=.35;S.grip=false;const u=Math.sin(PI*clamp(q/1.45)),pv=S.pose;S.pose=(T0,ti)=>{pv&&pv(T0,ti);T0.uaL=[-.62-.25*u,.25,.16];T0.faL=[-1.72+.62*u,0,0];T0.head=[.12,.06,0]}}}
  else if(this.sgT>0){this.sgT-=dt;S.grip=false;const k=this.sgK,j=Math.sin(G.time*11)*.18,pv=S.pose;S.pose=(T0,ti)=>{pv&&pv(T0,ti);if(k==1){T0.uaL=[-1.75+j*.5,-.15,.12];T0.faL=[-.35+j,0,0]}else if(k==2){T0.uaL=[-1.50,.10,.95];T0.faL=[-1.55,0,0]}else{T0.uaL=[-1.30,-.10,.75];T0.faL=[-1.95,0,0]}}}
  if(this.lookT&&!e){const L=this.lookT;S.look=L.eye?L.eye(B).clone():L.headP(B).clone();if(!this.path)this.yaw+=angDiff(this.yaw,Math.atan2(L.pos.x-this.pos.x,L.pos.z-this.pos.z))*(1-Math.exp(-6*dt))}
  // 不擋住玩家，也不互相重疊
  for(const n of G.npcs)if(n!==this&&n.op){const dx=this.pos.x-n.pos.x,dz=this.pos.z-n.pos.z,d=Math.hypot(dx,dz);if(d<.62&&d>1e-3)this.push(dx/d*(.62-d)*Math.min(1,dt*7),dz/d*(.62-d)*Math.min(1,dt*7))}
  {const dx=this.pos.x-p.pos.x,dz=this.pos.z-p.pos.z,d=Math.hypot(dx,dz);if(d<.72&&d>1e-3)this.push(dx/d*(.72-d)*Math.min(1,dt*9),dz/d*(.72-d)*Math.min(1,dt*9))}
  this.step(mx,mz,dt,sp);this.anim(dt,S)}
}
export const op=(G,k,x,z,yaw)=>{const o=new Op(G,k,x,z,yaw);G.npcs.push(o);return o};
// 整隊移動：go=[[x,z,方向,選項],...]；全員到位、周圍清空、玩家跟上才算完成
export async function bound(G,L,go,o={}){const w=G.world,P=go.map((g,i)=>g&&L[i]?new Promise(r=>G.wait((g[3]?.d||0)).then(()=>L[i].order(g[0],g[1],g[2],g[3]||{}).then(r))):0);if(o.spawn)o.spawn();await Promise.all(P);if(o.clear!==0)await clean(G,L);if(o.near!==0){const p=G.player,c=o.lead??L[0];let t=0,b=0;await G.ev(d=>{t+=d;const q=Math.min(...L.map(a=>a.pos.distanceTo(p.pos)));if(q<(o.near||7.5))return true;if(t>5&&!b){b=1;c.say('跟上，不要停。');c.sign(1.6,1)}if(t>14){t=5;b=0}return false})}}
export const clean=(G,L)=>{let q=0;return G.ev(d=>{const n=G.enemies.some(e=>!e.dead&&!e.gone&&!e.crit&&!e.o?.hold&&L.some(a=>a.pos.distanceTo(e.pos)<40));q=n?0:q+d;return q>.35})};
