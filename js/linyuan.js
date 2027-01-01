// 林園工業區：火海與毒煙。主角獨自到消防分隊拿防火衣，穿過石化廠找防毒面具與安全路線，最後四人兩台機車衝出廠區
import * as T from 'three';
import {Bike,scooterMesh} from './ride.js';
import {own} from './sr.js';
import {Haz,flames,strip,Escort,wearMask,dropMask} from './haz.js';
import {team} from './bridge.js';
import {rand,clamp,lerp,smooth,pick} from './util.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),PI=Math.PI,H=n=>n.headP(V()),END=1125,Z0=205;
// 廠區幹道的中心線
const cx=z=>{const s=-z-Z0,e=smooth(0,105,s);return -23*(1-e)+e*(8*Math.sin(s*.0068)+3*Math.sin(s*.0163+1))};
const head=z=>Math.atan2(-(cx(z-1)-cx(z+1))/2,1);
export function makeLin({water,NIGHT,kit,gun,props,Y,Q,corpse,dyn}){
 const LIN='林警員',YU='小宇';
 return{name:'第二章　林園工業區',side:1,at:0,next:10,bounds:[-34,-1172,38,24],giBounds:[-34,-214,38,24],
 env:{...NIGHT,lit:.35,wet:.03,grime:1.25,junk:{},sky:{top:'#0d0a08',hor:'#4a2412',glow:'#c8481a',gd:[.2,0,-1],moon:.12,cloud:.95},fog:['#2a1a10',.019],amb:['#a88a6a','#4a3626',1.7],moon:['#d89a6a',1.0,[.35,.8,.4]],weather:{k:'ash',o:.75,c:0xc87a48},snd:{wind:.5,night:0,space:1.9},vmc:0xf0c8a0,sat:.95,fxa:.3,
  far:{seed:51,vis:300,lit:0,ruin:.2,town:{R:560,R2:200,step:22,den:.4,apt:.02,shed:.6,tree:.10,palm:.05,ad:0,fl:r=>1+(r()*3|0)},make(o){const{B}=o;for(let i=0;i<14;i++)B.stack(o.cx+(i%2?-1:1)*(70+i*9),40-i*95,60+i%3*24,{smoke:.8});for(let i=0;i<8;i++)o.smoke(o.cx+(i%2?-95:100)+i*4,-60-i*150,36,150,.95);B.flare(80,-260,70);B.flare(-90,-620,80)}}},
 kit:kit(['bat'],[gun('t65',{cur:14},2)],{ammo:{'556':16},heal:3,lamp:true,cur:'bat',tnt:4}),
 cp:[[-13.4,1.4,2.05],[0,-41,0],[11,-86,-PI/2],[4,-161.6,0],[-22,-203,0]],restore:[],
 build(w,G){const P=props(w),S={},LO=!!G.q.low,hz=S.hz=new Haz(G,w);
  const Bx=(x,y,z,W,h,D,m,c,o={})=>w.box(x,y,z,W,h,D,m,{solid:false,c,...o}),ru=[.44,.30,.22],gy=[.52,.53,.50],lt=(x,y,z,I=9,d=9,o={})=>w.lamp(x,y,z,o.c??0xffd2a0,I,d,o);
  const K={mat:'concrete',c:[.60,.58,.54],cc:[.42,.41,.39],fc:[.55,.54,.50]};
  w.plat(-34,-216,38,24,0,'concrete',{c:[.55,.53,.50]});w.plat(-7,-37,7,24,.004,'asphalt',{c:[.8,.8,.8]});
  // ---- 管架：沿 z 或 x 走的一排管線 ----
  const rack=(x0,z0,x1,z1,o={})=>{const ax=Math.abs(x1-x0)>Math.abs(z1-z0),L=ax?x1-x0:z1-z0,s=Math.sign(L),n=Math.max(1,Math.round(Math.abs(L)/6)),y=o.y||3.4,W=o.W||2.2;for(let i=0;i<=n;i++){const t=i/n,x=lerp(x0,x1,t),z=lerp(z0,z1,t);for(const e of[-1,1])w.box(x+(ax?0:e*W/2),0,z+(ax?e*W/2:0),.2,y+1,.2,'metal',{c:ru});for(const h of[y,y+.9])ax?Bx(x,h,z,.16,.16,W+.3,'metal',ru):Bx(x,h,z,W+.3,.16,.16,'metal',ru)}
   const col=[[.62,.60,.54],[.50,.30,.20],[.36,.42,.40],[.66,.58,.30],[.55,.55,.55]];for(const h of[y+.28,y+1.18])for(let i=0;i<4;i++){const q=(i-1.5)*W/4.4,r=.10+((i*7+(h*3|0))%3)*.05;ax?w.bar([x0,h,z0+q],[x1,h,z1+q],r,'tank',{c:col[(i+(h|0))%5]}):w.bar([x0+q,h,z0],[x1+q,h,z1],r,'tank',{c:col[(i+(h|0))%5]})}};
  // 牆一樣密的直立管群：窄道兩側用
  const pwall=(x,z0,z1,h=4.2)=>{const L=Math.abs(z1-z0),n=Math.round(L/1.15);for(let i=0;i<=n;i++){const z=lerp(z0,z1,i/n),k=(i*13)%5;w.cyl(x+((i*7)%3-1)*.12,0,z,.16+k*.05,h-(k%3)*.5,'tank',{solid:false,c:[[.55,.52,.46],[.46,.27,.18],[.36,.40,.38],[.62,.55,.30],[.50,.50,.50]][k]});if(k==2)Bx(x,.9,z,.55,.35,.55,'metal',[.44,.14,.09])}for(const y of[.55,1.5,2.5,3.4])w.bar([x+.22,y,z0],[x+.22,y,z1],.07+(y*7%3)*.03,'tank',{c:[.50,.46,.38]});for(const y of[1.0,2.05,3.0])w.bar([x-.22,y,z0],[x-.22,y,z1],.09,'tank',{c:ru});w.col(x,0,(z0+z1)/2,.75,h,L,{surf:'metal'});Bx(x,0,(z0+z1)/2,.5,h*.9,L,'iron',[.22,.21,.20])};
  const tank=(x,z,r,h,o={})=>{w.cyl(x,0,z,r,h,'tank',{solid:false,c:o.c||[.62,.60,.56],uvs:8});w.cyl(x,h,z,r*1.02,.14,'metal',{solid:false,c:ru});const n=Math.max(3,Math.round(r*1.5));for(let a=-r+.25;a<r;a+=.5)w.col(x+a,0,z,.5,h,2*Math.sqrt(Math.max(.05,r*r-a*a)),{surf:'metal'});for(let a=0;a<n*2;a++){const t=a/n*PI;Bx(x+Math.cos(t)*r*.99,0,z+Math.sin(t)*r*.99,.10,h,.10,'metal',ru)}for(let i=0;i<h/.34;i++)Bx(x+r*.72,i*.34,z+r*.76,.5,.04,.04,'metal',[.6,.55,.4]);if(o.t)w.text(x,h*.62,z+r+.04,r*1.1,h*.22,0,o.t,{fg:'#b7352a'});if(o.f)flames(w,[[x-r*.8,z-r*.8,x+r*.8,z+r*.8,o.f]],{y:h,step:1.5}),w.lamp(x,h+2.2,z+r*.5,0xff7a30,60,30,{br:0,bulb:0,f:2})};
  const sphere=(x,z,r)=>{w.geo(new T.SphereGeometry(r,28,18),'tank',{x,y:r+2,z,c:[.70,.68,.64],uvs:6});for(let i=0;i<8;i++){const a=i*PI/4;w.cyl(x+Math.cos(a)*r*.86,0,z+Math.sin(a)*r*.86,.16,r+2,'metal',{c:gy})}w.bar([x-r,r+2,z],[x+r,r+2,z],.05,'metal',{c:ru})};
  const wall=(a,b,c,d,h=4,o={})=>w.wall(a,b,c,d,h,o.m||'concrete',{c:o.c||[.55,.53,.49],...o});
  const burn=(x0,z0,x1,z1,h=1.7,o={})=>{const f=hz.fire(x0,z0,x1,z1,o);f.v=flames(w,[[x0,z0,x1,z1,h]],o);const W=x1-x0,D=z1-z0,n=Math.max(1,Math.round(Math.max(W,D)/9));f.l=[];for(let i=0;i<n;i++){const t=(i+.5)/n;f.l.push(w.lamp(W>D?lerp(x0,x1,t):(x0+x1)/2,1.7,W>D?(z0+z1)/2:lerp(z0,z1,t),0xff7a30,26,16,{br:0,bulb:0,f:2}))}return f};
  // ==== 外圍 ====
  wall(-34,-215,-34,24,3.4);wall(38,-200,38,24,3.4);w.col(0,0,23.6,76,4,.8,{});for(let x=-32;x<38;x+=5)P.jersey(x,22.6,0);
  // ==== 起點：園區道路 ====
  w.text(7.6,3.6,9,5.4,1.5,-PI/2,'林園工業區 工業一路',{bg:'#0d5a3a',fg:'#eef2ea'});for(const z of[6,12])w.box(7.9,0,z,.14,4.4,.14,'metal',{c:gy});
  for(const d of[-.2,.08])Bx(d+.06,.012,-6,.12,.006,60,'paint',[.70,.47,.08]);for(const[x,z,a,c,t,b]of[[-4.6,17,.05,'#7d8287','sedan'],[4.8,18.4,-.2,'#d8d8d4','van'],[5.0,3,.3,'#7a3a2e','sedan',1],[-5.2,-12,.12,'#3c4a58','pickup'],[3.6,-20,1.1,'#59636b','van',1]])P.car(x,z,a,c,{type:t,burn:b});
  for(let z=16;z>-28;z-=14)P.slamp(-7.6,z,1);
  // 上風處的警衛室：三人在這裡等
  w.room(-20,-1,-11,7,3,{...K,mat:'plaster',c:[.72,.70,.62],op:{e:[{at:3.2,w:1.4,h:2.2}],n:[{at:4.5,w:2.2,h:1.1,sill:1}]}});lt(-15.5,2.8,3,8,9,{c:0xffe2b8});P.table(-17.6,.6,1.8,.8,.76);P.junk('chairs',-13.2,5.8,.4,1);P.shelf(-19.5,4.4,2.2,PI/2,1.8);P.junk('boxes',-18.6,6.2,.2,4);w.text(-10.88,2.72,4.0,2.6,.42,PI/2,'警 衛 室',{bg:'#d9d4c2',fg:'#2a2a26'});
  // 被徵用成收容報到站：名冊、毛毯、行軍床、飲水
  w.text(-10.86,2.1,.2,1.5,1.0,PI/2,'戰時災民\n收容救濟站\n臨時報到處',{bg:'#b3241c',fg:'#fff3d8'});w.text(-15.5,2.45,6.88,4.6,.5,PI,'戰時災民收容救濟站　林園第三站',{bg:'#0d4a6b',fg:'#f2f2ea'});w.text(-19.88,1.75,1.0,1.3,.95,PI/2,'收容對象\n未疏散民眾\n遊民、安置機構住民',{bg:'#e6e2d4',fg:'#2a2a26'});w.text(-19.88,1.75,2.5,1.1,.95,PI/2,'核定容量\n二百人\n實收　三百一十',{bg:'#e6e2d4',fg:'#8a1f18'});
  P.table(-16.4,1.4,1.7,.9,.76);Bx(-16.4,.765,1.4,1.2,.006,.7,'fabric',[.80,.76,.62]);for(const[x,z,a]of[[-16.7,1.3,.2],[-16.1,1.5,-.3],[-16.4,1.2,.05]])w.bar([x-.18,.776,z-.1+a*.3],[x+.2,.776,z+.1-a*.2],.006,'paint',{c:[.62,.10,.07]});Bx(-17.9,.765,.5,.34,.24,.16,'metal',[.10,.12,.10]);w.bar([-17.8,1.0,.5],[-17.7,1.55,.45],.006,'metal',{c:[.1,.1,.1]});
  P.bed(-18.9,5.6,0);P.junk('bags',-12.0,-.2,.3,4);P.junk('boxes',-12.2,6.3,.4,9);for(let i=0;i<5;i++)Bx(-13.9+((i*7)%3)*.03,.0+i*.09,6.35,.9,.085,.6,'fabric',[[.36,.30,.22],[.26,.32,.30],[.44,.40,.34]][i%3]);
  P.car(-22.6,16.8,.06,'#c9c4b0',{type:'truck'});w.text(-20.4,1.4,16.8,2.6,.6,PI/2,'社會局　接駁',{bg:'#e6e2d4',fg:'#0d4a6b'});P.sandbags(-10.0,-1.6,-10.0,1.2);P.junk('bags',-9.2,5.2,1.2,7);P.junk('chairs',-9.4,6.6,.6,2);
  for(const[x,z]of[[-24,14],[-27,8],[-23,-9]])P.container(x,z,.1,['#8c3b2a','#39596b','#6e7a54'][(x*-1)%3],0);
  // ---- 消防分隊 ----
  const F=[12,-26,36,14];w.room(...F,4.4,{...K,c:[.66,.52,.46],op:{w:[{at:29,w:4.2,h:3.5},{at:36.5,w:1.5,h:2.2}]}});w.text(11.86,3.9,1,9,1.0,-PI/2,'高雄市消防局　工業區分隊',{bg:'#8e1f1a',fg:'#f4ead2',glow:.12});
  w.box(12,0,3,.16,3.5,4.2,'metal',{c:[.52,.16,.12]}); // 捲門放下
  w.wall(12,-6,36,-6,4.4,'plaster',{c:[.62,.60,.54],op:[{at:12,w:1.5,h:2.2}]});w.wall(12,-10.4,36,-10.4,4.4,'plaster',{c:[.60,.58,.52],op:[{at:4,w:1.4,h:2.2},{at:19.5,w:1.4,h:2.2}]});w.wall(24.4,-26,24.4,-10.4,4.4,'plaster',{c:[.60,.58,.52]});
  // 車庫：一台燒過的水箱車
  {const x=18.5,z=4,R=[.50,.11,.08];w.box(x,.55,z-3.2,2.4,2.1,2.0,'paint',{c:R});Bx(x,1.5,z-4.22,2.1,.8,.06,'glassd',[.05,.06,.07]);w.box(x,.55,z+1.3,2.4,2.4,6.4,'paint',{c:R});for(const e of[-1,1])for(let i=0;i<3;i++)Bx(x+e*1.21,.9,z-.8+i*2,.04,1.7,1.7,'metal',[.62,.62,.60]);for(const e of[-1,1])for(const q of[-3,1.6,3.1])w.geo(new T.CylinderGeometry(.5,.5,.32,18).rotateZ(PI/2),'rubber',{x:x+e*1.05,y:.5,z:z+q,c:[.018,.018,.018]});Bx(x,3.0,z+1,.7,.14,6.4,'metal',[.6,.6,.58]);Bx(x,2.68,z-3,1.5,.16,.3,'paint',[.5,.04,.03]);w.text(x+1.235,1.6,z-3.2,1.5,.5,PI/2,'119',{fg:'#f4ead2'})}
  P.shelf(35.4,8,4,PI/2,2);P.shelf(35.4,1,3,PI/2,2);P.junk('tyres',26,12.4,0,2);P.junk('drum',28,12.6,0,1);P.junk('crates',31,-4.6,.1,4);w.lamp(24,3.9,4,0xffb060,9,10,{f:1});for(let i=0;i<4;i++){w.box(13.0,0,-4.6+i*.0,.1,.1,.1,'metal',{solid:false})}
  // 走道、辦公室、裝備室
  lt(29,3.4,-8.2,5,8,{f:1,c:0xff6a4a});w.text(17,2.6,-10.28,2.2,.42,0,'裝 備 室',{bg:'#2a4a6b',fg:'#f2f2ea'});w.text(31.5,2.6,-10.28,2.2,.42,0,'值 班 室',{bg:'#2a4a6b',fg:'#f2f2ea'});P.junk('boxes',21,-9.6,.2,7);P.junk('chairs',26.4,-7,1.4,4);
  for(const[a,b]of[[27,-14],[33,-16]]){P.table(a,b,1.8,.8,.76);w.box(a,.76,b,.5,.36,.08,'glassd',{solid:false,c:[.05,.06,.07]})}P.shelf(25,-21,3.4,PI/2,2);P.bed(34.4,-23.6,0);P.bed(31.6,-23.6,0);P.junk('chairs',29.4,-16.8,.9,3);lt(30,4.0,-18,3.5,8,{f:1,c:0xffd9a0});w.text(30,2.0,-25.86,3.2,1.6,0,'值勤表　全員出動',{bg:'#e6e2d4',fg:'#6a2018'});
  for(let i=0;i<7;i++){const z=-12.2-i*1.9;w.box(12.6,0,z,.8,2.1,1.7,'metal',{c:[.40,.44,.46]});for(let k=0;k<2;k++)Bx(13.02,1.2,z-.4+k*.8,.02,1.3,.6,'fabric',i%3==1?[.10,.09,.08]:[.52,.42,.20])}w.box(18,0,-17,1.0,.5,6,'wood',{c:[.6,.5,.4]});P.shelf(23.8,-18,4,PI/2,2);lt(18,4.0,-24,3,7,{f:1,c:0xff5a3a});
  // ==== 橫斷道路的火牆：洩漏的管線 ====
  S.gate=burn(-33.5,-33.4,37.5,-29.4,2.6,{dmg:17,step:1.15});for(const x of[-20,14])w.bar([x-9,.35,-31.6],[x+10,.35,-31.2],.32,'tank',{c:ru});
  // 西側消防道柵門；控制大樓兩側的圍牆（只能從逃生門出去）
  wall(-34,-37.6,-27.4,-37.6,4.2);wall(-22.6,-37.6,-16,-37.6,4.2);w.box(-25,0,-37.6,4.8,2.9,.12,'iron',{c:[.52,.20,.12]});for(const x of[-26.8,-25.6,-24.4,-23.2])Bx(x,0,-37.5,.08,2.9,.08,'metal',ru);w.text(-25,2.2,-37.5,2.6,.6,0,'消防通道　禁止停車',{bg:'#b3241c',fg:'#fff'});
  wall(-16,-158,-14,-158,4.2);wall(-14,-160,-14,-158,4.2);wall(17,-160,38,-160,4.2);
  // ==== 廠區大門與卸料廣場 ====
  wall(-16,-37.6,38,-37.6,4.2,{op:[{at:13,w:6,h:4}]});wall(-16,-158,-16,-37.6,4.2);w.text(9,3.2,-37.46,8,1.1,0,'永益石化 林園廠',{bg:'#1d4f9a',fg:'#f2f2ea'});w.text(-8.4,1.7,-37.46,2.4,1.5,0,'高壓氣體 嚴禁煙火',{bg:'#c9a02c',fg:'#1b1b18'});
  // 側翻的槽車
  {const x=-6.5,z=-46;w.geo(new T.CylinderGeometry(1.25,1.25,8,20).rotateZ(PI/2),'tank',{x,y:1.2,z,ry:.25,c:[.60,.60,.58]});w.col(x,0,z,8,2.4,3.6,{surf:'metal'});w.box(x+5.6,0,z-1.3,2.3,2.2,2.3,'paint',{ry:.25,c:[.62,.64,.62]});Bx(x,.006,z+2.8,7,.004,4,'metal',[.04,.04,.03])}burn(-14,-42.4,-8,-39,1.6);
  P.barrel(4,-42,'#7d2a22');P.barrel(4.8,-42.7,'#3d5a6b');P.junk('crates',8.6,-41,.2,2);w.room(8.6,-49,14,-43.6,2.9,{...K,op:{w:[{at:2.7,w:1.3,h:2.2}]}});lt(11.2,2.7,-46.2,4,6,{f:1});P.table(12.8,-47.6,1.2,.7,.75);w.fire(1.6,.02,-49.4,.9);
  tank(24,-46,6,9,{t:'V-101',f:4});tank(22,-112,8,10,{t:'V-104'});
  wall(-16,-52,38,-52,4.4,{m:'iron',c:[.46,.50,.48],op:[{at:22.5,w:2.6,h:2.6}]});w.lamp(6.5,3.0,-51.7,0xff3a22,7,8,{f:1});w.text(9.4,2.0,-51.86,2.0,.6,0,'製程區 請著防護具',{bg:'#b3241c',fg:'#fff'});
  // ==== 窄管廊 ====
  pwall(4.4,-52.2,-79.6);pwall(8.8,-52.2,-79.6);rack(6.6,-53,6.6,-79,{y:3.2,W:3.2});tank(-6,-62,5.5,8,{t:'T-7'});tank(-6,-73.4,4.6,7,{f:4});
  S.j=[hz.jet(4.75,1.05,-57.5,[1,.02,0],3.7,{ph:0}),hz.jet(8.45,.75,-62,[-1,.05,0],3.7,{ph:1.4}),hz.jet(4.75,1.45,-66.4,[1,.03,0],3.9,{k:'steam',off:.9,on:60,r:.40}),hz.jet(8.45,1.1,-71,[-1,0,0],3.7,{ph:.4,off:1.7}),hz.jet(4.75,.6,-73.2,[1,.08,0],3.7,{ph:2.2,off:1.7})];hz.drop(6.6,-76.6,3.2,{y:3.9,ry:.4,L:3});
  lt(6.6,3.0,-60,4,7,{f:1,c:0xff7a3a});lt(6.6,3.0,-74,4,7,{f:1,c:0xff7a3a});
  // ==== 泵房：積水漏電 ====
  w.room(-14,-104,12,-80,4.8,{...K,mat:'iron',c:[.46,.50,.48],op:{s:[{at:20.6,w:1.6,h:2.4}],e:[{at:18,w:1.5,h:2.3}]}});w.wall(4,-104,4,-94.4,4.8,'concrete',{c:K.c});w.wall(4,-94.4,12,-94.4,4.8,'concrete',{c:K.c,op:[{at:1.6,w:1.4,h:2.2}]});
  for(const[x,z]of[[-9,-85],[-9,-90.4],[-2.4,-85],[-2.4,-90.4]]){w.box(x,0,z,3.6,.45,2.0,'concrete',{c:gy});w.geo(new T.CylinderGeometry(.55,.55,1.8,18).rotateZ(PI/2),'paint',{x:x-.6,y:1.05,z,c:[.12,.30,.36]});Bx(x+1.0,.45,z,.9,1.15,.9,'paint',[.50,.16,.10]);w.bar([x+1,1.5,z],[x+1,4.5,z],.16,'tank',{c:gy});w.col(x,0,z,3.6,1.7,1.7,{surf:'metal'})}
  hz.el=hz.elec(-13.8,-103.8,-3.6,-95.2);Bx(-3.0,.6,-99,.5,1.5,1.0,'metal',[.42,.44,.42]);w.bar([-3.2,2.1,-99],[-7,.05,-100],.03,'rubber',{c:[.012,.012,.012]});S.pl=[lt(-6,4.4,-88,9,11,{c:0xdfe8ff}),lt(6,4.4,-86,8,10,{c:0xdfe8ff}),lt(-9,4.4,-100,8,10,{f:1,c:0xbfd8ff}),lt(8,4.2,-99,6,8,{c:0xdfe8ff})];
  w.box(11.7,.7,-100,.3,1.5,1.0,'metal',{c:[.46,.48,.44]});w.text(11.53,1.9,-100,.9,.4,-PI/2,'配電盤 440V',{bg:'#c9a02c',fg:'#1b1b18'});P.shelf(4.6,-101,3,PI/2,2);P.table(8,-103.2,1.6,.7,.76);P.junk('drum',10.8,-83,0,2);P.junk('crates',-12.6,-82,0,5);P.junk('boxes',9.8,-90,.2,3);
  S.pd=dyn(w,12,0,-86,.14,2.3,1.5,'metal',[.34,.42,.40]);w.text(11.86,2.72,-86,1.9,.4,-PI/2,'維修廠房　電子門禁',{bg:'#0d5a3a',fg:'#eef2ea',glow:.3});w.box(11.8,1.2,-84.8,.08,.3,.2,'paint',{solid:false,c:[.05,.05,.06]});
  wall(12,-87.3,13,-87.3,3);wall(12,-84.7,13,-84.7,3);w.box(12.5,2.9,-86,1.2,.12,2.8,'iron',{c:ru});
  // ==== 維修廠房：備品倉庫、維修工場、更衣室 ====
  {const WC=[.56,.52,.44];w.room(13,-101,37,-56,4.8,{...K,mat:'iron',c:[.50,.46,.38],op:{w:[{at:15,w:1.5,h:2.3}],n:[{at:20,w:1.6,h:2.3}]}});
   w.wall(17,-101,17,-56,4.8,'plaster',{c:WC,op:[{at:14.9,w:3.4,h:3.0},{at:41,w:1.5,h:2.3}]});w.box(17,0,-86.1,.16,3.0,3.4,'metal',{c:[.40,.42,.40]});for(let i=0;i<9;i++)Bx(16.9,.16+i*.32,-86.1,.03,.05,3.3,'metal',[.26,.28,.27]);
   w.wall(17,-74,37,-74,4.8,'plaster',{c:WC,op:[{at:17,w:2.2,h:2.6}]});w.wall(17,-88,37,-88,4.8,'plaster',{c:WC,op:[{at:3,w:1.5,h:2.3}]});
   w.text(16.86,2.75,-60,2,.45,-PI/2,'備 品 倉 庫',{bg:'#2a4a6b',fg:'#f2f2ea'});w.text(34,3.0,-73.86,2.4,.45,0,'維 修 工 場',{bg:'#2a4a6b',fg:'#f2f2ea'});w.text(20,2.75,-87.86,2.0,.42,0,'更 衣 室',{bg:'#2a4a6b',fg:'#f2f2ea'});w.text(13.14,1.9,-72,4.4,1.0,PI/2,'進場人員　今日 0 災害\n連續無事故 1,204 天',{bg:'#0d5a3a',fg:'#eef2ea'});
   // 通道
   P.junk('chairs',14,-79,.5,3);P.junk('boxes',16.2,-66,.4,8);P.barrel(13.8,-91,'#3d5a6b');P.barrel(14.6,-91.7,'#7d2a22');P.junk('crates',15,-97.6,.2,4);w.box(14.2,0,-70.4,1.2,1.9,.6,'metal',{c:[.20,.30,.36],ry:.3});for(let i=0;i<5;i++)w.bar([13.25,3.6+i*.16,-100.6],[13.25,3.6+i*.16,-56.4],.05+(i%2)*.04,'tank',{c:i%2?ru:gy});
   // 倉庫：貨架排成之字形
   for(const[x,L]of[[21.2,[-71.8,-68.2,-64.6]],[25.6,[-58.2,-61.8,-65.4]],[30.2,[-71.8,-68.2,-64.6]]])for(const z of L){P.shelf(x,z,3.5,PI/2,2.5);P.shelf(x+.62,z,3.5,PI/2,2.5)}P.junk('crates',35.4,-58,.3,11);P.junk('drum',18.6,-72.6,0,4);P.junk('crates',28,-57.2,1.1,6);P.crate(23.2,-72.6,.9);P.crate(23.4,-72.5,.7,.9,.4);P.junk('tyres',35.6,-70.6,0,3);
   // 工場：拆開檢修的熱交換器、天車、工作台
   w.geo(new T.CylinderGeometry(1.25,1.25,6.6,22).rotateZ(PI/2),'tank',{x:26,y:1.75,z:-81,c:[.56,.50,.40]});for(const e of[-3.3,3.3])w.geo(new T.CylinderGeometry(1.5,1.5,.16,22).rotateZ(PI/2),'metal',{x:26+e,y:1.75,z:-81,c:ru});w.col(26,0,-81,7,3,2.4,{surf:'metal'});for(const e of[-2,2])Bx(26+e,0,-81,.5,.6,2.2,'concrete',gy);for(let i=0;i<22;i++){const a=i*2.4,r=.08+Math.sqrt(i/22)*1.05;w.geo(new T.CylinderGeometry(.07,.07,.10,8).rotateZ(PI/2),'metal',{x:29.42,y:1.75+Math.cos(a)*r,z:-81+Math.sin(a)*r,c:[.05,.05,.05]})}
   for(const z of[-75,-87])w.bar([17.2,4.2,z],[36.8,4.2,z],.13,'metal',{c:[.60,.46,.10]});Bx(23,4.05,-81,.5,.42,12.4,'metal',[.70,.52,.10]);w.bar([23,4.1,-79.6],[23,2.6,-79.6],.02,'metal',{c:[.1,.1,.1]});Bx(23,2.35,-79.6,.2,.3,.14,'metal',[.70,.52,.10]);
   w.box(36.2,0,-82,1.1,.9,8,'metal',{c:[.34,.38,.36]});w.box(33,0,-87.2,3.6,1.3,1.0,'paint',{c:[.12,.28,.30]});w.box(18.2,0,-77.4,1.3,1.5,2.6,'paint',{c:[.16,.32,.26]});Bx(18.2,1.5,-77.0,.7,.9,.7,'metal',gy);P.junk('drum',36,-75.4,0,3);P.junk('gas',22.2,-75.1,0,4);w.fire(30.6,.02,-86.6,.7);
   // 更衣室：置物櫃隔成迴路
   for(let i=0;i<5;i++){w.box(24.2,0,-91.8-i*1.72,.9,2.1,1.68,'metal',{c:[.34,.42,.46]});w.box(29,0,-88.95-i*1.72,.9,2.1,1.68,'metal',{c:[.34,.42,.46]});for(const q of[-.42,.42])for(const e of[-1,1]){Bx(24.2+e*.455,.2,-91.8-i*1.72+q,.015,1.7,.72,'metal',[.42,.50,.54]);Bx(29+e*.455,.2,-88.95-i*1.72+q,.015,1.7,.72,'metal',[.42,.50,.54])}}w.box(21,0,-95,.5,.45,4,'wood',{c:[.6,.5,.4]});w.box(26.8,0,-94,.5,.45,3.4,'wood',{c:[.6,.5,.4]});P.junk('bags',18.4,-99.6,.4,5);P.junk('boxes',35.6,-90,.3,7);P.junk('bags',31.4,-99.8,1,2);
   for(const[x,z,I,o]of[[15,-82,5,{f:1,c:0xffb070}],[15,-64,5,{c:0xffe0b0}],[19.4,-58.6,5,{f:1,c:0xffe0b0}],[28,-59.6,5,{c:0xffd0a0}],[33.6,-66,5,{f:1,c:0xff7a4a}],[33,-79,8,{c:0xffe2b8}],[21,-84,6,{f:1,c:0xffb070}],[21,-97,4,{c:0xdfe8ff}],[33,-94,5,{f:1,c:0xff6a4a}]])S.pl2=[...(S.pl2||[]),lt(x,3.7,z,I,10,o)]}
  // ==== 蒸餾塔區：走道架在洩漏池上方 ====
  wall(12,-101,13,-101,4.6);wall(12,-134.2,12,-104,2.5,{m:'iron',c:[.44,.34,.26]});
  {const st=(x0,x1,z,s,y0,y1,n)=>{for(let i=0;i<n;i++){const y=lerp(y0,y1,(i+1)/n),a=z+s*.6*i,b=a+s*.6;w.plat(x0,a,x1,b,y,'metal',{c:gy});Bx((x0+x1)/2,y-.06,(a+b)/2,x1-x0,.06,.6,'metal',ru);Bx((x0+x1)/2,y-.25,a,x1-x0,.25,.04,'metal',gy)}for(const x of[x0,x1]){const a=[x,y0+1,z],b=[x,y1+1,z+s*.6*n];w.bar(a,b,.035,'metal',{c:[.66,.52,.12]});w.bar([x,y0+.5,z],[x,y1+.5,z+s*.6*n],.025,'metal',{c:[.66,.52,.12]});w.bar([x,y0,z],[x,y1-.1,z+s*.6*n],.07,'metal',{c:ru});for(let i=0;i<=n;i+=3){const t=i/n;w.bar([x,lerp(y0,y1,t),z+s*.6*i],[x,lerp(y0,y1,t)+1,z+s*.6*i],.03,'metal',{c:[.66,.52,.12]})}w.col(x,0,z+s*.3*n,.1,4.1,.6*n,{see:true})}},
   deck=(x0,z0,x1,z1,y=3)=>{w.plat(x0,z0,x1,z1,y,'metal',{c:[.72,.72,.70]});w.box((x0+x1)/2,y-.16,(z0+z1)/2,Math.abs(x1-x0),.15,Math.abs(z1-z0),'metal',{solid:false,c:ru})},
   rail=(x0,z0,x1,z1,y=3)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(L/2));for(const h of[.5,1.0])w.bar([x0,y+h,z0],[x1,y+h,z1],.03,'metal',{c:[.66,.52,.12]});for(let i=0;i<=n;i++){const t=i/n,x=lerp(x0,x1,t),z=lerp(z0,z1,t);w.bar([x,y,z],[x,y+1,z],.03,'metal',{c:[.66,.52,.12]})}w.col((x0+x1)/2,y,(z0+z1)/2,Math.max(.1,Math.abs(x1-x0)),1.15,Math.max(.1,Math.abs(z1-z0)),{see:true})};
   st(33,35,-105,-1,0,3,12);deck(33,-124,35,-112.2);deck(-4,-124,33,-122);deck(9.6,-122,14,-119.6);st(-4,-2,-122,1,3,0,12);
   rail(35,-112.2,35,-124);rail(-4,-124,35,-124);rail(33,-112.2,33,-122);rail(14,-122,33,-122);rail(-2,-122,9.6,-122);rail(9.6,-119.6,14,-119.6);rail(9.6,-122,9.6,-119.6);rail(14,-122,14,-119.6);rail(-4,-122,-4,-124);
   for(const[x,z]of[[34.8,-113],[33.2,-123.8],[27,-123.8],[21,-123.8],[15,-123.8],[9,-123.8],[3,-123.8],[-3.8,-123.8],[34.8,-123.8],[27,-122.2],[15,-122.2],[3,-122.2],[10,-119.8],[13.6,-119.8]])w.box(x,0,z,.2,2.85,.2,'metal',{c:ru});
   // 沿著走道的製程管與蒸氣總閥
   for(const[y,r,c]of[[3.5,.16,ru],[3.95,.11,[.60,.57,.50]],[4.3,.13,[.62,.55,.30]]])w.bar([-3.6,y,-124.5],[35,y,-124.5],r,'tank',{c});w.bar([12,0,-119.2],[12,5.4,-119.2],.2,'tank',{c:[.60,.57,.50]});w.bar([12,4.0,-119.2],[12,4.0,-120.0],.16,'metal',{c:ru});w.geo(new T.TorusGeometry(.34,.035,8,22),'paint',{x:12,y:4.15,z:-120.2,c:[.55,.10,.07]});for(const a of[0,PI/3,-PI/3])w.bar([12-Math.cos(a)*.33,4.15-Math.sin(a)*.33,-120.2],[12+Math.cos(a)*.33,4.15+Math.sin(a)*.33,-120.2],.02,'paint',{c:[.55,.10,.07]});w.text(12,5.0,-119.44,1.5,.42,PI,'蒸氣總閥 SV-01',{bg:'#c9a02c',fg:'#1b1b18'});
   S.j2=[hz.jet(27.6,4.1,-124.3,[0,-.02,1],2.9,{ph:0,on:1.3,off:2.2}),hz.jet(20,3.9,-124.3,[0,0,1],2.9,{ph:1.3,on:1.3,off:2.2}),hz.jet(4.6,4.0,-124.3,[0,-.02,1],2.9,{ph:.6,on:1.3,off:2.0})];
   burn(13.4,-133.2,31,-126.4,2.3,{step:1.4});burn(14.4,-121,20,-120.2,1.0);
   // 蒸餾塔
   const tower=(x,z,r,h,f)=>{w.cyl(x,0,z,r,h,'tank',{solid:false,c:[.56,.53,.47],uvs:8});w.col(x,0,z,r*1.8,6,r*1.8,{surf:'metal'});w.cyl(x,0,z,r*1.35,.5,'concrete',{solid:false,c:gy});for(let y=4.6;y<h;y+=4.2){w.geo(new T.CylinderGeometry(r+.9,r+.9,.08,18),'metal',{x,y,z,c:ru});w.geo(new T.TorusGeometry(r+.9,.03,6,22).rotateX(PI/2),'metal',{x,y:y+1,z,c:[.60,.48,.12]})}w.bar([x+r+.15,0,z],[x+r+.15,h,z],.09,'tank',{c:ru});for(let i=0;i<h/.4;i++)Bx(x,i*.4,z+r+.12,.42,.03,.03,'metal',[.6,.55,.4]);w.cyl(x,h,z,r*.5,1.4,'metal',{solid:false,c:ru});if(f)flames(w,[[x-r,z-r,x+r,z+r,f]],{y:h,step:1.2})};
   tower(7.6,-112.4,1.5,21,4);tower(1.6,-108.6,1.0,26);tower(1.4,-118,1.2,17);tower(7,-130,1.6,23,3);tower(-1.6,-130.4,1.1,19);tower(36.4,-128,1.0,20);
   rack(-2,-105.4,11,-105.4,{y:3.6});P.junk('drum',10.6,-118,0,5);P.junk('crates',-.4,-104.9,.1,4);P.junk('gas',4.8,-133.2,0,6);P.junk('tyres',36.4,-103,0,1);P.barrel(31.6,-103.4,'#7d2a22');w.box(30.5,0,-123+1.6+1.2,1.2,1.2,1.0,'metal',{c:[.42,.44,.42]});lt(34,5.4,-102,7,10,{c:0xffc080});lt(12,6.0,-120.6,8,9,{c:0xffe2b8});lt(-3,5.2,-113,7,10,{f:1,c:0xffb070});lt(5,3.2,-106,6,9,{f:1,c:0xff7a3a})}
  S.td=dyn(w,-6.6,0,-106.5,.14,2.1,1.4,'metal',[.42,.30,.18]);w.text(-6.48,2.36,-106.5,2.2,.4,PI/2,'電纜溝　往儲槽區',{bg:'#0d5a3a',fg:'#eef2ea'});
  // ==== 電纜溝：又低又窄，蒸氣與毒煙 ====
  w.room(-10.2,-134,-6.6,-104,2.45,{...K,c:[.44,.43,.40],op:{e:[{at:27.5,w:1.4,h:2.1}],n:[{at:1.8,w:1.6,h:2.2}]}});for(const y of[.5,.8,1.9,2.15])w.bar([-6.86,y,-108],[-6.86,y,-133.6],.07,'rubber',{c:[.02,.02,.02]});for(const y of[1.2,1.95])w.bar([-9.95,y,-104.4],[-9.95,y,-133.6],.11,'tank',{c:ru});
  hz.jet(-9.8,1.52,-110,[1,-.02,0],3.1,{k:'steam',off:.5,on:60,r:.34});hz.jet(-9.8,1.52,-122.4,[1,-.02,0],3.1,{k:'steam',off:.5,on:60,r:.34});hz.jet(-7.0,1.0,-128.6,[-1,0,0],3.1,{k:'steam',off:1.6,on:1.5,r:.5});
  lt(-8.4,2.3,-107,3.5,6,{f:1,c:0xff4a2a});lt(-8.4,2.3,-118,3,6,{f:1,c:0xff4a2a});lt(-8.4,2.3,-131,4,6,{c:0xff4a2a});
  // ==== 儲槽區：火池之間的步道 ====
  wall(-16,-134.2,38,-134.2,4.4,{m:'iron',c:[.40,.42,.40],op:[{at:7.6,w:1.8,h:2.4}]});
  tank(-9,-151,4.6,8,{f:4,t:'T-21'});sphere(6,-147,3.4);tank(20,-142,5.5,9,{t:'T-22'});tank(28,-153,4,7,{f:4});sphere(12.6,-156-1.5,0.01);
  burn(-3.4,-146,1.4,-141.6,1.8);burn(-3.4,-157.4,-1.2,-149.4,1.6);burn(10.8,-150,13.6,-138,1.8);burn(-15.6,-145,-11,-140.4,1.5);S.pool=burn(1.6,-157.6,8.4,-154.6,1.5);rack(-15,-138,34,-138,{y:3.6});hz.drop(3.4,-137.8,2.6,{y:4.3,ry:PI/2*.1,L:4});hz.drop(8.8,-152.6,2.4,{y:4.3,ry:1.2,L:3.4});
  // ==== 控制大樓 ====
  const C=[-14,-192,17,-160];w.room(...C,3.4,{...K,mat:'plaster',c:[.66,.66,.60],op:{s:[{at:18,w:1.7,h:2.3},{at:8,w:3,h:1.2,sill:1}],w:[{at:4.6,w:1.5,h:2.2}]}});S.wd=dyn(w,-14,0,-187.4,.14,2.2,1.5,'metal',[.16,.40,.24]);for(const e of[-1,1]){w.text(-14+e*.13,2.55,-187.4,1.9,.44,e*PI/2,'緊急逃生門',{bg:'#0d6a42',fg:'#f2f6ee',glow:.9})}w.text(-13.86,1.5,-185.9,.9,.6,PI/2,'平時上鎖\n消防連動開啟',{bg:'#e6e2d4',fg:'#8a1f18'});lt(-15,2.9,-187.4,6,9,{c:0xbfe8c8});
  S.kd=dyn(w,.4,0,-181,1.6,2.2,.14,'metal',[.36,.40,.42]);w.text(.4,2.5,-180.86,2.0,.42,0,'控制室　門禁管制',{bg:'#b3241c',fg:'#fff'});
  w.text(4,3.9,-159.84,6,.8,0,'中央控制室',{bg:'#d9d4c2',fg:'#2a2a26'});
  const iw=(a,b,c,d,o)=>w.wall(a,b,c,d,3.4,'plaster',{c:[.60,.60,.55],op:o});iw(-14,-168.6,17,-168.6,[{at:14.4,w:1.6,h:2.2}]);iw(-14,-181,17,-181,[{at:14.4,w:1.6,h:2.2}]);iw(-1.3,-181,-1.3,-168.6,[{at:7.4,w:1.4,h:2.2}]);iw(2.2,-181,2.2,-168.6,[{at:3.4,w:1.4,h:2.2},{at:8.6,w:1.8,h:1.1,sill:1.0}]);
  w.box(-4,0,-165.4,4.2,1.1,.8,'wood',{c:[.6,.5,.42]});P.junk('chairs',9.6,-166.8,.2,3);P.junk('chairs',12.4,-162.6,2,1);P.junk('boxes',-11,-166.4,.4,6);lt(4,3.1,-164.6,5,8,{f:1});S.cl=[lt(.5,3.1,-171.4,5,7,{c:0xe6f0ff}),lt(.5,3.1,-178,5,7,{f:1,c:0xe6f0ff})];
  for(let i=0;i<4;i++)P.shelf(-12.8+i*2.8,-175,4.6,PI/2,2.1);lt(-7,3.1,-179.6,3,7,{f:1});P.table(8,-172.4,2.2,1,.76);P.table(12.6,-176.6,2.2,1,.76);P.junk('fridge',16.2,-170,-PI/2,2);P.junk('chairs',10,-175,.4,5);lt(10,3.1,-175,3,7,{f:1});
  for(let i=0;i<4;i++){const x=-8.6+i*5;w.box(x,0,-187.2,3.8,.95,1.0,'metal',{c:[.40,.43,.42]});for(let k=0;k<3;k++){Bx(x-1.2+k*1.2,.98,-187.4,.95,.6,.08,'glassd',[.05,.07,.08]);if((i*3+k)%4==1)w.sign(x-1.2+k*1.2,1.28,-187.34,.86,.5,0,(g,W,Hh)=>{g.fillStyle='#1a0503';g.fillRect(0,0,W,Hh);g.strokeStyle='#ff4a2a';g.lineWidth=3;g.beginPath();for(let q=0;q<W;q+=6)g.lineTo(q,Hh*(.5+.3*Math.sin(q*.09+i)));g.stroke();g.fillStyle='#ff8a5a';g.font=`700 ${Hh*.24}px sans-serif`;g.fillText('ALARM',W*.06,Hh*.28)},{glow:1.6})}}
  w.sign(1.5,2.4,-191.86,11,2.0,0,(g,W,Hh)=>{g.fillStyle='#10201c';g.fillRect(0,0,W,Hh);g.strokeStyle='#3a7a62';g.lineWidth=2;for(let i=0;i<13;i++){const x=W*(.05+i*.072);g.strokeRect(x,Hh*(.25+(i%3)*.16),W*.045,Hh*.2);g.beginPath();g.moveTo(x+W*.045,Hh*(.35+(i%3)*.16));g.lineTo(x+W*.072,Hh*(.35+((i+1)%3)*.16));g.stroke()}g.fillStyle='#ff4a2a';for(const i of[2,5,6,9,11])g.fillRect(W*(.05+i*.072),Hh*(.25+(i%3)*.16),W*.045,Hh*.2);g.fillStyle='#bfe0cc';g.font=`700 ${Hh*.11}px "ST Sans","Noto Sans TC",sans-serif`;g.fillText('全廠製程總覽　緊急狀態',W*.05,Hh*.15)},{glow:.7});
  w.box(16.5,0,-186,.7,2.0,1.8,'metal',{c:[.62,.14,.10]});w.text(16.12,2.3,-186,1.7,.4,-PI/2,'緊急應變櫃',{bg:'#b3241c',fg:'#fff'});P.table(12,-183,1.8,.9,.76);S.cc=[lt(-6,3.1,-184,5,9,{c:0xe6f0ff}),lt(8,3.1,-184.6,5,9,{f:1,c:0xe6f0ff})];
  // ==== 西側消防道：火封住，要由控制室開水砲 ====
  S.lane=burn(-33.4,-124,-16.6,-112,2.2,{step:1.35});for(const z of[-60,-90,-140])P.car(-28,z,.1,['#7d8287','#59636b','#d8d8d4'][(-z/30|0)%3],{type:'van',burn:z==-90});
  // 員工機車棚
  wall(-34,-215.6,-30,-215.6,3);{const x=-27.5,z=-196;for(const a of[-4.6,4.6])for(const b of[-5,5])w.box(x+a,0,z+b,.12,2.6,.12,'metal',{c:gy});Bx(x,2.6,z,10.4,.08,11.4,'iron',[.40,.52,.50]);for(let i=0;i<5;i++)P.scooter(x-3.4,z-4.4+i*1.5,PI/2+.05*i,['#c9ccd0','#2f5d8a','#22262a','#3d6b57','#8a8f94'][i],i==3);lt(x,2.4,z,8,11,{c:0xffe2b8});w.text(x+5.24,2.3,z,3.4,.5,PI/2,'員工機車停車棚',{bg:'#0d5a3a',fg:'#eef2ea'})}
  // ==== 追逐路段 ====
  const at=(s,o)=>[cx(-s)+o,-s];for(let s=196;s<1180;s+=12){const x=cx(-s-6);w.plats.push({x0:x-9.6,x1:x+9.6,z0:-s-12,z1:-s,y:.002,surf:'hard'})}for(const e of[-1,1])w.box(e>0?46:-46,-.1,-690,60,.1,1000,'dirt',{solid:false,c:[.40,.37,.32]});
  w.plat(-34,-1172,38,-216,-.02,'dirt',{c:[.42,.39,.34]});strip(w,cx,-6.6,6.6,.03,'asphalt',[.66,.64,.62],200,1172,5,.25);for(const d of[-.2,.08])strip(w,cx,d,d+.12,.042,'paint',[.68,.46,.10],200,1172);for(const e of[-1,1]){strip(w,cx,e>0?6.6:-7.2,e>0?7.2:-6.6,.05,'concrete',[.62,.60,.55],200,1172,6,.4);strip(w,cx,e*5.6-.05,e*5.6+.05,.042,'paint',[.66,.64,.58],200,1172)}
  // 兩側連續的管架、圍牆、儲槽
  for(const e of[-1,1])for(let s=248;s<1080;s+=14){if((s/14|0)%9==4)continue;const a=at(s,e*9.6),b=at(s+14,e*9.6);for(const[y,r,c]of[[.6,.22,ru],[1.15,.16,[.60,.57,.50]],[1.6,.12,[.60,.52,.26]],[2.05,.18,gy]])w.bar([a[0],y,a[1]],[b[0],y,b[1]],r,'tank',{c});w.box(a[0],0,a[1],.3,2.4,.3,'metal',{c:ru,solid:false})}
  for(let s=270;s<1120;s+=76){const[x,z]=at(s,0),y=6.0;for(const e of[-1,1])w.box(x+e*8.6,0,z,.4,y+1.2,.4,'metal',{c:ru});for(const q of[-.7,-.25,.25,.7])w.bar([x-9.4,y+.3+Math.abs(q)*.5,z+q],[x+9.4,y+.3+Math.abs(q)*.5,z+q],.16+Math.abs(q)*.08,'tank',{c:q<0?[.56,.54,.48]:ru});Bx(x,y,z,18.6,.18,.18,'metal',ru);if((s/76|0)%3==0)w.text(x,y-.45,z+.3,4.6,.7,0,'緊急疏散方向 ↑',{bg:'#0d6a42',fg:'#f2f6ee',glow:.35})}
  own(w,9401,r=>{for(let s=260;s<1110;s+=30)for(const e of[-1,1]){const o=e*(17+r()*7),[x,z]=at(s+r()*10,o),k=r();if(k<.40)w.cyl(x,0,z,3.4+r()*2.2,6+r()*6,'tank',{c:[.56+r()*.1,.54+r()*.08,.48],uvs:8});else if(k<.62){w.cyl(x,0,z,1.1+r()*.6,16+r()*10,'tank',{c:[.50,.48,.44]});for(let y=3;y<16;y+=3.2)Bx(x,y,z,3.4,.1,3.4,'metal',ru)}else if(k<.85){w.box(x,0,z,9,5+r()*3,14,'iron',{c:[.42+r()*.1,.46,.46]})}else sphere(x,z,3.2)}
   for(let s=250;s<1115;s+=9)for(const e of[-1,1])if(r()<.35)w.prop(r()<.5?'weeds':'trashbag',...at(s,e*(8+r()*1.2)).flatMap((q,i)=>i?[0,q]:[q]),r()*6,.7+r()*.5)});
  const F2=[];for(const[s,e,h]of[[300,1,7],[352,-1,8],[430,1,9],[520,-1,8],[610,1,8],[668,-1,9],[760,1,8],[842,-1,9],[930,1,10],[985,-1,9],[1060,1,8]]){const[x,z]=at(s,e*20);F2.push([x-5,z-6,x+5,z+6,h]);w.lamp(x-e*7,4,z,0xff7a30,46,30,{br:0,bulb:0,f:2})}flames(w,F2,{step:2.6,k:.9});
  // 路上的火：f(起點, 長, 左, 右, 讓開後走哪一側)
  S.av=[];const rf=(s,L,o0,o1,go)=>{const z=-(s+L/2),x=cx(z),f=burn(x+o0,-(s+L),x+o1,-s,1.8,{dmg:26,step:1.2});S.av.push({z:-s,x:x+(o0+o1)/2,r:(o1-o0)/2+1.3,go});return f};
  rf(470,6,3.0,6.4,-2.6);rf(709,7,2.4,6.4,-3.0);rf(1012,6,-6.4,-3.2,2.6);
  const car=(s,o,a,c,t={})=>{const[x,z]=at(s,o);P.car(x,z,head(z)+a,c,t);S.av.push({z,x,r:4.2,go:o>0?-3.2:3.2})};car(362,-4,.9,'#59636b',{type:'van'});car(440,-3.8,-.3,'#d8d8d4',{type:'pickup',burn:1});car(536,3.4,1.2,'#7d8287');car(620,-4.4,.3,'#3c4a58',{type:'van',burn:1});car(748,4.2,.7,'#b9b6a8');car(846,3.8,1.3,'#7a3a2e',{burn:1});car(962,-4,.5,'#2b333d',{type:'van'});
  // 垮下來的管架：只剩左邊的缺口
  {const[x,z]=at(500,2.6);for(let i=0;i<5;i++)w.bar([x-3.2+i*.2,.25+i*.28,z+(i%2)*.9-.4],[x+7,2.4+i*.5,z-1+i*.4],.24,'tank',{c:i%2?ru:[.58,.55,.48]});w.col(x+1.8,0,z,8.6,3,2.4,{surf:'metal'});S.av.push({z,x:x+1.6,r:5.6,go:-4.6})}
  // 會倒的管橋、會爆的槽車
  {const[x,z]=at(806,0),g=S.brg=new T.Group(),M=w.mat('tank'),R=w.mat('metal');const cyl=(r,L,m,k)=>{const q=new T.CylinderGeometry(r,r,L,12).rotateZ(PI/2);q.setAttribute('color',new T.BufferAttribute(new Float32Array(q.attributes.position.count*3).fill(k),3));const e=new T.Mesh(q,m);e.castShadow=true;return e};for(let i=0;i<5;i++){const e=cyl(.26,11,M,.5+i*.05);e.position.set(5.5,(i%2)*.55,(i-2)*.5);g.add(e)}for(let i=0;i<4;i++){const e=cyl(.1,2.6,R,.4);e.rotation.y=PI/2;e.position.set(1+i*3,.25,0);g.add(e)}g.position.set(x-9,6.4,z);w.add(g);S.brgP=[x,z];for(const e of[-1,1])w.box(x+e*8.8,0,z,.4,6.6,.4,'metal',{c:ru})}
  {const[x,z]=at(590,7.6);S.tk=[x,z];w.geo(new T.CylinderGeometry(1.2,1.2,8,20).rotateX(PI/2),'tank',{x,y:2.0,z,c:[.64,.62,.58]});w.box(x,.4,z-5.6,2.4,2.5,2.0,'paint',{c:[.16,.30,.46]});w.col(x,0,z,2.4,3.2,8.4,{surf:'metal'});w.text(x-1.22,2.0,z,4,.6,-PI/2,'危險物品 1203',{bg:'#d8892a',fg:'#1b1b18'})}
  // 出口柵門
  {const[x,z]=at(1092,0);for(const e of[-1,1]){w.box(x+e*8.4,0,z,1.2,4,1.2,'concrete',{c:[.62,.60,.54]});w.bar([x+e*7.4,1,z],[x+e*2.3,1.0+(e>0?1.6:0),z+(e>0?0:2)],.06,'paint',{c:[.75,.20,.14]})}w.text(x,4.8,z+.1,9,1.1,0,'林園工業區　北門',{bg:'#0d5a3a',fg:'#eef2ea'});Bx(x,4.2,z,16.8,.18,.3,'metal',gy)}
  for(let s=214;s<1170;s+=20)for(const e of[-1,1])w.col(cx(-(s+10))+e*10.4,0,-(s+10),1.6,3,20.6,{see:true});w.col(0,0,-1170,76,3,1,{see:true});w.col(16,0,-196,43,4,1,{});w.box(12,0,-203,50,4.4,14,'iron',{c:[.40,.42,.40]});w.col(-9.8,0,-205,8,4,20,{see:true});
  // 屍體：吸入毒煙倒下的工人
  S.dead=[[14.8,-93,.6],[32.6,-62,1.9],[24,-77,2.2],[31.4,-93,.4],[6,-104.9,1.2],[26,-3,.8],[33,-12.6,2],[-1,-57+16,1],[5.6,-78.4,.3],[-8.2,-114,1.5],[-5,-166.6,.7],[13,-179.4,2.4],[6,-171,1]];
  w.tox=[[-33.9,-216,37.9,-33.6]];S.P=P;return S},
 stages:[
 // ---- 收容站、消防分隊 ----
 async(G,S)=>{const p=G.player,w=G.world,{z,c,k}=trio(G,S,[[-17.9,2.5],[-15.4,2.9],[-18.6,4.3]]);G.music('none');bodies(G,S,corpse);crowd(G,S,0);crowd(G,S,1);
  await G.card('第二章','林園工業區','燒了三天，沒有人來關閥門');G.fdv=0;p.yaw=2.05;
  k.sit=true;c.yaw=PI*.8;for(const n of[z,c,k]){n.mode='idle';n.lookT=p}const cam=(a,x,z2,fov=46)=>({cine:{look:V(a.pos.x,a.pos.y+1.35,a.pos.z),fov,mood:'tension'}});
  await G.say([[YU,'咳……咳咳……喉嚨好刺。'],[LIN,'袖子沾濕，摀住嘴。這邊是上風處，先待在裡面。'],[Q,'牆上寫……戰時災民收容救濟站。這裡是收容所？']],cam(k));
  await G.say([[LIN,'指定收容場所。後撤那幾天，沒跟著走的人，統一送來這邊做戰時收容。'],[LIN,'家裡沒人接的、走不動的、安置機構的住民，還有遊民。就是你們說的街友。一車一車載過來。'],[Y,'載到石化廠旁邊。'],[LIN,'對。我那時候就在門口點名。核定兩百，收了三百多個。'],[LIN,'儲槽隔一道牆，把人往這種地方收。到現在我都不知道，這個決定是誰想出來的。']],cam(c,0,0,42));
  await G.say([[Q,'不然能收去哪裡？避難設施的特別預算，一直被在野黨卡在那邊。'],[Q,'新聞天天在吵。一期砍、二期退，最後連一間像樣的都沒蓋出來。'],[LIN,'……執政的說在野黨擋，在野黨說預算亂編。我只知道，最後公文上寫的是這裡。'],[Y,'現在吵這個，裡面的人也聽不到了。']],cam(z));
  await G.say([[LIN,'聽說共軍本來要來佔這一帶。'],[Y,'應該是要拿燃料。車隊再多，沒有油也走不到台南。'],[LIN,'可是這邊才剛開打，就整片炸開了。'],[Y,'誰炸的？'],[LIN,'沒有人知道。他們說我們炸的，我們說他們炸的。炸完兩邊都撤了，就變成你現在看到的這樣。'],[YU,'那……裡面的人呢？'],[LIN,'…………']],cam(c,0,0,42));
  await G.say([[LIN,'你們到之前，有一個從裡面衝出來。我喊站住，對空鳴槍，他連頓一下都沒有，跟發瘋一樣。'],[Y,'有機毒氣吸太久，人會陷入譫妄。分不清楚你是誰，也不知道痛。'],[Y,'再加上被關在裡面這麼多天……狀況應該很嚴重。'],[Q,'還救得回來嗎？'],[Y,'離開這裡，也許。可是他們不會讓你靠近。']],cam(z,0,0,50));
  await G.say([[LIN,'台17線從廠區中間過。繞路要走回新園，多一天。'],[Y,'小宇撐不了一天。'],[LIN,'前面兩百公尺有消防分隊，防火衣跟防毒面具都在那裡。拿到才進得去。'],[Y,'一套就夠了，我去。找到能走的路，再回頭接你們。'],[Q,'你又一個人？'],[Y,'三號頻道。無線電不要關。']],cam(c));
  c.lookT=k;z.lookT=k;k.lookT=null;G.obj('進入消防分隊，找到防火衣和防毒面具',[14.2,10.4],'從右側的側門進去');G.music('iron');
  const M=(x,z,o)=>G.spawn('mad',x,z,o);M(27.6,9.4,{act:'wall',yaw:PI/2,g:'fs'});const lkd=[M(20,-24,{act:'rock',yaw:0,g:'fl',hold:1}),M(15.6,-15,{act:'wall',yaw:-PI/2,g:'fl',hold:1})];const cw=M(27,-24.6,{act:'wall',yaw:PI,g:'fs',see:3});M(34,-8.2,{act:'sway',yaw:PI/2,g:'fs',see:6});
  G.item('heal',35,-1);G.item('ammo',34.8,8.6,{y:.9,cal:'556',n:8});if(!p.inv.melee.includes('axe'))G.item('axe',14.0,-8.2,{y:.02});
  G.opt(-16.4,.9,1.4,'翻看收容名冊',()=>G.say([[Y,'三百一十二個名字。打勾的……一個都沒有。'],[LIN,'本來說第二天就會有車來接。']]),{r:1.5});
  G.ev(()=>p.pos.x>12.9&&p.pos.z<14).then(()=>{G.obj('尋找裝備室',[16,-9.2]);G.say([[Y,'……有人在嗎？'],[Y,'車還在。人沒有回來。']]);G.ui.hint('神智不清的人聽到聲音會直接衝過來，不會退也不會逃。{crouch} 蹲低可以慢慢靠近，從背後解決')});
  mut(G,S,()=>p.pos.x>-9.6,['……幹。真的要進去。','一定得進去嗎？……一定得是我嗎？','（深呼吸）……小宇撐不了一天。走。']);mut(G,S,()=>p.pos.x>22&&p.pos.z<-6.6&&p.pos.z>-10.3,['不要出聲。……媽的，腳步聲怎麼這麼大。']);mut(G,S,()=>p.inv.mask9&&p.pos.x<11.4&&p.pos.z<12,['呼……呼……面罩裡面，只聽得到自己在喘。'],1);mut(G,S,()=>p.inv.mask9&&p.pos.z<-20&&p.pos.x<11,['整條路都在燒。……他媽的，誰會走進這種地方。','別想了。數到三。一、二——幹！']);fear(G,S,0);
  let key=0;G.opt(16,1.2,-10.4,'裝備室的門鎖著',()=>{G.audio.play('clank',{p:V(16,1,-11),v:.5});G.ui.bark('……','（門後面有人在撞牆）')},{r:1.7});const dr=dyn(w,16,0,-10.4,1.4,2.2,.1,'metal',[.4,.42,.4]);w.rebuild();
  await G.ev(()=>Math.hypot(p.pos.x-16,p.pos.z+9)<2.6||p.pos.z<-10.8);if(!key){await G.say([[Y,'鎖住了。……裡面有聲音。'],[Y,'鑰匙應該在值班室。']])}
  G.obj('到值班室找裝備室鑰匙',[33,-16]);await G.use(33,1.0,-16,'拿走裝備室鑰匙',{r:2,snd:'click'});key=1;G.ui.toast('取得 裝備室鑰匙');
  // 燈滅，牆邊那個人停下來了
  await G.wait(.5);for(const l of w.lamps)if(l.p.x>12&&l.p.x<36&&l.p.z>-27&&l.p.z<14&&!l.o.fire)w.breakLamp(l);G.audio.play('spark',{p:V(30,3,-18)});G.audio.setMood('tension',{});await G.wait(1.1);if(!cw.dead){G.audio.play('moan',{p:cw.pos,v:1});await G.wait(1.0);cw.alert()}
  G.inter=G.inter.filter(i=>i.label!=='裝備室的門鎖著');G.obj('回到裝備室',[16,-9.6]);G.wait(2.5).then(()=>!p.dead&&p.pos.z<-5&&M(14,8,{aware:true,g:'fs'}));
  await G.use(16,1.2,-10.2,'打開裝備室',{r:1.9,hold:.7,snd:'click'});dr.open(-1.3,0,0,.6);G.audio.play('clank',{p:V(16,1,-10.4),v:.8});for(const e of lkd)if(!e.dead){e.o.hold=0;e.o.see=6}G.wait(.5).then(()=>!lkd[1].dead&&lkd[1].alert());
  G.obj('找到完整的防火衣和面具',[13.3,-21.7]);await G.use(13.4,1.2,-21.7,'穿上防火衣，戴上防毒面具',{r:2,hold:1.8,snd:'cloth'});gear(p);G.ui.toast('取得 消防衣：火焰傷害大幅降低');G.ui.toast('取得 防毒面具：沒有時間限制，視線會變窄');
  G.say([[Y,'名牌還在。……借一下，學長。'],[Y,'（無線電）防火衣和面具都有了。火牆後面全部是毒氣，我進去了。'],[LIN,'（無線電）收到。你十分鐘說一次話，不說我就進去找你。']]);
  for(const[x,z]of[[22,-7.6],[30,-8.6],[14,8]])M(x,z,{aware:true,g:'fs'});G.obj('穿過火牆，進入石化廠',[0,-41],'火牆後面整片都是毒氣，面具不要拿下來');
  await G.ev(()=>p.pos.z<-34&&p.pos.x<12);G.audio.deaf(.2);await G.ev(()=>p.pos.z<-39.5)},
 // ---- 石化廠：製程區、泵房 ----
 async(G,S)=>{const p=G.player,w=G.world,hz=S.hz,M=(x,z,o)=>G.spawn('mad',x,z,o);gear(p);G.music('pursuit',1);if(!S.b)bodies(G,S,corpse);crowd(G,S,1);crowd(G,S,2);
  M(11,-47.6,{act:'wall',yaw:PI,g:'p1'});G.item('heal',12.8,-47.6,{y:.76});G.item('molo',9.4,-42);
  G.obj('穿過製程區，找到中央控制室',[6.6,-82]);G.ui.hint('破裂的管線會先嘶嘶作響再噴火，抓準空檔通過。高處的蒸氣可以蹲低從下面過');G.say([[Y,'（咳）……看不到盡頭。順著管線走。']]);
  mut(G,S,()=>p.pos.z<-42.6,['霧裡面有東西在走。……不是東西。是人。','操，全部都是人。']);mut(G,S,()=>p.pos.z<-54,['這管子隨時會炸。……快點，快點，快點。']);mut(G,S,()=>p.pos.z<-74.5,['不要回頭。不要回頭。……幹，不要回頭。']);fear(G,S,1);
  let sc=0;hz.trig(4.8,-62,8.4,-59.6,()=>{M(6.6,-79,{aware:true,g:'p2'})});hz.trig(4.8,-71,8.4,-69,()=>{if(sc++)return;M(6.6,-54.4,{aware:true,g:'p2'});G.audio.play('howl',{p:V(6.6,1,-54),f:150});G.ui.bark('……','不要關——！不要關起來——！')});
  await G.ev(()=>p.pos.z<-80.8);checkS(G,1);G.obj('找到往控制大樓的路',[10.8,-86]);G.item('ammo',8,-103.2,{y:.77,cal:'556',n:8});
  let pw=0;G.opt(11.6,1.4,-86,'維修廠房的電子門',()=>!pw&&G.ui.bark(Y,'電子鎖。還有電，打不開。'),{r:1.7});
  G.ev(()=>p.pos.z<-93||p.pos.x<-3||Math.hypot(p.pos.x-11,p.pos.z+86)<2.4).then(()=>{G.say([[Y,'往北的門焊死了。只剩東邊，電子鎖鎖著。'],[Y,'斷電，鎖就會鬆開。……地上的水也在冒火花。']]);G.obj('到配電間關閉電源',[11,-100])});
  await G.use(11.4,1.4,-100,'拉下總開關',{r:2,hold:.9,snd:'clank'});pw=1;cutPower(G,S);G.ui.flash('全區停電');G.obj('');await G.wait(1.4);G.audio.play('howl',{p:V(-10,1,-92),f:120});await G.wait(.9);
  M(1.5,-83,{aware:true,g:'ph'});M(-10,-88,{aware:true,g:'ph'});M(-6,-102.6,{aware:true,g:'ph'});G.ui.bark(Y,'靠……什麼都看不到。他們在哪？他們在哪裡！');G.obj('從東側的門進入維修廠房',[15,-85.6]);if(!p.light)G.ui.hint('{light} 開手電筒');
  await G.ev(()=>p.pos.x>13.2&&p.pos.z<-80)},
 // ---- 維修廠房、蒸餾塔區、電纜溝、儲槽區 ----
 async(G,S)=>{const p=G.player,w=G.world,hz=S.hz,M=(x,z,o)=>G.spawn('mad',x,z,o);gear(p);G.music('pursuit',1);if(!S.b)bodies(G,S,corpse);cutPower(G,S);checkS(G);crowd(G,S,2);crowd(G,S,3);
  G.item('heal',14.4,-98.6);G.item('ammo',35.6,-60,{cal:'556',n:10});G.item('molo',36,-79,{y:.92});G.item('heal',21,-95,{y:.46});
  G.obj('穿過備品倉庫，前往維修工場',[34,-75.4]);G.say([[Y,'（無線電）我在維修廠房。這裡關了很多人……門是從外面鎖的。'],[LIN,'（無線電）……那是收容站的人。放不下的，就往廠房裡面送。']]);
  hz.trig(17.4,-62,20.4,-57,()=>{G.audio.play('clank',{p:V(25.6,2,-70),v:1.3});G.ui.bark('……','點名……點名了沒有……我有到……我有到……');const e=G.enemies.find(e=>e.o.g=='wh'&&!e.dead&&!e.aware);e&&e.alert()});
  hz.trig(26,-73.8,30,-56,()=>{M(18.4,-60,{aware:true,g:'wh'});M(18.6,-72,{aware:true,g:'wh'})});
  mut(G,S,()=>p.pos.x>23&&p.pos.z>-74,['架子後面有人在呼吸。……那不是我的呼吸聲。','手不要抖。陳佑任，手不要抖。']);mut(G,S,()=>p.pos.z<-75&&p.pos.x<31&&p.pos.x>17,['我現在轉身回去，也沒有人會怪我。','……幹。會，我會。']);mut(G,S,()=>p.pos.z<-91&&p.pos.x>17.2,['置物櫃上還貼著小孩的照片。','不要看。不要看那些名字。']);mut(G,S,()=>p.pos.y>2.8&&p.pos.x<31,['不要往下看。……操，叫你不要往下看！']);mut(G,S,()=>p.pos.y<1&&p.pos.z<-110&&p.pos.x<-6.7,['這麼窄。要是前面有人……要是後面也有人……','他媽的，不要再想了。爬也要爬出去。']);mut(G,S,()=>p.pos.z<-145,['快到了。再撐一下。……拜託，再撐一下就好。']);fear(G,S,2);
  await G.ev(()=>p.pos.z<-74.6&&p.pos.x>17.2);checkS(G);G.obj('穿過維修工場',[20,-89.4]);
  await G.ev(()=>p.pos.z<-88.4&&p.pos.x>17.2);G.obj('從更衣室北側離開',[33.2,-102.4]);hz.trig(25,-101,28.6,-96,()=>{G.audio.play('clank',{p:V(29,2,-92),v:1.2});M(35.4,-90,{aware:true,g:'lk'});M(19,-90,{aware:true,g:'lk'})});
  await G.ev(()=>p.pos.z<-101.4);checkS(G);G.obj('爬上走道，越過洩漏池',[34,-113]);G.say([[Y,'整個地面都在燒。……上面有檢修走道。']]);
  await G.ev(()=>p.pos.y>2.6);G.obj('沿著走道往西，關閉蒸氣總閥',[12,-120.8]);G.ui.hint('走道邊的管線破了，聽到嘶嘶聲就先停下來');
  hz.trig(29,-124,33,-122,()=>{G.fx.boom(V(24,6,-130),3.4);p.shake(.7);G.ui.bark(Y,'下面的池子又爆了——')});
  await G.use(12,4.1,-120.2,'關閉蒸氣總閥',{r:2.4,hold:2.4,snd:'creak9'});G.audio.play('steam9',{p:V(12,4,-120),v:1.2});G.ui.toast('電纜溝的蒸氣壓力下降');p.shake(.3);
  G.say([[Y,'（無線電）蒸氣關了，電纜溝的門應該推得開。'],[LIN,'（無線電）小宇一直在咳。……我們還在。']]);S.td.open(0,0,1.3,1.2);G.obj('下走道，從側門進入電纜溝',[-8.4,-106.5]);
  // 背後有人跟上走道，前面塔底下的人也醒了
  await G.wait(1.2);M(34,-104,{aware:true,g:'dt'});M(34,-102.6,{aware:true,g:'dt'});for(const e of G.enemies)if(e.o.g=='dt'&&!e.dead&&!e.aware&&Math.random()<.5)e.alert();
  await G.ev(()=>p.pos.x<-7&&p.pos.z<-104.2&&p.pos.y<1);checkS(G,2);G.obj('穿過電纜溝',[-8.4,-136]);G.ui.hint('管壁還在漏蒸氣，蹲低從下面過');const cr=M(-8.4,-119.6,{act:'rock',yaw:PI,g:'tu',see:4});M(-8.4,-130.6,{act:'sway',yaw:PI,g:'tu',see:5});G.say([[Y,'（無線電）……我還在。這邊很窄。']]);
  hz.trig(-10,-116.4,-6.8,-113,()=>{if(!cr.dead)cr.alert()});hz.trig(-10,-127,-6.8,-125,()=>{if(!p.dead)M(-8.4,-107,{aware:true,g:'tu'})});
  await G.ev(()=>p.pos.z<-135);checkS(G,3);crowd(G,S,4);G.obj('穿過儲槽區，進入控制大樓',[4,-162]);G.say([[Y,'那棟有燈的……控制室。']]);
  hz.trig(-2,-141,10.6,-138.4,()=>{(async()=>{G.audio.play('creak9',{p:V(20,4,-142)});G.ui.bark(Y,'要爆了——');await G.wait(1.3);G.fx.boom(V(20,8,-142),5);p.shake(1.1);G.audio.deaf(.6);if(p.pos.x>9)p.damage(24,V(20,1,-142),{gun:1});for(const[x,z]of[[15.5,-146],[16,-150],[9.8,-136],[2,-136]])!p.dead&&M(x,z,{aware:true,g:'ty'})})()});
  await G.ev(()=>p.pos.z<-160.8);await G.wait(.2)},
 // ---- 控制大樓 ----
 async(G,S)=>{const p=G.player,w=G.world,hz=S.hz,M=(x,z,o)=>G.spawn('mad',x,z,o);gear(p);G.save.pw=0;if(!S.b)bodies(G,S,corpse);G.music('pursuit',1);crowd(G,S,4);crowd(G,S,5);
  G.obj('到中央控制室',[.5,-179.6]);G.say([[Y,'（無線電）我到控制大樓了。'],[LIN,'（無線電）……小宇開始發燒了。快一點。']]);G.item('heal',8,-172.4,{y:.77});G.item('ammo',-4.6,-165.4,{y:1.12,cal:'556',n:10});
  mut(G,S,()=>p.pos.z<-166.5,['燈還亮著。……為什麼亮著的地方，比暗的還可怕。']);mut(G,S,()=>p.pos.z<-184&&p.pos.x>6,['我的手……一直在抖。媽的，停下來。停下來！']);fear(G,S,3);
  let card=0;G.opt(.5,1.2,-180.8,'控制室的門',()=>!card&&G.ui.bark(Y,'要識別卡。'),{r:1.7});
  await G.ev(()=>p.pos.z<-177.4&&Math.abs(p.pos.x-.4)<1.8);await G.say([[Y,'門禁接在備用電源上。……要識別卡。'],[Y,'東側那間是主管辦公室。']]);G.obj('到主管辦公室找識別卡',[12.6,-176]);
  await G.use(12.6,1.0,-176.6,'拿走值班主管的識別卡',{r:2,snd:'click'});card=1;G.ui.toast('取得 識別卡');G.say([[Y,'「全廠人員留守待命，未經核准不得離廠。」……簽名的人早就走了。']]);await G.wait(.8);
  G.audio.play('glass',{p:V(2.2,1.4,-172.4),v:1.4});G.audio.play('howl',{p:V(1,1,-172),f:170,v:1.3});p.shake(.5);for(const l of S.cl)w.breakLamp(l);M(.4,-170,{aware:true,g:'cb'});M(-3,-173.6,{aware:true,g:'cb'});for(const e of G.enemies)if(e.o.g=='cb'&&!e.dead&&!e.aware&&e.pos.x>2)e.alert();
  G.obj('打開控制室',[.45,-180.4]);G.inter=G.inter.filter(i=>i.label!=='控制室的門');await G.use(.5,1.2,-180.8,'刷識別卡',{r:1.9,hold:.4,snd:'beep'});S.kd.open(1.5,0,0,.6);G.obj('進入中央控制室',[.4,-184]);
  await G.ev(()=>p.pos.z<-181.6);checkS(G,1);G.obj('打開緊急應變櫃',[15.6,-186]);
  await G.use(16,1.2,-186,'打開緊急應變櫃',{r:2,hold:1.2,snd:'clank'});G.audio.play('cloth');G.ui.toast('取得 防毒面具 ×3');await G.wait(.6);
  G.say([[Y,'三個。……剛好三個。'],[Y,'（無線電）你們的面具有了。現在找路。']]);G.obj('查看廠區圖',[12,-183]);await G.use(12,1.0,-183,'查看緊急疏散路線圖',{r:2,snd:'paper'});
  await G.say([[Y,'西側消防道，接廠內幹道，直通北門。大概一公里。'],[Y,'（無線電）西側那條消防道，中間被火封住了。控制台可以開水砲。逃生門跟它連動，水一開，門就會開。'],[LIN,'（無線電）你開，我們就衝。柵門我撞得開。在門外面接你。']]);
  G.obj('啟動西側消防水砲',[-8.6,-186.4]);
  await G.use(-8.6,1.1,-186.5,'啟動西側消防水砲',{r:2,hold:1.6,snd:'clank'});G.audio.play('alarm',{p:V(-14,3,-185),v:1});S.lane.on=0;S.lane.v.m.visible=false;for(const l of S.lane.l)l.on=false;for(let i=0;i<16;i++)G.fx.part({p:V(rand(-32,-18),rand(1,3),rand(-124,-112)),v:V(0,1.4,0),g:-.1,l:4,s:3,gr:1,c:[.6,.62,.62],a:.4,ty:1});
  // 隊友騎車到門外接應；門還關著，所以看不到他們出現
  const{z,c,k}=trio(G,S,[[-22.6,-204.6],[-20.6,-196.6],[-21.6,-205.6]]);for(const n of[z,c,k]){n.mode='idle';n.lookT=null;n.lookP=V(-14,1.4,-187.4)}k.sit=true;c.gunMode='aim';S.pm=[['#b9382c',0,cx(-206)+1.6,-206],['#c9ccd0',1,cx(-206)-1.8,-208]].map(([a,b,x,z2])=>{const m=scooterMesh(a,b);m.position.set(x,0,z2);m.rotation.set(0,head(z2),-.1,'YXZ');G.scene.add(m);return m});
  G.ui.bark('廣播','西側消防水系統已啟動。緊急逃生門開啟。請所有人員，立即疏散。');G.obj('守住，等逃生門打開',[-13,-187.4]);await G.wait(1.0);for(const l of S.cc)w.breakLamp(l);G.audio.play('spark',{p:V(0,3,-184)});for(const e of G.enemies)if(!e.dead&&!e.aware&&e.pos.z<-166&&e.pos.z>-192)e.alert();for(const[x,z2]of[[.5,-170],[.5,-172],[-6,-170]])M(x,z2,{aware:true,g:'cc'});
  await G.wait(1.1);G.ui.bark(Y,'開啊……快開啊！幹，快點開啊！');await G.wait(2.1);G.audio.play('clank',{p:V(-14,1.4,-187.4),v:1.5});S.wd.open(0,2.15,0,1.1);G.obj('從逃生門離開，到機車旁會合',[-20.6,-203]);G.ui.bark(LIN,'這邊！門開了！快出來——！');
  // 警察開槍掩護：打追在主角後面的人
  c.mode='combat';c.rof=.42;c.pow=1.7;c.cd=.2;c.bn=0;let on=1,t=0,n=0;const sp=[[.5,-172],[-9,-170],[9,-172],[-6,-166],[.5,-166]];w.tick.push(dt=>{if(!on||p.dead||G.cine||G.world!==w)return;if((t-=dt)<0&&G.enemies.filter(e=>!e.dead&&!e.gone).length<9){t=rand(1.0,1.8);const o=p.pos.x<-15&&n++%2;if(o)M(rand(-31,-19),-166,{aware:true,fast:1,g:'ot',vis:1});else M(...pick(sp),{aware:true,g:'cc'})}});
  G.ev(()=>p.pos.x<-14.6).then(()=>{if(p.dead)return;G.ui.bark(LIN,'蹲低，往我這邊跑！後面我來！');G.wait(2.4).then(()=>G.stage==3&&!p.dead&&G.ui.bark(Q,'佑任——後面！後面全部都是！'))});
  await G.ev(()=>p.pos.x<-15.4);await G.use(cx(-206)+1.6,.9,-205.4,'跨上機車',{r:2.6});on=0;G.obj('')},
 // ---- 追逐 ----
 async(G,S)=>{const p=G.player,w=G.world,hz=S.hz;gear(p);let pw=G.save.pw||0;const s0=pw==1?640:0;const R=s0?null:trio(G,S,[[-22.6,-204.6],[-20.6,-201.6],[-21.6,-205.6]]),LO=!!G.q.low;
  const mk=(x,z,o={})=>G.spawn('mad',x,z,{aware:true,fast:1,g:'rd',yaw:PI,vis:1,...o});
  if(!s0){const{z,c,k}=R;for(const n of[z,c,k]){n.mode='idle';n.lookT=p;n.lookP=null}k.sit=false;c.gunMode='aim';c.lookT=null;c.lookP=V(-15,1.4,-187);G.obj('');G.wait(.1).then(()=>{for(const[x,z2]of[[-15.6,-187.2],[-16.6,-186.4],[-24,-176],[-20,-172],[-28,-178],[-22,-168],[-17.4,-188.2]])mk(x,z2)});
   await G.say([[LIN,'彈匣空了！上車！'],[Y,'面具！先戴上，帶子拉緊！'],[YU,'叔叔，這個好臭。'],[Y,'臭才有用。抱緊你爸。']],{cine:{look:V(-21.6,1.2,-204.4),fov:50,mood:'combat'}});for(const n of[z,c,k])wearMask(n);G.audio.play('cloth');
   await G.say([[Q,'他們出來了……全部出來了！'],[Y,'我載致晴走前面，你載小宇跟緊。不要停。停下來就沒了。']],{cine:{look:V(-17,1.2,-188),fov:46,mood:'combat'}});for(const n of[z,c,k])rmN(G,n);G.ally=null}
  for(const m of S.pm||[])G.scene.remove(m);S.pm=null;if(S.wd.b.on)S.wd.open(0,2.15,0,.1);S.lane.on=0;S.lane.v.m.visible=false;for(const l of S.lane.l)l.on=false;
  const zs=s0?-s0:-206;w.tox=[[-60,-1085,60,-190]];
  const bk=G.bike=new Bike(G,cx(zs)+1.6,zs,head(zs),{c:'#b9382c',m:0,q2:'zhi',road:(z,f)=>f>=0?head(z):head(z)+PI}),es=new Escort(G,cx(zs)-1.8,zs-2,head(zs),{c:'#c9ccd0',off:-2.6});es.av=S.av;bk.mid=z=>cx(z);bk.tank=2400;bk.left=()=>END+bk.pos.z;p.pos.set(bk.pos.x,0,bk.pos.z);p.yaw=head(zs);p.pitch=-.04;bk.mount();for(const q of bk.rd)wearMask({b:q.c.B,set gm(v){},get gm(){return 0}});es.go(bk,cx,head);es.rd.forEach((q,i)=>wearMask({b:q.c.B,set gm(v){},get gm(){return 0}},{kid:i}));
  bk.off=async()=>{while(!bk.on&&!p.dead){await G.use(bk.pos.x,.9,bk.pos.z,'騎上機車',{r:2.3});if(!p.dead)bk.mount()}};
  G.audio.setMood('combat',{chapter:1,intensity:1});G.music('pursuit',1);G.audio.bgm?.hit('pursuit',{force:1,fade:.6});const at=(s,o)=>[cx(-s)+o,-s],sA=()=>-bk.pos.z;G.obj('衝出林園工業區',null,'他們從兩邊翻進來了。絕對不要停車');
  if(!s0)G.ui.hint(p.touch?'左搖桿往前推加速，左右閃避。停下來就會被圍住':'W 油門、A D 閃避、Shift 趴低加速。撞得開的就撞，停下來就會被圍住');
  // 兩側管架後面不斷有人翻進來；車一停，全部圍上來
  const P9=[];{let t=0,sd=1;const N=LO?12:24,put=(e,s,d)=>{const a=at(s,d*rand(10.6,11.4)),b=at(s-rand(-.6,1.2),d*rand(7.0,8.3));e.cl9={x0:a[0],z0:a[1],x1:b[0],z1:b[1],t:0,d:rand(.85,1.25),h:rand(2.0,2.35)};e.pos.set(a[0],0,a[1]);e.vel.set(0,0,0);e.hp=e.max;e.aware=true;e.scr=1;e.st='rush';e.t=.4;e.bkT=-9;e.root.visible=true;e.o.edge=Math.random()<.45?d*rand(4.6,6.4):null;return e};
   w.tick.push(dt=>{if(p.dead||G.cine||S.end||G.world!==w)return;const v=bk.on?bk.v:0,slow=v<7;for(let i=P9.length-1;i>=0;i--){const e=P9[i];if(e.gone||e.dead&&e.pos.z>p.pos.z+26){if(!e.gone){e.gone=true;e.dispose?.()}const q=G.enemies.indexOf(e);if(q>=0)G.enemies.splice(q,1);P9.splice(i,1)}}
    if((t-=dt)>0)return;t=slow?.11:rand(.09,.18);const s=slow?sA()+rand(-15,17):sA()+5+v*rand(.95,2.3);if(s<232||s>1080)return;sd=-sd;const d=Math.random()<.8?sd:-sd,al=P9.filter(e=>!e.dead);
    if(al.length<N){const q=at(s,d*11);P9.push(put(mk(q[0],q[1]),s,d))}else{const e=al.filter(e=>e.pos.z>p.pos.z+(slow?24:11)&&!e.rd&&!/stagger|down|crawl/.test(e.st)).sort((a,b)=>b.pos.z-a.pos.z)[0];if(e)put(e,s,d)}});
   G.onSlow=0;w.tick.push(dt=>{if(p.dead||G.cine||S.end||s0&&sA()<s0+20)return;if(bk.on&&bk.v<5&&sA()>240){G.onSlow+=dt;if(G.onSlow>1.1&&!S.sl){S.sl=1;G.ui.flash('不要停！他們圍上來了');G.wait(6).then(()=>S.sl=0)}}else G.onSlow=0})}
  // 沿途
  const ev=[],on=(s,f)=>{if(s>=s0-10)ev.push({s,f})};w.tick.push(()=>{if(p.dead)return;const s=sA()+Math.max(0,bk.on?bk.v-15:0)*1.8;for(let i=ev.length-1;i>=0;i--)if(s>ev[i].s){const e=ev.splice(i,1)[0];e.f()}});let cl=0;w.tick.push(dt=>{if((cl-=dt)>0)return;cl=.6;if(s0===0&&sA()<250)return;for(let i=G.enemies.length-1;i>=0;i--){const e=G.enemies[i];if(e.pos.z<p.pos.z+30||P9.includes(e))continue;e.gone=true;e.dispose?.();G.enemies.splice(i,1)}});
  let sq=Promise.resolve(),st=0;const say=(L,t)=>{const k=++st;sq=sq.then(async()=>{await G.wait(t||0);for(const l of L){if(p.dead||k!==st)return;await G.say([l])}})};

  on(212,()=>say([[LIN,'（無線電）我在你左邊！'],[Q,'兩邊的管子後面……全部都是人！'],[Y,'抓緊，看我壓車跟著倒！不要停！']],.4));
  on(262,()=>{});on(318,()=>{});on(392,()=>{say([[Q,'管子垮下來了！'],[Y,'左邊有縫！']],.3)});
  on(500,()=>{say([[LIN,'那台槽車在冒煙——離它遠一點！']],.1)});
  on(556,()=>{(async()=>{const[x,z]=S.tk;G.audio.play('creak9',{p:V(x,2,z)});await G.wait(1.5);if(p.dead)return;G.explode(V(x,1.4,z),9,150,4.6);G.audio.deaf(.6);p.shake(1.2);flames(w,[[x-3,z-6,x+2,z+6,4]],{});say([[YU,'爸爸——！'],[LIN,'（無線電）沒事！我們沒事！']],.5)})()});
  on(612,()=>{});
  on(640,()=>{if(pw<1){G.save.pw=pw=1;G.keep();G.ui.toast('進度已儲存')}});
  on(700,()=>{say([[Q,'他們連火都不怕……身上都燒起來了還在跑。'],[Y,'他們已經不知道什麼叫怕了。']],.6)});
  // 管橋倒下：右側先落地，左邊還有空間
  on(752,()=>{const g=S.brg,[x,z]=S.brgP;G.audio.play('creak9',{p:V(x,5,z)});G.audio.play('creak9',{p:V(x,5,z),d:.5});G.fx.sparks(V(x-8,6,z),V(0,-1,0),30,1.4);say([[Y,'上面！靠左！']],.1);let t=0,v=0,h=0;w.tick.push(dt=>{if(t>9)return;t+=dt;if(t<.9){g.rotation.z=-.03*t+Math.sin(t*60)*.006;return}if(!h){v+=9*dt;g.position.x=lerp(g.position.x,x-1.2,1-Math.exp(-2*dt));g.position.y-=v*dt;g.rotation.z-=.35*dt*(1+t);if(g.position.y<1.3){h=1;t=9.5;g.position.y=1.2;g.position.x=x-1.2;g.rotation.z=.05;w.col(x+4.4,0,z,10.4,2.4,2.6,{surf:'metal'});G.audio.play('clank',{p:V(x,1,z),v:1.6});G.audio.play('impact',{s:'metal',p:V(x,1,z)});p.shake(.8);G.fx.dust(V(x+4,.5,z),V(0,1,0),26);G.fx.sparks(V(x+3,1,z),V(0,1,0),40,1.8)}}});S.av.push({z,x:x+3.6,r:6,go:-4.4})});
  on(812,()=>{});
  // 路旁的管線往路面噴火
  {const J=[];for(const[s,e,ph]of[[938,-1,0],[952,1,1.1],[966,-1,.3],[980,1,1.6]]){const[x,z]=at(s,e*7.6);const j=hz.jet(x,.9,z,[-e,.02,0],8.2,{ph,off:1.5,on:1.1,R:1.0,r:.9,dmg:12});J.push(j)}on(900,()=>say([[Q,'兩邊都在噴火！'],[Y,'看它停了再過！……現在！']],.2))}
  on(948,()=>{});
  on(1000,()=>{(async()=>{await G.wait(.4);if(p.dead)return;const fz=p.pos.z+70,q=V(cx(fz)+18,7,fz-4);G.white=.35;G.fx.boom(q,7);G.audio.deaf(.8);p.shake(1.5);say([[Q,'後面——整個球槽飛起來了！'],[Y,'不要回頭！看門！']],.2)})()});
  on(1062,()=>say([[LIN,'（無線電）北門！我看到北門了！']],0));
  await G.ev(()=>sA()>END-16);S.end=1;bk.lock=true;w.tick.push(dt=>{if(!bk.on||G.world!==w)return;const k=Math.exp(-(bk.v>6?1.1:2.4)*dt);bk.vx*=k;bk.vz*=k});{const gz=-1092;G.fx.boom(V(cx(gz)-5,2,gz+4),5);G.fx.boom(V(cx(gz)+5,4,gz+8),4);p.shake(1);burn9(S,w,cx(gz),gz)}G.obj('');G.save.pw=0;st++;for(const e of G.enemies){e.gone=true;e.dispose?.()}G.enemies.length=0;await G.ev(()=>bk.v<1.4||!bk.on);es.halt();G.music(null);G.audio.setMood('emotion',{});await G.wait(.4);
  p.mask=false;p.inv.mask9=0;p.inv.filter=Math.max(p.inv.filter||0,2);p.filterT=100;G.audio.play('cloth');await G.say([[YU,'……我可以拿下來了嗎？'],[LIN,'再一下。……好，可以了。呼吸看看。'],[YU,'空氣是甜的。'],[Q,'（笑）……真的欸。'],[Y,'兩百個人的廠。沒有一個人跟他們說可以走了。'],[LIN,'你在裡面待了多久？'],[Y,'不知道。感覺比海邊久。']],{cine:{look:V(cx(-1130),1.3,-1132),fov:52,mood:'emotion'}});
  await G.say([[LIN,'前面就是小港，機場。過了機場走過港隧道，就到旗津了。'],[Y,'車還有油。走。']]);bk.lock=false;await G.fade(1,1.4);bk.off=null;bk.dispose();es.mesh&&G.scene.remove(es.mesh);G.bike=null}]}}
const rmN=(G,n)=>{n.gone=true;n.dispose?.();const i=G.npcs.indexOf(n);if(i>=0)G.npcs.splice(i,1)};
// 關卡內的小存檔點只補血，不記位置
function checkS(G){const p=G.player;p.hp=Math.min(100,Math.max(p.hp,72));for(const e of G.enemies)if(!e.dead&&!e.aware&&e.pos.z>p.pos.z+30){e.gone=true;e.dispose?.()}G.enemies=G.enemies.filter(e=>!e.gone);G.keep?.()}
export function trio(G,S,P){const mk=(n,k,q,w)=>{if(!S[n]||S[n].gone)S[n]=G.npc(k,...q,0,w);else S[n].pos.set(q[0],0,q[1]);S[n].noFight=true;return S[n]};const c=mk('cop','police',P[1],'pistol'),k=mk('kid','kid',P[2]),z=mk('zhi','zhi',P[0]);G.ally=z;c.gunMode='carry';return{z,c,k}}
function bodies(G,S,corpse){S.b=1;for(const[x,z,y]of S.dead)corpse&&corpse(G,'mad',x,z,y)}

// 防火衣＋防毒面具：面具不限時，只影響視線
function gear(p){p.inv.suit=1;p.inv.mask=true;p.inv.mask9=1;p.mask=true;p.filterT=100}
function cutPower(G,S){if(S.cp9)return;S.cp9=1;const w=G.world;S.hz.el.on=0;for(const l of S.pl)w.breakLamp(l);if(!G.cine)G.audio.play('spark',{p:V(-4,1,-99)});S.pd.open(0,0,1.45,.9)}
function burn9(S,w,x,z){flames(w,[[x-8,z-1,x+8,z+5,3.6]],{step:1.5})}
// 遊蕩的人：整區提早放好，遠遠就看得到他們在毒氣裡走動
const ZN=[
 [[4,-4,'wander'],[-3,-14,'wander'],[2.4,-24,'wander'],[9.4,-16,'rock']],
 [[3,-45,'wander'],[-2,-50.2,'rock'],[1,-41,'wander'],[-12,-48,'wander'],[14,-40.6,'wander'],[30,-41,'wander']],
 [[-6,-82.4,'wall',PI],[-11.6,-93,'wander'],[1.4,-90,'wander'],[9.6,-97,'rock',-PI/2],[15,-72,'wander'],[14.6,-95,'rock']],
 [[19.2,-66,'wander','','wh'],[23.4,-69,'wall',0,'wh'],[27.8,-64,'wander','','wh'],[33.4,-69.6,'wander','','wh'],[34,-78,'wander','','ws'],[21,-85.4,'wall',PI,'ws'],[30,-76.4,'rock','','ws'],[19,-98.4,'rock','','lk'],[26.6,-91,'wander','','lk'],[33.4,-96,'wall',0,'lk'],[2.6,-112,'wander','','dt'],[9.6,-108,'wander','','dt'],[-4.4,-109.6,'rock','','dt'],[5,-119,'wander','','dt']],
 [[4,-139.6,'wander','','ty'],[9.6,-141,'rock','','ty'],[9.4,-154,'wall',PI,'ty'],[-8,-142.6,'wander','','ty'],[14.4,-155.6,'wander','','ty']],
 [[-9,-162.6,'wall',PI,'cb'],[12.6,-171.4,'wander','','cb'],[-8.4,-171.4,'rock','','cb'],[13.6,-165,'wander','','cb'],[6.4,-178.6,'wall',PI,'cb'],[-11,-190,'wall',PI,'cc'],[-3,-189.6,'wander','','cc'],[5,-184,'rock','','cc']]];
function crowd(G,S,n){S.cz=S.cz||{};if(S.cz[n])return;S.cz[n]=1;for(const[x,z,act,yaw,g]of ZN[n])G.spawn('mad',x,z,{act,g:g||'z'+n,see:act=='rock'?5:7.5,...(typeof yaw=='number'?{yaw}:{})})}

// 主角的自言自語：條件成立時，等前一句講完才開口；拖太久就不說了
function mut(G,S,when,L,pr){const st=G.stage,w=G.world,p0=()=>G.player;G.ev(when).then(async()=>{const t=G.time;while(G.time-t<(pr?9:6)){if(G.player.dead||G.stage!==st||G.world!==w)return;if(!G.cine&&!S.mb&&!document.getElementById('sub').textContent)break;await G.wait(.25)}if(G.cine||S.mb||document.getElementById('sub').textContent)return;S.mb=1;G.audio.play('breath',{m:1,v:.5});let la='';for(const t of L){const q=document.getElementById('sub').textContent;if(p0().dead||G.cine||G.stage!==st||G.world!==w||q&&!(la&&q.includes(la)))break;await G.say([['陳佑任',t]]);la=t}S.mb=0})}
// 受重傷、連續殺人之後的反應，每一段各一次
function fear(G,S,i){const p=G.player,k0=G.enemies.filter(e=>e.dead).length;mut(G,S,()=>!p.dead&&p.hp<34,[['幹……幹……還沒。我還沒死。'],['好痛……操，流了好多。不能倒在這裡。'],['不行……不能死在這種地方。不行。'],['站起來。他媽的，給我站起來！']][i]);let n=0;const seen=new Set;mut(G,S,()=>{for(const e of G.enemies)if(e.dead&&!seen.has(e)){seen.add(e);n++}return n>=[3,5,6,4][i]+k0&&G.combat<.2},[['……他胸口還掛著識別證。','我殺的是人。操，他們是人。'],['對不起。……對不起。不要再過來了。'],['第幾個了。……不要數。不要去數。'],['我不想殺你們。為什麼不躲開……為什麼不躲開！']][i])}
