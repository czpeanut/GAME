// 第六章「山區」：改走內陸上古坑山路，被當地人攔下。聚落平台在 y=0，來路與北邊的溪谷都在下方。
// 座標：+x 東（山谷）、-x 西（上坡）、-z 北。開車路線是 paths[0]，北邊步道 paths[1]
import * as T from 'three';
import {Terra} from './terra.js';
import {Flora} from './flora.js';
import {Van} from './van.js';
import {own} from './sr.js';
import {Faction,Mil,folk,chat,hush,POSE} from './mil.js';
import {look} from './models.js';
import {extra,more,tie} from './hill2.js';
import {rand,clamp,lerp,damp,smooth,angDiff,pick} from './util.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),PI=Math.PI,Z='周幹事',ARM=0xf2eee2,LAN='小嵐',TH='老師的話';
const ROAD=[[30,-50.5,566],[18,-49.5,548],[2,-48,522],[-12,-45.6,490],[-32,-42.6,456],[-27,-39.4,418],[2,-36,390],[31,-32.6,360],[33,-28.6,318],[6,-25,288],[-27,-21.4,262],[-36,-17.6,228],[-16,-14,196],[15,-10.6,172],[28,-7.2,140],[14,-3.4,116],[2.5,-1.6,102],[0,-1.6,88],[0,-1.6,74],[0,-.1,56],[0,0,40],[1,0,10],[2,0,-20],[5,0,-46],[7,0,-58]];
const TRAIL=[[7,0,-56],[12,-1.2,-72],[30,-5,-92],[34,-8.4,-118],[16,-11.4,-142],[-10,-13.6,-160],[-20,-15.4,-184],[-10,-16.8,-206],[-4,-17,-222]];
// 搭棚、竹籬、燈籠等小工具
const kit9=(w,P)=>{const B=(x,y,z,W,H,D,m,c,o={})=>w.box(x,y,z,W,H,D,m,{solid:false,c,...o}),bm=[.66,.60,.34],wd=[.52,.42,.30];
 return{B,
 bench:(x,z,L=1.6,ry=0,o={})=>{const C=Math.cos(ry),S=Math.sin(ry),h=o.h||.45;w.box(x,h-.045,z,L,.045,.30,'wood',{ry,solid:false,c:o.c||[.56,.45,.32]});for(const e of[-1,1]){const u=e*(L/2-.22);for(const f of[-.10,.10])B(x+u*C+f*S,0,z-u*S+f*C,.055,h-.04,.045,'wood',wd,{ry});B(x+u*C,h*.42,z-u*S,.04,.05,.20,'wood',wd,{ry})}B(x,h*.42,z,L-.44,.05,.035,'wood',wd,{ry})},
 fence:(x0,z0,x1,z1,h=1.1,o={})=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(L/.34));for(let i=0;i<=n;i++){const t=i/n,x=lerp(x0,x1,t),z=lerp(z0,z1,t);w.cyl(x,-.1,z,.022,h*(.92+((i*37)%10)*.02),'wood',{solid:false,c:bm})}for(const y of[h*.3,h*.78])w.bar([x0,y,z0],[x1,y,z1],.02,'wood',{c:bm});if(o.solid!==false)w.col((x0+x1)/2,0,(z0+z1)/2,Math.abs(x1-x0)+.15,h,Math.abs(z1-z0)+.15,{see:true})},
 // 鐵皮棚：四柱、單斜頂
 shed:(x0,z0,x1,z1,h=2.8,o={})=>{const c=o.c||[.46,.52,.50];for(const x of o.px||[x0,x1])for(const z of[z0,z1]){w.cyl(x,0,z,.07,h,'wood',{c:wd})}const cx=(x0+x1)/2,cz=(z0+z1)/2,W=x1-x0+1.2,D=z1-z0+1.2,a=o.a??.10;w.box(cx,h+.05,cz,W,.05,D/Math.cos(a),'iron',{solid:false,rx:0,c});for(let k=0;k<=3;k++)w.bar([x0-.5,h,lerp(z0,z1,k/3)],[x1+.5,h,lerp(z0,z1,k/3)],.04,'wood',{c:wd})},
 // 屋子：抹灰牆、木窗、雙斜鐵皮頂
 hut:(x0,z0,x1,z1,h,o={})=>{w.room(x0,z0,x1,z1,h,{mat:o.mat||'plaster',c:o.c||[.86,.82,.72],op:o.op,floor:o.floor||'concrete',ceil:o.ceil,cc:o.cc||[.5,.42,.32]});const cx=(x0+x1)/2,cz=(z0+z1)/2,ax=x1-x0>z1-z0,W=ax?z1-z0:x1-x0,L=(ax?x1-x0:z1-z0)+1.2,rise=W*.20,hyp=Math.hypot(W/2+.55,rise*(W/2+.55)/(W/2)),an=Math.atan2(rise,W/2),c=o.rc||[.50,.30,.24];
  for(const s of[-1,1]){const g=new T.BoxGeometry(hyp,.06,L);w.geo(g,'iron',ax?{x:cx,y:h+.26+rise/2-.04,z:cz+s*(W/4+.14),ry:PI/2,rz:s*an,c,uvs:1}:{x:cx+s*(W/4+.14),y:h+.26+rise/2-.04,z:cz,rz:-s*an,c,uvs:1})}
  B(cx,h+.20+rise,cz,ax?L:.34,.08,ax?.34:L,'iron',c.map(v=>v*.85));
  for(const s of[-1,1]){const g=new T.BufferGeometry(),q=W/2,e=(ax?x1-x0:z1-z0)/2-.02,p=[[-q,0],[q,0],[0,rise]],A=[];for(const[a,b]of p)A.push(...(ax?[s*e,b,a]:[a,b,s*e]));g.setAttribute('position',new T.Float32BufferAttribute([...A,...A],3));const n=ax?[s,0,0]:[0,0,s];g.setAttribute('normal',new T.Float32BufferAttribute([...n,...n,...n,...n,...n,...n],3));g.setAttribute('uv',new T.Float32BufferAttribute([0,0,2,0,1,1,0,0,2,0,1,1],2));g.setIndex([0,1,2,3,5,4]);w.geo(g,o.mat||'plaster',{x:cx,y:h+.2,z:cz,c:(o.c||[.86,.82,.72]).map(v=>v*.95)})}
  // 牆腳與柱
  for(const x of[x0,x1])for(const z of[z0,z1])B(x,0,z,.26,h+.1,.26,'wood',wd)},
 // 白布條與圓山記號
 mark9:(x,y,z,s,ry)=>w.sign(x,y,z,s,s,ry,(g,W,H)=>{g.clearRect(0,0,W,H);g.strokeStyle='rgba(244,240,226,.94)';g.lineWidth=W*.055;g.lineCap='round';g.lineJoin='round';g.beginPath();g.arc(W/2,H/2,W*.38,.15,6.2);g.stroke();g.beginPath();g.moveTo(W*.24,H*.64);g.lineTo(W*.43,H*.34);g.lineTo(W*.55,H*.52);g.lineTo(W*.63,H*.42);g.lineTo(W*.77,H*.65);g.stroke()},{alpha:true,px:120}),
 cloth:(a,b,n,r)=>{w.bar(a,b,.008,'fabric',{c:[.8,.78,.7]});for(let i=0;i<n;i++){const t=(i+.5)/n,x=lerp(a[0],b[0],t),y=lerp(a[1],b[1],t),z=lerp(a[2],b[2],t),h=.34+r()*.5;B(x,y-h,z,.07,h,.012,'fabric',[.90,.88,.80],{ry:r()*.8})}}}};
export function makeHill({water,kit,gun,props,Y,Q,corpse,dyn}){
 return{name:'第六章　古坑山區',side:1,at:4,next:12,bounds:[-62,-286,62,574],
 env:{sk:'mist',wet:.10,lit:0,grime:.5,sky:{top:'#6f8a94',hor:'#cfd2c8',glow:'#d8c49a',gd:[1,0,.2],moon:0,cloud:.55},fog:['#b4bab0',.0105],amb:['#c9d3d0','#6f7358',1.75],moon:['#ffe9c6',3.5,[.55,.85,.35]],ex:.86,vm:.66,al:.42,fxa:.6,env:.3,vmc:0xf2f0e2,tint:[1.0,1.01,.97],sat:.98,snd:{space:.8},
  far:{seed:64,smooth:1,vis:330,br:.7,lit:0,ruin:0,haze:.9,ground:0,gcol:[.3,.34,.24],make(o){const{B}=o;B.hill(-2.6,-.2,430,210,[.30,.38,.36],11,150);B.hill(-.5,1.0,470,150,[.34,.42,.42],23,130);B.hill(1.1,2.7,520,92,[.40,.47,.48],31,130)}}},
 kit:kit(['axe'],[gun('t112',{cur:30},5),gun('revolver',{cur:6},1)],{ammo:{'556':110,'38':12},heal:3,molo:1,bang:2,nv:true}),
 cp:[[18,548,0,-49.5],[0,74,0,-.9],[-22,-33,-PI/2],[-4,-208,0,-16.9],[-27,17.4,0],[-7,22,0],[1,72,PI,-1.6],[7,3,PI],[-27,18,PI],[1,57,0],[-1.6,-42.6,0],[1,60,PI]],
 build(w,G){const P=props(w),S={},LO=!!G.q.low,K=kit9(w,P),{B}=K,gy=[.55,.56,.54],wd=[.52,.42,.30],bm=[.66,.60,.34];
  const hf=w.hf=new Terra({x0:-104,z0:-320,x1:104,z1:600,paths:[{pts:ROAD,w:2.7,a:3.9},{pts:TRAIL,w:0,a:2.0},{pts:[[-60,-24],[-46,-20],[-33,-15]].map((p,i)=>[p[0],[22,12,.1][i],p[1]]),w:0,a:1.4},{pts:[[-30,0,22],[-33.5,.1,22],[-38,1.7,23],[-43,3.6,24],[-48,4,24]],w:0,a:1.7}],flats:[{x0:-33,x1:32,z0:-56,z1:50,y:0},{x0:-9,x1:10,z0:72,z1:100,y:-1.6},{x0:-34,x1:30,z0:-266,z1:-220,y:-17},{x0:-58,x1:-44,z0:14,z1:32,y:4}],seed:31});S.hf=hf;S.stop=hf.at(.8,91.5,0).s;
  // 溪床：在平台上挖低
  const CR=[[-104,-10,-232],[-60,-15.6,-236],[-30,-18,-241],[-8,-18.1,-250],[16,-18.3,-252],[40,-19,-262],[104,-30,-276]],cu=new T.CatmullRomCurve3(CR.map(p=>V(...p))).getSpacedPoints(160);
  for(let j=0;j<hf.nz;j++){const z=hf.z0+j;if(z>-200||z<-300)continue;for(let i=0;i<hf.nx;i++){const x=hf.x0+i;let bd=99,q=null;for(const c of cu){const d=Math.hypot(c.x-x,c.z-z);if(d<bd){bd=d;q=c}}const k=j*hf.nx+i,m=smooth(6.2,1.6,bd);if(m>0)hf.Y[k]=lerp(hf.Y[k],Math.min(hf.Y[k],q.y-.15),m)}}S.cu=cu;
  hf.cut=[[-28,-8,-10,10],[15,-20,27,-9],[-29,-40,-15,-28],[-29,-54,-15,-43.6],[15.6,-40,30,-28],[-22,-238.5,-12,-230],[-30,13,-24,19.5],[-22,13,-16,19.5],[-29,24.6,-17,29.8],[-15.1,25.2,-10.5,29.2],[-10.5,-46.5,-4,-40]];hf.mesh(w);hf.ribbon(w,0,'concrete',{c:[.50,.49,.45],to:1e9});
  {const s=cu;const g=new T.BufferGeometry(),p=[],u=[],I=[];s.forEach((c,i)=>{const a=s[Math.max(0,i-1)],b=s[Math.min(s.length-1,i+1)],l=Math.hypot(b.x-a.x,b.z-a.z)||1,nx=-(b.z-a.z)/l,nz=(b.x-a.x)/l;for(const e of[-1,1]){p.push(c.x+nx*e*3.6,c.y+.18,c.z+nz*e*3.6);u.push(e*.5+.5,i*.22)}if(i){const o=i*2;I.push(o-2,o-1,o,o-1,o+1,o)}});g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(I);g.computeVertexNormals();const t=w.mat('sand').normalMap?.clone?.();const m=new T.MeshStandardMaterial({color:0x4a6460,roughness:.10,metalness:.25,transparent:true,opacity:.82,side:T.DoubleSide});const e=new T.Mesh(g,m);e.receiveShadow=true;w.add(e)}
  const up=(x,z,f,dy=0)=>w.raise(hf.y(x,z)+dy,f),F=S.fl=new Flora(w,hf),p0=hf.P[0],rs=(s,d)=>{const q=p0.S[clamp(Math.round(s/p0.L*(p0.S.length-1)),0,p0.S.length-1)],nx=-q.tz,nz=q.tx;return{x:q.x+nx*d,z:q.z+nz*d,y:q.y,ry:Math.atan2(-q.tx,-q.tz),q}};S.rs=rs;
  // ==== 山路：護欄、擋土牆、標誌、落石、白布條 ====
  own(w,7101,r=>{for(let s=4;s<p0.L-150;s+=3.1){const a=rs(s,0),b=rs(s+3.1,0);for(const e of[-1,1]){const o=rs(s,e*7),out=hf.y(o.x,o.z)<a.y-1.0,u=rs(s,e*3.72),v=rs(s+3.1,e*3.72);if(out){if(r()<.90){const H=.72;w.bar([u.x,u.y+H,u.z],[v.x,v.y+H,v.z],.055,'metal',{c:[.72,.73,.70]});w.bar([u.x,u.y+H-.17,u.z],[v.x,v.y+H-.17,v.z],.05,'metal',{c:[.66,.66,.62]})}w.cyl(u.x,u.y-.3,u.z,.055,1.12,'metal',{solid:false,c:[.60,.60,.56]});if(((s/3.1)|0)%4==0)B(u.x,u.y+.84,u.z,.05,.12,.05,'winr',[1,.35,.1])}
    else if(hf.y(o.x,o.z)>a.y+2.0&&((s/22|0)%3!=0)){const L=Math.hypot(v.x-u.x,v.z-u.z)+.1,ry=Math.atan2(v.x-u.x,v.z-u.z),c=.80+.1*Math.sin(s);const U=rs(s+1.55,e*4.05);w.box(U.x,U.y-.4,U.z,.42,1.75+.25*Math.sin(s*.3),L,'concrete',{ry,solid:false,c:[c*.78,c*.78,c*.70]});if(r()<.3)F.put('low',U.x,U.z,.7+r()*.3,null,U.y+1.3)}}}});
  const post=(s,d,t,o={})=>{const a=rs(s,d),y=hf.y(a.x,a.z);w.cyl(a.x,y-.2,a.z,.035,2.4,'wood',{solid:false,c:wd});w.text(a.x+Math.sin(a.ry)*.05,y+1.72,a.z+Math.cos(a.ry)*.05,o.w||1.5,o.h||.56,a.ry,t,{bg:o.bg||'#8a7148',fg:o.fg||'#d6cdb2'})};
  post(26,4.4,'草嶺　古坑\n前方山路　減速慢行',{bg:'#1a5a86',fg:'#f2f4ee',w:2.1,h:.9});post(92,-4.3,'落石注意',{bg:'#e0b020',fg:'#1b1b1b',w:1.1,h:.5});post(168,4.4,'辛苦了');post(214,-4.4,'前面有飯');post(262,4.4,'放下就不重了',{w:1.7});post(318,-4.4,'山看得見你',{w:1.6});post(352,4.4,'慢慢來　都會到',{w:1.8});post(398,-4.4,'老師說\n回家了',{w:1.3,h:.95});post(436,4.4,'前方檢查　請停車',{w:1.9,bg:'#e6e2d4',fg:'#8a1f18'});
  own(w,7111,r=>{for(const s of[205,236,287,301,334,371,392,411,428,447]){const e=s%2?1:-1,a=rs(s,e*5.4),b=rs(s+6,e*5.4);K.cloth([a.x,hf.y(a.x,a.z)+2.3,a.z],[b.x,hf.y(b.x,b.z)+2.2,b.z],9,r)}for(const s of[128,283,372]){const a=rs(s,3.0);P.rubble&&up(a.x,a.z,()=>P.rubble(a.x,a.z,1.1,.35,'concrete'))}
   // 廢棄車與翻倒的機車
   {const a=rs(64,-3.0);up(a.x,a.z,()=>P.car(a.x,a.z,a.ry+.2,'#7b4a34',{burn:1}))}{const a=rs(246,3.1);up(a.x,a.z,()=>P.scooter(a.x,a.z,a.ry+1,'#2f5d8a',1))}
   // 轉彎反光鏡、電桿
   for(const[s,d]of[[150,4.3],[232,-4.3],[345,4.3],[420,-4.3]]){const a=rs(s,d),y=hf.y(a.x,a.z);w.cyl(a.x,y-.2,a.z,.05,3,'metal',{solid:false,c:[.8,.36,.08]});w.geo(new T.CylinderGeometry(.42,.42,.05,20).rotateX(PI/2),'chrome',{x:a.x+Math.sin(a.ry)*.09,y:y+2.6,z:a.z+Math.cos(a.ry)*.09,ry:a.ry,c:[.75,.8,.8]});w.geo(new T.TorusGeometry(.43,.03,6,24),'paint',{x:a.x+Math.sin(a.ry)*.09,y:y+2.6,z:a.z+Math.cos(a.ry)*.09,ry:a.ry,c:[.85,.36,.06]})}
   let pv=null;for(let s=10;s<p0.L-60;s+=34){const a=rs(s,-4.9),y=hf.y(a.x,a.z);w.raise(y-.2,()=>P.pole(a.x,a.z,8.4));const q=[a.x,y+8.0,a.z];if(pv)for(const o of[-.8,.8])P.cable([pv[0]+o,pv[1],pv[2]],[q[0]+o,q[1],q[2]],1.1,.013,6);pv=q}});
  // ==== 攔檢點 ====
  w.raise(-1.6,()=>{w.cyl(-3.5,0,80,.09,1.15,'wood',{c:wd});w.cyl(3.5,0,80,.09,1.15,'wood',{c:wd});P.barrel(-4.3,81.2,'#5a6a4a');P.barrel(4.3,80.8,'#7d5a2a');P.sandbags(-8.4,82,-5,82,1.0);P.sandbags(5,82,8.6,82,1.0);P.car(6.9,88,.25,'#2c6b4a',{type:'truck'});K.shed(-8.2,84.4,-5.2,88.6,2.4,{c:[.44,.48,.42]});P.table(-6.9,86.6,1.5,.7);w.fire(-5.2,0,90.4,.5);w.cyl(-5.2,.28,90.4,.34,.3,'metal',{solid:false,c:[.25,.25,.25]});P.junk('gas',-8,90,0,1);P.junk('boxes',-8.2,83.2,.3,4);for(const[x,z]of[[-4.2,90],[-5.6,91.6]])w.prop('wstool',x,0,z,x,1)});
  S.bar=(()=>{const g=new T.Group(),m=new T.MeshStandardMaterial({color:0xa89a58,roughness:.8}),e=new T.Mesh(new T.CylinderGeometry(.06,.07,7.4,8),m);e.rotation.z=PI/2;e.position.x=3.5;e.castShadow=true;g.add(e);for(let i=0;i<5;i++){const q=new T.Mesh(new T.BoxGeometry(.09,.5,.012),new T.MeshStandardMaterial({color:0xe6e0cf,roughness:.95}));q.position.set(.9+i*1.3,-.25,0);g.add(q)}g.position.set(-3.5,-.55,80);w.add(g);g.box=w.col(0,-1.6,80,7.2,1.2,.3,{see:true});return g})();
  // ==== 聚落入口：竹牌樓 ====
  for(const e of[-1,1]){for(const q of[0,.22])w.cyl(e*(4.0+q),-.2,51+q*.5,.075,5.6,'wood',{solid:q==0,c:bm});w.bar([e*4,2.0,51],[e*5.4,0,51],.05,'wood',{c:bm})}for(const y of[4.3,5.1])w.bar([-4.9,y,51],[4.9,y,51],.07,'wood',{c:bm});w.text(0,4.72,51.10,5.6,.72,0,'山　養　人　　人　守　山',{bg:'#7a6240',fg:'#d6cdb2'});w.text(0,5.74,51.08,1.25,1.15,0,' ',{bg:'#6a5436',fg:'#6a5436'});for(const e of[-.66,.66])w.bar([e,5.05,51],[e,6.36,51],.05,'wood',{c:bm});K.mark9(0,5.74,51.11,.9,0);own(w,7121,r=>K.cloth([-4.2,4.2,50.9],[4.2,4.2,50.9],14,r));
  K.fence(-32,50.6,-4.8,50.6,1.5);K.fence(4.8,50.6,31.6,50.6,1.5);K.fence(31.8,50,31.8,-8,1.1);K.fence(31.8,-34,31.8,-55.8,1.1);
  // ==== 停車場：上山的人留下來的車 ====
  own(w,7131,r=>{const C=['#8f9498','#d9d8d2','#1c3f7a','#6b2438','#4a6b5a','#c9c4b0','#17191c','#9a7a30'],Ty=['sedan','hatch','van','sedan','hatch','truck'];let i=0;for(const z of[45.4,39.4,33.4])for(let x=-29;x<-8;x+=2.75){if(r()<.07)continue;P.car(x,z,(r()-.5)*.07,C[i*5%8],{type:Ty[i++%6]})}
   for(let k=0;k<60;k++)F.put('low',-31+r()*23,31+r()*17,.45+r()*.3)});w.text(-7.2,1.5,47.2,1.9,1.1,PI/2,'車子停這裡\n鑰匙交給值日的人',{bg:'#e6e2d4',fg:'#2a2a26'});w.bar([-7.25,0,46.5],[-7.25,2,46.5],.03,'wood');w.bar([-7.25,0,47.9],[-7.25,2,47.9],.03,'wood');
  // ==== 菜園 ====
  const bed=(x0,z0,x1,z1,k)=>{const n=Math.round((x1-x0)/1.5);for(let i=0;i<n;i++){const x=x0+(i+.5)*(x1-x0)/n;w.geo(new T.CylinderGeometry(.42,.62,z1-z0,8,1,false,0,PI).rotateX(-PI/2),'dirt',{x,y:-.14,z:(z0+z1)/2,sy:.62,c:[.50,.40,.30]});for(let z=z0+.4;z<z1;z+=k=='cab'?.62:.5){if(k=='cab')w.geo(S._cb||(S._cb=(()=>{const g=new T.IcosahedronGeometry(.19,1);g.scale(1.2,.72,1.2);return g})()),'grass',{x:x+(w.rnd()-.5)*.1,y:.20,z,ry:w.rnd()*6,c:[.62,.86,.46]});F.put(k=='cab'?'low':'tea',x,z,k=='cab'?.34:.36,null,.10,k=='cab'?1.35:1.1)}}};
  own(w,7141,()=>{bed(8.4,34,19.6,48,'cab');bed(21,34,30.6,48,'swt');bed(8.4,18,17,31,'swt');bed(18.6,18,30.6,31,'cab')});K.fence(7.2,32.4,31,32.4,.7,{solid:false});K.fence(7.2,49,7.2,34,.8);K.fence(7.2,30.6,7.2,17.4,.8);
  w.box(19.4,0,33,1.2,.9,.8,'concrete',{c:gy});P.junk('boxes',18.2,32.9,.1,6);
  // 雞舍
  {K.shed(22,8.4,30.6,14.6,2.1,{c:[.5,.46,.40]});for(const[a,b,c,d]of[[22,8.4,30.6,8.4],[30.6,8.4,30.6,14.6],[22,8.4,22,14.6],[22,14.6,30.6,14.6]]){K.fence(a,b,c,d,1.5)}w.text(26,1.9,14.8,1.6,.5,0,'雞　二一八隻',{bg:'#e6e2d4',fg:'#2a2a26'})}
  // ==== 食堂 ====
  K.hut(-28,-8,-10,10,3.7,{c:[.88,.84,.74],rc:[.42,.34,.28],floor:'wood',ceil:0,op:{e:[{at:9,w:3.0,h:2.7}],s:[{at:5,w:2.2,h:1.2,sill:1.0},{at:13,w:2.2,h:1.2,sill:1.0}],n:[{at:5,w:2.2,h:1.2,sill:1.0},{at:13,w:2.2,h:1.2,sill:1.0}]}});
  for(const z of[-5,1,7]){w.bar([-28,3.7,z],[-10,3.7,z],.10,'wood',{c:wd});for(const x of[-22.4,-15.6])w.bar([x,3.7,z],[x,4.9,z],.07,'wood',{c:wd})}for(const x of[-22.4,-15.6])for(const z of[-5,7])w.cyl(x,0,z,.12,3.7,'wood',{c:wd});
  for(const z of[-3.6,1,5.6]){for(const x of[-23.8,-20.0,-16.2]){w.box(x,.70,z,3.5,.07,1.0,'wood',{c:[.60,.48,.34],solid:false});for(const a of[-1.5,1.5]){for(const e of[-.38,.38])B(x+a,0,z+e,.08,.70,.08,'wood',wd);B(x+a,.58,z,.06,.10,.80,'wood',wd)}B(x,.24,z,2.95,.06,.07,'wood',wd);w.col(x,0,z,3.5,.77,1.0,{see:true});for(const e of[-1,1])K.bench(x,z+e*.92,3.3,0);own(w,(x*9+z*31|0)+8000,r=>{for(let i=0;i<4;i++)for(const e of[-1,1]){const X=x-1.3+i*.86;w.cyl(X,.77,z+e*.28,.075,.055,'plaster',{solid:false,c:[.90,.88,.80]});w.cyl(X,.805,z+e*.28,.064,.022,'plaster',{solid:false,c:r()<.5?[.86,.62,.28]:[.90,.88,.76]});w.bar([X+.11,.778,z+e*.18],[X+.11,.778,z+e*.38],.005,'wood',{c:wd});}w.cyl(x+.1,.77,z,.14,.07,'metal',{solid:false,c:[.6,.6,.58]});w.cyl(x+.1,.815,z,.125,.03,'grass',{solid:false,c:[.6,.9,.45]})})}}
  // 灶台與大鍋
  w.box(-26.9,0,1,1.1,.82,9.6,'sqtile',{c:[.80,.84,.80],see:true});for(const z of[-2.4,-.4,1.8]){w.cyl(-26.9,.82,z,.42,.34,'metal',{solid:false,c:[.34,.34,.33]});w.cyl(-26.9,1.12,z,.38,.04,'plaster',{solid:false,c:z>1?[.88,.64,.30]:[.92,.90,.80]})}w.prop('cooker',-26.9,.82,3.6,.5,1);w.prop('thermos',-26.9,.82,4.3,1,1);P.shelf(-27.6,-6.3,2.4,PI/2,1.8);P.junk('bags',-26.9,8.3,0,4);
  w.text(-27.86,2.75,1,5.6,.72,PI/2,'感謝山　感謝老師　感謝身邊的人',{bg:'#7a6240',fg:'#d6cdb2'});K.mark9(-27.84,2.0,1,.62,PI/2);for(const[x,z]of[[-22.4,1],[-15.6,1],[-19,-4.6],[-19,6.6]])w.lamp(x,3.0,z,0xffd6a0,11,9,{cone:0});w.text(-9.84,3.25,1,2.6,.6,PI/2,'食　堂',{bg:'#7a6240',fg:'#d6cdb2'});
  // ==== 廣場：喇叭桿與石頭 ====
  w.cyl(8.4,-.2,2,.09,7.2,'wood',{c:wd});for(const a of[.4,2.4,4.5])w.geo(new T.CylinderGeometry(.06,.24,.42,14,1,true).rotateX(PI/2),'canvas',{x:8.4+Math.sin(a)*.32,y:6.5,z:2+Math.cos(a)*.32,ry:a,c:[.62,.64,.60]});S.spk=V(8.4,6.5,2);
  w.geo(new T.IcosahedronGeometry(1.25,2),'concrete',{x:11.4,y:.62,z:-3.6,sx:1.25,sy:.95,sz:.9,ry:.5,c:[.62,.60,.54]});w.col(11.4,0,-3.6,2.4,1.7,1.8);K.mark9(10.65,.98,-2.45,.95,-.46);own(w,7151,r=>{K.cloth([8.4,3.3,2],[15.5,2.9,-7.5],12,r);K.cloth([8.4,3.3,2],[-9.8,3.1,8.6],18,r)});
  for(let i=0;i<5;i++)w.prop('wcrate',9.6+i*.9,0,-.9,.1*i,[1,.8,1]);
  // 水塔、曬場
  for(const x of[13.4,15.6]){w.cyl(x,0,12.6,.8,2.0,'tank',{c:[.72,.76,.78]})}w.bar([13.4,1.9,12.6],[20,2.5,18],.03,'plaster',{c:[.3,.42,.6]});
  {const g=[[18,-1,24,5]];B(22.6,.01,2.2,7.6,.02,5.6,'fabric',[.52,.50,.40]);for(let i=0;i<4;i++){B(20+i*1.8,.03,2.2,1.35,.05,4.8,'dirt',i%2?[.62,.32,.18]:[.74,.58,.34])}w.text(26.9,.95,2.2,1.2,.5,PI/2,'咖啡豆　翻面',{bg:'#e6e2d4',fg:'#2a2a26'})}
  // ==== 治安隊隊部 ====
  K.hut(15,-20,27,-9,3.0,{c:[.78,.80,.74],rc:[.30,.38,.42],op:{w:[{at:5.5,w:1.5,h:2.3}],s:[{at:6,w:2.4,h:1.1,sill:1.0}],n:[{at:6,w:2.4,h:1.1,sill:1.0}]}});w.text(14.84,2.7,-14.5,2.4,.56,-PI/2,'治安隊',{bg:'#7a6240',fg:'#d6cdb2'});P.table(20.5,-14.4,2.4,1.1);w.lamp(20.5,2.4,-14.4,0xffe0b0,10,8,{cone:0});w.box(26.4,0,-14.5,.5,1.0,6,'wood',{c:wd});for(let i=0;i<9;i++){w.bar([26.3,1.0,-17.1+i*.64],[26.55,1.95,-17.1+i*.64],.02,'metal',{c:[.2,.2,.2]});B(26.33,1.0,-17.1+i*.64,.07,.34,.05,'wood',[.34,.22,.14])}w.text(21,2.0,-19.86,3.2,1.5,0,'山區圖\n一哨　產業道路口\n二哨　水源地\n三哨　溪谷步道',{bg:'#e6e2d4',fg:'#2a2a26'});P.junk('boxes',16.2,-10.2,.1,7);P.bed(24.6,-10.4,PI/2);
  // ==== 住屋與倉庫 ====
  K.hut(-29,-40,-15,-28,2.9,{c:[.84,.78,.66],op:{e:[{at:6,w:1.3,h:2.1}],s:[{at:4,w:1.5,h:1.1,sill:.95},{at:10,w:1.5,h:1.1,sill:.95}]}});w.wall(-21.2,-40,-21.2,-28,2.9,'plaster',{c:[.84,.78,.66],op:[{at:6,w:1.2,h:2.1}]});for(const[x,z]of[[-27.8,-38.6],[-25.4,-38.6],[-27.8,-29.9]])P.bed(x,z,0);P.table(-23.4,-32.6,1.3,.7);w.lamp(-24.6,2.4,-34,0xffdcb0,9,8,{cone:0});w.lamp(-18.2,2.4,-34,0xffdcb0,7,7,{cone:0});P.junk('bags',-16,-38.6,0,3);w.prop('wstool',-24.2,0,-34.5,.4,1);w.prop('woodbox',-22.2,0,-38.8,.2,1.4);w.text(-21.36,1.75,-37.9,1.2,.5,-PI/2,'二十六號\n陳家　三人',{bg:'#e6e2d4',fg:'#2a2a26'});
  K.hut(-29,-54,-15,-43.6,2.7,{c:[.80,.76,.68],rc:[.36,.40,.38],op:{e:[{at:5,w:1.3,h:2.1}]}});w.text(-14.84,2.5,-48.8,1.6,.5,PI/2,'配對登記',{bg:'#7a6240',fg:'#d6cdb2'});for(let i=0;i<3;i++)P.bed(-27.6+i*3,-52.6,0);
  K.hut(15.6,-40,30,-28,3.2,{c:[.72,.72,.66],rc:[.44,.32,.26],op:{w:[{at:6,w:2.6,h:2.5}]}});w.text(15.44,2.9,-34,2.2,.52,-PI/2,'糧　倉',{bg:'#7a6240',fg:'#d6cdb2'});for(let i=0;i<4;i++){P.shelf(18.6+i*3,-38.9,2.4,0,1.9);P.shelf(18.6+i*3,-29.1,2.4,0,1.9)}for(const[x,z]of[[22,-34],[25,-34],[28,-34]])P.junk(x==25?'bags':'crates',x,z,.1,x|0);w.lamp(22.6,2.7,-34,0xffd8a4,9,9,{cone:0});
  // ==== 老師的屋子：在坡上，不讓人上去 ====
  {const px=-52,pz=-24.5,y=hf.y(px,pz);S.tch=V(px,y+2,pz);w.raise(y-.2,()=>{w.box(px,0,pz,7,3.0,6,'wood',{c:[.34,.27,.20]});for(const s of[-1,1])w.geo(new T.BoxGeometry(4.6,.08,7.4),'iron',{x:px+s*2.0,y:3.75,z:pz,rz:-s*.34,c:[.20,.20,.20]});B(px+3.52,.2,pz,.06,2.1,1.2,'wood',[.24,.18,.13]);for(const q of[-1.9,1.9])B(px+3.52,1.0,pz+q,.05,1.1,1.0,'winl',[1.0,.80,.50])});for(let i=0;i<26;i++){const t=i/25,x=lerp(-33.6,-47.6,t),z=lerp(-15.2,-22.6,t),yy=hf.y(x,z);B(x,yy-.14,z,.9,.18,1.7,'concrete',[.56,.55,.50],{ry:.48})}for(let i=0;i<6;i++){const t=i/5,x=lerp(-34,-46.4,t),z=lerp(-13.9,-20.9,t),yy=hf.y(x,z);w.cyl(x,yy-.1,z,.05,1.3,'wood',{solid:false,c:wd});B(x,yy+1.15,z,.22,.28,.22,'winl',[1,.78,.45])}S.tb=w.col(-34.6,-1,-15.6,.6,5,7,{see:true});w.text(-32.2,1.35,-12.0,1.5,.8,PI/2,'老師休息中\n請勿上山',{bg:'#e6e2d4',fg:'#8a1f18'});w.bar([-32.25,0,-12],[-32.25,1.8,-12],.03,'wood')}
  // ==== 北口與步道 ====
  for(const e of[-1,1]){w.cyl(7+e*2.6,-.2,-55.6,.09,3.4,'wood',{c:bm})}w.bar([4.2,3.0,-55.6],[9.8,3.0,-55.6],.07,'wood',{c:bm});K.fence(-32,-55.9,4.2,-55.9,1.3);K.fence(9.8,-55.9,31.6,-55.9,1.3);S.ng=(()=>{const g=new T.Group();for(let i=0;i<12;i++){const q=new T.Mesh(new T.CylinderGeometry(.03,.03,1.6,6),new T.MeshStandardMaterial({color:0xa89a58,roughness:.8}));q.position.set(-2.3+i*.42,.8,0);q.castShadow=true;g.add(q)}for(const y of[.4,1.3]){const q=new T.Mesh(new T.CylinderGeometry(.03,.03,4.9,6),new T.MeshStandardMaterial({color:0x8f8248,roughness:.8}));q.rotation.z=PI/2;q.position.y=y;g.add(q)}g.position.set(7,0,-55.6);w.add(g);g.box=w.col(7,0,-55.6,5,1.8,.3,{see:true});return g})();
  {const t=hf.P[1];own(w,7161,r=>{for(let s=8;s<t.L-10;s+=1.25){const q=t.S[Math.round(s/t.L*(t.S.length-1))];if(q.g<-.05||q.g>.05){const nx=-q.tz,nz=q.tx;w.bar([q.x-nx*1.0,hf.y(q.x-nx,q.z-nz)+.02,q.z-nz*1.0],[q.x+nx*1.0,hf.y(q.x+nx,q.z+nz)+.02,q.z+nz*1.0],.055,'wood',{c:[.46,.38,.28]})}}for(let s=30;s<t.L-20;s+=38){const q=t.S[Math.round(s/t.L*(t.S.length-1))],nx=-q.tz,nz=q.tx,x=q.x+nx*2.6,z=q.z+nz*2.6,x2=q.x+nx*2.2+q.tx*4,z2=q.z+nz*2.2+q.tz*4;K.cloth([x,hf.y(x,z)+2,z],[x2,hf.y(x2,z2)+1.9,z2],6,r)}})}
  // ==== 溪谷：筍寮與散兵的營地 ====
  w.raise(-17,()=>{K.hut(-22,-238.5,-12,-230,2.6,{mat:'iron',c:[.62,.60,.56],rc:[.40,.28,.22],floor:'dirt',op:{e:[{at:4,w:1.5,h:2.1}],s:[{at:5,w:1.6,h:.9,sill:1}]}});P.table(-19.6,-236.9,1.6,.7);P.junk('bags',-20.8,-231.2,0,2);K.shed(6,-233,14,-227,2.5,{c:[.42,.40,.36]});for(let i=0;i<3;i++){B(10,.9+i*.45,-232.2,7,.04,.9,'wood',bm)}for(const x of[6.6,13.4])w.cyl(x,0,-232.2,.05,2.2,'wood',{solid:false,c:bm});
   w.fire(0,0,-233.4,.7);own(w,7171,r=>{for(let i=0;i<9;i++){const a=i/9*6.28;w.geo(S._rk||(S._rk=new T.IcosahedronGeometry(.17,1)),'concrete',{x:Math.cos(a)*.62,y:.07,z:-233.4+Math.sin(a)*.62,sy:.7,ry:r()*6,c:[.5,.48,.44]})}});for(const[x,z,a]of[[-2.2,-232.6,.5],[2.0,-231.6,-.6],[1.3,-235.4,2.6]])w.geo(new T.CylinderGeometry(.17,.19,1.5,10).rotateZ(PI/2),'wood',{x,y:.17,z,ry:a,c:[.44,.35,.26]});
   for(const[x,z,a]of[[18.6,-238,.4],[22.6,-229.6,-.3],[-4.6,-240.0,1.2]]){const g=new T.BufferGeometry(),W=1.3,H=1.25,L=1.5;g.setAttribute('position',new T.Float32BufferAttribute([-W,0,-L,0,H,-L,0,H,L,-W,0,L, W,0,L,0,H,L,0,H,-L,W,0,-L],3));g.setAttribute('uv',new T.Float32BufferAttribute([0,0,0,1,1,1,1,0,0,0,0,1,1,1,1,0],2));g.setIndex([0,2,1,0,3,2,4,6,5,4,7,6]);g.computeVertexNormals();w.geo(g,'tarp',{x,y:0,z,ry:a,c:[.30,.34,.24]});w.col(x,0,z,1.7,1.0,1.9,{see:true});w.box(x,0,z,1.1,.10,2.2,'fabric',{ry:a,solid:false,c:[.36,.36,.28]})}
   for(const[x,z]of[[-8,-228],[9.6,-238.6],[24,-235],[-27,-228.6],[-2,-226.4]])P.crate(x,z,.9);P.sandbags(3.4,-225.2,7.4,-225.2,1.0);P.sandbags(-10.6,-225.6,-7.2,-225.6,1.0);P.junk('tyres',16,-226.4,0,1)});
  own(w,7181,r=>{const g=new T.IcosahedronGeometry(1,2),p=g.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i),Yy=p.getY(i),Zz=p.getZ(i),f=.82+.34*Math.abs(Math.sin(X*3.1+1)*Math.cos(Yy*2.7)*Math.sin(Zz*3.7+2));p.setXYZ(i,X*f,Yy*f,Zz*f)}g.computeVertexNormals();const rk=(x,z,s,sol)=>{const y=hf.y(x,z);w.geo(g,'concrete',{x,y:y+s*.18,z,sx:s*(1+r()*.5),sy:s*(.6+r()*.3),sz:s,ry:r()*6,c:[.54+r()*.12,.53+r()*.1,.47+r()*.08],uvs:s*.5});if(sol)w.col(x,y-.5,z,s*1.7,.5+s*.72,s*1.6,{see:s<1.1})};
   for(const c of cu){for(let k=0;k<2;k++){const a=(r()-.5)*11,x=c.x+(r()-.5)*3,z=c.z+a;if(Math.abs(x)<56)rk(x,z,.14+r()*r()*.75)}}for(const[x,z,s]of[[-2,-243,1.3],[8.4,-243.6,1.0],[-14,-243.4,1.1],[19,-245,1.4],[26,-240.6,1.1],[-28,-236,1.5],[-6.6,-234.6,.9],[4.6,-238.6,.95],[15.4,-233.6,1.0],[-24.5,-226,1.1],[27.4,-226.4,1.3]])rk(x,z,s,1);
   for(let i=0;i<150;i++){const x=-100+r()*200,z=-300+r()*880,e=hf.ex(x,z);if(e>1.2&&e<26)rk(x,z,.25+r()*r()*1.5)}});
  extra({w,K,P,S,hf,F,own,B,wd,bm});
  // ==== 植被 ====
  own(w,7201,r=>{const q=LO?.5:1,ok=(x,z,m)=>hf.ex(x,z)>m&&!(Math.hypot(x+52,z+24.5)<7.5)&&!(Math.abs(x+41)<9&&Math.abs(z+19)<5&&0);
   for(let gz=hf.z0+4;gz<hf.z1-4;gz+=4.4)for(let gx=hf.x0+4;gx<hf.x1-4;gx+=4.4){const x=gx+(r()-.5)*3.6,z=gz+(r()-.5)*3.6,e=hf.ex(x,z);if(e<2.4||!ok(x,z,2.4))continue;const far=e>30;if(r()>(far?.34:.60)*q)continue;const n=hf.fb(x*.6+300,z*.6),k=r();let t;if(n>.12)t=k<.72?'bamboo':k<.86?'fern':'broad';else if(n<-.16)t=k<.55?'areca':k<.75?'fern':'broad';else t=k<.66?'broad':k<.80?'fern':k<.92?'bamboo':'areca';const s=(t=='broad'?.85:.85)+r()*.45;if(t=='broad'&&e<3.4)continue;F.put(t,x,z,s,null,hf.y(x,z)-.15);if(e<7)w.col(x,hf.y(x,z)-.5,z,t=='bamboo'?1.1:.3,4,t=='bamboo'?1.1:.3,{see:true})}
   for(let i=0;i<9000*q;i++){const x=hf.x0+r()*208,z=hf.z0+r()*920,e=hf.ex(x,z);if(e<.25||e>15)continue;F.put(r()<.6?'low':'bush',x,z,.6+r()*.7)}
   for(let i=0;i<3200*q;i++){const a=rs(r()*(p0.L-140),(r()<.5?-1:1)*(3.2+r()*1.6));if(hf.ex(a.x,a.z)>-1.1)F.put('low',a.x,a.z,.35+r()*.4)}
   // 東側的咖啡園與聚落邊緣
   for(let j=0;j<5;j++)for(let z=-30;z<-10;z+=1.1){const x=33.4+j*2.1;F.put('coffee',x,z+r()*.3,.9+r()*.3)}
   for(let i=0;i<220;i++){const e=r()<.5,x=e?(r()<.5?-31.4-r():30.6+r()):-32+r()*63,z=e?-54+r()*103:(r()<.5?-54.4-r()*1.0:49.6+r()*.8);if(Math.abs(x)<5.4&&z>40||Math.abs(x-7)<3.6&&z<-50)continue;F.put(r()<.6?'low':'bush',x,z,.45+r()*.4)}
   for(const[x,z,t]of[[12.8,6.4,'broad'],[-8.6,13.6,'areca'],[-6.9,16.4,'areca'],[30,-6.4,'areca'],[13,-23.6,'broad'],[-12.6,-41.6,'fern'],[-9.6,-26,'broad'],[13.4,-45,'areca'],[15.6,-47,'areca'],[24,-46,'broad'],[-30.6,13,'bamboo'],[-30.8,20,'bamboo'],[-30.4,-11.6,'fern']]){F.put(t,x,z,1);w.col(x,0,z,.34,4,.34,{see:true})}
   // 溪谷平台周圍
   for(let i=0;i<260;i++){const x=-33+r()*62,z=-265+r()*44;if(hf.y(x,z)<-17.5||Math.hypot(x,z+233.4)<4||x>-23&&x<-11&&z>-240&&z<-229)continue;F.put('low',x,z,.4+r()*.5)}for(const[x,z,t]of[[-30,-222,'bamboo'],[28,-222.4,'bamboo'],[-31,-246,'fern'],[27.6,-256,'broad'],[-16,-256,'areca'],[2,-258,'fern'],[12,-222,'fern']]){F.put(t,x,z,1.1);w.col(x,-17.5,z,.6,4,.6,{see:true})}});
  // 草、柴堆、農具、晾衣繩：把空地填滿
  own(w,7211,r=>{const q=LO?.35:1;for(let i=0;i<7200*q;i++){const x=-33+r()*65,z=-56+r()*107,n=hf.fb(x*1.7+80,z*1.7);if(Math.abs(hf.at&&(x-lerp(0,7,clamp((40-z)/98))))<3.1||n<-.20&&r()<.8)continue;let bad=0;for(const[a,b,c,d]of hf.cut)if(x>a-.3&&x<c+.3&&z>b-.3&&z<d+.3)bad=1;if(bad||x>7&&z>17&&z<49||x>18&&x<27&&z>-1&&z<5.4||x>-10&&x<8&&z>-7&&z<9&&r()<.75)continue;F.put('tuft',x,z,.6+r()*.9,null,-.02)}
   for(let i=0;i<5200*q;i++){const s=r()*(p0.L-120),a=rs(s,(r()<.5?-1:1)*(2.9+r()*r()*7));F.put('tuft',a.x,a.z,.7+r()*1.1,null,hf.y(a.x,a.z)-.03)}for(let i=0;i<2600*q;i++){const x=-34+r()*64,z=-266+r()*46;if(hf.y(x,z)>-17.4&&!(x>-22&&x<-12&&z>-238.5&&z<-230))F.put('tuft',x,z,.7+r(),null,hf.y(x,z)-.03)}
   for(let i=0;i<1500*q;i++){const S1=hf.P[1].S,c=S1[r()*S1.length|0],a=r()*6.3,d=1.2+r()*4;F.put('tuft',c.x+Math.cos(a)*d,c.z+Math.sin(a)*d,.7+r(),null,hf.y(c.x+Math.cos(a)*d,c.z+Math.sin(a)*d)-.03)}
   const wood=(x,z,L,ry)=>{const C=Math.cos(ry),Q=Math.sin(ry);for(let k=0;k<6;k++)for(let i=0;i<L/.17;i++){const u=-L/2+i*.17+(k&1)*.08;if(r()<.05)continue;w.geo(S._wd||(S._wd=new T.CylinderGeometry(.078,.082,.5,7).rotateX(PI/2)),'wood',{x:x+u*C,y:.08+k*.145,z:z-u*Q,ry:ry+(r()-.5)*.08,c:[.50+r()*.14,.40+r()*.1,.28+r()*.06]})}w.col(x,0,z,Math.abs(C)*L+.5*Math.abs(Q),.9,Math.abs(Q)*L+.5*Math.abs(C),{see:true})};wood(-19,10.5,5,0);wood(-9.5,-4.6,3.0,PI/2);wood(21,-8.5,4.4,0);wood(-14.5,-36.8,3,PI/2);wood(22.5,-27.5,4,0);
   const line=(x0,z0,x1,z1,n)=>{for(const[x,z]of[[x0,z0],[x1,z1]])w.cyl(x,0,z,.045,2.1,'wood',{solid:false,c:bm});w.bar([x0,2,z0],[x1,2,z1],.008,'fabric',{c:[.6,.58,.5]});const ry=Math.atan2(-(z1-z0),x1-x0);for(let i=0;i<n;i++){const t=(i+.6)/(n+.2),x=lerp(x0,x1,t),z=lerp(z0,z1,t),h=.55+r()*.35;B(x,1.98-h,z,.58,h,.018,'fabric',i%4==3?[.46,.44,.38]:[.82,.79,.70],{ry:ry+(r()-.5)*.1})}};line(-13,-26.6,-7.6,-23.2,6);line(-13,-23.6,-8,-20.4,5);line(13,-42.6,13,-50,7);
   for(const[x,z,k,a]of[[-9.3,6.4,'basket'],[-9.2,7.3,'basket'],[13,-9,'boxes',.3],[-14.2,-30.8,'bags',0],[-14,-44.4,'boxes',1],[14.6,-29.6,'crates',0],[14.4,-38.4,'bags',0],[6.9,31.8,'pots',0],[20,31.8,'bags',.4],[28.6,-25.6,'drum',0],[-8.8,10.6,'pots',0],[14.2,-20.8,'tyres',0]])k=='basket'?P.basket(x,z,[.62,.48,.26]):P.junk(k,x,z,a||0,(x*3|0)&7);
   for(const[x,z]of[[-9.2,-7],[12.8,15.6],[14.4,8.4],[21,15.6],[-7.8,30.2]]){w.prop('bucket',x,0,z,x,2.1);w.bar([x+.5,0,z],[x+.9,1.5,z-.3],.016,'wood',{c:wd});w.bar([x+.7,0,z+.1],[x+.95,1.45,z-.2],.016,'wood',{c:wd})}
   // 簷下成串的玉米與蒜頭、窗框
   for(const[x0,z0,x1,z1,h]of[[-28,-8,-10,10,3.7],[15,-20,27,-9,3],[-29,-40,-15,-28,2.9],[-29,-54,-15,-43.6,2.7],[15.6,-40,30,-28,3.2]])for(let i=0;i<16;i++){const e=r()<.5,x=e?lerp(x0,x1,.1+r()*.8):(x0<0?x1+.14:x0-.14),z=e?z1+.14:lerp(z0,z1,.1+r()*.8);for(let k=0;k<5;k++)w.geo(S._cn||(S._cn=new T.IcosahedronGeometry(.055,0)),'plaster',{x:x+(r()-.5)*.05,y:h-.35-k*.10,z:z+(r()-.5)*.05,sy:1.5,c:i%3?[.86,.66,.24]:[.82,.78,.68]})}
   for(const[x,z,n]of[[-23,10.02,'s'],[-15,10.02,'s'],[-23,-8.02,'n'],[-15,-8.02,'n']]){for(const e of[-1.12,0,1.12])B(x+e,1.0,z,.07,1.25,.16,'wood',wd);for(const y of[.95,2.18])B(x,y,z,2.35,.07,.18,'wood',wd)}
   // 廣場的長凳、踩出來的土路
   K.bench(-5.4,-20.6,1.5,1.2);K.bench(-4.6,-17.6,1.5,0);for(const[x,z,a]of[[5.6,-3.4,.2],[-5.6,-4.6,1.3]]){w.box(x,.38,z,1.7,.06,.34,'wood',{ry:a,c:wd,see:true});for(const e of[-.65,.65])B(x+Math.cos(a)*e,0,z-Math.sin(a)*e,.08,.38,.28,'wood',wd,{ry:a})}});
  F.build();S.P=P;return S},
 restore:[()=>{},(G,S)=>{},()=>{}],
 stages:[...stages({Y,Q,corpse}),...more({Y,Q,Cult,guard,people:(...a)=>PP.f(...a),fw:(...a)=>PP.w(...a)})]}}
const PP={};
// ================= 人 =================
const WP=['t65','shotgun','revolver','kspear'];
class Cult extends Faction{
 // 在聚落裡動手，整座山的人都會出來
 constructor(G){super(G);this.st='ally';this.arm=1;this.nm='治安隊';this.cry2=['不要讓他走！','老師說過會有這種人！','圍住他！','山不留你！'];this.cry=['在那邊！石頭後面！','不要怕！老師在看！','兩個人看一邊！','他們也會痛！打得到！']}
 fired(){if(this.arm&&!this.G.cine)this.host('開槍')}
 provoke(n,h){if(this.arm)this.host('攻擊');else super.provoke(n,h)}
 lost(){}
 host(why){const G=this.G,p=G.player,w=G.world;if(this.st=='host'||p.dead)return;this.st='host';G.sayOff=1;G.deadMsg='在山裡動手，就沒有人走得出去。';G.cine=null;G.skip=null;G.ui.sub();G.music('fury');G.audio.play('siren',{l:3});G.ui.flash('他們全部衝出來了');G.ui.bark(pick(['居民','治安隊']),'動手了！他動手了！——保護老師！');
  for(const m of this.live)this.turn(m);this.L=[];for(const n of[...G.npcs])if(n.fr&&n.kind=='cult'&&!n.gone&&!n.sit&&n.pos.distanceTo(p.pos)<60){n.gone=true;const e=G.spawn('mil',n.pos.x,n.pos.z,{vis:1,yaw:n.yaw,w:pick(['machete','kspear','axe']),look:n.look,g:'mil',brave:1});e.pos.copy(n.pos);e.alert(true);const i=G.npcs.indexOf(n);if(i>=0)G.npcs.splice(i,1);n.dispose()}
  for(let i=0;i<16;i++){const a=i/16*6.28+rand(.3),d=rand(8,17),x=p.pos.x+Math.sin(a)*d,z=p.pos.z+Math.cos(a)*d,k=w.free(x,z,8);if(k<0)continue;const q=w.pos(k),g=i%3<2,e=G.spawn(g?'milg':'mil',q.x,q.z,{vis:1,w:g?WP[i%3]:'kspear',look:look('cult'),g:'mil',r:g?30:0,brave:1,yaw:Math.atan2(p.pos.x-q.x,p.pos.z-q.z)});e.pos.copy(q);G.wait(rand(.1,.5)).then(()=>!e.dead&&e.alert(true))}
  this.onHost?.();(async()=>{await G.wait(1.5);const fam=G.npcs.filter(n=>/yahan|niannian|zhi/.test(n.kind)&&!n.gone);if(fam.length)G.ui.bark('雅涵','佑任——！');for(let i=0;i<22&&!p.dead;i++){const E=G.enemies.filter(e=>!e.dead&&!e.gone&&e.isGun);const e=pick(E);if(e){const m=e.wm?e.wm.localToWorld(V(0,.06,-.5)):e.chest(V()),d=p.eye(V()).sub(m).normalize();G.fx.muzzle(m,d,.8);G.fx.tracer(m,p.eye(V()),[4,2.4,.9]);G.audio.play('gun',{g:e.wk,p:e.pos})}p.shake(.35);p.hp=Math.max(6,p.hp-5);p.hurtK=1;if(i==9)for(const n of fam){n.mode='idle';n.lie?.()}await G.wait(.10)}G.audio.play('deaf',{});if(!p.dead){p.iv=0;p.ride=null;p.hp=1;const c=G.diff.dmg;G.diff.dmg=1;p.damage(9999,null,{un:true,gun:true});G.diff.dmg=c}})()}}
const SPX=[{w:'t65'},{w:'kspear'},{w:'shotgun'},{w:'t65'}];
const guard=(F,x,z,yaw,w,o={})=>F.add({x,z,yaw,w,lk:o.lk||'cultm',vest:0,arm:ARM,home:[x,z],...o});
const M1='攔路的男人',M2='攔路的婦人';
const A_='陳佑任',B_='李致晴';
// 居民：位置、面向、姿勢、外型、對話
const FK=[[12.2,26.4,-1.8,'work','cultf',['種菜的居民',['高麗菜再十天就能收。老師說，急的人吃不到甜的。'],['以前我在台中賣保險。現在晚上睡得比以前好。']]],[24.6,41,1.2,'work','cult',['翻土的居民',['這塊地是我們一起開的。沒有分誰的。',[B_,'都沒有人吵架嗎？'],'剛開始有。後來那些人想通了。']]],[24,7.2,0,'stand','cultf',['餵雞的居民',['一天一百多顆蛋。小孩先吃，再來是大肚子的，再來才是我們。']]],
 [21.2,5.9,PI,'work','cult',['翻咖啡豆的居民',['你是外面來的對不對？眼睛一直在看哪裡可以躲。','我剛來也是這樣。過幾天就不會了。']]],[13.9,11,.4,'talk','cult',['修水管的居民',['水從上面的泉眼接下來。老師帶我們找到的。',[A_,'老師以前是做什麼的？'],'……老師就是老師啊。']]],[13,10.3,-2.6,'arms','cultf',['提水的居民',['感謝山。感謝老師。']]],
 [-5.4,-20.6,1.2,'sit','cult',['坐在樹下的居民',['我兩個兒子都在海邊。老師說，不要去想名字，想他們的樣子就好。','……可是我最近，連樣子也想不太起來了。']]],[18.4,-26.2,0,'arms','cultf',['點糧的居民',['地瓜三千斤，米八百斤，筍乾吃到明年。','外面的人都在餓肚子，對不對？老師有說過會這樣。']]],[-8.6,31.4,-1.5,'stand','cultm',['顧車的居民',['鑰匙都在我這裡。一支都沒有人回來拿過。']]],
 [-12.4,-25.2,.6,'work','cultf',['曬衣服的居民',['衣服是自己織、自己縫的。穿一樣的，就不會比來比去。']]]];
const H=(n,f=42,m='emotion')=>({look:V(n.pos.x,n.pos.y+1.42*(n.sc||1),n.pos.z),fov:f,mood:m});
function stages({Y,Q,corpse}){
 const fw=(n,a,s)=>{n.mode='follow';n.noFight=true;n.fo=[a,s];n.lookT=n.lookP=null;n.pose=null;n.sit=false;n.seat=0;return n};
 const fam=(G,S,x,z,y)=>{if(S.y&&!S.y.gone)return;S.y=G.npc('yahan',x,z,0);S.n=G.npc('niannian',x+.8,z+.2,0);S.q=G.npc('zhi2',x-1.0,z+.3,0);G.ally=S.q;S.q.arm('mp5');for(const n of[S.y,S.n,S.q]){n.pos.y=y??G.world.ground(n.pos.x,n.pos.z,1);n.hit=()=>({});n.noFight=true}};
 const weak=(G,n)=>{n.pose=t=>{const a=Math.sin(G.time*1.4)*.03;t.spine=[.16+a,.05,.06];t.head=[.34,.10,.12];t.uaL=[-.10,0,.08];t.faL=[-.20,0,0];t.uaR=[-.16,0,-.08];t.faR=[-.30,0,0]}};
 // 聚落裡的人
 const people=(G,S,day)=>{if(S.pp)return;S.pp=1;const F=G.mil;for(const[x,z,y,p,k,L]of FK){const n=folk(G,x,z,y,{k,p,L,seat:p=='sit'?.45:0});n.kind='cult'}
  S.g=[guard(F,-31.4,-17.6,PI/2,'t65'),guard(F,-31.2,-10.2,PI/2,'shotgun'),guard(F,5.4,49.0,0,'t65'),guard(F,-3.2,48.6,0,'kspear'),guard(F,13.6,-12.2,-PI/2,'t65'),guard(F,9.9,-53.6,0,'revolver')];
  S.pt=[F.squad([2,20],[[2,30],[2,-22],[5,-44],[2,-22]],[{w:'t65'},{w:'kspear'}].map(o=>({...o,lk:'cultm',vest:0,arm:ARM})))];
  for(const[x,z,y,t]of[[-31.4,-13.8,PI/2,0]]);
  // 定時廣播，所有人一起停下來回答
  const SP=['今天也平安。感謝山，感謝身邊的人。','山不問你從哪裡來。放下的人，就留得下來。','晚飯前，把今天的壞念頭還給山。'];let t=day?30:16,i=0;G.world.tick.push(dt=>{if(G.mil!==F||G.cine||S.quiet||F.st=='host'||(t-=dt)>0)return;t=rand(46,64);const s=SP[i++%SP.length];G.audio.play('radio',{l:1.4,p:S.spk});G.ui.bark(TH,s);const A=G.npcs.filter(n=>n.fr&&(n.kind=='cult'||n.kind=='mil')&&!n.talk9);for(const n of A){n.lp9=n.lookP;n.ps9=n.pose;if(!n.sit&&!n.seat)n.pose=POSE.stand(G,n);if(!n.sq)n.lookP={x:S.spk.x,y:S.spk.y,z:S.spk.z}}G.wait(4.2).then(()=>{if(F.st!='host')G.ui.bark('居民','感謝老師。')});G.wait(6.5).then(()=>{for(const n of A){n.lookP=n.lp9;n.pose=n.ps9}})})};
 PP.f=people;PP.w=fw;
 return[
 // ---- 0：開車上山 ----
 async(G,S)=>{const p=G.player,w=G.world,F=new Cult(G);F.arm=0;G.music('none');const q0=S.rs(18,0),van=S.van=new Van(G,q0.x,q0.z,q0.ry,{pas:'zhi2',c:'#a9b3ac'});const ST=S.stop;van.stopS=ST;van.max=9.8;van.mount();S.bd=1;
  const sq=S.rb=[guard(F,-1.3,82.6,0,'shotgun'),guard(F,1.5,82.9,0,'kspear',{lk:'cultf'}),guard(F,-4.6,83.4,.3,'t65'),guard(F,4.9,83.2,-.3,'t65'),guard(F,-6.8,88.8,.6,'kspear')];for(const m of sq){m.pos.y=-1.6;m.o.calm=1;m.allyCombat=false}
  await G.card('第六章','古坑山區','海邊不能走了，路只剩往上');G.obj('沿著山路往上開',null);G.fdv=0;G.ui.hint(document.body.classList.contains('tc')?'左搖桿開車':'{W}{S} 油門與煞車　{A}{D} 方向盤　{V} 切換車外視角',7);
  await G.say([['','過了口湖，海面上全是船。他們把機車丟在一間關掉的洗車場，換了一台還發得動的廂型車。',6]]);
  const P0=van.ck.P,sq9=()=>S.hf.at(p.pos.x,p.pos.z,0).s;P0&&(van.pl=0);
  await G.say([[Q,'特戰講的就是這一段吧。再往北，岸上全是他們的人。'],[Y,'進內陸，從古坑上去，繞過斗六再下來。'],[Q,'他還說山上的人怪怪的。'],[Y,'現在誰不怪。']]);
  await G.ev(()=>sq9()>ST*.27);van.pd=.0;await G.say([['念念','爸爸……我頭暈暈的。'],['雅涵','佑任，她手在抖，一直冒冷汗。'],[Y,'她早上吃了什麼？'],['雅涵','沒有。昨天晚上也是一口餅乾，她說要留給你。'],[Y,'…………']]);
  await G.ev(()=>sq9()>ST*.43);await G.say([[Q,'是血糖太低。我們隊上練太久也有人這樣。要趕快吃甜的。'],[Y,'車上還有糖嗎？'],[Q,'……最後一顆，她給我了。']]);
  await G.ev(()=>sq9()>ST*.58);await G.say([[Q,'你有沒有看到那些牌子？'],[Q,'「前面有飯」、「放下就不重了」。還有那些白布，從剛剛就一直有。'],[Y,'我看到了。'],['雅涵','有人住就有東西吃。先不要管是什麼人。']]);
  await G.ev(()=>sq9()>ST*.75);G.say([['念念','媽媽……我想睡覺。'],['雅涵','不要睡。念念，看媽媽。妳跟媽媽講話。']]);
  await G.ev(()=>sq9()>ST*.90);F.arm=1;G.obj('前面有人設了關卡，把車停下來',null);G.ui.bark(M1,'停——好，慢慢來，停在那裡就好！');for(const m of sq)m.lookP=p.pos;
  await G.ev(()=>van.at);G.obj('');van.lock=1;const a=sq[0],b=sq[1];const L=(n,f=40)=>({look:V(n.pos.x,n.pos.y+1.45,n.pos.z),fov:f,mood:'tension',hold:0});
  a.goto(-1.35,p.pos.z-3.2,1.6);b.goto(1.2,p.pos.z-3.6,1.6);await G.wait(1.6);
  await G.say([[M1,'不用緊張。熄火就好，不用熄燈。'],[Y,'我們只是要過去。往北，走草嶺那邊。'],[M1,'這條是產業道路，再上去就是我們的園子，沒有別的路了。'],[M2,'你們是從海邊上來的吧？']],{cine:L(a)});
  await G.say([[M2,'從封鎖開始，就一直有人這樣跑上來。有的開車，有的用走的。'],[M2,'我們都有在接濟。有飯，有熱水，也有睡的地方。'],[M1,'歡迎你們。真的。老師說，上山來的都是客人。']],{cine:L(b)});
  await G.say([[Y,'謝謝。不用了。把竿子拉起來，我們自己找路。'],[M1,'你看你，手都握成這樣。'],[M1,'上面那段昨天塌了，車子過不去。不是我們不讓你過。']],{cine:L(a,36)});
  await G.say([[Q,'（小聲）後面也有人。樹林裡，兩個，拿槍的。'],[Y,'（小聲）我看到了。'],['雅涵','佑任。'],['雅涵','佑任，念念叫不太醒。']],{cine:{look:V(p.pos.x+.5,p.pos.y+1.1,p.pos.z+.9),fov:46,mood:'emotion'}});
  await G.say([[Y,'念念？念念，看爸爸。'],['念念','……爸爸……'],[M2,'唉唷，這個是餓過頭了，低血糖啦。小孩子禁不起餓的。'],[M2,'食堂就在裡面，走路三分鐘。黑糖水喝下去就好了。']],{cine:L(b)});
  await G.say([[Y,'…………'],[Q,'陳大哥。'],[Y,'……帶路。']],{cine:L(a,36)});await G.fade(1,.7);van.dismount();S.vx=[van.pos.x,van.pos.z]},
 // ---- 1：進聚落、食堂、重逢、治安隊 ----
 async(G,S)=>{const p=G.player,w=G.world,F=G.mil||new Cult(G);F.arm=1;F.st='ally';S.quiet=0;if(!S.van){const q=S.rs(S.stop,0);S.van=new Van(G,q.x,q.z,q.ry,{c:'#a9b3ac'})}S.van.on=false;S.van.place();{const v=S.van.pos;w.col(v.x,v.y,v.z,2,1.9,4.5,{surf:'metal'});w.rebuild()}
  if(!S.rb)S.rb=[guard(F,-1.3,82.6,0,'shotgun'),guard(F,1.5,82.9,0,'kspear',{lk:'cultf'}),guard(F,-4.6,83.4,.3,'t65'),guard(F,4.9,83.2,-.3,'t65')];for(const m of S.rb){m.pos.y=-1.6;m.lookP=null;m.mode='idle'}S.rb[1].pos.set(3.0,-1.6,78.4);S.rb[0].pos.set(-3.0,-1.6,78.0);
  people(G,S,0);p.pos.set(0,w.ground(0,76.4,0),76.4);p.yaw=0;p.pitch=0;p.vel.set(0,0,0);fam(G,S,-.9,78.0);fw(S.y,1.4,-1.0);fw(S.q,1.7,1.1);fw(S.n,1.1,-.4);weak(G,S.n);S.bar.rotation.z=.001;S.bar.box.on=false;w.rebuild();let u=0;w.tick.push(dt=>{if(u<1){u=Math.min(1,u+dt*.7);S.bar.rotation.z=smooth(0,1,u)*1.15}});
  const Zn=S.z=G.npc('yg',1.3,55.5,PI);Zn.kind='yg';Zn.pos.y=w.ground(1.3,55.5,1);Zn.fr=1;Zn.noFight=true;Zn.hit=h=>{if(h.by==='player'||h.melee)F.provoke(Zn,h);return{}};
  G.fdv=1;await G.fade(0,.8);G.music('calm');G.obj('跟著他們進聚落',[1.3,57]);G.ui.hint('這裡到處都是他們的人。不要開槍，也不要動手');
  await G.ev(()=>p.pos.z<61);Zn.lookT=p;await G.ev(()=>Zn.pos.distanceTo(p.pos)<4.4);const K=(f=42)=>({look:V(Zn.pos.x,Zn.pos.y+1.5,Zn.pos.z),fov:f,mood:'emotion'});
  await G.say([[Z,'辛苦了，一路上辛苦了。我姓周，大家叫我周幹事。'],[Z,'小朋友先吃東西，其他的等一下再說。這邊走。']],{cine:K()});Zn.lookT=null;
  // 邊走邊介紹
  const walk=async(x,z,L,o={})=>{let on=1;G.obj(o.t||'跟著周幹事',[x,z]);const go=async()=>{await Zn.goto(x,z,2.0);Zn.lookT=p};go();w.tick.push(()=>{if(on&&G.world===w){if(Zn.mode=='go'&&Zn.pos.distanceTo(p.pos)>9)Zn.sp=.01;else if(Zn.mode=='go'){Zn.sp=2.0;Zn.gt=Math.max(Zn.gt,6)}if(G.mark&&Zn.mode=='go'){G.mark.x=Zn.pos.x;G.mark.z=Zn.pos.z}}});if(L)await G.say(L);await G.ev(()=>Zn.mode!='go'&&Zn.pos.distanceTo(p.pos)<5.5);on=0;Zn.lookT=null};
  await walk(1.2,36,[[Z,'這邊到現在，一顆砲彈都沒有掉下來過。水是山上的，電是自己發的。'],[Z,'地瓜、高麗菜、竹筍，雞兩百多隻。別的地方在餓肚子，我們還能往山下送。'],[Q,'……好多車。'],[Z,'大家開上來的。來了以後，就沒有人想走了。']]);
  await walk(3.0,14,[[Z,'一開始不是這樣。打起來的第一個禮拜，山上也是搶來搶去，還死過人。'],[Z,'是老師把我們叫在一起的。'],[Q,'老師？學校的老師？'],[Z,'老師就是老師。'],[Z,'他說山養人，人就要守山。誰種菜、誰顧小孩、誰守路口，一個晚上就分好了。']]);
  await walk(-2.6,2.2,[[Y,'你們的槍，是哪裡來的？'],[Z,'一支一支撿回來的。派出所、獵人家裡、路邊沒有人的車子。'],[Z,'有槍，才有資格說不要打仗。這也是老師說的。'],[Z,'到了。進來坐，鞋子不用脫。']],{t:'前往食堂'});
  // 食堂：已經有人在吃飯
  const D=[[-24.6,5.6,0],[-23,5.6,0],[-20.8,4.6,1],[-19.2,5.6,0],[-16.8,4.6,1],[-24.7,-2.6,0],[-22.9,-4.5,1],[-20.6,-2.7,0],[-16.9,-4.5,1],[-15.2,-2.7,0]].map(([x,z,e])=>{const Z9=z>0?(e?4.68:6.52):(e?-4.52:-2.68),n=folk(G,x,Z9,e?0:PI,{k:'cult',seat:.45});n.kind='cult';n.talk9=1;n.pose=t=>{const s=n.idleS,a=Math.max(0,Math.sin(G.time*.9+s*3));t.spine=[.30,0,0];t.head=[.24+a*.1,Math.sin(G.time*.3+s)*.12,0];t.uaL=[-.95,-.2,.1];t.faL=[-1.25,0,0];t.uaR=[-.90-a*.25,.22,-.1];t.faR=[-1.15-a*.75,0,0]};return n});S.D=D;
  const ck=S.ck=folk(G,-25.6,.2,-PI/2,{k:'cultf',p:'cook'});ck.kind='cult';ck.talk9=1;G.ev(()=>p.pos.x<-3).then(()=>Zn.goto(-13.2,-.9,2));G.obj('帶念念到食堂坐下',[-19.4,2.0]);await G.reach(-18.4,1.4,3.0,null);G.obj('');S.quiet=1;
  await G.fade(1,.6);p.pos.set(-19.4,0,2.35);p.yaw=0;p.pitch=-.1;p.vel.set(0,0,0);p.want=true;const sit=(n,x,z,y)=>{n.mode='idle';n.pos.set(x,0,z);n.yaw=y;n.seat=.45;n.lookT=n.lookP=null;n.noGrip=true;n.pose=t=>{const a=Math.sin(G.time*1.1+n.idleS)*.03;t.spine=[.20+a,0,0];t.head=[.12,0,0];t.uaL=[-.85,-.18,.1];t.faL=[-1.15,0,0];t.uaR=[-.85,.18,-.1];t.faR=[-1.15,0,0]}};sit(S.y,-20.5,.08,0);sit(S.n,-19.7,.08,0);sit(S.q,-18.5,.08,0);if(S.q.wm)S.q.wm.visible=false;S.n.pose=t=>{t.spine=[.22,0,.08];t.head=[.20,.14,.20];t.uaL=[-.6,-.1,.08];t.faL=[-.8,0,0];t.uaR=[-.6,.1,-.08];t.faR=[-.8,0,0]};S.y.lookT=null;Zn.mode='idle';Zn.pos.set(-13.0,0,-1.4);Zn.yaw=-PI/2;ck.pos.set(-21.5,0,-.6);ck.yaw=.9;ck.pose=POSE.cook(G,ck);p.vm.visible=true;await G.fade(0,.8);
  const C1={look:V(-19.7,.98,.05),cut:1,pos:V(-18.9,1.52,2.45),fov:44,mood:'emotion',hope:true};
  await G.say([['食堂的阿姨','先喝黑糖水。慢慢喝，一小口一小口。粥等一下才給她。'],['念念','……甜的。'],['雅涵','慢一點。對，再一口。']],{cine:C1});S.n.pose=t=>{const a=Math.max(0,Math.sin(G.time*1.3));t.spine=[.16,0,0];t.head=[.10+a*.08,.08,0];t.uaL=[-.95,-.25,.08];t.faL=[-1.35-a*.2,0,0];t.uaR=[-.95,.25,-.08];t.faR=[-1.35-a*.2,0,0]};
  await G.say([['雅涵','她手熱了。佑任，她手熱了。'],['念念','媽媽，這個地瓜好好吃。'],['食堂的阿姨','有有有，還有一整鍋。']],{cine:C1});ck.goto(-25.4,.4,1.5).then(()=>ck.yaw=-PI/2);
  for(const n of D){const q=n.pose;n.pose=t=>{t.spine=[.42,0,0];t.head=[.36,0,0];t.uaL=[-.95,-.38,.1];t.faL=[-1.45,0,0];t.uaR=[-.95,.38,-.1];t.faR=[-1.45,0,0]};G.wait(4.4).then(()=>n.pose=q)}await G.say([['居民','感謝山。感謝老師。感謝身邊的人。',3.2]],{cine:{look:V(-20.5,1.0,-3.0),cut:1,pos:V(-17.6,2.1,2.5),fov:54,mood:'tension'}});
  await G.say([[Q,'（小聲）他們吃飯前都要講那一句？'],[Y,'（小聲）我們以前吃飯前也要唱軍歌。'],[Q,'……也是。']],{cine:{look:V(-18.5,1.2,.05),cut:1,pos:V(-19.6,1.5,2.4),fov:42,mood:'emotion'}});
  await G.say([['','粥是熱的，有鹽，還有一點油蔥。他不記得上一次吃到熱的東西，是什麼時候。',5.5],[Y,'（他們鍋子裡是什麼，端給我們的就是什麼。）'],[Y,'（槍沒有收，水也是當著我們的面喝的。）'],[Y,'（……也許是我想太多了。）']],{cine:{look:V(-25.6,1.1,1),cut:1,pos:V(-19.2,1.25,2.4),fov:46,mood:'emotion',hope:true}});
  // 幹事來說老師的意思
  await Zn.goto(-17.0,2.1,1.9);Zn.yaw=-PI/2;Zn.lookT=p;const C2=()=>({look:V(Zn.pos.x,1.42,Zn.pos.z),cut:1,pos:V(-19.3,1.2,2.3),fov:38,mood:'emotion'});
  await G.say([[Z,'有吃飽嗎？'],[Z,'老師知道你們來了。他很歡迎。'],[Y,'他在哪裡？'],[Z,'在上面。他不太下來。時候到了，你會見到他的。']],{cine:C2()});
  await G.say([[Z,'不好意思，剛剛一路上，我們幾個幹部都在看你。這種時候，不能不看。'],[Z,'你的手指一直離扳機很遠。有能力傷人、又不想傷人的人，現在很少了。'],[Z,'山上需要能保護自己、也保護別人的人。我們想請你留下來，你太太、小朋友，還有這位小姐，都一樣。'],[Z,'你們自己談。我到外面等，不急。']],{cine:C2()});Zn.lookT=null;Zn.goto(-5.5,1.5,1.8);for(const n of D){n.seat=0;n.pose=null;n.goto(-4+rand(-3,3),rand(-6,16),1.6).then(()=>{n.pose=POSE.stand(G,n)})}await G.wait(1.6);
  // 私下討論
  const CY={look:V(-20.5,1.18,.05),cut:1,pos:V(-19.1,1.4,2.45),fov:38,mood:'emotion'},CQ={look:V(-18.5,1.16,.05),cut:1,pos:V(-19.9,1.38,2.35),fov:38,mood:'emotion'},CP={look:V(-19.5,1.1,.05),cut:1,pos:V(-19.4,1.7,3.1),fov:50,mood:'emotion'};
  await G.say([['雅涵','你怎麼想？'],[Y,'念念今天差一點……'],[Y,'往北還有一百多公里。妳們兩個走不了。'],['雅涵','我走得了。'],[Y,'我知道。可是她不行。']],{cine:CY});
  await G.say([[Y,'南科那些人，四十八小時催一次。飯一天比一天少，罵人的時候手都在抖。'],[Y,'他們快撐不住了。一個月，也許兩個月。'],[Y,'我們在這裡等，等他們自己退。'],['雅涵','……你真的覺得這裡可以？'],[Y,'有飯，有圍牆，沒有人拿槍指著她。比外面好。']],{cine:CP});
  await G.say([[Y,'致晴，妳不一樣。小嵐往北走了。'],[Y,'車子妳開走，油還有半桶。妳不用陪我們留在這裡。'],[Q,'…………'],['','她低著頭，用筷子撥著碗裡的地瓜，很久沒有說話。',5]],{cine:CQ});
  // 小嵐
  const X=S.x=G.npc('xl',-4.5,1.2,-PI/2);X.kind='xl';X.fr=1;X.noFight=true;X.hit=()=>({});G.audio.play('step',{s:'wood',v:1});G.ui.bark(LAN,'李致晴——！！');const CX={look:V(-10.4,1.3,1),cut:1,pos:V(-18.2,1.25,2.6),fov:40,mood:'emotion',hope:true};G.cine=CX;X.goto(-17.3,-1.15,4.8);S.q.seat=0;S.q.noGrip=true;S.q.pose=null;S.q.lookT=X;G.music('calm');{const t0=G.time;await G.ev(()=>(CX.look.set(X.pos.x,1.3,X.pos.z),X.mode!='go'||G.time-t0>6))}
  S.q.pos.set(-18.3,0,-1.2);X.pos.set(-17.72,0,-1.17);X.yaw=-PI/2;S.q.yaw=PI/2;S.q.lookT=null;X.pose=t=>{t.spine=[.12,0,0];t.head=[.05,.42,.18];t.uaL=[-1.35,-.30,.18];t.faL=[-1.15,0,0];t.uaR=[-1.15,.34,-.12];t.faR=[-1.25,0,0]};S.q.pose=t=>{const a=Math.sin(G.time*5)*.012;t.spine=[.10+a,0,0];t.head=[.18,.40,.16];t.uaL=[-1.05,-.34,.20];t.faL=[-1.45,0,0];t.uaR=[-1.25,.30,-.18];t.faR=[-1.30,0,0]};const CH={look:V(-18.0,1.36,-1.18),cut:1,pos:V(-18.8,1.55,1.1),fov:40,mood:'emotion',hope:true};
  await G.say([[Q,'……小嵐？'],[LAN,'妳怎麼瘦成這樣！頭髮誰幫妳剪的啊，醜死了！'],[Q,'妳……我去南科找妳……她們說妳走了……'],[LAN,'我就叫她們跟妳說不要等啊！妳每次都不聽！'],[Q,'我以為妳死了。'],[LAN,'……我也是。我也以為妳死了。']],{cine:CH});
  X.pose=S.q.pose=null;X.lookT=S.q;S.q.lookT=X;await G.say([[Q,'妳不是說要往北？'],[LAN,'走到斗六就走不動了。有人被打中，我們躲進山裡，是這裡的人把我們撿回來的。'],[Q,'一起出來的人呢？'],[LAN,'都在。大家都很好。'],[Q,'陳大哥……'],[Y,'不用說了。'],[Y,'一起留下來。等外面安靜了，再一起走。']],{cine:CH});
  // 武器
  X.lookT=S.q.lookT=null;await Zn.goto(-16.4,2.2,2);Zn.yaw=-PI/2;Zn.lookT=p;await G.say([[Z,'決定了？太好了，太好了。'],[Z,'那有一件事要先說。要留下來的人，武器要交出來，我們統一保管。'],[Y,'…………'],[Z,'安全區裡面，有人帶著槍走來走去，大家睡不著，治安也不好管。你是明理的人。']],{cine:C2()});
  await G.say([[Y,'剛才巡邏的那幾個，身上都有槍。'],[Z,'他們是治安隊。'],[Y,'那我加入治安隊。槍我自己帶。'],[Y,'這是我留下來的條件。'],['','他把手指移到護弓旁邊，數著門口到窗戶的距離，等對方開口。',5]],{cine:C2()});
  await G.say([[Z,'…………'],[Z,'真的嗎？你願意？'],[Z,'哎呀，太好了！治安隊最缺的就是打過仗的人！'],[Z,'老師一定很高興！我等一下就上去跟他說！']],{cine:{...C2(),fov:34}});
  await G.say([[Y,'（我以為他們收了槍，下一步就是動手。）'],[Y,'（……他是真的在高興。）'],[Z,'明天早上到隊部報到就好，在廣場東邊。今天什麼都不用想，先好好睡一覺。']],{cine:C2()});F.arm=0;await G.fade(1,1.4);S.nx=1},
 // ---- 2：隔天 ----
 async(G,S)=>{const p=G.player,w=G.world,F=G.mil||new Cult(G);F.st='ally';F.arm=1;people(G,S,1);p.want=false;S.quiet=1;for(const n of S.D||[]){const i=G.npcs.indexOf(n);if(i>=0)G.npcs.splice(i,1);n.gone=true;n.dispose?.()}S.D=null;
  // 早晨的光
  {const L=G.lights;L.moon.color.set('#fff0d2');L.moon.intensity=4.3;L.hemi.intensity=1.95;G.scene.fog.density=.0125;G.scene.fog.color.set('#c6c9bd');G.md=V(.86,.55,-.1).normalize()}
  fam(G,S,-24.6,-34.2);const set=(n,x,z,y)=>{n.mode='idle';n.sit=false;n.seat=0;n.pose=null;n.lookT=n.lookP=null;n.noGrip=true;n.pos.set(x,0,z);n.yaw=y};set(S.y,-24.4,-35.2,.2);set(S.n,-24.2,-34.5,.2);S.n.seat=.38;S.y.pose=t=>{const a=Math.sin(G.time*2.4)*.06;t.spine=[.20,0,0];t.head=[.32,0,0];t.uaL=[-.82+a,-.20,.1];t.faL=[-1.15,0,0];t.uaR=[-.82-a,.20,-.1];t.faR=[-1.15,0,0]};S.n.pose=POSE.sit(G,S.n);
  if(!S.z){S.z=G.npc('yg',0,0,0);S.z.kind='yg';S.z.fr=1;S.z.noFight=true;S.z.hit=h=>{if(h.by==='player'||h.melee)F.provoke(S.z,h);return{}}}if(!S.x){S.x=G.npc('xl',0,0,0);S.x.kind='xl';S.x.noFight=true;S.x.hit=()=>({})}const Zn=S.z,X=S.x;set(Zn,6.2,-8.6,.4);set(X,3.0,-6.2,PI-.3);set(S.q,-3.4,3.4,PI);if(S.q.wm)S.q.wm.visible=false;const AZ=S.az=G.npc('cultn',4.1,-7.0,-.6);AZ.kind='cult';AZ.noFight=true;AZ.fr=1;AZ.hit=h=>{F.provoke(AZ,h);return{}};AZ.pose=POSE.stand(G,AZ);
  p.pos.set(-22.6,0,-33.4);p.yaw=PI/2+.3;p.pitch=-.06;p.vel.set(0,0,0);p.hp=100;G.fdv=1;G.music('calm');await G.card('隔天','山區','雞叫了三次，沒有人開槍');await G.fade(0,1);
  await G.say([['念念','爸爸！外面有雞！有好多雞！'],['雅涵','她五點就醒了，吃了兩碗。'],[Y,'妳有睡嗎？'],['雅涵','有。好久沒有睡到天亮了。'],['雅涵','你去吧。我們在這裡，哪裡都不去。']],{cine:{look:V(-24.3,1.05,-34.9),fov:46,mood:'emotion',hope:true}});S.n.seat=0;S.n.pose=null;S.quiet=0;
  G.obj('前往廣場東邊的治安隊隊部',[13,-14]);await G.ev(()=>p.pos.x>-5.5&&p.pos.z>-24&&p.pos.z<14||Math.hypot(p.pos.x-3,p.pos.z+6)<9);
  // 致晴與小嵐
  S.quiet=1;G.obj('');S.q.goto(1.4,-5.0,2.6).then(()=>S.q.lookT=X);X.lookT=S.q;await G.ev(()=>S.q.mode!='go');if(Math.hypot(p.pos.x-1,p.pos.z+5.6)>7){p.pos.set(-1.9,0,-3.4);p.yaw=Math.atan2(-(3-p.pos.x),-(-6-p.pos.z))}
  const c1={look:V(2.4,1.35,-5.8),fov:42,mood:'emotion'},c2={look:V(3.0,1.40,-6.2),cut:1,pos:V(1.15,1.50,-6.35),fov:36,mood:'tension'},c3={look:V(1.4,1.36,-5.0),cut:1,pos:V(3.3,1.45,-4.55),fov:36,mood:'tension'};
  await G.say([[Q,'走啊，妳今天做什麼？我跟妳一起。'],[LAN,'致晴。……我等一下要跟阿哲去。'],[Q,'阿哲是誰？']],{cine:c1});Zn.goto(5.0,-5.6,1.8).then(()=>Zn.lookT=S.q);
  await G.say([[Z,'啊，李小姐還不知道。'],[Z,'小嵐上個禮拜配了伴。這位阿哲，就是她的先生。'],['阿哲','妳好。']],{cine:{look:V(4.3,1.4,-6.4),fov:44,mood:'tension'}});
  await G.say([[Q,'……什麼？'],[Q,'什麼先生？誰的先生？小嵐，他在講什麼？']],{cine:c3});
  await G.say([[LAN,'不是他們逼我的。是我來這邊以後，想法變了。'],[LAN,'現在這種時候，不能再那麼自私了。台灣死了這麼多人。'],[LAN,'總要有人替以後準備，把孩子生下來，把這裡延續下去。']],{cine:c2});
  await G.say([[Q,'妳在說什麼啊。'],[Q,'妳以前最討厭聽到這種話！人家講一句，妳要罵十句的！'],[Q,'那我呢？我從台北、從高雄一路找到這裡……我算什麼？']],{cine:c3});
  await G.say([[LAN,'所以我說，是以前。'],[LAN,'妳還是我最重要的人啊。只是，不是那一種了。'],[LAN,'是我自己去登記的。'],['','小嵐笑得很溫和，像在看一個很久不見的同學。',4.5]],{cine:{...c2,fov:30}});
  await G.say([[Z,'這一點請放心。只有自願接受配對的人，我們才會安排。'],[Z,'我們完全尊重每個人的意思，沒有人會勉強誰。李小姐也一樣，慢慢來，不急。']],{cine:{look:V(Zn.pos.x,1.45,Zn.pos.z),fov:38,mood:'tension'}});
  await G.say([[Q,'…………'],[Q,'……我想一個人走走。']],{cine:c3});S.q.lookT=null;S.q.goto(-4.6,-17.6,1.7).then(()=>{S.q.yaw=0;S.q.pos.set(-4.6,0,-17.6);S.q.seat=.45;S.q.noGrip=true;S.q.pose=t=>{t.spine=[.46,0,0];t.head=[.44,0,0];t.uaL=[-1.05,-.34,.15];t.faL=[-1.5,0,0];t.uaR=[-1.05,.34,-.15];t.faR=[-1.5,0,0]}});X.lookT=null;AZ.pose=null;X.goto(2.0,22,1.5);AZ.goto(3.0,22.4,1.5);
  await G.wait(1.4);await G.say([[Y,'（自願。）'],[Y,'（她昨天衝進來的時候，整個食堂都聽得到她的聲音。）'],[Y,'（剛剛那些話，她從頭到尾，沒有大聲過一次。）']]);
  // 任務
  Zn.lookT=p;await G.ev(()=>Zn.pos.distanceTo(p.pos)<5||(Zn.mode!='go'&&(Zn.goto(p.pos.x+Math.sin(p.yaw)*-2,p.pos.z-Math.cos(p.yaw)*2,2.2),0)));Zn.mode='idle';Zn.lookT=p;
  await G.say([[Z,'年輕人嘛，給她一點時間。'],[Z,'陳先生，你來得正好。有件事想拜託你。'],[Z,'巡山的昨天晚上在下面溪谷看到幾個人，穿共軍的衣服。應該是跟部隊走散的。'],[Z,'那邊離水源太近了。我們的人沒有跟正規軍打過。'],[Y,'幾個？'],[Z,'七、八個。有槍。'],[Y,'……帶路的人給我兩個就好。'],[Z,'四個都給你。麻煩你了。']],{cine:{look:V(Zn.pos.x,1.45,Zn.pos.z),fov:40,mood:'tension'}});Zn.lookT=null;
  S.quiet=0;const sq=S.ms=F.squad([5.2,-40],[[6.6,-52],[7,-54.0]],SPX.map(o=>({...o,lk:'cultm',vest:0,arm:ARM})),{esc:0});sq.stop={pos:V(5,0,-30)};
  // 隊部：領彈藥
  G.item('ammo',20.1,-14.4,{y:.78,cal:'556',n:60});G.item('ammo',20.9,-14.5,{y:.78,cal:'38',n:12});G.item('heal',21.4,-14.2,{y:.78});G.item('heal',19.8,-14.1,{y:.78});G.item('bang',20.5,-14.0,{y:.78});G.obj('到隊部拿彈藥，然後從北口出發',[7,-52],'隊部桌上有彈藥與繃帶');
  await G.ev(()=>p.pos.z<-44&&Math.abs(p.pos.x-6)<9);G.ui.bark('治安隊','門開了。路很滑，走中間。');let u=0;w.tick.push(dt=>{if(u<1){u=Math.min(1,u+dt*.8);S.ng.position.x=7-smooth(0,1,u)*4.6}});S.ng.box.on=false;w.rebuild();sq.stop=null;sq.esc=1;sq.i=0;sq.r=[[7,-58],[16,-76],[30,-92],[34,-118],[16,-142],[-8,-159],[-19.6,-184],[-10.6,-204]];F.arm=0;G.obj('沿步道下到溪谷',[-10,-206]);await G.ev(()=>p.pos.z<-68);
  G.say([['治安隊','我以前是開怪手的。拿槍才第二十天。'],[Y,'等一下聽我的。我開槍你們才開。'],['治安隊','好。……老師說，你是來幫我們的人。']]);await G.ev(()=>p.pos.z<-150);G.say([['治安隊','快到了。下面那間鐵皮的，以前是筍寮。'],[Y,'有煙。他們在生火。']]);await G.ev(()=>p.pos.z<-199)},
 // ---- 3：溪谷 ----
 async(G,S)=>{const p=G.player,w=G.world,D=G.save.diff,F=G.mil||new Cult(G);F.st='ally';F.arm=0;F.pn=-9;S.quiet=1;if(!S.ms)S.ms=F.squad([-7,-202],[[-8,-210]],SPX.map(o=>({...o,lk:'cultm',vest:0,arm:ARM})),{esc:1});const sq=S.ms;for(const m of sq.m){m.hp=m.max=260;if(m.pos.z>p.pos.z+22||m.pos.y<-90){const k=w.free(p.pos.x+rand(-2,2),p.pos.z+4,8);if(k>=0)m.pos.copy(w.pos(k))}}sq.stop={pos:V(-2,-17,-230)};
  const E=(x,z,o={})=>{const e=G.spawn('pla',x,z,{g:'vl',r:24,acc:1.25,vis:1,...o});e.pos.y=w.ground(x,z,0);return e};
  const L=[E(-1.9,-231.8,{yaw:PI}),E(1.6,-232.0,{yaw:-2.4}),E(1.2,-234.9,{yaw:-.5}),E(6.2,-229.4,{yaw:.6}),E(-9.0,-226.8,{yaw:.3}),E(15.6,-231.0,{route:[[15.6,-231],[22,-225],[12,-224.4]]}),E(20.4,-236,{yaw:1}),E(-24.4,-233,{route:[[-24.4,-233],[-24,-224],[-10,-222]]})];if(D>1)L.push(E(4,-239.6,{yaw:0}));L[0].o.act=L[1].o.act=L[2].o.act='talk';L[3].o.act='smoke';
  G.music('iron');G.obj('解決溪谷裡的共軍散兵',[0,-233]);G.item('ammo',-8,-228,{y:-16.08,cal:'556',n:30});G.item('heal',9.6,-238.6,{y:-16.08});G.item('ammo',24,-235,{y:-16.08,cal:'58',n:40});G.say([[Y,'（小聲）坐著的三個，站著的至少四個。槍都放在旁邊。'],['治安隊','（小聲）你說打，我們就打。']]);
  let wk=0;await G.ev(()=>{if(!wk&&(L.some(e=>e.aware||e.dead))){wk=1;sq.stop=null;sq.esc=0;sq.r=[[-6,-222],[4,-228]];for(const e of L)if(!e.dead&&!e.aware)e.alert(true);G.ui.bark('治安隊','打了！打了！')}return L.filter(e=>!e.dead&&!e.gone&&!e.crit).length==0});
  G.music('none');G.obj('');await G.wait(1.8);for(const e of G.enemies)if(!e.dead&&!e.gone){e.gone=true;e.root.visible=false}
  // 最後一個人走出來
  const s=G.npc('pla',-15.6,-234,PI/2);s.kind='serf';s.dropW?.();s.noFight=true;s.hit=()=>({});s.pos.y=-17;const hu=t=>{const a=Math.sin(G.time*11)*.02;t.spine=[.10+a,0,0];t.head=[.16,Math.sin(G.time*1.7)*.12,0];t.uaL=[-2.5+a,0,.34];t.faL=[-.5,0,0];t.uaR=[-2.5-a,0,-.34];t.faR=[-.5,0,0]};s.pose=hu;G.ui.bark('降兵','別打！別打了！我出來！我沒有槍！');G.obj('有人從筍寮裡出來了',[-10,-234]);await s.goto(-9.6,-233.6,1.5);s.pose=hu;s.lookT=p;for(const m of sq.m){m.tgt=null}
  await G.ev(()=>s.pos.distanceTo(p.pos)<4.6);G.obj('');s.sit=1;s.pose=t=>{const a=Math.sin(G.time*9)*.02;t.spine=[.34+a,0,0];t.head=[.10,0,0];t.uaL=[-2.1,-.2,.3];t.faL=[-1.5,0,0];t.uaR=[-2.1,.2,-.3];t.faR=[-1.5,0,0]};G.music('calm');const K={look:V(s.pos.x,s.pos.y+.95,s.pos.z),fov:38,mood:'emotion'};
  await G.say([['降兵','別開槍……求你了。我們撐不住了。真的撐不住了。'],['降兵','三天沒吃東西了。溪裡的螺都撿光了，草根也挖來煮了。']],{cine:K});
  await G.say([[Y,'你們是正規軍，怎麼會沒有東西吃？'],['降兵','正規軍？'],['降兵','我在國內就失業一年多了。廠子關了，家裡沒東西吃，才報名來的。'],['降兵','想說當兵，起碼管飯。']],{cine:K});
  await G.say([['降兵','沒想到當了兵，還是吃不飽。天天喝稀的。'],['降兵','長官整天說，打下台灣，伙食就增量。打下台灣，什麼都有。'],['降兵','可是我現在就撐不住了。']],{cine:{...K,fov:32}});
  await G.say([[Y,'…………'],['','他跪在那裡，兩隻手舉著，手腕細得像小孩子的。',4.5]],{cine:{...K,fov:32}});
  // 五花大綁帶回去
  const ld=sq.m.find(m=>!m.dead)||F.add({x:-7,z:-231,yaw:0,w:'t65',lk:'cultm',vest:0,arm:ARM});ld.sq=null;ld.tgt=null;ld.pos.y=p.pos.y;const kt=[s.pos.x+1.0,s.pos.z+1.0];await Promise.race([ld.goto(kt[0],kt[1],2.6),G.wait(5)]);if(ld.pos.distanceTo(s.pos)>2.6)ld.pos.set(kt[0],p.pos.y,kt[1]);ld.mode='idle';ld.lookT=s;
  await G.say([[Y,'一槍，還是放他走？'],['治安隊','都不用。山上不殺人的。'],['治安隊','後山正缺人手。做工抵飯錢，大家都一樣。'],['降兵','有飯嗎？有飯我就做！什麼都做！'],['治安隊','有，有。起來，手放後面。']],{cine:{look:V(ld.pos.x,ld.pos.y+1.45,ld.pos.z),fov:40,mood:'tension'}});
  await G.fade(1,.5);tie(G,s,1.16);s.sit=0;s.lookT=null;s.pos.set(-8.6,-17,-232.4);s.yaw=.6;ld.pos.set(-9.3,-17,-233.4);ld.lookT=null;ld.yaw=.6;G.cine={look:V(-8.7,-15.9,-232.6),cut:1,pos:V(-6.4,-15.5,-229.8),fov:42,mood:'tension'};await G.fade(0,.6);
  await G.say([['','繩子繞過胸口，繞過手臂，在背後打了三個結。綁的人手很快，像每天都在綁。',5.5],['降兵','謝謝……謝謝你們……'],[Y,'（沒有殺他。……算是好的吧。）']],{cine:G.cine});await G.fade(1,1.6)}]}
