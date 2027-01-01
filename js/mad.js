// 被毒煙薰到精神失常的人：平常發呆、面壁、自言自語；一察覺就尖叫衝刺，不試探、不後退、不逃
import * as T from 'three';
import {clamp,rand,pick,angDiff,smooth} from './util.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),A=V(),PI=Math.PI;
const MUM=['……好燙……好燙……','……水……給我水……','……下班了沒有……','……燈怎麼都關了……','……他們說沒有外洩……沒有外洩……','……媽……我看不到……','……不要按那個……不要按……','……喉嚨……喉嚨在燒……'];
let HAT;const hat=c=>{HAT=HAT||(()=>{const g=new T.Group(),m=new T.MeshStandardMaterial({color:0xffffff,roughness:.45}),A=(q,x,y,z,rx=0)=>{const e=new T.Mesh(q,m);e.position.set(x,y,z);e.rotation.x=rx;e.castShadow=true;g.add(e)};A(new T.SphereGeometry(.128,18,10,0,PI*2,0,PI*.5).scale(.94,1,1.13),0,0,0);A(new T.CylinderGeometry(.142,.150,.014,22).scale(.94,1,1.13),0,.002,.004);A(new T.CylinderGeometry(.075,.075,.010,18,1,false,-PI/2,PI),0,-.002,.118,.10);for(const x of[-.024,0,.024]){const q=new T.TorusGeometry(.1265,.0065,6,22,PI*.62);q.rotateZ(PI*.19);q.rotateY(PI/2);q.scale(1,1,1.13);A(q,x,x?-.003:.001,0)}g.traverse(o=>{if(o.isMesh){o._sharedGeo=true}});return g})();const o=HAT.clone();const m=new T.MeshStandardMaterial({color:c,roughness:.72});o.traverse(q=>{if(q.isMesh){q.material=m;q._sharedGeo=true}});return o};
// 頭戴裝備在寫實頭骨上的位置
export const HEAD={y:.070,z:-.006};
export function initMad(e){e.o.brave=1;e.nohelp=1;e.mood={anger:.7,open:.35};e.sm=rand(.92,1.12);const k=e.look.real;if(k=='w1'){const h=hat(pick([0xb08a28,0xb08a28,0xa8aaa4,0x355684]));h.position.set(0,HEAD.y,HEAD.z);h.rotation.set(rand(-.10,.02),rand(-.12,.12),rand(-.07,.07));h.scale.set(.84,.94,.83);e.b.head.add(h);e.hat=h}e.act=e.o.act||pick(['sway','sway','rock','wall'])}
const rush=(e,q)=>{e.st='rush';e.t=0;e.path=null;e.pt9=0};
export function madStep(e,dt,pd){const G=e.G,p=G.player,W=G.world,st=e.st;
 if(st=='stagger'||st=='down'||st=='crawl')return false;
 const S={grip:false};let mx=0,mz=0,sp=0;const tm=G.time+e.idleS*3;
 // 翻過管架：手先搭上去、撐起、落地
 if(e.cl9){const c=e.cl9;c.t+=dt/c.d;const u=clamp(c.t),a=smooth(0,.42,u),b=smooth(.42,.62,u),f=smooth(.62,1,u),k=a*.30+b*.30+f*.40;e.pos.set(c.x0+(c.x1-c.x0)*k,c.h*(a*.85+b*.15)*(1-f*f),c.z0+(c.z1-c.z0)*k);e.vel.set(0,0,0);e.yaw=Math.atan2(c.x1-c.x0,c.z1-c.z0);e.root.position.copy(e.pos);e.root.rotation.y=e.yaw;const j=Math.sin(tm*26)*.06;S.k=22;S.crouch=u>.3&&u<.72?.8:0;S.pose=T0=>{T0.spine=[.25+b*.35-f*.1,j,0];T0.chest=[.1,0,0];T0.head=[-.35,j*2,.1];T0.uaL=[-2.6*(1-b)-.9*b,0,.25];T0.uaR=[-2.4*(1-b)-.9*b,0,-.25];T0.faL=[-.35-b*.6,0,0];T0.faR=[-.35-b*.6,0,0];T0.thL=[-.5-.9*a*(1-f),0,.1];T0.shL=[.9*a*(1-f),0,0]};e.anim(dt,S);if(u>=1){e.cl9=null;e.st='rush';e.t=.3;e.pos.y=W.ground(e.pos.x,e.pos.z,1)}return true}
 // ---- 還沒察覺 ----
 if(!e.aware){
  e.th9=(e.th9||rand(.2))-dt;if(e.th9<0&&!G.cine&&!p.dead&&!e.o.hold){e.th9=.12;const a=Math.abs(angDiff(e.yaw,Math.atan2(p.pos.x-e.pos.x,p.pos.z-e.pos.z))),R=(e.o.see||8.5)*(p.crouch>.5?.55:1)*(p.light?1.25:1);if(Math.abs(p.pos.y-e.pos.y)<1.6&&(pd<R&&a<1.2||pd<2.1&&a<2.4)&&W.los(e.headP(V()),p.eye(V())))e.alert();else if(st=='alert'&&e.lookP&&e.t>.7&&(e.aw>.35||pd<6)&&W.los(e.headP(V()),p.eye(V())))e.alert()}
  if(st=='alert'&&e.lookP){e.face(e.lookP.x,e.lookP.z,dt,3);S.pose=T0=>{T0.head=[.1,Math.sin(tm*7)*.05,.45];T0.neck=[0,0,.15];T0.uaL=[-.1,0,.12];T0.uaR=[-.1,0,-.12]};if(e.t>3)e.set('idle')}
  else{const k=e.act,s=Math.sin(tm*1.3),j=Math.sin(tm*23)*.02;
   if(k=='rock'){S.crouch=1;S.pose=T0=>{T0.spine=[.42+Math.sin(tm*2.6)*.14,0,0];T0.chest=[.28,0,0];T0.head=[.35+j,0,0];T0.uaL=[-1.2,-.5,.1];T0.faL=[-1.9,0,0];T0.uaR=[-1.2,.5,-.1];T0.faR=[-1.9,0,0]}}
   else if(k=='wall')S.pose=T0=>{const b=Math.max(0,Math.sin(tm*2.1));T0.spine=[.10+b*b*.12,0,0];T0.neck=[.1+b*b*.25,0,0];T0.head=[.16+b*b*.22,j,0];T0.uaL=[.05,0,.06];T0.uaR=[.05,0,-.06];T0.faL=T0.faR=[-.12,0,0]};
   else S.pose=T0=>{T0.spine=[.16,s*.12,s*.10];T0.chest=[.1,0,-s*.08];T0.neck=[.1,0,.22];T0.head=[.12+j,s*.2,.30];T0.uaL=[-.15+s*.1,0,.1];T0.faL=[-.55+j*3,0,0];T0.haL=[.4,0,0];T0.uaR=[.05-s*.1,0,-.08];T0.faR=[-.2,0,0]};
   if(k=='wander'){const c=e.o.at||(e.o.at=[e.pos.x,e.pos.z]);if(!e.wp||(e.wt-=dt)<0){e.wt=rand(3,7);const a=rand(6.28);e.wp=[c[0]+Math.cos(a)*2.4,c[1]+Math.sin(a)*2.4]}const dx=e.wp[0]-e.pos.x,dz=e.wp[1]-e.pos.z,d=Math.hypot(dx,dz);if(d>.4){mx=dx/d;mz=dz/d;sp=.55;e.face(e.wp[0],e.wp[1],dt,2)}}
   if((e.mt=(e.mt??rand(2,9))-dt)<0){e.mt=rand(7,14);if(pd<13&&!G.cine){G.audio.play('moan',{p:e.pos,v:.5});if(!document.getElementById('sub').textContent&&G.time-(G.mumT||0)>6){G.mumT=G.time;G.ui.bark('……',pick(MUM))}}}}
  if(e.o.home&&st!='alert'){const h=e.o.home,d=Math.hypot(h[0]-e.pos.x,h[1]-e.pos.z);if(d<.5){e.o.at=[h[0],h[1]];if(h[2]!=null)e.yaw=h[2];e.o.home=null}else{if(!e.hp9)e.hp9=W.path(e.pos,{x:h[0],z:h[1]})||[],e.hi9=1;const n=e.hp9[e.hi9];if(n){const a=n.x-e.pos.x,b=n.z-e.pos.z,l=Math.hypot(a,b);if(l<.35)e.hi9++;else{mx=a/l;mz=b/l;sp=1.15;S.pose=null;e.face(n.x,n.z,dt,5)}}else e.o.home=null}}
  e.step(mx,mz,dt,sp);e.anim(dt,S);return true}
 // ---- 察覺之後 ----
 if(!e.scr){e.scr=1;e.st='scream';e.t=0;e.sl9=e.o.fast?.12:rand(.28,.5);G.audio.play('howl',{p:e.pos,v:1.1,f:rand(130,175)});for(const q of G.enemies)if(q!==e&&q.kind=='mad'&&!q.aware&&!q.dead&&!q.o.hold&&q.pos.distanceTo(e.pos)<7)G.wait(rand(.2,.7)).then(()=>!q.dead&&q.alert())}
 if(!/^(scream|rush|lunge|rec)$/.test(e.st))rush(e);
 const dx=p.pos.x-e.pos.x,dz=p.pos.z-e.pos.z,td=pd||1;S.look={x:p.pos.x,y:p.pos.y+p.h-.1,z:p.pos.z};
 if(e.st=='scream'){e.face(p.pos.x,p.pos.z,dt,9);const j=Math.sin(tm*40)*.05;S.k=20;S.pose=T0=>{T0.spine=[-.22,0,0];T0.chest=[-.25,0,j];T0.neck=[-.2,0,0];T0.head=[-.35,j*2,0];T0.uaL=[-.5,0,.75];T0.faL=[-1.1+j,0,0];T0.uaR=[-.5,0,-.75];T0.faR=[-1.1-j,0,0]};if(e.t>e.sl9)rush(e)}
 else if(e.st=='rush'){const D=e.D.sp*e.sm*(p.ride?1.15:1);let d=null;const see=td<11&&W.los(e.chest(A.clone()),p.eye(V()))&&Math.abs(p.pos.y-e.pos.y)<1;if(see&&td<5)d={x:dx/td,z:dz/td};else d=W.flowDir(e.pos.x,e.pos.z,A);if(!d){e.pt9-=dt;if(e.pt9<0){e.pt9=.8;e.path=W.path(e.pos,p.pos)}const n=e.path?.[1];e.stk=!n&&!see;d=n?V(n.x-e.pos.x,0,n.z-e.pos.z).normalize():{x:dx/td,z:dz/td}}else e.stk=0
  // 左右晃的直線衝刺
  const rd=p.ride;if(rd&&!e.stk){const eg=e.o.edge!=null&&rd.v>9&&rd.mid;const ex=eg?rd.mid(e.pos.z)+e.o.edge:p.pos.x,a=ex-e.pos.x,b=eg?(Math.abs(a)>.5?Math.sign(dz)*1.5:dz):dz,l=Math.hypot(a,b)||1;d={x:a/l,z:b/l}}const w=rd?0:Math.sin(tm*5.2)*(td>3?.22:0);mx=d.x-d.z*w;mz=d.z+d.x*w;sp=p.dead||e.stk?0:D*smooth(0,.35,e.t);e.face(e.pos.x+mx,e.pos.z+mz,dt,12);
  const u=Math.sin(tm*9),v=Math.cos(tm*9);S.pose=T0=>{T0.spine=[.34,u*.10,0];T0.chest=[.14,-u*.16,0];T0.neck=[-.25,0,0];T0.head=[-.22,v*.08,.12];T0.uaL=[-1.25+u*.35,.05,.32];T0.faL=[-.65-v*.3,0,0];T0.uaR=[-1.25-u*.35,-.05,-.32];T0.faR=[-.65+v*.3,0,0]};
  if((e.vt=(e.vt??rand(.6,2))-dt)<0){e.vt=rand(1.4,3);G.audio.play(Math.random()<.6?'howl':'shout',{p:e.pos,v:.8,f:rand(125,170)})}
  if(td<2.0&&!p.dead&&Math.abs(p.pos.y-e.pos.y)<1.2&&(G.madL||0)<G.time){e.st='lunge';e.t=0;e.did=0;e.sd9=Math.random()<.5?1:-1;G.madL=G.time+(G.diff.wind||1)*.26}else if(td<1.2)sp=0}
 else if(e.st=='lunge'){e.face(p.pos.x,p.pos.z,dt,e.t<.2?12:2);const k=smooth(0,.20,e.t),h=smooth(.20,.32,e.t),s=e.sd9;S.k=26;S.pose=T0=>{T0.spine=[.12+h*.42,s*(-.3*k+.8*h),0];T0.chest=[h*.2,s*(-.35*k+.8*h),0];T0.head=[-.2,0,0];const a=s>0?'R':'L',b=s>0?'L':'R',q=s>0?-1:1;T0['ua'+a]=[-1.9*k+.75*h,-q*.2,q*(.65*k-.9*h)];T0['fa'+a]=[-1.2*k+.8*h,0,0];T0['ua'+b]=[-1.35,0,-q*.35];T0['fa'+b]=[-1.0,0,0]};if(td>1.0){mx=dx/td;mz=dz/td;sp=e.t<.2?3.6:5.4}
  if(!e.did&&e.t>.25){e.did=1;const a=Math.abs(angDiff(e.yaw,Math.atan2(dx,dz)));if(td<1.85&&a<.95&&Math.abs(p.pos.y-e.pos.y)<1.3){const r=p.damage(e.D.dmg*rand(.85,1.15)*(e.wk?1.3:1)*(p.ride?p.ride.v>9?.35:1.7:1),e.pos,{melee:true});if(r=='parry'){const d=V(-dx/td,0,-dz/td);e.flinch(d,1.3,'chest',0);e.kb(d,3);e.set('stagger');e.rt='chest';e.sd=[rand(-1,1),rand(-1,1),1];e.sl=1.2}}else G.audio.play('swing',{p:e.pos,v:.5})}
  if(e.st=='lunge'&&e.t>.50){e.st='rec';e.t=0;e.rl=rand(.12,.42)*(G.diff.cd||1)}}
 else if(e.st=='rec'){e.face(p.pos.x,p.pos.z,dt,8);S.pose=T0=>{T0.spine=[.3,0,0];T0.head=[-.2,0,0];T0.uaL=[-.9,0,.3];T0.uaR=[-.9,0,-.3];T0.faL=T0.faR=[-1,0,0]};if(td<.95){mx=-dx/td;mz=-dz/td;sp=1.4}if(e.t>e.rl)rush(e)}
 for(const q of G.enemies){if(q===e||q.dead||q.gone||q.rd)continue;const ax=e.pos.x-q.pos.x,az=e.pos.z-q.pos.z,d2=ax*ax+az*az;if(d2<.42&&d2>1e-5){const d=Math.sqrt(d2),k=(.65-d)*.5*Math.min(1,dt*12);e.push(ax/d*k,az/d*k)}}
 if(pd<.9&&pd>.01&&Math.abs(p.pos.y-e.pos.y)<1.2){const k=(.9-pd)*Math.min(1,dt*10);e.push(-dx/pd*k,-dz/pd*k)}
 e.mood=e.mood||{};e.mood.open=.35+.3*Math.abs(Math.sin(tm*6));e.step(mx,mz,dt,sp*(G.diff.esp||1));e.anim(dt,S);return true}
