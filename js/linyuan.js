// 林園工業區：火海與毒煙。主角獨自到消防分隊拿防火衣，穿過石化廠找防毒面具與安全路線，最後四人兩台機車衝出廠區
import * as T from 'three';
import {Bike} from './ride.js';
import {own} from './sr.js';
import {Haz,flames,strip,Escort,wearMask,dropMask} from './haz.js';
import {team} from './bridge.js';
import {rand,clamp,lerp,smooth,pick} from './util.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),PI=Math.PI,H=n=>n.headP(V()),END=1125,Z0=205;
// 廠區幹道的中心線
const cx=z=>{const s=-z-Z0,e=smooth(0,105,s);return -23*(1-e)+e*(8*Math.sin(s*.0068)+3*Math.sin(s*.0163+1))};
const head=z=>Math.atan2(-(cx(z-1)-cx(z+1))/2,1);
export function makeLin({water,NIGHT,kit,gun,props,Y,Q,corpse}){
 const LIN='林警員',YU='小宇';
 return{name:'第二章　林園工業區',side:1,at:0,next:10,bounds:[-34,-1172,38,24],giBounds:[-34,-214,38,24],
 env:{...NIGHT,lit:.35,wet:.03,grime:1.25,junk:{},sky:{top:'#0d0a08',hor:'#4a2412',glow:'#c8481a',gd:[.2,0,-1],moon:.12,cloud:.95},fog:['#2a1a10',.019],amb:['#a88a6a','#4a3626',1.7],moon:['#d89a6a',1.0,[.35,.8,.4]],weather:{k:'ash',o:.75,c:0xc87a48},snd:{wind:.5,night:0,space:1.9},vmc:0xf0c8a0,sat:.95,fxa:.3,
  far:{seed:51,vis:300,lit:0,ruin:.2,town:{R:560,R2:200,step:22,den:.4,apt:.02,shed:.6,tree:.10,palm:.05,ad:0,fl:r=>1+(r()*3|0)},make(o){const{B}=o;for(let i=0;i<14;i++)B.stack(o.cx+(i%2?-1:1)*(70+i*9),40-i*95,60+i%3*24,{smoke:.8});for(let i=0;i<8;i++)o.smoke(o.cx+(i%2?-95:100)+i*4,-60-i*150,36,150,.95);B.flare(80,-260,70);B.flare(-90,-620,80)}}},
 kit:kit(['bat'],[gun('t65',{cur:14},2)],{ammo:{'556':16},heal:3,lamp:true,cur:'bat',tnt:4}),
 cp:[[0,14,0],[0,-41,0],[4,-161.6,0],[-22,-203,0]],restore:[],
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
  w.room(-20,-1,-11,7,3,{...K,mat:'plaster',c:[.72,.70,.62],op:{e:[{at:3.2,w:1.4,h:2.2}],n:[{at:4.5,w:2.2,h:1.1,sill:1}]}});lt(-15.5,2.8,3,8,9,{c:0xffe2b8});P.table(-17.6,.6,1.8,.8,.76);P.junk('chairs',-13.2,5.8,.4,1);P.shelf(-19.5,4.4,2.2,PI/2,1.8);P.junk('boxes',-18.6,6.2,.2,4);w.text(-10.88,2.5,3.8,2.6,.5,PI/2,'警 衛 室',{bg:'#d9d4c2',fg:'#2a2a26'});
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
  // ==== 廠區大門與卸料廣場 ====
  wall(-16,-37.6,38,-37.6,4.2,{op:[{at:13,w:6,h:4}]});wall(-16,-158,-16,-37.6,4.2);w.text(9,3.2,-37.46,8,1.1,0,'永益石化 林園廠',{bg:'#1d4f9a',fg:'#f2f2ea'});w.text(-8.4,1.7,-37.46,2.4,1.5,0,'高壓氣體 嚴禁煙火',{bg:'#c9a02c',fg:'#1b1b18'});
  // 側翻的槽車
  {const x=-6.5,z=-46;w.geo(new T.CylinderGeometry(1.25,1.25,8,20).rotateZ(PI/2),'tank',{x,y:1.2,z,ry:.25,c:[.60,.60,.58]});w.col(x,0,z,8,2.4,3.6,{surf:'metal'});w.box(x+5.6,0,z-1.3,2.3,2.2,2.3,'paint',{ry:.25,c:[.62,.64,.62]});Bx(x,.006,z+2.8,7,.004,4,'metal',[.04,.04,.03])}burn(-14,-42.4,-8,-39,1.6);
  P.barrel(4,-42,'#7d2a22');P.barrel(4.8,-42.7,'#3d5a6b');P.junk('crates',8.6,-41,.2,2);w.room(8.6,-49,14,-43.6,2.9,{...K,op:{w:[{at:2.7,w:1.3,h:2.2}]}});lt(11.2,2.7,-46.2,4,6,{f:1});P.table(12.8,-47.6,1.2,.7,.75);w.fire(1.6,.02,-49.4,.9);
  tank(24,-46,6,9,{t:'V-101',f:4});tank(24,-68,7,11,{t:'V-102'});tank(24,-88,6,8,{f:5,t:'V-103'});tank(22,-112,8,10,{t:'V-104'});
  wall(-16,-52,38,-52,4.4,{m:'iron',c:[.46,.50,.48],op:[{at:22.5,w:2.6,h:2.6}]});w.lamp(6.5,3.0,-51.7,0xff3a22,7,8,{f:1});w.text(9.4,2.0,-51.86,2.0,.6,0,'製程區 請著防護具',{bg:'#b3241c',fg:'#fff'});
  // ==== 窄管廊 ====
  pwall(4.4,-52.2,-79.6);pwall(8.8,-52.2,-79.6);rack(6.6,-53,6.6,-79,{y:3.2,W:3.2});tank(-6,-62,5.5,8,{t:'T-7'});tank(-6,-73.4,4.6,7,{f:4});
  S.j=[hz.jet(4.75,1.05,-57.5,[1,.02,0],3.7,{ph:0}),hz.jet(8.45,.75,-62,[-1,.05,0],3.7,{ph:1.4}),hz.jet(4.75,1.45,-66.4,[1,.03,0],3.9,{k:'steam',off:.9,on:60,r:.40}),hz.jet(8.45,1.1,-71,[-1,0,0],3.7,{ph:.4,off:1.7}),hz.jet(4.75,.6,-73.2,[1,.08,0],3.7,{ph:2.2,off:1.7})];hz.drop(6.6,-76.6,3.2,{y:3.9,ry:.4,L:3});
  lt(6.6,3.0,-60,4,7,{f:1,c:0xff7a3a});lt(6.6,3.0,-74,4,7,{f:1,c:0xff7a3a});
  // ==== 泵房：積水漏電 ====
  w.room(-14,-104,12,-80,4.8,{...K,mat:'iron',c:[.46,.50,.48],op:{s:[{at:20.6,w:1.6,h:2.4}],n:[{at:5.6,w:1.5,h:2.2}]}});w.wall(4,-104,4,-94.4,4.8,'concrete',{c:K.c});w.wall(4,-94.4,12,-94.4,4.8,'concrete',{c:K.c,op:[{at:1.6,w:1.4,h:2.2}]});
  for(const[x,z]of[[-9,-85],[-9,-90.4],[-2.4,-85],[-2.4,-90.4]]){w.box(x,0,z,3.6,.45,2.0,'concrete',{c:gy});w.geo(new T.CylinderGeometry(.55,.55,1.8,18).rotateZ(PI/2),'paint',{x:x-.6,y:1.05,z,c:[.12,.30,.36]});Bx(x+1.0,.45,z,.9,1.15,.9,'paint',[.50,.16,.10]);w.bar([x+1,1.5,z],[x+1,4.5,z],.16,'tank',{c:gy});w.col(x,0,z,3.6,1.7,1.7,{surf:'metal'})}
  hz.el=hz.elec(-13.8,-103.8,-3.6,-95.2);Bx(-3.0,.6,-99,.5,1.5,1.0,'metal',[.42,.44,.42]);w.bar([-3.2,2.1,-99],[-7,.05,-100],.03,'rubber',{c:[.012,.012,.012]});S.pl=[lt(-6,4.4,-88,9,11,{c:0xdfe8ff}),lt(6,4.4,-86,8,10,{c:0xdfe8ff}),lt(-9,4.4,-100,8,10,{f:1,c:0xbfd8ff}),lt(8,4.2,-99,6,8,{c:0xdfe8ff})];
  w.box(11.7,.7,-100,.3,1.5,1.0,'metal',{c:[.46,.48,.44]});w.text(11.53,1.9,-100,.9,.4,-PI/2,'配電盤 440V',{bg:'#c9a02c',fg:'#1b1b18'});P.shelf(4.6,-101,3,PI/2,2);P.table(8,-103.2,1.6,.7,.76);P.junk('drum',10.8,-83,0,2);P.junk('crates',-12.6,-82,0,5);P.junk('boxes',9.8,-90,.2,3);
  w.text(-8.4,3.0,-103.86,2.6,.5,0,'電纜溝 往儲槽區',{bg:'#0d5a3a',fg:'#eef2ea'});
  // ==== 電纜溝：又低又窄，蒸氣與毒煙 ====
  w.room(-10.2,-134,-6.6,-104,2.45,{...K,c:[.44,.43,.40],op:{s:[{at:1.8,w:1.5,h:2.2}],n:[{at:1.8,w:1.6,h:2.2}]}});for(const y of[.5,.8,1.9,2.15])w.bar([-6.86,y,-104.4],[-6.86,y,-133.6],.07,'rubber',{c:[.02,.02,.02]});for(const y of[1.2,1.95])w.bar([-9.95,y,-104.4],[-9.95,y,-133.6],.11,'tank',{c:ru});
  hz.jet(-9.8,1.52,-110,[1,-.02,0],3.1,{k:'steam',off:.5,on:60,r:.34});hz.jet(-9.8,1.52,-122.4,[1,-.02,0],3.1,{k:'steam',off:.5,on:60,r:.34});hz.jet(-7.0,1.0,-128.6,[-1,0,0],3.1,{k:'steam',off:1.6,on:1.5,r:.5});
  lt(-8.4,2.3,-107,3.5,6,{f:1,c:0xff4a2a});lt(-8.4,2.3,-118,3,6,{f:1,c:0xff4a2a});lt(-8.4,2.3,-131,4,6,{c:0xff4a2a});
  // ==== 儲槽區：火池之間的步道 ====
  wall(-16,-134.2,38,-134.2,4.4,{m:'iron',c:[.40,.42,.40],op:[{at:7.6,w:1.8,h:2.4}]});
  tank(-9,-151,4.6,8,{f:4,t:'T-21'});sphere(6,-147,3.4);tank(20,-142,5.5,9,{t:'T-22'});tank(28,-153,4,7,{f:4});sphere(12.6,-156-1.5,0.01);
  burn(-3.4,-146,1.4,-141.6,1.8);burn(-3.4,-157.4,-1.2,-149.4,1.6);burn(10.8,-150,13.6,-138,1.8);burn(-15.6,-145,-11,-140.4,1.5);S.pool=burn(1.6,-157.6,8.4,-154.6,1.5);rack(-15,-138,34,-138,{y:3.6});hz.drop(3.4,-137.8,2.6,{y:4.3,ry:PI/2*.1,L:4});hz.drop(8.8,-152.6,2.4,{y:4.3,ry:1.2,L:3.4});
  // ==== 控制大樓 ====
  const C=[-14,-192,17,-160];w.room(...C,3.4,{...K,mat:'plaster',c:[.66,.66,.60],op:{s:[{at:18,w:1.7,h:2.3},{at:8,w:3,h:1.2,sill:1}],w:[{at:4.6,w:1.5,h:2.2}]}});w.text(4,3.9,-159.84,6,.8,0,'中央控制室',{bg:'#d9d4c2',fg:'#2a2a26'});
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
  rf(322,8,-.2,6.4,-3.4);rf(392,9,-6.4,.6,3.6);rf(470,7,1.2,6.4,-2.6);rf(566,10,-6.4,-.6,3.2);rf(652,8,-1.0,6.4,-4);rf(680,8,-6.4,1.4,4.2);rf(709,8,-.6,6.4,-3.8);rf(872,9,-6.4,-1,2.8);rf(908,9,.8,6.4,-2.8);rf(1012,8,-2.2,2.2,4.6);
  const car=(s,o,a,c,t={})=>{const[x,z]=at(s,o);P.car(x,z,head(z)+a,c,t);S.av.push({z,x,r:2.4,go:o>0?-3.2:3.2})};car(362,-4,.9,'#59636b',{type:'van'});car(440,-3.8,-.3,'#d8d8d4',{type:'pickup',burn:1});car(536,3.4,1.2,'#7d8287');car(620,-4.4,.3,'#3c4a58',{type:'van',burn:1});car(748,4.2,.7,'#b9b6a8');car(846,3.8,1.3,'#7a3a2e',{burn:1});car(962,-4,.5,'#2b333d',{type:'van'});
  // 垮下來的管架：只剩左邊的缺口
  {const[x,z]=at(500,2.6);for(let i=0;i<5;i++)w.bar([x-3.2+i*.2,.25+i*.28,z+(i%2)*.9-.4],[x+7,2.4+i*.5,z-1+i*.4],.24,'tank',{c:i%2?ru:[.58,.55,.48]});w.col(x+1.8,0,z,8.6,3,2.4,{surf:'metal'});S.av.push({z,x:x+1.6,r:5.6,go:-4.6})}
  // 會倒的管橋、會爆的槽車
  {const[x,z]=at(806,0),g=S.brg=new T.Group(),M=w.mat('tank'),R=w.mat('metal');const cyl=(r,L,m,k)=>{const q=new T.CylinderGeometry(r,r,L,12).rotateZ(PI/2);q.setAttribute('color',new T.BufferAttribute(new Float32Array(q.attributes.position.count*3).fill(k),3));const e=new T.Mesh(q,m);e.castShadow=true;return e};for(let i=0;i<5;i++){const e=cyl(.26,11,M,.5+i*.05);e.position.set(5.5,(i%2)*.55,(i-2)*.5);g.add(e)}for(let i=0;i<4;i++){const e=cyl(.1,2.6,R,.4);e.rotation.y=PI/2;e.position.set(1+i*3,.25,0);g.add(e)}g.position.set(x-9,6.4,z);w.add(g);S.brgP=[x,z];for(const e of[-1,1])w.box(x+e*8.8,0,z,.4,6.6,.4,'metal',{c:ru})}
  {const[x,z]=at(590,7.6);S.tk=[x,z];w.geo(new T.CylinderGeometry(1.2,1.2,8,20).rotateX(PI/2),'tank',{x,y:2.0,z,c:[.64,.62,.58]});w.box(x,.4,z-5.6,2.4,2.5,2.0,'paint',{c:[.16,.30,.46]});w.col(x,0,z,2.4,3.2,8.4,{surf:'metal'});w.text(x-1.22,2.0,z,4,.6,-PI/2,'危險物品 1203',{bg:'#d8892a',fg:'#1b1b18'})}
  // 出口柵門
  {const[x,z]=at(1092,0);for(const e of[-1,1]){w.box(x+e*8.4,0,z,1.2,4,1.2,'concrete',{c:[.62,.60,.54]});w.bar([x+e*7.4,1,z],[x+e*2.3,1.0+(e>0?1.6:0),z+(e>0?0:2)],.06,'paint',{c:[.75,.20,.14]})}w.text(x,4.8,z+.1,9,1.1,0,'林園工業區　北門',{bg:'#0d5a3a',fg:'#eef2ea'});Bx(x,4.2,z,16.8,.18,.3,'metal',gy)}
  for(let s=214;s<1170;s+=20)for(const e of[-1,1])w.col(cx(-(s+10))+e*10.4,0,-(s+10),1.6,3,20.6,{see:true});w.col(0,0,-1170,76,3,1,{see:true});w.col(16,0,-196,43,4,1,{});w.box(12,0,-203,50,4.4,14,'iron',{c:[.40,.42,.40]});w.col(-9.8,0,-205,8,4,20,{see:true});
  // 屍體：吸入毒煙倒下的工人
  S.dead=[[26,-3,.8],[33,-12.6,2],[-1,-57+16,1],[5.6,-78.4,.3],[-8.2,-114,1.5],[-5,-166.6,.7],[13,-179.4,2.4],[6,-171,1]];
  w.tox=[[-9.9,-127.6,-6.8,-113],[-15.6,-139.8,-9.5,-134.6],[2.4,-180.8,16.8,-168.8],[-33,-1080,38,-230]];S.P=P;return S},
 stages:[
 // ---- 消防分隊 ----
 async(G,S)=>{const p=G.player,w=G.world,{z,c,k}=trio(G,S,[[-14.6,3.6],[-16.6,3.0],[-16.2,4.6]]);G.music('none');bodies(G,S,corpse);
  await G.card('第二章','林園工業區','燒了三天，沒有人來關閥門');G.fdv=0;
  k.sit=true;for(const n of[z,c,k]){n.mode='idle';n.lookT=p}
  G.obj('到警衛室和其他人會合',[-15,3]);await G.ev(()=>p.pos.x<-11.6&&Math.abs(p.pos.z-2.6)<4.5);G.obj('');
  await G.say([[YU,'咳……咳咳……喉嚨好刺。'],[LIN,'衣服沾濕，摀住嘴。不要跑，慢慢呼吸。'],[Q,'整個天空都是橘色的。這是什麼味道……'],[Y,'管線破了。先漏油，再被炸，一路燒過來。']],{cine:{look:H(k),fov:46,mood:'tension'}});
  await G.say([[LIN,'台17線就從廠區中間過。繞路要走回新園，多一天。'],[Y,'他撐不了一天。我也不能等一天。'],[LIN,'前面兩百公尺有消防分隊，應該還有防火衣。廠裡面一定有防毒面具，法規有規定。'],[Y,'我去。你們待在這裡，這邊是上風處。'],[Q,'你一個人？'],[Y,'防火衣不會有四件。而且裡面不知道還有誰。']],{cine:{look:H(c),fov:46,mood:'tension'}});
  await G.say([[LIN,'無線電帶著，三號頻道。找到路就叫我們。'],[LIN,'剛剛有個工人從裡面跑出來，嘴巴都是泡沫，見人就咬。我朝天空開槍，他連停都沒停。'],[LIN,'他們聽不進去的。不要跟他們講話。']],{cine:{look:H(c),fov:40,mood:'tension'}});
  c.lookT=k;z.lookT=k;G.obj('進入消防分隊，找到防火衣',[14.2,10.4],'從右側的側門進去');G.music('iron');
  const M=(x,z,o)=>G.spawn('mad',x,z,o);M(27.6,9.4,{act:'wall',yaw:PI/2,g:'fs'});M(20,-24,{act:'rock',yaw:0,g:'fs'});const cw=M(27,-24.6,{act:'wall',yaw:PI,g:'fs',see:3});M(34,-8.2,{act:'sway',yaw:PI/2,g:'fs',see:6});
  G.item('heal',35,-1);G.item('ammo',34.8,8.6,{y:.9,cal:'556',n:8});if(!p.inv.melee.includes('axe'))G.item('axe',14.0,-8.2,{y:.02});
  G.ev(()=>p.pos.x>12.9&&p.pos.z<14).then(()=>{G.obj('尋找裝備室',[16,-9.2]);G.say([[Y,'……有人在嗎？'],[Y,'車還在。人沒有回來。']]);G.ui.hint('發瘋的人聽到聲音會直接衝過來，不會退也不會逃。{crouch} 蹲低可以慢慢靠近，從背後解決')});
  let key=0;G.opt(16,1.2,-10.4,'裝備室的門鎖著',()=>{},{r:1.7});const dr=w.box(16,0,-10.4,1.4,2.2,.1,'metal',{c:[.4,.42,.4]});const dg=G.door9=new T.Mesh(new T.BoxGeometry(1.4,2.2,.1),new T.MeshStandardMaterial({color:0x5a625e,roughness:.6,metalness:.4}));dg.position.set(16,1.1,-10.4);w.add(dg);w.rebuild();
  await G.ev(()=>Math.hypot(p.pos.x-16,p.pos.z+9)<2.6||p.pos.z<-10.8);if(!key){await G.say([[Y,'鎖住了。鑰匙應該在值班室。']])}
  G.obj('到值班室找裝備室鑰匙',[33,-16]);await G.use(33,1.0,-16,'拿走裝備室鑰匙',{r:2,snd:'click'});key=1;G.ui.toast('取得 裝備室鑰匙');
  // 燈滅，牆邊那個人停下來了
  await G.wait(.5);for(const l of w.lamps)if(l.p.x>12&&l.p.x<36&&l.p.z>-27&&l.p.z<14&&!l.o.fire)w.breakLamp(l);G.audio.play('spark',{p:V(30,3,-18)});G.audio.setMood('tension',{});await G.wait(1.1);if(!cw.dead){G.audio.play('moan',{p:cw.pos,v:1});await G.wait(1.0);cw.alert()}
  G.inter=G.inter.filter(i=>i.label!=='裝備室的門鎖著');G.obj('回到裝備室',[16,-9.6]);G.wait(2.5).then(()=>!p.dead&&p.pos.z<-5&&M(23,-7.8,{aware:true,g:'fs'}));
  await G.use(16,1.2,-10.2,'打開裝備室',{r:1.9,hold:.7,snd:'click'});if(dr)dr.on=false;for(const b of w.boxes)if(b.on&&Math.abs((b.x0+b.x1)/2-16)<.05&&Math.abs((b.z0+b.z1)/2+10.4)<.06&&b.x1-b.x0<1.5&&b.y0<.1)b.on=false;w.rebuild();G.audio.play('clank',{p:V(16,1,-10.4),v:.8});for(let t=0;t<1;t+=.05){dg.rotation.y=-1.5*t;dg.position.set(15.3+.7*Math.cos(1.5*t),1.1,-10.4-.7*Math.sin(1.5*t)*-1);await G.wait(.02)}
  G.obj('找到完整的防火衣',[13.3,-21.7]);await G.use(13.4,1.2,-21.7,'穿上防火衣',{r:2,hold:1.6,snd:'cloth'});p.inv.suit=1;G.ui.toast('取得 消防衣：火焰傷害大幅降低');
  G.say([[Y,'名牌還在。……借一下，學長。'],[Y,'（無線電）防火衣有了。我要進廠區。'],[LIN,'（無線電）收到。你十分鐘說一次話，不說我就進去找你。']]);
  for(const[x,z]of[[22,-7.6],[30,-8.6],[14,8]])M(x,z,{aware:true,g:'fs'});G.obj('穿過火牆，進入石化廠',[0,-41],'穿著防火衣可以短暫通過火場，不要停在裡面');
  await G.ev(()=>p.pos.z<-34&&p.pos.x<12);G.audio.deaf(.2);await G.ev(()=>p.pos.z<-39.5)},
 // ---- 石化廠 ----
 async(G,S)=>{const p=G.player,w=G.world,hz=S.hz,M=(x,z,o)=>G.spawn('mad',x,z,o);p.inv.suit=1;G.music('pursuit',1);if(!S.b)bodies(G,S,corpse);
  M(3,-48,{act:'sway',yaw:.4,g:'p1'});M(-2,-50.6,{act:'rock',yaw:2,g:'p1'});M(11,-47.6,{act:'wall',yaw:PI,g:'p1'});G.item('heal',12.8,-47.6,{y:.76});G.item('molo',9.4,-42);
  G.obj('穿過製程區，找到中央控制室',[6.6,-82]);G.ui.hint('噴口會先嘶嘶作響再噴火，抓準空檔通過。高處的蒸氣可以蹲低從下面過');G.say([[Y,'（咳）……看不到盡頭。順著管線走。']]);
  let sc=0;hz.trig(4.8,-62,8.4,-59.6,()=>{M(6.6,-79,{aware:true,g:'p2'})});hz.trig(4.8,-71,8.4,-69,()=>{if(sc++)return;M(6.6,-54.4,{aware:true,g:'p2'});G.audio.play('howl',{p:V(6.6,1,-54),f:150});G.ui.bark('……','不要關——！不要關起來——！')});
  await G.ev(()=>p.pos.z<-80.8);checkS(G,1);G.obj('從泵房北側離開',[-8.4,-106]);M(-6,-82.4,{act:'wall',yaw:PI,g:'ph'});M(-11.6,-93,{act:'sway',yaw:PI/2,g:'ph'});M(9.6,-97,{act:'rock',yaw:-PI/2,g:'ph',see:4});G.item('ammo',8,-103.2,{y:.77,cal:'556',n:8});
  G.ev(()=>p.pos.z<-93||p.pos.x<-3).then(()=>{G.say([[Y,'地上的水在冒火花……先把電關掉。']]);G.obj('到配電間關閉電源',[11,-100])});
  await G.use(11.4,1.4,-100,'拉下總開關',{r:2,hold:.9,snd:'clank'});hz.el.on=0;for(const l of S.pl)w.breakLamp(l);G.audio.play('spark',{p:V(-4,1,-99)});G.ui.flash('全區停電');G.obj('');await G.wait(1.4);G.audio.play('howl',{p:V(-10,1,-92),f:120});await G.wait(.9);
  M(1.5,-83,{aware:true,g:'ph'});M(-10,-88,{aware:true,g:'ph'});G.obj('從泵房北側的電纜溝離開',[-8.4,-106]);if(!p.light)G.ui.hint('{light} 開手電筒');
  await G.ev(()=>p.pos.z<-105);checkS(G,2);G.obj('穿過電纜溝',[-8.4,-136]);G.ui.hint('前面有毒煙，沒有面具會一直掉血。蹲低閃過蒸氣，快速通過');const cr=M(-8.4,-119.6,{act:'rock',yaw:PI,g:'tu',see:4});M(-8.4,-130.6,{act:'sway',yaw:PI,g:'tu',see:5});G.say([[Y,'（無線電）……我還在。這邊不太能呼吸。']]);
  hz.trig(-10,-116.4,-6.8,-113,()=>{if(!cr.dead)cr.alert()});hz.trig(-10,-127,-6.8,-125,()=>{if(!p.dead)M(-8.4,-107,{aware:true,g:'tu'})});
  await G.ev(()=>p.pos.z<-135);checkS(G,3);G.obj('穿過儲槽區，進入控制大樓',[4,-162]);G.say([[Y,'那棟有燈的……控制室。']]);
  for(const[x,z,a]of[[4,-139.6,'sway'],[9.6,-141,'rock'],[9.4,-154,'wall']])M(x,z,{act:a,g:'ty'});hz.trig(-2,-141,10.6,-138.4,()=>{(async()=>{G.audio.play('creak9',{p:V(20,4,-142)});G.ui.bark(Y,'要爆了——');await G.wait(1.3);G.fx.boom(V(20,8,-142),5);p.shake(1.1);G.audio.deaf(.6);if(p.pos.x>9)p.damage(24,V(20,1,-142),{gun:1});for(const[x,z]of[[15.5,-146],[16,-150],[9.8,-136],[2,-136]])!p.dead&&M(x,z,{aware:true,g:'ty'})})()});
  await G.ev(()=>p.pos.z<-160.8);await G.wait(.2)},
 // ---- 控制大樓 ----
 async(G,S)=>{const p=G.player,w=G.world,hz=S.hz,M=(x,z,o)=>G.spawn('mad',x,z,o);p.inv.suit=1;G.save.pw=0;if(!S.b)bodies(G,S,corpse);G.music('pursuit',1);
  // 門關上：外面的人拍門
  G.obj('到中央控制室',[.5,-182.6]);G.say([[Y,'（無線電）我到控制大樓了。'],[LIN,'（無線電）……小宇開始發燒了。快一點。']]);M(-9,-162.6,{act:'wall',yaw:PI,g:'cb'});M(12.6,-172.6,{act:'sway',g:'cb'});M(-8.4,-171.4,{act:'rock',g:'cb'});G.item('heal',8,-172.4,{y:.77});G.item('ammo',-4.6,-165.4,{y:1.12,cal:'556',n:10});
  // 走道的窗：突然有人從裡面撞上來
  hz.trig(-1.2,-177.6,2.1,-175.6,async()=>{const e=M(3.0,-172.4,{hold:1,yaw:-PI/2,g:'cb'});G.audio.play('glass',{p:V(2.2,1.4,-172.4),v:1.4});G.audio.play('howl',{p:e.pos,f:170,v:1.3});p.shake(.6);G.fx.sparks(V(2.2,1.6,-172.4),V(-1,.2,0),18,1,[1.2,1.4,1.5]);for(const l of S.cl)w.breakLamp(l);await G.wait(.4);e.o.hold=0;e.pos.set(1.6,0,-172.4);e.alert()});
  await G.ev(()=>p.pos.z<-181.6);checkS(G,1);G.obj('打開緊急應變櫃',[15.6,-186]);M(-11,-190,{act:'wall',yaw:PI,g:'cc'});const s2=M(-3,-189.6,{act:'sway',yaw:PI,g:'cc'});
  await G.use(16,1.2,-186,'打開緊急應變櫃',{r:2,hold:1.2,snd:'clank'});p.inv.mask=true;p.inv.filter=Math.max(p.inv.filter||0,3);p.mask=true;p.filterT=100;G.audio.play('cloth');G.ui.toast('取得 防毒面具 ×4、濾毒罐 ×3');G.ui.hint('{mask} 戴上或拿下防毒面具');await G.wait(.6);
  G.say([[Y,'四個。……剛好四個。'],[Y,'（無線電）面具有了。現在找路。']]);G.obj('查看廠區圖',[12,-183]);await G.use(12,1.0,-183,'查看緊急疏散路線圖',{r:2,snd:'paper'});
  await G.say([[Y,'西側消防道，接廠內幹道，直通北門。大概一公里。'],[Y,'（無線電）西側有條消防道，中間被火封住了。控制台可以開水砲。'],[LIN,'（無線電）我看到那條路了。你開，我們就衝。']]);
  G.obj('啟動西側消防水砲',[-8.6,-186.4]);const lk=G.ev(()=>p.pos.x<2&&p.pos.z<-181).then(()=>{for(const l of S.cc)w.breakLamp(l);G.audio.play('spark',{p:V(0,3,-184)});if(!s2.dead)s2.alert()});
  await G.use(-8.6,1.1,-186.5,'啟動西側消防水砲',{r:2,hold:1.6,snd:'clank'});G.audio.play('alarm',{p:V(-14,3,-185),v:1});S.lane.on=0;S.lane.v.m.visible=false;for(const l of S.lane.l)l.on=false;for(let i=0;i<16;i++)G.fx.part({p:V(rand(-32,-18),rand(1,3),rand(-124,-112)),v:V(0,1.4,0),g:-.1,l:4,s:3,gr:1,c:[.6,.62,.62],a:.4,ty:1});
  G.ui.bark('廣播','西側消防水系統已啟動。請所有人員，立即疏散。');await G.wait(1.2);for(const[x,z]of[[.5,-170],[.5,-172],[-6,-170],[9,-171]])M(x,z,{aware:true,g:'cc'});G.obj('從西側門離開，到員工機車棚會合',[-16.4,-187.4]);G.ui.bark(LIN,'（無線電）火小了！我們出發了！');
  await G.ev(()=>p.pos.x<-15.4);const{z,c,k}=trio(G,S,[[-25,-200.5],[-23,-201],[-24,-202.4]]);for(const n of[z,c,k]){n.mode='idle';n.lookT=p}k.sit=true;G.obj('到機車棚會合',[-23.4,-199]);await G.ev(()=>Math.hypot(p.pos.x+23.6,p.pos.z+199.6)<4.6)},
 // ---- 追逐 ----
 async(G,S)=>{const p=G.player,w=G.world,hz=S.hz;p.inv.suit=1;p.inv.mask=true;p.inv.filter=Math.max(p.inv.filter||0,3);let pw=G.save.pw||0;const s0=pw==1?640:0;const R=s0?null:trio(G,S,[[-25,-200.5],[-23,-201],[-24,-202.4]]);
  if(!s0){const{z,c,k}=R;for(const n of[z,c,k]){n.mode='idle';n.lookT=p}k.sit=true;G.obj('');await G.ev(()=>!document.getElementById('sub').textContent);
   await G.say([[Q,'你回來了……！你臉上都是黑的。'],[Y,'先戴上。帶子拉緊，吸一口氣，會貼在臉上才對。'],[YU,'叔叔，這個好臭。'],[Y,'臭才有用。'],[LIN,'車有兩台發得動。鑰匙都插著，……主人大概沒走多遠。']],{cine:{look:V(-24,1.2,-201.4),fov:48,mood:'tension'}});for(const n of[z,c,k])wearMask(n);G.audio.play('cloth');
   await G.say([[Y,'我載致晴走前面，你載小宇跟緊。看到人不要煞車，他們不會讓。'],[LIN,'一公里。'],[Y,'一公里。中間不要停。'],[Q,'後面的火……是不是越來越近了？']],{cine:{look:V(-24,1.2,-201.4),fov:46,mood:'tension'}});for(const n of[z,c,k])rmN(G,n);G.ally=null}
  const zs=s0?-s0:-206;p.mask=true;p.filterT=900;w.tox=w.tox.slice(3);
  const bk=G.bike=new Bike(G,cx(zs)+1.6,zs,head(zs),{c:'#b9382c',m:0,q2:'zhi',road:(z,f)=>f>=0?head(z):head(z)+PI}),es=new Escort(G,cx(zs)-1.8,zs-2,head(zs),{c:'#c9ccd0',off:-2.6});es.av=S.av;bk.mid=z=>cx(z);bk.tank=2400;bk.left=()=>END+bk.pos.z;p.pos.set(bk.pos.x,0,bk.pos.z);p.yaw=head(zs);p.pitch=-.04;bk.mount();for(const q of bk.rd)wearMask({b:q.c.B,set gm(v){},get gm(){return 0}});es.go(bk,cx,head);es.rd.forEach((q,i)=>wearMask({b:q.c.B,set gm(v){},get gm(){return 0}},{kid:i}));
  bk.off=async()=>{while(!bk.on&&!p.dead){await G.use(bk.pos.x,.9,bk.pos.z,'騎上機車',{r:2.3});if(!p.dead)bk.mount()}};
  G.audio.setMood('combat',{chapter:1,intensity:1});G.music('pursuit',1);G.audio.bgm?.hit('pursuit',{force:1,fade:.6});const at=(s,o)=>[cx(-s)+o,-s],sA=()=>-bk.pos.z;G.obj('衝出林園工業區',null,'火從後面追上來了。不要停');
  if(!s0)G.ui.hint(p.touch?'左搖桿往前推加速，左右閃避火堆與人':'W 油門、A D 閃避、Shift 趴低加速。撞得開的就撞，火堆一定要閃');
  // 後方火浪
  const fw=flames(w,[[-11,-7,11,7,9]],{step:2.2,k:1.15}),fl=w.lamp(0,4,0,0xff6a20,120,46,{br:0,bulb:0,f:2});let fz=zs+(s0?46:62),ft=0,bt=0,go=0;w.tick.push(dt=>{if(p.dead||G.cine)return;const v=bk.on?Math.max(13.5,Math.min(21,bk.v*.86)):3.4;if(!go){fw.m.visible=false;fz=Math.max(fz,bk.pos.z+62);if(sA()>262||s0)go=1;else return}fw.m.visible=true;fz-=v*dt;fz=Math.min(fz,p.pos.z+84);if(S.end)fz=Math.max(fz,-1088);fw.m.position.set(cx(fz),0,fz);fl.p.set(cx(fz),4,fz-6);const d=fz-p.pos.z;G.audio.loop('hzwave',clamp(1-d/60)*.4,{f:300,b:1});if(d<9&&!S.end&&(ft-=dt)<0){ft=.4;p.damage(9,V(p.pos.x,1,fz),{un:1});p.fireB=.6;G.ui.flash('火追上來了')}if(d<30)p.shake(.02);if((bt-=dt)<0){bt=rand(2.2,4);G.fx.boom(V(cx(fz)+rand(-14,14),rand(1,6),fz+rand(0,6)),rand(2,3.4))}});
  // 沿途
  const ev=[],on=(s,f)=>{if(s>=s0-10)ev.push({s,f})};w.tick.push(()=>{if(p.dead)return;const s=sA()+Math.max(0,bk.on?bk.v-15:0)*1.8;for(let i=ev.length-1;i>=0;i--)if(s>ev[i].s){const e=ev.splice(i,1)[0];e.f()}});let cl=0;w.tick.push(dt=>{if((cl-=dt)>0)return;cl=.6;for(let i=G.enemies.length-1;i>=0;i--){const e=G.enemies[i];if(e.pos.z<p.pos.z+30)continue;e.gone=true;e.dispose?.();G.enemies.splice(i,1)}});
  let sq=Promise.resolve(),st=0;const say=(L,t)=>{const k=++st;sq=sq.then(async()=>{await G.wait(t||0);for(const l of L){if(p.dead||k!==st)return;await G.say([l])}})};
  const mad=(s,o,x={})=>{const[a,b]=at(s,o);return G.spawn('mad',a,b,{aware:true,fast:1,g:'rd',yaw:0,...x})},wave=L=>L.forEach(([s,o],i)=>G.wait(i*.12).then(()=>!p.dead&&mad(s,o)));
  on(212,()=>say([[LIN,'（無線電）我在你左邊！'],[Q,'前面全部都是火！'],[Y,'抓緊，看我壓車跟著倒！']],.4));
  on(262,()=>wave([[330,-7.6],[336,-4],[344,7.8]]));on(318,()=>wave([[404,7.6],[410,3.4],[414,-7.6],[420,5]]));on(392,()=>{wave([[474,-7.6],[480,-3],[486,-6]]);say([[Q,'管子垮下來了！'],[Y,'左邊有縫！']],.3)});
  on(500,()=>{wave([[560,7.6],[564,4],[572,1.4]]);say([[LIN,'那台槽車在冒煙——離它遠一點！']],.1)});
  on(556,()=>{(async()=>{const[x,z]=S.tk;G.audio.play('creak9',{p:V(x,2,z)});await G.wait(1.5);if(p.dead)return;G.explode(V(x,1.4,z),9,150,4.6);G.audio.deaf(.6);p.shake(1.2);flames(w,[[x-3,z-6,x+2,z+6,4]],{});say([[YU,'爸爸——！'],[LIN,'（無線電）沒事！我們沒事！']],.5)})()});
  on(612,()=>wave([[676,6.4],[684,7.6],[690,3.6],[700,-7.6],[706,-2],[712,-5]]));
  on(640,()=>{if(pw<1){G.save.pw=pw=1;G.keep();G.ui.toast('進度已儲存')}});
  on(700,()=>{wave([[770,-7],[774,-2.6],[780,2.4],[786,7]]);say([[Q,'他們連火都不怕……身上都燒起來了還在跑。'],[Y,'他們已經不知道什麼叫怕了。']],.6)});
  // 管橋倒下：右側先落地，左邊還有空間
  on(752,()=>{const g=S.brg,[x,z]=S.brgP;G.audio.play('creak9',{p:V(x,5,z)});G.audio.play('creak9',{p:V(x,5,z),d:.5});G.fx.sparks(V(x-8,6,z),V(0,-1,0),30,1.4);say([[Y,'上面！靠左！']],.1);let t=0,v=0,h=0;w.tick.push(dt=>{if(t>9)return;t+=dt;if(t<.9){g.rotation.z=-.03*t+Math.sin(t*60)*.006;return}if(!h){v+=9*dt;g.position.x=lerp(g.position.x,x-1.2,1-Math.exp(-2*dt));g.position.y-=v*dt;g.rotation.z-=.35*dt*(1+t);if(g.position.y<1.3){h=1;t=9.5;g.position.y=1.2;g.position.x=x-1.2;g.rotation.z=.05;w.col(x+4.4,0,z,10.4,2.4,2.6,{surf:'metal'});G.audio.play('clank',{p:V(x,1,z),v:1.6});G.audio.play('impact',{s:'metal',p:V(x,1,z)});p.shake(.8);G.fx.dust(V(x+4,.5,z),V(0,1,0),26);G.fx.sparks(V(x+3,1,z),V(0,1,0),40,1.8)}}});S.av.push({z,x:x+3.6,r:6,go:-4.4})});
  on(812,()=>wave([[878,7.4],[884,3.2],[892,-7.6],[898,-3.4],[914,-7.6],[920,-4]]));
  // 路旁的管線往路面噴火
  {const J=[];for(const[s,e,ph]of[[938,-1,0],[952,1,1.1],[966,-1,.3],[980,1,1.6]]){const[x,z]=at(s,e*7.6);const j=hz.jet(x,.9,z,[-e,.02,0],8.2,{ph,off:1.5,on:1.1,R:1.0,r:.9,dmg:12});J.push(j)}on(900,()=>say([[Q,'兩邊都在噴火！'],[Y,'看它停了再過！……現在！']],.2))}
  on(948,()=>wave([[1016,-7.6],[1022,7.6],[1030,-4],[1036,4],[1042,0],[1048,-7],[1054,7]]));
  on(1000,()=>{(async()=>{await G.wait(.4);if(p.dead)return;const q=V(cx(fz)+18,7,fz-4);G.white=.35;G.fx.boom(q,7);G.audio.deaf(.8);p.shake(1.5);say([[Q,'後面——整個球槽飛起來了！'],[Y,'不要回頭！看門！']],.2)})()});
  on(1062,()=>say([[LIN,'（無線電）北門！我看到北門了！']],0));
  await G.ev(()=>sA()>END-16);S.end=1;bk.lock=true;G.obj('');G.save.pw=0;st++;for(const e of G.enemies){e.gone=true;e.dispose?.()}G.enemies.length=0;await G.ev(()=>bk.v<1.4||!bk.on);es.halt();G.music(null);G.audio.setMood('emotion',{});await G.wait(.4);
  p.mask=false;G.audio.play('cloth');await G.say([[YU,'……我可以拿下來了嗎？'],[LIN,'再一下。……好，可以了。呼吸看看。'],[YU,'空氣是甜的。'],[Q,'（笑）……真的欸。'],[Y,'兩百個人的廠。沒有一個人跟他們說可以走了。'],[LIN,'你在裡面待了多久？'],[Y,'不知道。感覺比海邊久。']],{cine:{look:V(cx(-1130),1.3,-1132),fov:52,mood:'emotion'}});
  await G.say([[LIN,'前面就是小港，機場。過了機場走過港隧道，就到旗津了。'],[Y,'車還有油。走。']]);bk.lock=false;await G.fade(1,1.4);bk.off=null;bk.dispose();es.mesh&&G.scene.remove(es.mesh);G.bike=null}]}}
const rmN=(G,n)=>{n.gone=true;n.dispose?.();const i=G.npcs.indexOf(n);if(i>=0)G.npcs.splice(i,1)};
// 關卡內的小存檔點只補血，不記位置
function checkS(G){const p=G.player;p.hp=Math.min(100,Math.max(p.hp,72));for(const e of G.enemies)if(!e.dead&&!e.aware&&e.pos.z>p.pos.z+30){e.gone=true;e.dispose?.()}G.enemies=G.enemies.filter(e=>!e.gone);G.keep?.()}
export function trio(G,S,P){const mk=(n,k,q,w)=>{if(!S[n]||S[n].gone)S[n]=G.npc(k,...q,0,w);else S[n].pos.set(q[0],0,q[1]);S[n].noFight=true;return S[n]};const c=mk('cop','police',P[1],'pistol'),k=mk('kid','kid',P[2]),z=mk('zhi','zhi',P[0]);G.ally=z;c.gunMode='carry';return{z,c,k}}
function bodies(G,S,corpse){S.b=1;for(const[x,z,y]of S.dead)corpse&&corpse(G,pick(['mad','mad','thug']),x,z,y)}
