// 布袋民兵：平民裝束、救生衣與黃臂章，武器是菜刀長槍、氣動魚槍、左輪手槍與鎮暴盾。
// Faction 管理「戒備 wary → 合作 ally／敵對 host」，以及民兵和暴民、逃兵之間的交戰
import * as T from 'three';
import {NPC} from './actors.js';
import {gunAim,gunCarry} from './motion.js';
import {shieldMesh} from './shield.js';
import {clamp,lerp,rand,smooth,angDiff,pick} from './util.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),PI=Math.PI;
const A1='陳佑任',B1='李致晴',MT={};
const mt=(k,c,r=.85)=>{if(!MT[k]){MT[k]=new T.MeshStandardMaterial({color:c,roughness:r});MT[k]._shared=true}return MT[k]};
const GE={};const ge=(k,f)=>{if(!GE[k]){GE[k]=f();GE[k]._sharedGeo=true}return GE[k]};
// 裝備：橘色救生衣或灰藍背心、黃臂章、工程帽
export function gearUp(n,o={}){const b=n.b,add=(p,g,m,x,y,z,rx=0,ry=0,rz=0)=>{const e=new T.Mesh(g,m);e.position.set(x,y,z);e.rotation.set(rx,ry,rz);e.castShadow=true;p.add(e);return e};
 const vc=o.cg?mt('cg',0x1d3a5e):mt('lv',0xb4491c,.85),dk=mt('dk',0x1b1d1f),rf=mt('rf',0xd8d6c8,.4);
 if(o.vest!==0){for(const s of[-1,1]){add(b.chest,ge('vp',()=>new T.BoxGeometry(.135,.30,.060,2,3,1)),vc,s*.082,.03,.118,-.06,s*.18);add(b.chest,ge('vr',()=>new T.BoxGeometry(.137,.028,.064)),rf,s*.082,.085,.118,-.06,s*.18);add(b.chest,ge('vs',()=>new T.BoxGeometry(.070,.045,.25)),vc,s*.105,.178,.005)}add(b.chest,ge('vb',()=>{const s=new T.Shape();s.moveTo(-.125,-.16);s.quadraticCurveTo(-.155,-.16,-.152,-.12);s.lineTo(-.135,.03);s.quadraticCurveTo(-.15,.09,-.122,.155);s.quadraticCurveTo(-.10,.175,-.075,.155);s.quadraticCurveTo(0,.095,.075,.155);s.quadraticCurveTo(.10,.175,.122,.155);s.quadraticCurveTo(.15,.09,.135,.03);s.lineTo(.152,-.12);s.quadraticCurveTo(.155,-.16,.125,-.16);s.closePath();const g=new T.ExtrudeGeometry(s,{depth:.022,bevelEnabled:true,bevelThickness:.014,bevelSize:.012,bevelSegments:3,curveSegments:8});g.translate(0,0,-.011);return g}),vc,0,.03,-.128,.05);add(b.chest,ge('vbr',()=>new T.BoxGeometry(.20,.028,.008)),rf,0,.085,-.156,.05);add(b.chest,ge('vbs',()=>new T.BoxGeometry(.31,.024,.012)),dk,0,-.06,-.148,.05);add(b.chest,ge('vbl',()=>new T.BoxGeometry(.018,.10,.008)),dk,0,-.01,-.152,.05);for(const y of[-.06,.03])add(b.chest,ge('vt',()=>new T.BoxGeometry(.05,.022,.02)),dk,0,y,.150)}
 add(b.uaL,ge('ab',()=>new T.CylinderGeometry(.064,.060,.085,14,1,true)),new T.MeshStandardMaterial({color:o.arm??(o.cg?0xe8e4d8:0xe8c020),roughness:.9,side:T.DoubleSide}),0,-.13,0);
 if(o.hat){const h=mt('h'+o.hat,o.hat);add(b.head,ge('hd',()=>new T.SphereGeometry(.118,18,8,0,PI*2,0,PI*.5)),h,0,.085,.002).scale.set(1,1.02,1.16);add(b.head,ge('hb',()=>new T.CylinderGeometry(.128,.134,.012,20)),h,0,.085,.014).scale.set(1,1,1.18)}}
export class Mil extends NPC{
 constructor(G,o){super(G,o.lk||'civ',o.x,o.z,o.yaw||0,o.w);this.kind='mil';this.o=o;this.hp=this.max=o.hp||150;this.allyCombat=!o.calm;this.fr=1;this.tk=rand(.3);this.acd=rand(.5,1.5);this.atk=-1;this.gunner=/^(spg|xbow|revolver|t65|shotgun|mp5|pistol|t91)$/.test(o.w||'');gearUp(this,o);
  if(o.w=='kspear'||o.w=='spear'){this.wm.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(V(-1,0,0),V(0,0,1),V(0,1,0))).multiply(new T.Quaternion().setFromEuler(new T.Euler(-PI/2,0,0)));this.pole=1;this.isGun=true;this.grip=V(0,.40,0)}
  if(o.shield){const s=this.shM=shieldMesh(o.shield);s.position.set(.10,1.06,.40);s.rotation.y=PI;this.fall.add(s)}}
 dropS(){if(!this.shM)return;this.fall.remove(this.shM);this.shM=null;this.G.item(this.o.shield,this.pos.x+rand(-.4,.4),this.pos.z+rand(-.4,.4),{gy:this.pos.y+.5})}
 hit(h){if(this.dead||this.lying)return{};if(h.by==='player'||h.by===undefined&&h.melee){this.G.mil?.provoke(this,h);this.flinch(h.dir||V(0,0,1),.6,'chest');return{}}if(h.by==='ally')return{};
  if(this.shM&&h.dir&&(-h.dir.x*Math.sin(this.yaw)-h.dir.z*Math.cos(this.yaw))>.35&&Math.random()<.85){this.G.audio.play('block',{p:this.pos,v:.7});return{}}
  const r=super.hit({...h,dmg:h.dmg*.8});if(r.killed){this.dropS();this.G.mil?.lost(this)}else this.flinch(h.dir||V(0,0,1),.8,'chest');return r}
 scan(){let b=null,bd=this.o.rng||(this.gunner?24:15);for(const e of this.G.enemies){if(e.dead||e.gone||e.crit||e.kind=='ifv'||/^mil/.test(e.kind))continue;const d=e.pos.distanceTo(this.pos);if(d<bd&&(d<2||this.G.world.los(this.chest(V()),e.chest(V())))){bd=d;b=e}}return b}
 path(x,z,dt,sp){const W=this.G.world;this.rp=(this.rp||0)-dt;if(this.rp<0||!this.pa){this.rp=rand(.5,.8);this.pa=W.path(this.pos,{x,z});this.pi=1}const n=this.pa&&this.pa[this.pi];if(!n)return[0,0,0];const dx=n.x-this.pos.x,dz=n.z-this.pos.z,d=Math.hypot(dx,dz);if(d<.35){this.pi++;return[dx/(d||1),dz/(d||1),sp]}this.face(n.x,n.z,dt,8);return[dx/d,dz/d,sp]}
 // 長槍：架式與突刺都靠雙手握桿
 spear(S,u,e=0){const k=u<0?0:u<.38?-smooth(0,.38,u)*.35:u<.55?lerp(-.35,1,smooth(.38,.55,u)):1-smooth(.62,1,u);S.st='gun';S.grip=true;S.hr=[.05+Math.max(0,k)*.10,-.30,0];S.gun={h:[-.17,1.06+Math.max(0,k)*.14,.06+k*.34],d:[.06,-.02+e,1],p:[-.8,-1,-.15],k:u<0?12:26};const pv=S.pose;S.pose=(T0,t)=>{pv&&pv(T0,t);T0.spine=[.12+Math.max(0,k)*.16,-.14,0];T0.chest=[.04,-.28+Math.max(0,k)*.22,0];T0.head=[-.06,.12,0]}}
 update(dt){const G=this.G,p=G.player;if(this.rd||this.lying){super.update(dt);return}
  const F=G.mil,t=G.time;if((this.tk-=dt)<0){this.tk=.28;this.tgt=this.o.calm||G.cine?null:this.scan()}let T0=this.tgt;if(T0&&(T0.dead||T0.gone||T0.crit))T0=this.tgt=null;
  let S={grip:false},mx=0,mz=0,sp=0;this.acd-=dt;
  if(T0&&this.mode!='go'){// 交戰
   const dx=T0.pos.x-this.pos.x,dz=T0.pos.z-this.pos.z,d=Math.hypot(dx,dz)||1;S.look={x:T0.pos.x,y:T0.pos.y+1.4,z:T0.pos.z};if(!T0.aware&&T0.alert&&d<16)T0.alert(true);if(F&&t-(F.shT||-9)>(F.gap||5)&&this.pos.distanceTo(p.pos)<(F.far||99)&&Math.random()<.02){F.shT=t;G.ui.bark(F.nm||'民兵',pick(F.cry||['暴民在這邊！圍住！','不要讓他們跑進巷子！','長槍往前！站成一排！','保護後面的人！']))}
   if(this.gunner){this.face(T0.pos.x,T0.pos.z,dt,9);const ev=Math.atan2((T0.pos.y+1.2)-(this.pos.y+1.35),d);gunAim(S,this.wk=='spg'?'t65':this.wk,ev);if(d<4.2){mx=-dx/d;mz=-dz/d;sp=1.7}if(this.acd<0&&Math.abs(angDiff(this.yaw,Math.atan2(dx,dz)))<.3){const hp=this.wk=='spg';this.acd=hp?rand(2.8,4.2):this.o.fast?((this.bq=((this.bq||0)+1)%3)?.13:rand(1.0,2.2)):rand(1.2,2.2);const mz2=this.wm.localToWorld(V(0,.045,hp?-1.1:-.2)),dd=T0.chest(V()).sub(mz2).normalize(),s=.045;dd.x+=rand(-s,s);dd.y+=rand(-s,s)*.5;dd.z+=rand(-s,s);G.bullet(mz2,dd.normalize(),{dmg:hp?74:this.wk=='shotgun'?58:this.o.fast?17:30,from:'ally',mz:mz2,stag:hp?1.8:1});if(hp){G.audio.play('swing',{p:this.pos,v:1,w:.7});G.audio.play('clank',{p:this.pos,v:.35})}else{G.fx.muzzle(mz2,dd,.7);G.audio.play('gun',{g:this.wk=='revolver'?'pistol':this.wk,p:this.pos})}}}
   else{const R=2.5;this.face(T0.pos.x,T0.pos.z,dt,d<4?10:0);if(this.atk>=0){this.atk+=dt/.72;if(!this.did&&this.atk>.46){this.did=1;if(d<R+.5){const dir=V(dx/d,0,dz/d);const r=T0.hit({dmg:rand(26,36),stag:1.25,dir,p:T0.chest(V()),kind:'stab',melee:true,by:'ally'});if(!r.blocked){G.fx.blood(T0.chest(V()),dir,8,.7);G.audio.play('flesh',{p:T0.pos,cut:1,v:.8})}else G.audio.play('block',{p:T0.pos})}}if(this.atk>=1){this.atk=-1;this.acd=rand(.5,1.2)}}
    else if(d>R){const h=this.o.home,lk=this.o.leash;if(lk&&h&&Math.hypot(T0.pos.x-h[0],T0.pos.z-h[1])>lk){if(Math.hypot(h[0]-this.pos.x,h[1]-this.pos.z)>.6)[mx,mz,sp]=this.path(h[0],h[1],dt,2.8);this.face(T0.pos.x,T0.pos.z,dt,6)}else[mx,mz,sp]=this.path(T0.pos.x,T0.pos.z,dt,d>6?4.2:2.6)}else if(d<1.35){mx=-dx/d;mz=-dz/d;sp=1.5}if(this.atk<0&&d<R+.15&&this.acd<0){this.atk=0;this.did=0;G.audio.play('swing',{p:this.pos,v:.7})}this.pole?this.spear(S,this.atk):S.pose=q=>{q.uaR=[-1.2,0,-.3];q.faR=[-1.4,0,0]}}
   for(const e of G.npcs)if(e!==this&&e.allyCombat&&!e.dead){const ax=this.pos.x-e.pos.x,az=this.pos.z-e.pos.z,q=Math.hypot(ax,az);if(q<.95&&q>.01){mx+=ax/q*.8;mz+=az/q*.8;sp=Math.max(sp,1.3)}}
  }else if(this.mode!='go'&&this.sq){// 巡邏：領隊走路線，其他人跟在後面
   const q=this.sq,lead=q.m.find(m=>!m.dead),far=Math.hypot(p.pos.x-this.pos.x,p.pos.z-this.pos.z);this.atk=-1;
   if(q.stop){if(q.stop.pos)this.face(q.stop.pos.x,q.stop.pos.z,dt,5);S.look=q.stop.eye?q.stop.eye(V()):null}
   else if(this===lead){const g=q.r[q.i%q.r.length],gap=q.esc&&far>10?1:0;if(gap){this.face(p.pos.x,p.pos.z,dt,4)}else if(Math.hypot(g[0]-this.pos.x,g[1]-this.pos.z)<1.1){if(!q.esc||q.i<q.r.length-1){q.i++;this.pa=null;q.w=q.esc?0:rand(1,3.5)}}else if((q.w=(q.w||0)-dt)<0)[mx,mz,sp]=this.path(g[0],g[1],dt,q.esc?far<4?2.9:2.2:1.35)}
   else if(lead){const k=q.m.filter(m=>!m.dead).indexOf(this),a=lead.yaw,bx=lead.pos.x-Math.sin(a)*k*1.25+Math.cos(a)*(k%2?.7:-.7),bz=lead.pos.z-Math.cos(a)*k*1.25-Math.sin(a)*(k%2?.7:-.7),d=Math.hypot(bx-this.pos.x,bz-this.pos.z);if(d>.9||this.mv9){this.mv9=d>.5;const w=this.G.world,i=w.idx(bx,bz),g=i>=0&&!w.blk[i]?[bx,bz]:[lead.pos.x,lead.pos.z];[mx,mz,sp]=this.path(g[0],g[1],dt,d>4?3.8:d>1.8?2.4:1.4)}}
   if(q.alert)this.pole?this.spear(S,-1):this.gunner&&gunAim(S,this.wk=='spg'?'t65':this.wk,0);else this.carry(S)
  }else{if(this.mode!='go'&&!this.pose&&!this.lookT&&!this.lookP&&this.o.home){const d=Math.hypot(this.o.home[0]-this.pos.x,this.o.home[1]-this.pos.z);if(d>.8){[mx,mz,sp]=this.path(this.o.home[0],this.o.home[1],dt,2.2);this.carry(S);this.step(mx,mz,dt,sp);this.anim(dt,S);return}else if(this.o.yaw!=null)this.yaw+=angDiff(this.yaw,this.o.yaw)*(1-Math.exp(-3*dt))}
   if(this.drill!=null){const u=((t*.55+this.drill*0)%1.6);S.pose=null;this.spear(S,u<1?u:-1);this.step(0,0,dt,0);this.anim(dt,S);return}
   if(this.mode=='go'){const n=(this.gt-=dt)<0?null:this.pa&&this.pa[this.pi];if(!n){this.mode='idle';this.res&&this.res();this.res=null}else{const dx=n.x-this.pos.x,dz=n.z-this.pos.z,d=Math.hypot(dx,dz);if(d<.3)this.pi++;else{mx=dx/d;mz=dz/d;sp=this.sp;this.face(n.x,n.z,dt,9)}}}
   else if(this.lookT){const L=this.lookT;S.look=L.eye?L.eye(V()):L.headP?L.headP(V()):null;this.face(L.pos.x,L.pos.z,dt,5)}
   if(this.sit)S.crouch=1;if(this.pose)S.pose=this.pose;else if(this.ready)this.pole?this.spear(S,-1):gunAim(S,this.wk=='spg'?'t65':this.wk,0);else this.carry(S)}
  this.step(mx,mz,dt,sp);this.anim(dt,S)}
 carry(S){if(!this.wm)return;if(this.pole){S.st='gun';S.grip=false;S.gun={h:[-.24,1.02,.16],d:[.06,1,.10],p:[-.8,-.9,-.2],k:10}}else gunCarry(S,this.wk=='spg'?'t65':this.wk)}
}
export class Faction{
 constructor(G){this.G=G;this.st='wary';this.L=[];this.sus=0;this.warn=0;this.t=0;G.mil=this;const w=G.world;w.tick.push(dt=>{if(G.mil===this&&G.world===w&&!G.player.dead)this.update(dt)})}
 add(o){const m=new Mil(this.G,o);this.G.npcs.push(m);this.L.push(m);if(this.st=='host')this.turn(m);return m}
 squad(at,r,M,o={}){const q={r,i:0,w:0,m:[],...o};M.forEach((e,i)=>{const m=this.add({x:at[0]+(i%2)*.9,z:at[1]+i*.9,yaw:o.yaw||0,...e});m.sq=q;q.m.push(m)});return q}
 get live(){return this.L.filter(m=>!m.dead&&!m.gone)}
 near(r=45){const p=this.G.player;return this.live.filter(m=>m.pos.distanceTo(p.pos)<r&&this.G.world.los(p.eye(V()),m.chest(V())))}
 // 玩家開槍：接觸前只要民兵看得到，就認定是暴民
 fired(){if(this.st=='wary'&&this.near(60).length)this.host('開槍')}
 provoke(n,h){if(this.st=='host')return;const G=this.G;if(this.st=='ally'||this.st=='cold'){if(G.time-(this.pv||-9)<.5)return;this.pv=G.time;this.pn=(this.pn||0)+1;if(this.pn<3){G.ui.bark(n.kind=='mil'?'民兵':'民眾',this.pn==1?'你打到自己人了！小心一點！':'再一次，我就當你是暴民！');return}}this.host('攻擊')}
 lost(m){const G=this.G;if(this.st=='ally'&&G.time-(this.lT||-99)>20){this.lT=G.time;G.ui.bark('民兵無線電','有人倒了！缺口那邊補一個人！')}}
 turn(m){const G=this.G,g=m.gunner;if(m.dead||m.gone)return;m.gone=true;const e=G.spawn(g?'milg':'mil',m.pos.x,m.pos.z,{vis:1,yaw:m.yaw,w:m.o.w,look:m.look,g:'mil',r:g?6:0,brave:1});e.pos.copy(m.pos);gearUp(e,m.o);if(m.o.shield){e.shd=1;const s=shieldMesh(m.o.shield);s.position.set(.10,1.06,.40);s.rotation.y=PI;e.fall.add(s);e.o.onDie=()=>{e.shd=0;e.fall.remove(s);G.item(m.o.shield,e.pos.x+.3,e.pos.z+.3,{gy:e.pos.y+.5})}}const d=e.pos.distanceTo(G.player.pos);G.wait(d<30?rand(.1,.6):rand(2,7)).then(()=>!e.dead&&e.alert(true));const i=G.npcs.indexOf(m);if(i>=0)G.npcs.splice(i,1);m.dispose();return e}
 host(why){const G=this.G;if(this.st=='host')return;this.st='host';this.why=why;G.ui.flash('民兵把你當成暴民了');G.audio.play('radio',{l:1});G.ui.bark('民兵無線電',why=='開槍'?'對方開槍！是暴民！全部的人，不要讓他們進來！':why=='衝撞'?'有人衝過來了！是暴民！擋住！':'他攻擊我們的人！全部圍過去！');for(const m of this.live)this.turn(m);this.L=[];for(const n of G.npcs)if(n.fr&&n.kind!='mil'){n.fear=1}this.onHost?.()}
 // 雅涵出面作證後停火
 truce(){const G=this.G;this.st='cold';this.pn=1;for(const e of [...G.enemies])if(/^mil/.test(e.kind)&&!e.dead&&!e.gone){const m=this.add({x:e.pos.x,z:e.pos.z,yaw:e.yaw,w:e.wk||'kspear',lk:e.look,vest:1});m.o.home=[e.pos.x,e.pos.z];e.gone=true;e.root.visible=false;const i=G.enemies.indexOf(e);if(i>=0)G.enemies.splice(i,1);e.dispose()}}
 update(dt){const G=this.G,p=G.player,W=G.world;this.t-=dt;
  if(this.st=='wary'&&!G.cine&&this.watch){const N=this.near(34);if(N.length){const n=N.reduce((a,b)=>a.pos.distanceTo(p.pos)<b.pos.distanceTo(p.pos)?a:b),d=n.pos.distanceTo(p.pos),dx=(n.pos.x-p.pos.x)/d,dz=(n.pos.z-p.pos.z)/d,ap=p.vel.x*dx+p.vel.z*dz,f=p.fwd(V()),aim=p.adsT&&p.adsK>.4&&(f.x*dx+f.z*dz)>.94;
    const k=(ap>3.9&&d<26?(d<12?1.5:.75):0)+(aim?.55:0)+(p.st=='charge'&&d<7?.8:0);this.sus=clamp(this.sus+(k?k*dt*.62:-dt*.22),0,1.01);if(k)G.threat(n,this.sus);
    if(this.sus>.30&&this.warn<1){this.warn=1;this.G.ui.bark('民兵',aim?'槍放下！把槍放下！':'站住！不要用跑的！');G.ui.hint(aim?'放開右鍵，把槍放低':'放慢腳步，用走的靠近')}if(this.sus>.66&&this.warn<2){this.warn=2;this.G.ui.bark('民兵','最後一次！再過來就當你是暴民！')}if(this.sus<.1)this.warn=0;if(this.sus>=1)this.host(aim?'舉槍':'衝撞')}}
  if(this.t>0)return;this.t=.35;
  // 暴民、逃兵看到民兵或平民就動手；離主角遠的衝突不算進主角的戰鬥狀態
  const M=this.live;for(const e of G.enemies){if(e.dead||e.gone||/^mil/.test(e.kind)||!e.alert||e.crit)continue;const pd=e.pos.distanceTo(p.pos);let nd=99;for(const m of M){const d=m.pos.distanceTo(e.pos);if(d<nd)nd=d;if(!e.aware&&d<13&&!e.o.hold&&!e.o.kid&&W.los(e.headP(V()),m.chest(V())))e.alert(true)}
   e.far9=e.aware&&(e.tgt&&e.tgt!==p&&pd>13||pd>34);if(e.aware&&!e.o.hunt&&!e.o.war&&pd>30&&nd>17&&!W.los(e.headP(V()),p.eye(V()))){e.cool=(e.cool||0)+.35;if(e.cool>3){e.cool=0;e.aware=false;e.aw=0;e.far9=false;e.pa=null;e.tok=false;if(!e.rd)e.set(e.o.route?'patrol':'idle')}}else e.cool=0}}
}
// 平民：可以搭話，被主角攻擊就會引來民兵
export function folk(G,x,z,yaw,o={}){const n=G.npc(o.k||'civ',x,z,yaw);n.fr=1;n.noFight=true;n.mode='idle';n.hit=h=>{if(h.by==='player'||h.melee)G.mil?.provoke(n,h);return{}};if(o.sit)n.sit=1;if(o.seat)n.seat=o.seat;n.pose=o.pose||POSE[o.p||'stand'](G,n);if(o.L)chat(G,n,o.L);return n}
export const POSE={
 stand:(G,n)=>{const s=n.idleS;return T0=>{const t=G.time+s;T0.spine=[.03+Math.sin(t*.9)*.015,Math.sin(t*.4)*.08,0];T0.head=[Math.sin(t*.7)*.06,Math.sin(t*.5)*.35,0];T0.uaL=[-.10,0,.12];T0.faL=[-.25,0,0];T0.uaR=[-.12,0,-.12];T0.faR=[-.30,0,0]}},
 arms:(G,n)=>{const s=n.idleS;return T0=>{const t=G.time+s;T0.spine=[.02,Math.sin(t*.4)*.06,0];T0.head=[.04,Math.sin(t*.45)*.4,0];T0.uaL=[-.72,-.42,.10];T0.faL=[-1.62,0,0];T0.uaR=[-.66,.42,-.10];T0.faR=[-1.70,0,0]}},
 sit:(G,n)=>{const s=n.idleS;return T0=>{const t=G.time+s;T0.spine=[.24+Math.sin(t)*.02,0,0];T0.head=[.14,Math.sin(t*.4)*.3,0];T0.uaL=[-.85,-.15,.15];T0.faL=[-.75,0,0];T0.uaR=[-.85,.15,-.15];T0.faR=[-.75,0,0]}},
 work:(G,n)=>{const s=n.idleS;return T0=>{const t=G.time*3+s,a=Math.sin(t)*.16,b=Math.cos(t*.8)*.14;T0.spine=[.30,a*.2,0];T0.chest=[.12,0,0];T0.head=[.24,b*.3,0];T0.uaL=[-.85+a,-.16,.12];T0.faL=[-.85+b,0,0];T0.uaR=[-.85-a,.16,-.12];T0.faR=[-.80-b,0,0]}},
 talk:(G,n)=>{const s=n.idleS;return T0=>{const t=G.time+s,a=Math.sin(t*2.1),b=Math.sin(t*3+1);T0.spine=[.04,a*.05,0];T0.head=[Math.sin(t*1.6)*.06,a*.12,0];T0.uaL=[-.45+a*.22,.05,.2];T0.faL=[-1.1+b*.25,0,0];T0.uaR=[-.3-b*.15,0,-.18];T0.faR=[-.8+a*.2,0,0]}},
 cook:(G,n)=>{const s=n.idleS;return T0=>{const t=G.time*2.2+s;T0.spine=[.20,0,0];T0.head=[.28,0,0];T0.uaR=[-.95+Math.sin(t)*.12,.15+Math.cos(t)*.14,-.1];T0.faR=[-.75,0,0];T0.uaL=[-.3,-.3,.3];T0.faL=[-1.4,0,0]}},
 drag:(G,n)=>T0=>{const t=G.time*9,a=Math.sin(t)*.14;T0.spine=[-.10+a*.4,a,0];T0.head=[-.1,a*2,0];T0.uaR=[-1.35,.1,-.1];T0.faR=[-.35+a,0,0];T0.uaL=[-.8+a*2,.2,.5];T0.faL=[-1.1,0,0]},
 cower:()=>T0=>{T0.spine=[.5,0,0];T0.head=[.5,0,0];T0.uaL=[-2.2,0,.2];T0.faL=[-1.9,0,0];T0.uaR=[-2.2,0,-.2];T0.faR=[-1.9,0,0]}};
// 搭話：每次換一段，講到最後一段就重複
export function chat(G,n,L){let k=0,on=0;const nm=L[0],T9=L.slice(1);const it={p:V(n.pos.x,1.25,n.pos.z),r:1.9,label:'和'+nm+'說話',hold:0};it.fn=async()=>{if(!n.gone&&!n.dead&&G.inter.indexOf(it)<0)G.inter.push(it);if(on||n.gone||n.dead)return;if(G.mil?.st=='host'){G.ui.bark(nm,'走開！不要過來！');return}if(G.combat>.3){G.ui.bark(nm,'先躲起來！等一下再說！');return}on=1;const b=n.pose,lp=n.lookP;n.lookT=G.player;n.lookP=null;await G.say(T9[Math.min(k++,T9.length-1)].map(t=>Array.isArray(t)?t:[nm,t]));n.lookT=null;n.lookP=lp;on=0};G.inter.push(it);const w=G.world;w.tick.push(()=>{if(G.world===w&&!n.gone)it.p.set(n.pos.x,n.pos.y+(n.sit?.95:n.seat?1.05:1.25),n.pos.z)});n.talk=it;return it}
export const hush=(G,n)=>{if(n.talk){const i=G.inter.indexOf(n.talk);if(i>=0)G.inter.splice(i,1)}};
