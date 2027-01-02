// 路邊可以騎走的機車：從街上停好的機車裡挑幾台「鑰匙沒拔」的，閃雙黃燈提示。上下車、載致晴、換車都在這裡
import * as T from 'three';
import {Bike,scooterMesh} from './ride.js';
import {clamp,angDiff,rand} from './util.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),PI=Math.PI,fr=v=>v-Math.floor(v),hash=(x,z)=>fr(Math.sin(x*91.7+z*213.3)*9631.77);
// 沒有整排機車的章節，另外指定幾台：[x, z, 車頭方向]
const EXTRA={3:[[3,1.5,.3]],5:[[2.6,1.5,.15],[4,-36,.2]],10:[[-44,3,.3],[-41.6,5,.2],[-12,-120,.4],[8,-200,.1],[-30,-240,.6]],6:[[3,1.5,.2],[4,-55,.3],[3,-88,.2]]};
const COL=['#c9ccd0','#b9382c','#2f5d8a','#22262a','#d8d3c6','#3d6b57','#8a8f94','#c98a2e'];
let KEY,GLOW,seen=false;
const clear=(w,x,z,r=.85)=>{for(let a=-r;a<=r+.01;a+=r/2)for(let b=-r;b<=r+.01;b+=r/2){const k=w.idx(x+a,z+b);if(k<0||w.blk[k]||w.H[k]<-50)return false}return Math.abs(w.H[w.idx(x,z)])<.45};
// 在街車合批之前呼叫：選中的車改成獨立模型
export function pickRides(w){const G=w.G,n=G.level,LO=!!G.q.low;w.rides=[];if(n===7||n===1||n===8||n===9||n===11||n===12||n===13||n===14||n===4||n==null||!w.blk||!w.cp0)return;
 const out=(x,z,ry)=>{if(clear(w,x,z,.7))return[x,z];for(let d=1;d<3.9;d+=.4)for(const e of[-1,1]){const X=x-Math.sin(ry)*d*e,Z=z-Math.cos(ry)*d*e;if(clear(w,X,Z))return[X,Z]}return null};
 const max=LO?3:n===4?8:6,gap=LO?34:19,ok=(x,z)=>w.rides.every(r=>Math.hypot(r.x-x,r.z-z)>gap),add=(x,z,ry,c,v,f)=>{const o=out(x,z,ry);if(!o||!w.path({x:w.cp0[0],z:w.cp0[1]},{x:o[0],z:o[1]}))return false;w.rides.push({x,z,ry,c,v,out:o,own:!f});return true};
 for(const[x,z,ry]of EXTRA[n]||[]){const k=w.free(x,z,14);if(k<0)continue;const q=w.pos(k);for(const[a,b]of[[0,0],[1.2,0],[-1.2,0],[0,1.2],[0,-1.2],[2.4,0],[-2.4,0]])if(clear(w,q.x+a,q.z+b,.7)&&add(q.x+a,q.z+b,ry,COL[hash(x,z)*8|0],0))break}
 const F=(w.flt||[]).filter(f=>!f[4]&&!(n===0&&f[1]>-3)).sort((a,b)=>hash(a[0],a[1])-hash(b[0],b[1]));
 for(const f of F){if(w.rides.length>=max)break;if(!ok(f[0],f[1]))continue;if(add(f[0],f[1],f[2],new T.Color(...f[3]),f[5]??(hash(f[1],f[0])*2|0),1)){w.flt.splice(w.flt.indexOf(f),1);const r=w.rides.at(-1);r.box=w.boxes.find(b=>Math.abs((b.x0+b.x1)/2-f[0])<.02&&Math.abs((b.z0+b.z1)/2-f[1])<.02&&b.surf=='metal')}}
}
// 關卡載好後建立模型與互動點
export function setupRides(G){const w=G.world;G.ride=null;G.rode=0;if(!w.rides?.length)return;
 KEY=KEY||(()=>{const m=new T.MeshStandardMaterial({color:0xd2d5d8,metalness:.9,roughness:.3}),r=new T.MeshStandardMaterial({color:0xc42a1c,roughness:.6}),g=[[new T.BoxGeometry(.03,.034,.008),m],[new T.BoxGeometry(.022,.11,.006),r]];return()=>{const k=new T.Group();g.forEach(([q,a],i)=>{const o=new T.Mesh(q,a);o._sharedGeo=true;o.position.y=-i*.075;k.add(o)});return k}})();
 GLOW=GLOW||(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),d=g.createRadialGradient(32,32,1,32,32,32);d.addColorStop(0,'#fff');d.addColorStop(.18,'rgba(255,190,80,.9)');d.addColorStop(1,'rgba(255,120,0,0)');g.fillStyle=d;g.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
 const base=m=>{const k=KEY();k.position.set(.075,.90,-.335);m.add(k);const L=[];for(const[x,y,z]of[[.20,.80,-.58],[-.20,.80,-.58],[.13,.66,.92],[-.13,.66,.92]]){const s=new T.Sprite(new T.SpriteMaterial({map:GLOW,color:0xffa030,blending:T.AdditiveBlending,transparent:true,depthWrite:false,fog:false}));s.position.set(x,y,z);s.scale.setScalar(.30);m.add(s);L.push(s)}return{k,L}};
 for(const r of w.rides){const m=r.mesh=scooterMesh('#fff',r.v%2);m.children[0].material.color.set(r.c);m.position.set(r.x,0,r.z);m.rotation.set(0,r.ry,-.10,'YXZ');G.scene.add(m);Object.assign(r,base(m));if(!r.box)r.box=w.col(r.x,0,r.z,1,1,1,{surf:'metal',see:true});fit(r,r.x,r.z,r.ry);offer(G,r)}
 let nt=0;w.tick.push(dt=>{const p=G.player,on=fr(G.time*1.25)<.5;for(const r of w.rides){const riding=G.ride===r,d=Math.hypot(r.x-p.pos.x,r.z-p.pos.z),b=!riding&&on&&!r.bike?.down;for(const s of r.L)s.visible=b;r.k.rotation.z=Math.sin(G.time*2+r.x)*.12;r.k.visible=!riding;
   if(!seen&&!riding&&d<8&&G.playing&&!G.cine){seen=true;G.ui.hint('閃黃燈的機車鑰匙沒拔，靠近按 {use} 就能騎走')}}
  const r=G.ride;if(!r)return;const b=r.bike;if(!b.on)return;r.x=b.pos.x;r.z=b.pos.z;
  // 引擎聲會引來附近的人
  if((nt-=dt)<0){nt=.6;const R=9+Math.abs(b.v)*.7;for(const e of G.enemies)if(!e.dead&&!e.aware&&e.hear&&!e.o?.script)e.hear(b.pos,Math.min(R,24))}
  const z=G.ally;if(r.pas){if(r.pas!==z||r.pas.mode!=='ride'||r.pas.gone)unseat(G,r);else r.pas.pos.copy(b.pos)}
  else if(z&&/^zhi/.test(z.kind)&&z.mode=='follow'&&!z.isGone&&Math.abs(b.v)<3&&z.pos.distanceTo(b.pos)<2.8&&!b.pull&&!G.cine)seat(G,r)})}
function fit(r,x,z,ry){const C=Math.abs(Math.cos(ry)),S=Math.abs(Math.sin(ry)),a=(C*.5+S*1.6)/2,b=(S*.5+C*1.6)/2;Object.assign(r.box,{x0:x-a,x1:x+a,z0:z-b,z1:z+b,on:true})}
function seat(G,r){const z=G.ally;r.pas=z;z.mode='ride';z.root.visible=false;r.bike.seat2(z.kind);if(!r.said){r.said=1;G.ui.bark('李致晴',['坐好了，走！','騎慢一點喔。','抓緊了。'][Math.random()*3|0])}}
function unseat(G,r){const z=r.pas,b=r.bike;r.pas=null;b.seat2(null);if(!z||z.gone||z.dead)return;z.root.visible=true;const s=Math.sin(b.yaw),c=Math.cos(b.yaw);let q=b.pos;for(const[a,d]of[[-1.2,.3],[1.2,.3],[0,1.6]]){const X=b.pos.x+c*a+s*d,Z=b.pos.z-s*a+c*d,k=G.world.idx(X,Z);if(k>=0&&!G.world.blk[k]){q=V(X,b.pos.y,Z);break}}if(z.mode=='ride'){z.pos.copy(q);z.mode='follow';z.pa=null}}
function offer(G,r){const y=r.bike?r.bike.pos.y:0;G.opt(r.x,y+.85,r.z,r.bike?'騎上機車':'騎走這台（鑰匙沒拔）',()=>take(G,r),{r:2.2})}
function take(G,r){const w=G.world,p=G.player;if(p.ride||p.dead)return;r.box.on=false;
 if(!r.bike){const b=r.bike=new Bike(G,r.x,r.z,r.ry,{m:r.v%2,road:null});G.scene.remove(b.mesh);b.mesh=r.mesh;b.fb.children[0].material.color.set(r.c);b.dist=600+rand(700);
  // 從車陣裡牽出來，車頭轉向目標那一側
  const g=G.mark||G.objP||{x:p.pos.x-Math.sin(p.yaw)*20,z:p.pos.z-Math.cos(p.yaw)*20},ty=Math.atan2(-(g.x-r.out[0]),-(g.z-r.out[1]));const Y=[r.ry,r.ry+PI/2,r.ry-PI/2,r.ry+PI].reduce((a,q)=>Math.abs(angDiff(q,ty))<Math.abs(angDiff(a,ty))?q:a);
  b.pull={t:0,x0:r.x,z0:r.z,x1:r.out[0],z1:r.out[1],y0:r.ry,dy:angDiff(r.ry,Y)}}
 const b=r.bike;b.off=()=>{G.ride=null;if(r.pas)unseat(G,r);r.x=b.pos.x;r.z=b.pos.z;fit(r,r.x,r.z,b.yaw);offer(G,r)};G.ride=r;G.rode=1;b.mount();G.audio.play('crank',{v:.6});
 if(!G.rideT){G.rideT=1;G.ui.hint(p.touch?'左搖桿：往前推加速、往後拉煞車、左右轉向。停下來按「互動」下車':'W 油門、S 煞車、A D 壓車轉彎，空白鍵甩尾，Shift 趴低衝到 105。{attack} 揮擊旁邊的人，V 換視角，停下來按 {use} 下車')}}
export function clearRides(G){const w=G.world;for(const r of w?.rides||[]){if(r.bike){r.bike.on=false;r.bike.off=null;r.bike.dispose()}if(r.mesh)G.scene.remove(r.mesh)}G.ride=null;for(const k of['river','eng','engn','ewind','skid'])G.audio.loop(k,0)}
