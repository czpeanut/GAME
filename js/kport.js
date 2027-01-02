// 第三章　高雄港：貨櫃場躲持槍暴民 → 共軍哨點外圍潛行 → 小門遇陸軍特戰 → 一起穿過哨點
import * as T from 'three';
import {props,ifv} from './models.js';
import {own} from './sr.js';
import {op,bound,clean} from './sof.js';
import {gunAim} from './motion.js';
import {rand,clamp,pick,damp,rng,angDiff} from './util.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),PI=Math.PI,H=n=>n.headP(V());
const SF='特戰隊員',PL='中蘇士兵';
const CC=[[.50,.20,.14],[.17,.30,.40],[.36,.42,.26],[.60,.36,.14],[.44,.46,.48],[.23,.20,.33],[.62,.58,.48],[.12,.24,.22],[.55,.13,.13]];
// 一疊貨櫃：由地面往上疊，四角對齊。dz 為長邊方向是否沿 z
function stack(w,x,z,L,n,al,r,o={}){const W=2.44,Hh=2.6,sx=al?W:L,sz=al?L:W,bx=(a,y,b,X,Y,Z,m,c)=>w.box(x+a,y,z+b,X,Y,Z,m,{solid:false,c});
 for(let k=0;k<n;k++){const c=CC[r()*CC.length|0],y=k*Hh,d=c.map(v=>v*.62);bx(0,y+.02,0,sx-.10,Hh-.06,sz-.10,'cont',c);
  // 角柱、上下樑、角件
  for(const a of[-1,1])for(const b of[-1,1]){bx(a*(sx/2-.07),y,b*(sz/2-.07),.14,Hh,.14,'metal',d);if(k==n-1||k==0)bx(a*(sx/2-.09),y+(k==0?0:Hh-.13),b*(sz/2-.09),.185,.13,.185,'metal',[.30,.30,.30])}
  for(const a of[-1,1]){if(al){bx(a*(sx/2-.05),y+Hh-.14,0,.10,.13,sz-.2,'metal',d);bx(a*(sx/2-.05),y,0,.10,.16,sz-.2,'metal',d)}else{bx(0,y+Hh-.14,a*(sz/2-.05),sx-.2,.13,.10,'metal',d);bx(0,y,a*(sz/2-.05),sx-.2,.16,.10,'metal',d)}}
  // 櫃門端：門縫、四支鎖桿、把手
  const e=r()<.5?1:-1;if(k<3){const f=(u,yy,Wd,Ht,t,m,cc)=>al?bx(u,y+yy,e*(sz/2+.005),Wd,Ht,t,m,cc):bx(e*(sx/2+.005),y+yy,u,t,Ht,Wd,m,cc);f(0,.14,.03,Hh-.30,.02,'metal',[.06,.06,.06]);for(const u of[-.92,-.36,.36,.92]){f(u,.12,.04,Hh-.26,.07,'metal',[.56,.57,.57]);if(Math.abs(u)<.5)f(u+Math.sign(u)*.12,1.02,.30,.045,.09,'metal',[.62,.62,.60])}f(.64,1.7,.5,.34,.012,'plaster',[.8,.8,.76])}}
 w.col(x,0,z,sx,n*Hh,sz,{surf:'metal'})}
const NAMES=['海陸通運','遠洋航運','HAI LU','台運','FORMO LINE','福爾航運','EAST SEA','順洋'];
const label=(w,x,y,z,ry,s,r)=>w.sign(x,y,z,3.6,.95,ry,(g,W,Q)=>{g.clearRect(0,0,W,Q);g.fillStyle='rgba(232,230,220,.80)';g.font=`900 ${Q*.62}px "ST Sans","Noto Sans TC",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(s,W/2,Q*.5);g.globalCompositeOperation='destination-out';for(let i=0;i<70;i++){g.fillStyle=`rgba(0,0,0,${.2+r()*.6})`;g.fillRect(r()*W,r()*Q,2+r()*16,1+r()*4)}},{alpha:1,px:64});
// 拖車頭＋板架
function truck(w,x,z,ry,c,load,r){const s=Math.sin(ry),k=Math.cos(ry),at=(a,b)=>[x+a*k+b*s,z-a*s+b*k],B=(a,y,b,W,Hh,D,m,cc)=>{const q=at(a,b);w.box(q[0],y,q[1],W,Hh,D,m,{ry,solid:false,c:cc})},wh=(a,b,R=.50)=>{const q=at(a,b);w.geo(w._tw||(w._tw=new T.CylinderGeometry(1,1,1,16).rotateZ(PI/2)),'paint',{x:q[0],y:R,z:q[1],ry,sx:.30,sy:R,sz:R,c:[.05,.05,.05]});w.geo(w._tw,'metal',{x:q[0]+k*Math.sign(a)*.03,y:R,z:q[1]-s*Math.sign(a)*.03,ry,sx:.27,sy:R*.55,sz:R*.55,c:[.5,.5,.5]})};
 B(0,1.0,-5.6,2.3,1.95,1.75,'paint',c);B(0,.55,-5.55,2.34,.5,1.9,'paint',c.map(v=>v*.8));B(0,1.85,-6.49,2.0,.85,.05,'metal',[.03,.035,.04]);for(const e of[-1,1]){B(e*1.16,1.85,-5.9,.04,.7,.75,'metal',[.03,.035,.04]);B(e*.85,.75,-6.52,.36,.2,.05,'paint',[.8,.8,.72]);B(e*1.32,1.9,-6.4,.12,.5,.2,'paint',[.05,.05,.05]);wh(e*.98,-5.75);wh(e*.92,-3.2);wh(e*.92,3.6);wh(e*.92,4.8)}B(0,1.28,-6.5,1.7,.36,.05,'metal',[.18,.18,.18]);
 for(const e of[-1,1])B(e*.5,.92,.1,.16,.26,11.4,'metal',[.30,.10,.07]);for(let i=0;i<6;i++)B(0,.96,-4.6+i*1.95,2.3,.14,.16,'metal',[.30,.10,.07]);const q0=at(0,-5.6),a=Math.abs(s)>.6;w.col(q0[0],0,q0[1],a?1.9:2.4,2.9,a?2.4:1.9,{surf:'metal'});
 if(load){const al=!a,q=at(0,.7),X=al?2.44:9.6,Z=al?9.6:2.44,cc=CC[r()*9|0];w.box(q[0],1.18,q[1],X-.1,2.55,Z-.1,'cont',{solid:false,c:cc});for(const i of[-1,1])for(const j of[-1,1])w.box(q[0]+i*(X/2-.07),1.16,q[1]+j*(Z/2-.07),.14,2.6,.14,'metal',{solid:false,c:cc.map(v=>v*.6)});w.col(q[0],0,q[1],X,3.8,Z,{surf:'metal'})}else{const q=at(0,.8);w.col(q[0],0,q[1],a?11:2.2,1.18,a?2.2:11,{surf:'metal',see:true})}}
// 門式起重機：兩側門腿、上樑、小車、駕駛室。沒有吊著貨櫃
function rtg(w,x0,x1,z,h=17){const c=[.62,.42,.08],B=(x,y,zz,W,Hh,D,cc=c,o={})=>w.box(x,y,zz,W,Hh,D,'metal',{solid:false,c:cc,...o});for(const x of[x0,x1]){for(const e of[-1,1]){B(x,1.2,z+e*3.1,.7,h-1.2,.6);for(const q of[-.8,.8]){w.geo(w._tw||(w._tw=new T.CylinderGeometry(1,1,1,16).rotateZ(PI/2)),'paint',{x,y:.62,z:z+e*3.1+q,sx:.42,sy:.62,sz:.62,c:[.05,.05,.05]})}w.col(x,0,z+e*3.1,.9,h,2.4,{surf:'metal'})}B(x,1.15,z,.62,.5,7.6);B(x,h*.55,z,.4,.4,6);w.bar([x,1.6,z-3],[x,h*.55,z+3],.09,'metal',{c});B(x+.45,1.7,z,.1,1.0,2.2,[.8,.8,.76])}
 for(const e of[-1,1])B((x0+x1)/2,h,z+e*3.1,x1-x0+2.4,1.25,.7);B((x0+x1)/2+3,h+1.25,z,3,.9,6.8,[.3,.3,.3]);B((x0+x1)/2+3,h-2.0,z+1.8,1.6,1.9,1.6,[.7,.7,.66]);for(let i=0;i<12;i++)B(x0+.55,1.6+i*1.3,z+3.55,.5,.04,.04);}
// 橋式起重機（岸邊）：門架、上揚的吊臂
function sts(w,x,z){const c=[.16,.26,.40],B=(a,y,b,W,Hh,D)=>w.box(x+a,y,z+b,W,Hh,D,'metal',{solid:false,c});for(const a of[-1,1])for(const b of[-7,7]){B(a*5.5,0,b,1.1,34,1.1);w.col(x+a*5.5,0,z+b,1.6,8,1.6,{surf:'metal'})}for(const b of[-7,7]){B(0,12,b,12,1.1,.9);B(0,33,b,12.4,1.2,1);w.bar([x-5.5,13,z+b],[x+5.5,33,z+b],.28,'metal',{c})}for(const a of[-5.5,5.5])B(a,8,0,.9,1.0,14);for(const b of[-1.6,1.6]){B(8,34,b,26,1.4,.6);w.bar([x-5,34.8,z+b],[x-22,62,z+b],.45,'metal',{c});w.bar([x-22,62,z+b],[x-1,50,z+b],.10,'metal',{c})}for(const b of[-3,3])w.bar([x-4.5,34,z+b*2],[x-1,51,z+b*.3],.35,'metal',{c});B(12,35.4,0,6,3.4,4.4)}
const LANE=[[-26.5,-12.2],[-6.4,8.2],[14.6,29]];
export function makePort({water,NIGHT,dyn,corpse,kit,gun,Y,Q}){const LEV=(G,x,z)=>{if(!G.ally)G.ally=G.npc('zhi',x,z,PI);G.ally.mode='follow'};
return{name:'第三章　高雄港',bounds:[-42,-206,42,10],
 env:{sk:'over',wet:.85,lit:.55,grime:.9,mat:{plaster:'plaster2',floor:'cfloor'},sky:{top:'#090c10',hor:'#2c2f2c',glow:'#8a3a16',gd:[.5,0,-.8],moon:.25,cloud:1},fog:['#1a1f20',.0125],amb:['#a3b2ba','#3f3d36',1.45],moon:['#b4c4cf',1.25,[.45,.8,.35]],ex:1.16,vm:.2,al:.11,fxa:.24,env:.2,vmc:0xccd4d0,weather:{k:'rain',o:.16,c:0x9aa4a4,a:.6},snd:{rain:.35,wind:.45,sea:.4,hum:.4,dark:.4,space:1.7},
  far:{seed:29,vis:300,lit:.05,ruin:.16,sea:(dx,dz,X,Z)=>X<-44,town:{R:260,R2:200,den:.62,apt:.22,shed:.28,tree:.08,palm:.2,ad:14,fl:r=>4+(r()*9|0)},make(o){const{B}=o;B.tower(o.cx+120,o.cz-210,.3,128);B.stack(o.cx+150,o.cz-90,86);B.stack(o.cx+165,o.cz-60,86);B.flare(o.cx+170,o.cz+40,64);o.smoke(o.cx+110,o.cz-165,50,170,.8);o.smoke(o.cx-150,o.cz-120,44,150,.7);o.smoke(o.cx+150,o.cz+40,46,150,.6);B.hill(-2.4,-.9,430,86,[.09,.10,.10],13,50,.35)}}},
 kit:kit(['machete'],[gun('t65',{cur:12},3),gun('pistol',{cur:5},2)],{ammo:{'556':12,'9mm':6},heal:3,molo:1}),
 cp:[[-9,6,0],[.6,-81.0,0],[-20,-108,-PI/2]],
 build(w,G){const P=props(w),S={},LO=!!G.q.low,r=rng(3307),C=[.62,.62,.60];
  w.plat(-42,-206,42,10,0,'asphalt');water(w,-520,-420,-42.2,120,-2.1);w.box(-42.6,-3,-98,1.2,3.05,216,'concrete',{solid:false,c:[.5,.5,.48]});for(let z=4;z>-104;z-=7){w.cyl(-41,0,z,.26,.55,'metal',{c:[.14,.14,.14]});w.box(-42.2,-1.2,z-3,.5,1.4,.7,'paint',{solid:false,c:[.04,.04,.04]})}w.col(-42.4,0,-98,.8,3,216,{see:true});
  // ---- 貨櫃場：三排堆區、兩條橫向車道 ----
  const bays=[[-12,-30],[-37.6,-56],[-65,-82.4]];
  LANE.forEach(([x0,x1],bi)=>bays.forEach(([z0,z1],bj)=>{const n=Math.floor((x1-x0)/2.78),D=z0-z1;let y0=0;for(let i=0;i<n;i++){const x=x0+1.39+i*2.78;if(bi==1&&i==(n>>1)&&bj!=1)continue;if(bi==1&&bj==2&&i==(n>>1))continue;const L1=12.19,L2=6.06,sw=r()<.5,zz=sw?[[z0-L1/2,L1],[z0-L1-.35-L2/2,L2]]:[[z0-L2/2,L2],[z0-L2-.35-L1/2,L1]];for(const[zc,L]of zz){const ed=i==0||i==n-1;let h=1+(r()*(ed?2.6:3.8)|0);if(LO)h=Math.min(h,3);stack(w,x,zc,L,h,1,r);if(ed&&r()<.62&&L>7)label(w,x+(i==0?-1:1)*1.262,1.5+(h>1&&r()<.4?2.6:0),zc,(i==0?-1:1)*PI/2,NAMES[r()*NAMES.length|0],r)}}
    // 區號
    w.sign((x0+x1)/2,.012,z0+1.3,2.6,1.3,0,(g,W,Q)=>{g.clearRect(0,0,W,Q);g.fillStyle='rgba(222,196,70,.75)';g.font=`900 ${Q*.8}px "ST Sans",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('ABC'[bi]+(3-bj),W/2,Q/2)},{alpha:1,flat:1,px:64})}));
  // 地面標線：車道邊線、箭頭、格位
  for(const[x0,x1]of LANE)for(const[z0,z1]of bays){for(const x of[x0-.25,x1+.25])w.box(x,.006,(z0+z1)/2,.12,.006,z0-z1,'paint',{solid:false,c:[.62,.50,.12]});for(const z of[z0+.3,z1-.3])w.box((x0+x1)/2,.006,z,x1-x0+.5,.006,.12,'paint',{solid:false,c:[.62,.50,.12]})}
  for(const x of[-9.3,11.4])for(let z=4;z>-84;z-=6)w.box(x,.006,z,.14,.006,2.6,'paint',{solid:false,c:[.66,.65,.60]});
  // 縱貫 B 區中央的窄縫：一人寬，蹲著也能走
  {const x=.9;for(const z of[-14.5,-20,-26])P.junk(pick(['boxes','tyres']),x+.5,z,r()*6,r()*9|0)}
  // 兩端開口的空櫃：躲藏點
  {const x=.55,z=-78.9,c=[.30,.36,.40];for(const e of[-1,1])w.box(x+e*1.19,0,z,.07,2.6,6.06,'cont',{c});w.box(x,2.53,z,2.44,.07,6.06,'cont',{c});w.box(x,.004,z,2.3,.02,6.0,'wood',{solid:false,c:[.5,.42,.34]});for(const e of[-1,1]){w.box(x+1.6*0+1.21,0,z+e*3.0,.12,2.6,.12,'metal',{solid:false,c:[.2,.24,.26]});w.box(x-1.21,0,z+e*3.0,.12,2.6,.12,'metal',{solid:false,c:[.2,.24,.26]});if(e>0){w.box(x+1.24,.05,z+e*3.62,.06,2.45,1.18,'cont',{c});w.box(x-1.24,.05,z+e*3.62,.06,2.45,1.18,'cont',{c})}}P.crate(1.25,-79.0,.72);P.junk('boxes',-.2,-76.8,.4,3)}
  // 翻倒在走道上的單櫃：整個貼地
  stack(w,-9.6,-48.4,6.06,1,0,r);stack(w,33.2,-33.9,6.06,1,0,r);
  rtg(w,-9.4,11.6,-61);rtg(w,11.9,32,-33.8,16);
  truck(w,11.4,-20,.02,[.55,.52,.46],1,r);truck(w,-30.6,-44,PI,[.14,.28,.42],0,r);truck(w,-31,-20,0,[.50,.16,.12],1,r);truck(w,32.4,-66,.03,[.42,.44,.44],0,r);truck(w,-20,-33.6,PI/2,[.60,.56,.46],0,r);
  // 掩體與雜物
  for(const[x,z,ry]of[[-8.6,-4,0],[-6.6,-4,0],[9.4,-8,.1],[-9.8,-33.2,.3],[9.0,-34.4,-.1],[24,-60.4,0],[26,-60.4,0],[-29,-60.4,.2],[-9.3,-60,0],[11.2,-76,PI/2],[-9.2,-74,PI/2],[-31.4,-72,0],[-29.4,-72,0],[-8.4,-24,PI/2],[12.8,-44,PI/2]])P.jersey(x,z,ry);
  for(const[k,x,z,a,b]of[['crates',-10.8,-14,.3,1],['tyres',-7.4,-20.4,0,2],['drum',10.0,-30.8,0,3],['boxes',-28,-34.6,1,4],['crates',-9,-39.4,.5,5],['bags',10.0,-52,0,6],['tyres',12.8,-57,0,7],['drum',-28.4,-52,0,8],['crates',-29,-65,1,9],['boxes',12.4,-68,0,3],['crates',-10.2,-80,.2,6],['tyres',12.9,-83,0,1],['gas',-33.6,-80.5,0,2]])P.junk(k,x,z,a,b);
  own(w,3303,q=>{for(let i=0;i<(LO?16:46);i++)w.prop(q()<.6?'carton':'pcrate',(q()-.5)*66,0,4-q()*84,q()*6,.7+q()*.5)});
  P.car(-3,2.4,1.3,'#c9c9c4',{type:'van'});P.car(5.6,-3.4,.4,'#33404a',{type:'pickup'});w.fire(-32.6,.72,-9,1);P.barrel(-32.6,-9,'#332');w.fire(10.2,.72,-36.2,.9);P.barrel(10.2,-36.2,'#332');w.fire(-10.6,.72,-56.4,.8);P.barrel(-10.6,-56.4,'#332');
  // 高桅燈：兩座還亮著
  const mast=(x,z,on,c=0xffd9a4)=>{w.cyl(x,0,z,.22,20,'tank',{c:[.6,.62,.62]});w.cyl(x,19.6,z,1.1,.22,'tank',{solid:false,c:[.5,.52,.52]});for(let i=0;i<6;i++){const a=i*PI/3;w.box(x+Math.cos(a)*1.15,19.2,z+Math.sin(a)*1.15,.5,.35,.3,'tank',{solid:false,ry:-a,c:[.3,.3,.3]})}if(on)w.lamp(x+1,9.5,z,c,90,30,{cone:0,bulb:0})};mast(-10.6,-31.6,1);mast(12.9,-61.6,1,0xe6efff);mast(-28.4,-6,0);mast(31,-84,0);
  for(const[x,z,I]of[[-9.4,-12,20],[11.6,-46,20],[-28.6,-58,15]]){P.pole(x-1.2,z,7);w.lamp(x,6.2,z,0xffc890,I,15,{f:z==-46?1:0,br:0})}
  // 停在碼頭邊的貨輪與岸邊起重機（背景）
  {const c=[.12,.17,.22],B=(x,y,z,W,Hh,D,m,cc)=>w.box(x,y,z,W,Hh,D,m,{solid:false,c:cc});B(-58,-4,-62,24,13,150,'paint',c);B(-58,-4,-62,24.2,3,150.2,'paint',[.30,.09,.07]);B(-58,9,-62,24.4,1.1,150.4,'paint',[.6,.6,.56]);B(-58,9,6,20,17,11,'paint',[.62,.62,.58]);B(-58,26,6,26,2.6,6,'paint',[.62,.62,.58]);B(-58,14,14,6,20,5,'paint',[.44,.14,.10]);const q=rng(88);for(let i=0;i<9;i++)for(let j=0;j<7;j++){const h=1+(q()*3.4|0);for(let k=0;k<h;k++)w.box(-66.6+j*2.85,9.2+k*2.6,-14-i*12.9,2.40,2.56,12.1,'cont',{solid:false,c:CC[q()*9|0]})}}
  sts(w,-36.8,-28);sts(w,-36.8,-88);
  w.wall(-42,10,42,10,3.4,'concrete');w.wall(42,-206,42,10,3.4,'concrete');w.text(-9,2.3,9.86,9,1.3,PI,'高雄港　第七貨櫃中心',{bg:'#24435c',fg:'#e9ecec'});for(const z of[2,-26,-54,-82])w.box(41.8,3.4,z,.05,1.0,28,'iron',{solid:false,c:[.4,.4,.4]});
  // ---- 共軍哨點外圍 ----
  const F=-104;w.wall(-42,F,42,F,5.2,'concrete',{t:.34,c:[.80,.80,.76],op:[{at:22,w:1.3,h:2.2},{at:50,w:8,h:4.4}]});w.box(8,0,F-.1,8,4.4,.16,'iron',{c:[.34,.38,.36]});for(let i=0;i<9;i++)w.box(4.4+i*.9,.1,F+.02,.07,4.2,.08,'metal',{solid:false,c:[.25,.28,.27]});
  for(const[x,W]of[[-31,18],[-3,10],[24,18]]){w.box(x,5.2,F-6,W,4.2,12,'plaster',{solid:false,c:[.74,.74,.70]});w.box(x,9.4,F-6,W+.5,.4,12.5,'concrete',{solid:false,c:[.6,.6,.56]});for(let i=0;i<W/3-1;i++){const X=x-W/2+2+i*3;w.box(X,6.4,F+.03,1.9,1.5,.06,'glassd',{solid:false,c:[.04,.05,.06]});w.box(X,6.3,F+.07,2.1,.08,.16,'concrete',{solid:false,c:[.7,.7,.66]})}}
  for(let x=-41;x<41;x+=.62){if(x>-9.4&&x<14.4)continue;const g=w._rz||(w._rz=new T.TorusGeometry(.26,.011,4,12));if(!LO||(x*10|0)%2)w.geo(g,'metal',{x,y:5.45,z:F+.02,ry:PI/2+(r()-.5)*.6,c:[.55,.56,.56]})}
  w.text(8,4.85,F+.20,7,.62,0,'中蘇軍管　第 09 號檢查站',{bg:'#7d1d17',fg:'#efe2bd'});w.text(-24.4,1.55,F+.19,1.5,.7,0,'人員通道',{bg:'#24435c',fg:'#e9ecec'});
  // 牆頂的射擊走道：守軍都在上面
  w.plat(-9,F+.1,14,F+1.75,5.2,'metal');w.box(2.5,5.02,F+.92,23,.18,1.7,'metal',{solid:false,c:[.40,.42,.40]});for(let x=-9;x<=14.01;x+=2.3){w.box(x,5.2,F+1.72,.05,1.05,.05,'metal',{solid:false,c:[.46,.48,.44]});w.bar([x,5.0,F+1.6],[x,4.0,F+.18],.05,'metal',{c:[.40,.42,.40]})}for(const y of[5.72,6.22])w.box(2.5,y,F+1.72,23,.05,.05,'metal',{solid:false,c:[.46,.48,.44]});for(const[x,W]of[[-6.4,2.2],[-1.4,2.2],[6.0,2.2],[11,2.2]])w.box(x,5.2,F+1.62,W,.82,.10,'iron',{solid:false,c:[.30,.34,.28]});for(const x of[-7.6,3.4,13])w.lamp(x,7.2,F+.5,0xffd9a0,8,8,{br:0});
  S.sd=dyn(w,-20,0,F,1.24,2.16,.08,'metal',[.42,.46,.46]);w.box(-20.75,0,F+.1,.16,2.35,.34,'metal',{solid:false,c:[.3,.32,.32]});w.box(-19.25,0,F+.1,.16,2.35,.34,'metal',{solid:false,c:[.3,.32,.32]});w.box(-20,2.18,F+.1,1.66,.16,.34,'metal',{solid:false,c:[.3,.32,.32]});w.lamp(-20,2.9,F+.7,0xff9a50,7,6,{br:0});
  P.sandbags(3.4,-97.4,8.6,-97.4);P.sandbags(10.4,-97.4,13.4,-97.4);for(const x of[-1.6,.6,15.6,17.8])P.jersey(x,-92.6,0);for(const[x,z,a]of[[-12,-90.4,PI/2],[-14,-97.8,0],[-16,-97.8,0],[-27.4,-92,PI/2],[-25,-97,.3],[-31,-87,0]])P.jersey(x,z,a);
  {const v=ifv();v.position.set(18.6,0,-99.6);v.rotation.y=PI-.35;v.turret.rotation.y=.2;w.add(v);w.col(18.6,0,-99.6,4.4,2.5,7.4,{surf:'metal'})}
  const tent=(x,z,W,D,c)=>{for(const a of[-1,1])for(const b of[-1,1])w.box(x+a*W/2,0,z+b*D/2,.07,2.3,.07,'metal',{c:[.5,.5,.5]});w.box(x,2.3,z,W+.5,.07,D+.5,'fabric',{c,solid:false})};tent(-6.4,-99,5.6,5,[.26,.30,.20]);P.table(-6.6,-100.2,1.8,.8,.74);P.junk('crates',-4.4,-97.6,.3,2);w.lamp(-6.4,2.1,-99,0xffdca8,10,9,{});
  w.box(-22.6,0,-96.6,2.2,1.3,1.2,'metal',{c:[.52,.46,.18]});w.box(-22.6,1.3,-96.6,1.6,.3,.8,'metal',{solid:false,c:[.2,.2,.2]});P.wire([-22,1.2,-96.6],[-9,2.3,-99],.5,.02);P.crate(-17.4,-94.6,.9);P.crate(-17.2,-95.6,.7);P.junk('crates',-29.6,-99.6,.2,4);P.junk('drum',-34,-94,0,5);
  // 探照燈：掃過廣場
  {const x=2.2,z=-101;for(const e of[-.6,.6])for(const f of[-.6,.6])w.bar([x+e,0,z+f],[x+e*.7,5.2,z+f*.7],.05,'metal',{c:[.4,.4,.38]});w.box(x,5.2,z,1.6,.1,1.6,'metal',{solid:false,c:[.4,.4,.38]});w.col(x,0,z,1.3,5,1.3,{see:true});const sp=new T.SpotLight(0xe9f2ff,LO?110:210,46,.17,.5,1.5);sp.position.set(x,5.8,z);const tg=new T.Object3D();sp.target=tg;w.add(sp);w.add(tg);const cone=new T.Mesh(new T.ConeGeometry(4.6,28,24,1,true).translate(0,-14,0),new T.MeshBasicMaterial({color:0xcfe0f0,transparent:true,opacity:.016,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false}));cone.position.copy(sp.position);w.add(cone);const dn=V(0,-1,0);S.spot={on:1};w.tick.push((d,t)=>{const a=Math.sin(t*.32)*.95-.30;tg.position.set(x+Math.sin(a)*21,0,z+Math.cos(a)*21);S.spot.x=tg.position.x;S.spot.z=tg.position.z;sp.visible=cone.visible=!!S.spot.on;cone.quaternion.setFromUnitVectors(dn,tg.position.clone().sub(sp.position).normalize());const p=G.player;if(S.spot.on&&S.spot.hot&&!G.cine&&!p.dead){const k=Math.hypot(p.pos.x-S.spot.x,p.pos.z-S.spot.z);if(k<3.1&&w.los(sp.position,p.eye(V()))){S.spot.aw=(S.spot.aw||0)+d/(p.crouch>.5?1.5:.9);G.threat({pos:sp.position,dead:false},clamp(S.spot.aw));if(S.spot.aw>1){S.spot.aw=-3;G.audio.play('alarm',{p:sp.position});for(const e of G.enemies)if(e.kind=='pla'&&!e.dead&&e.pos.distanceTo(p.pos)<40)e.alert()}}else S.spot.aw=Math.max(0,(S.spot.aw||0)-d*.6)}})}
  // ---- 哨點室內 ----
  const A={mat:'plaster',floor:'floor',c:[.80,.84,.80]},K={mat:'concrete',floor:'concrete',c:[.72,.75,.74]},lt=(x,y,z,I=11,D=10,o={})=>w.lamp(x,y,z,0xe6eef0,I*1.9,D*1.25,{tube:'x',...o});
  w.room(-24,-114,-12,F-.35,3,{...A,op:{s:[{at:4,w:1.3,h:2.2}],e:[{at:5,w:1.5,h:2.2}]}});P.shelf(-23.5,-110.5,2.6,PI/2,2);P.table(-15.6,-112.8,2.0,.8,.76);w.prop('cabinet',-23.5,0,-106.6,PI/2,1);w.col(-23.5,0,-106.6,.6,1.6,1);P.junk('chairs',-14.4,-106.0,.4,2);P.junk('boxes',-22.6,-113,.2,5);lt(-18,2.85,-109,8,9,{f:1});
  w.room(-12,-111.2,10,-106.8,3,{...K,op:{w:[{at:2.2,w:1.5,h:2.2}],e:[{at:2.2,w:1.5,h:2.2}],n:[{at:8,w:1.4,h:2.2}]}});lt(-7,2.85,-109,8,8);lt(4,2.85,-109,8,8,{f:1});P.junk('crates',7.8,-107.6,0,2);w.box(1.6,0,-107.2,1.6,1.05,.6,'metal',{c:[.4,.45,.44]});for(const y of[2.55,2.72])w.bar([-11.8,y,-110.9],[9.8,y,-110.9],.05,'metal',{c:[.4,.42,.4]});w.text(-1,1.7,-106.91,2.4,.5,PI,'← 查驗大廳　監控室 →',{bg:'#24435c',fg:'#e9ecec'});
  w.room(-8.6,-119,.6,-111.4,3,{...A,op:{s:[{at:4.6,w:1.4,h:2.2}]}});P.table(-6.8,-116.6,1.8,.8,.76);P.table(-1.4,-117.4,1.8,.8,.76);P.junk('chairs',-6.4,-114.9,1,1);lt(-4,2.85,-115.4,8,8);
  w.room(10,-116,24,F-.35,3,{...A,op:{w:[{at:7,w:1.5,h:2.2}],n:[{at:7,w:1.5,h:2.2}]}});for(let i=0;i<4;i++){const z=-106.4-i*2.2;w.box(23.4,0,z,.9,.76,1.9,'wood',{c:[.5,.5,.48]});w.box(23.6,.95,z,.08,.55,.95,'glassd',{solid:false,c:[.05,.09,.10]})}w.lamp(22.4,1.6,-109.6,0x8ed0e6,6,7,{br:0,bulb:0,f:1});P.table(14.6,-106.2,2.2,.9,.76);P.junk('chairs',19.6,-107.4,1,2);P.shelf(10.6,-113.8,2.4,PI/2,2);lt(17,2.85,-110,9,10);
  w.room(15,-130,19,-116.2,3,{...K,op:{s:[{at:2,w:1.5,h:2.2}],n:[{at:2,w:2,h:2.4}],w:[{at:5.6,w:1.4,h:2.2}]}});lt(17,2.85,-119.6,8,8,{tube:'z'});lt(17,2.85,-126.6,8,8,{tube:'z',f:1});
  w.room(6,-129,14.8,-119,3,{...A,op:{e:[{at:4.6,w:1.4,h:2.2}]}});P.table(8.4,-127,1.8,.8,.76);P.shelf(6.6,-122,2.4,PI/2,2);lt(10.4,2.85,-124,7,8);
  // 查驗大廳：貨車、掃描門、棧板、二樓走道
  w.room(-24,-160,24,-130.2,7.4,{...K,mat:'iron',c:[.62,.68,.68],op:{s:[{at:41,w:2,h:2.4}],n:[{at:10,w:1.8,h:2.3}]}});for(const x of[-14,0,14])for(const z of[-137,-151])lt(x,7.0,z,26,17,{f:x==0&&z==-151?1:0});for(let x=-20;x<=20;x+=8)w.box(x,6.9,-145,.3,.4,29,'metal',{solid:false,c:[.4,.42,.42]});
  w.plat(-6,-159.8,24,-157.4,3.2,'metal');w.box(9,3.05,-158.6,30,.14,2.4,'metal',{solid:false,c:[.42,.44,.44]});for(let x=-6;x<=24;x+=2.5){w.box(x,3.2,-157.45,.05,1.05,.05,'metal',{solid:false,c:[.6,.52,.16]});if((x+6)%5==0)w.cyl(x,0,-157.6,.09,3.1,'metal',{c:[.42,.44,.44]})}for(const y of[3.75,4.2])w.box(9,y,-157.45,30,.05,.05,'metal',{solid:false,c:[.6,.52,.16]});w.col(9,3.2,-157.45,30,1.05,.08,{see:true});
  truck(w,-2,-143.5,PI/2,[.46,.48,.46],1,r);for(const e of[-1,1])w.box(8.4,0,-143.5+e*2.6,2.2,4.6,.9,'metal',{c:[.72,.74,.72]});w.box(8.4,4.6,-143.5,2.2,.9,6.1,'metal',{solid:false,c:[.72,.74,.72]});w.text(9.52,4.85,-143.5,3.6,.5,PI/2,'X 光查驗　車輛請停妥',{bg:'#d9b52c',fg:'#151310'});
  for(const[x,z]of[[14.4,-140],[13.2,-148.6],[19.4,-146],[4,-134.6],[-9.4,-136.6],[-14,-150],[-19.6,-140.4],[-3.4,-151.6],[4.6,-151]]){P.crate(x,z,1.0);if(r()<.7)P.crate(x+1.02,z+.1,.9);if(r()<.6)P.crate(x+.2,z,.75,1.0,.2)}P.sandbags(-10,-154,-5.6,-154);P.sandbags(2,-138.6,5.6,-138.6);P.junk('boxes',21.4,-133,1,3);P.junk('drum',-21.8,-134,0,2);
  w.room(-16.2,-170,-11.8,-160.2,3,{...K,op:{s:[{at:2.2,w:1.8,h:2.3}],n:[{at:2.2,w:1.5,h:2.2}]}});lt(-14,2.85,-165,8,8,{tube:'z',f:1});P.junk('crates',-12.6,-163,0,3);
  w.room(-24,-180,-3,-170.2,3,{...A,op:{s:[{at:10,w:1.5,h:2.2}],n:[{at:16,w:1.5,h:2.2}]}});for(const x of[-22.6,-19.8,-6.4])P.bed(x,-173,0);for(const x of[-22.6,-19.8])P.bed(x,-178,0);P.table(-14.6,-177.6,2,.8,.76);P.junk('chairs',-13.4,-176.2,1,3);lt(-19,2.85,-175,8,9);lt(-8,2.85,-175,8,9);
  // ---- 哨點北側 ----
  w.wall(-42,-180.3,-3,-180.3,5.2,'concrete',{c:[.80,.80,.76],t:.3,op:[{at:34,w:1.5,h:2.2}]});w.wall(-3,-180.3,42,-180.3,5.2,'concrete',{c:[.80,.80,.76],t:.3});
  truck(w,14,-190,PI/2,[.24,.28,.20],0,r);truck(w,-26,-188,PI/2-.1,[.24,.28,.20],1,r);for(const x of[-14,-1.4,.8])P.jersey(x,-193.4,.1);P.sandbags(-4.6,-186.4,-1,-186.4);w.lamp(-8,3.1,-181.4,0xffc890,12,12,{br:0});P.pole(-16,-195,7);w.lamp(-14.8,6.2,-195,0xffc890,16,15,{f:1,br:0});w.wall(-42,-200,-11.4,-200,3,'concrete');w.wall(-4.6,-200,42,-200,3,'concrete');w.text(-8,3.7,-200.2,7,1.2,0,'台 17 線　北上\n茄萣　南科',{bg:'#1d5a3a',fg:'#f2f2ec'});for(const x of[-11.6,-4.4])w.cyl(x,0,-200.2,.12,4.6,'tank',{c:[.6,.62,.62]});
  S.P=P;return S},
 restore:[],
 stages:[
 // ---- 0：貨櫃場，躲持槍的暴民 ----
 async(G,S)=>{const p=G.player,w=G.world;LEV(G,-7.6,7.4);G.music('iron');await G.card('第三章','高雄港','有槍的人，沒有的人');
  const g=(x,z,k,o)=>G.spawn('gunner',x,z,{w:k,g:'p',acc:1.3,r:{t65:7,mp5:12,shotgun:3}[k]||6,...o});
  g(-9.4,-15,'pistol',{route:[[-9.4,-13],[-9.2,-28]]});g(4,-33.6,'t65',{route:[[5,-33.6],[-8,-33.2]]});g(11.6,-27.6,'revolver',{yaw:0}).o.act='smoke';g(12.4,-38.6,'shotgun',{route:[[12.4,-38],[12.6,-54]]});g(-10,-44.4,'pistol',{route:[[-10.4,-42],[-8,-54]]});g(-31,-34.6,'mp5',{route:[[-31,-34],[-16,-36.2]]});g(31,-50,'t65',{route:[[31.6,-40],[31.6,-57]]});G.spawn('thug',9.4,-29.8,{g:'p',w:'machete',yaw:2.4}).o.act='talk';G.spawn('thug',-28.6,-12,{g:'p',w:'pipe',yaw:0}).o.act='smoke';
  await G.say([[Q,'……你的手，還在滲血。'],[Y,'走吧。'],[Q,'……'],[Q,'前面有光。好多人在走動。']]);
  G.obj('穿過貨櫃場，往北側的燈光走',[.6,-61]);G.ui.hint('這些人有槍，但準頭很差。蹲在貨櫃和水泥墩後面，等他們走開再移動',8);
  const YL=['旗津那邊被一個當兵的殺光了！就在這一區！','找到人的，分一個月的糧！','駐軍留下來的槍夠多，看到就打！','不要亂開槍啦！子彈很貴！','他手上有傷，跑不遠！'];let yi=0,yt=5;w.tick.push(d=>{if(S.hunt||G.world!==w||G.cine||(yt-=d)>0)return;yt=rand(9,14);const e=G.enemies.find(e=>e.kind=='gunner'&&!e.dead&&!e.gone&&!e.aware&&e.pos.distanceTo(p.pos)<34);if(e&&!document.getElementById('sub').textContent){const s=YL[yi++%YL.length];G.ui.bark('暴民',s);e.fc.talk(s)}});
  G.ev(()=>p.pos.z<-9).then(()=>G.say([[Y,'蹲低。他們拿的是槍。'],[Q,'（小聲）他們哪來那麼多槍……'],[Y,'逃兵賣的。或是從死人手上撿的。']]));
  G.item('heal',-10.4,-37.4);G.item('ammo',32.6,-46,{cal:'556',n:8});G.item('ammo',12.9,-49.6,{cal:'9mm',n:10});G.item('ammo',-32.8,-50,{cal:'556',n:6});G.frag('T-01',-28.8,.02,-54.4).then(()=>G.say([[Y,'至少這群警察沒坐飛機跑掉……只是好人在這世道通常死得最快。']]));corpse(G,'cop',-29.8,-54.6,.6);
  await G.ev(()=>p.pos.z<-57.5);G.obj('往北側的燈光靠近',[.6,-66])},
 // ---- 1：引來共軍，繞過哨點 ----
 async(G,S)=>{const p=G.player,w=G.world;LEV(G,.2,-79.2);const z=G.ally;S.hunt=1;G.music('iron');
  // 追來的人
  for(const e of G.enemies)if(e.group=='p'&&!e.dead&&!e.aware){e.gone=true;e.root.visible=false}
  G.audio.play('shout',{p:V(10,1.5,-46)});G.ui.bark('暴民','在前面！往起重機那邊跑了！');const in0=Math.abs(p.pos.x-.55)<1.5&&p.pos.z<-75.6,HX=[],hs=[[11.2,-40,'pistol'],[12.6,-41.6,'t65'],[10.4,-43,'bat'],[13.0,-44.4,'revolver'],[-9.4,-41,'pistol'],[-8.2,-43.4,'machete'],[-10.2,-44.6,'t65']];
  const run=(e,pts,sp)=>{e.o.script=(m,dt)=>{const u=m._r||(m._r={i:0});const g9=pts[u.i];if(g9&&u.pi9!==u.i){u.pi9=u.i;const k9=w.free(g9[0],g9[1],3);u.pa=w.path(m.pos,k9>=0?w.pos(k9):{x:g9[0],z:g9[1]});u.k=1;u.t=0}u.t=(u.t||0)+dt;const n=g9&&(u.pa?.[u.k]?[u.pa[u.k].x,u.pa[u.k].z]:null);if(g9&&!n||u.t>12){u.i++}let mx=0,mz=0,s=0;if(n){const dx=n[0]-m.pos.x,dz=n[1]-m.pos.z,d=Math.hypot(dx,dz);if(d<.4)u.k++;else{mx=dx/d;mz=dz/d;s=sp;m.face(n[0],n[1],dt,8)}}const S1={grip:false};if(!g9){m.face(m._lk?.[0]??m.pos.x,m._lk?.[1]??m.pos.z-9,dt,8);m.isGun?gunAim(S1,m.wk,m._lk?.35:0):S1.st='fight'}m.step(mx,mz,dt,s);m.anim(dt,S1)}};
  hs.forEach(([x,q,k],i)=>{const gn=!/bat|mach/.test(k),e=G.spawn(gn?'gunner':'thug',x,in0?q-24:q,{g:'h',w:k,yaw:PI,aware:false});e.o.noblood=0;e.o.hold=1;const L=x>0;run(e,L?[[11.4,-60],[11.0+i*.6,-80],[1.4+i*2.1,-87.4-i%2*1.2]]:[[-9,-60],[-8.6,-78],[-5.4+(i-4)*2.2,-87.6+i%2]],rand(4.1,4.7));HX.push(e)});
  const hid=()=>Math.abs(p.pos.x-.55)<1.5&&p.pos.z<-75.6&&p.pos.z>-82.4;
  if(!hid()){z.mode='idle';z.goto(.1,-78.2,4.6);G.say([[Q,'後面！他們追上來了！'],[Y,'空貨櫃，躲進去！']]);G.obj('躲進空貨櫃',[.6,-79.6]);let t=0;await G.ev(d=>(t+=d)>16||hid())}
  G.obj('不要出聲',null);G.ui.hint('{crouch} 蹲下');z.mode='idle';z.goto(-.2,-80.0,2).then(()=>z.lookP=V(2,1,-92));
  {let t=0;await G.ev(d=>(t+=d)>20||HX.filter(e=>e.dead||e.pos.z<-84).length>=5)}
  G.ui.bark('暴民','有燈！前面有人！');await G.wait(.9);G.audio.play('radio',{l:1.2});G.ui.sub('擴音器','站住！這裡是軍管區！放下武器，否則開火！');await G.wait(2.0);G.ui.sub();
  // 守軍在牆頂走道上，由上往下打
  const PA=S.pa=[[-6.4,.2],[-1.4,.1],[3.2,0],[6.4,-.1],[11,-.2]].map(([x,a],i)=>{const e=G.spawn('pla',x,-103.0,{g:'pl',yaw:a,vis:1});e.pos.y=5.2;e.o.hold=1;e.tg=null;e.o.script=(m,dt)=>{const S1={grip:true},tg=m.tg&&!m.tg.dead?m.tg:null,L=tg?tg.pos:V(m.pos.x*.7+2,0,-84);m.pos.y=5.2;m.face(L.x,L.z,dt,8);gunAim(S1,m.wk,-Math.atan2(5.4,Math.max(4,Math.hypot(L.x-m.pos.x,L.z-m.pos.z))));m.anim(dt,S1);m.root.position.copy(m.pos)};return e});
  const shot=(e,t,miss)=>{const m=e.wm?e.wm.localToWorld(V(0,.06,-.6)):e.chest(V()),q=t.chest?t.chest(V()):t.clone();if(miss)q.add(V(rand(-1,1),rand(-.2,.8),rand(-.5,.5)));const d=q.clone().sub(m).normalize();G.fx.muzzle(m,d,.8);G.fx.tracer(m,q,[4,2.4,.9]);G.audio.play('gun',{g:e.wk,p:e.pos});return d};
  await G.wait(.7);for(const e of HX)if(!e.dead&&e.isGun){const t=pick(PA);e._lk=[t.pos.x,t.pos.z];e._r.i=9;G.wait(rand(.1,.7)).then(()=>{if(!e.dead)for(let i=0;i<2;i++)G.wait(i*.4).then(()=>!e.dead&&shot(e,t,1))})}G.ui.bark('暴民','幹！上面！是共軍！開槍！快開槍！');await G.wait(1.0);G.ui.bark(PL,'開火。');
  let live=HX.filter(e=>!e.dead);const flee=live.slice(-2);live=live.filter(e=>!flee.includes(e));for(let i=0;i<live.length;i++){const e=live[i],a=PA[i%PA.length],b=PA[(i+2)%PA.length];a.tg=e;b.tg=e;if(i==1)for(const f of flee){f._r={i:0};run(f,f.pos.x>0?[[11.6,-80],[11.4,-50]]:[[-9,-80],[-9,-50]],4.9)}for(let k=0;k<4;k++){const d=shot(k%2?b:a,e,k<1);if(k==2&&!e.dead){delete e.o.script;e.o.brave=1;e.hit({dmg:9999,stag:1.6,dir:V(d.x,0,d.z).normalize(),p:e.chest(V()),kind:'bullet',head:true})}await G.wait(.11)}await G.wait(rand(.12,.3))}
  for(let k=0;k<7;k++){const f=flee[0];if(f&&!f.dead){const d=shot(PA[1],f,k<5);if(k==5){delete f.o.script;f.o.brave=1;f.hit({dmg:9999,stag:1.6,dir:V(d.x,0,d.z).normalize(),p:f.chest(V()),kind:'bullet',head:true})}}await G.wait(.12)}
  await G.wait(1.2);G.ui.bark(PL,'清除。跑了一個，不用追。');await G.wait(2.4);G.ui.bark(PL,'不用下去。燈繼續掃，有動的就打。');await G.wait(1);for(const f of flee)if(!f.dead){f.gone=true;f.root.visible=false}
  PA.forEach((e,i)=>{e.tg=null;e.aware=false;e.aw=0;e.lost=0;e.o.script=post(G,S,i)});S.spot.hot=1;
  await G.say([[Q,'（小聲）……全死了。連話都沒有講完。'],[Y,'（小聲）都在牆上。下面一個人都沒有。'],[Y,'（小聲）左邊牆角有一扇人員通道。貼著牆的地方，上面看不到。']],{cine:{look:V(2,5.6,-103),fov:44}});
  z.lookP=null;z.mode='follow';p.want=true;G.obj('避開牆頂的守軍與探照燈，從側邊的小門穿過哨點',[-20,-103.7]);G.ui.hint('牆頂的人會往下看，探照燈會照出你的位置。等光掃過去再動，沿著西側的貨櫃與發電機走',9);
  await G.use(-20,1.1,-103.6,'輕輕推開門',{hold:.9,r:2.1});p.want=false;S.spot.hot=0;await door(G,S)},
 // ---- 2：跟著特戰穿過哨點 ----
 async(G,S)=>{const p=G.player,w=G.world;LEV(G,-21.4,-106.4);const z=G.ally;z.noFight=true;z.fo=[1.6,.7];G.sight=0;for(const e of G.enemies)if(!e.dead){e.gone=true;e.root.visible=false}
  if(!S.L){S.sd.open(0,0,0,.1);S.sd.b&&(S.sd.b.on=true);S.L=[op(G,'sofL',-14.6,-108.4,PI/2),op(G,'sof',-14.4,-111,PI/2),op(G,'sof',-16.6,-106.4,PI/2),op(G,'sof',-19.6,-111.6,0)];if(!p.gun('t112')){if(p.gun('t65'))p.cur='t65';p.giveGun?.('t112',150,5);p.equip('t112',true)}if((G.save.air||0)>=4&&!p.gun('k3'))p.giveGun('k3',45,3);}
  const L=S.L,[A,B,C,D]=L;for(const o of L){o.lookT=null;o.free=true;o.lowG=0}G.music('iron',1);const sp=(x,q,yaw,o={})=>{const e=G.spawn('pla',x,q,{g:'in',yaw,...o});e.at=9;G.wait(o.dl||0).then(()=>{if(!e.dead)e.alert(true)});return e};
  G.obj('跟著特戰隊穿過哨點',null);A.say('四個人的距離，跟在最後面。手離開扳機。');await G.wait(2.2);const E=PI/2,N=PI,W1=-PI/2;
  // 門邊疊隊 → 走廊
  await bound(G,L,[[-12.9,-108.1,E],[-12.9,-109.9,E],[-14.2,-107.7,E],[-15,-110.6,W1]],{near:9});A.sign(1.0,2);await G.wait(.7);A.say('走廊。');
  await bound(G,L,[[-3.6,-108.0,E,{sp:3.4}],[-4.6,-110.2,E,{sp:3.4}],[-8.4,-108.2,E,{d:.35}],[-10.6,-109.8,W1,{d:.6}]],{spawn(){sp(8.6,-108.6,W1,{dl:.5});sp(8.9,-109.8,W1,{dl:.9})}});B.say('兩個，倒。');await G.wait(.5);
  // 左側辦公室
  C.sign(.8,1);await bound(G,L,[[-1.0,-108.0,E],[-5.8,-113.2,N,{sp:3.5}],[-2.4,-113.0,N,{sp:3.5,d:.28}],[-7.6,-109.2,W1]],{spawn(){sp(-2.0,-116.0,0);sp(-7.6,-115.0,.6,{dl:.4})},near:9});C.say('左室清空。');
  // 監控室
  await bound(G,L,[[8.9,-108.1,E],[8.6,-110.0,E,{d:.2}],[7.0,-108.3,E],[4.0,-109.6,W1]]);A.sign(.9,2);await G.wait(.8);
  await bound(G,L,[[13.0,-106.0,E,{sp:3.7}],[13.2,-113.2,N+.6,{sp:3.7,d:.16}],[15.6,-109.0,E,{sp:3.6,d:.42}],[11.8,-109.6,W1,{d:.8}]],{spawn(){sp(21.6,-106.6,W1);sp(20.6,-112.6,W1,{dl:.2});sp(16.4,-114.8,0,{dl:.5})}});B.say('監控室清空。');A.say('監視器關掉了。外面看不到我們。');await G.wait(1.2);
  // 北走廊
  await bound(G,L,[[16.4,-114.9,N],[17.7,-114.9,N,{d:.2}],[18.8,-113.4,N],[14,-111,W1]]);A.sign(.8,1);
  await bound(G,L,[[16.2,-121.2,N,{sp:3.3}],[17.8,-120.6,N,{sp:3.3}],[17.6,-118.4,N,{d:.4}],[16.4,-117.6,0,{d:.8}]],{spawn(){sp(17.4,-128.6,0,{dl:.3})}});
  await bound(G,L,[[16.4,-125.6,N,{sp:3}],[12.6,-122.4,W1,{sp:3.6}],[12.2,-125.4,W1,{sp:3.6,d:.25}],[17.6,-121,0]],{spawn(){sp(8.4,-125,E,{dl:.2});sp(9.6,-121.2,E,{dl:.4})},near:9});C.say('右室清空。');
  // 查驗大廳
  await bound(G,L,[[16.3,-128.8,N],[17.7,-128.8,N],[16.4,-126.8,N],[17.6,-125.6,0]]);A.sign(1.2,2);A.say('前面是大廳。至少八個，二樓有人。你們留在門邊。');await G.wait(2.2);
  await bound(G,L,[[14.6,-133.0,W1-.3,{sp:3.8}],[20.6,-134.6,N,{sp:3.8,d:.18}],[11.6,-134.6,W1-.4,{sp:3.7,d:.5}],[17.2,-133.4,N,{sp:3.6,d:.75}]],{spawn(){sp(12.4,-146.6,.2);sp(18.6,-150,0,{dl:.15});sp(2.6,-136,E,{dl:.35});sp(-7.6,-134.6,E,{dl:.8});const a=sp(6,-158.6,0,{dl:.5}),b=sp(16,-158.6,0,{dl:.9});for(const e of[a,b])e.o.route=null},near:12});B.say('二樓，倒。');
  await bound(G,L,[[6.0,-135.4,W1-.3],[13.0,-150.6,W1,{sp:3.6}],[2.6,-133.4,W1],[11.8,-138.6,N,{d:.4}]],{spawn(){sp(-3.4,-153.6,.6,{dl:.4});sp(-12.6,-151.4,.8,{dl:.6});sp(-16.6,-141,E,{dl:.9})},near:11});C.sign(1,1);C.say('換我前面。');
  await bound(G,L,[[-6.4,-133.6,W1],[2.6,-153.4,W1],[-11.4,-138.6,N,{sp:3.7}],[4.6,-136.8,E,{d:.5}]],{spawn(){sp(-13.4,-158.2,0,{dl:.6});sp(-14.8,-158.6,0,{dl:1.1})},near:11});
  await bound(G,L,[[-13.1,-157.4,N],[-15.2,-157.2,N],[-12.0,-155.4,N],[-15.6,-153.6,.6]]);A.say('大廳清空。繼續。');
  await bound(G,L,[[-13.2,-166.6,N,{sp:3.4}],[-14.8,-167.0,N,{sp:3.4}],[-13.4,-164,N,{d:.35}],[-14.6,-162,0,{d:.7}]],{spawn(){sp(-14,-168.6,0,{dl:.1})}});A.sign(.8,2);await G.wait(.5);
  await bound(G,L,[[-17.4,-172.4,N-.5,{sp:3.8}],[-10.6,-172.6,N+.5,{sp:3.8,d:.15}],[-15.4,-174.2,N,{sp:3.6,d:.4}],[-13.4,-171.6,0,{d:.8}]],{spawn(){sp(-21.2,-176,.8);sp(-13,-178.6,0,{dl:.25});sp(-5.4,-176.4,-.8,{dl:.35})}});B.say('清空。');A.say('全哨點清空。出去。');
  await bound(G,L,[[-6.6,-184.4,N,{sp:3.2}],[-10.4,-184.8,N,{sp:3.2}],[-4.4,-183.4,E,{d:.4}],[-12.4,-183.4,W1,{d:.7}]],{spawn(){sp(-2.6,-190,0,{dl:.8})},near:6});
  // ---- 道別 ----
  G.music('calm');G.obj('');z.mode='idle';z.goto(p.pos.x+1.3,p.pos.z+.9,2);for(const o of L)o.free=false;A.lowG=1;await A.order(p.pos.x-Math.sin(p.yaw)*2.0,p.pos.z-Math.cos(p.yaw)*2.0,null,{sp:1.8});A.lookT=p;B.kn=1;D.kn=1;const K={look:H(A),fov:44};
  z.lookT=A;const Z2=()=>({look:H(z),fov:44});
  await G.say([[SF,'到這裡。'],[SF,'過了南科之後，從台 17 線上去。避開台 1 線，就不會遇到大部隊。']],{cine:K});
  await G.say([[SF,'不過到了接近雲林那一帶，最好準備轉進內陸，從山邊繞上去。'],[SF,'再往北的沿海，會開始有登陸的共軍。'],[Y,'走山路。'],[SF,'嗯。……還有，山區那邊的居民，怪怪的。']],{cine:K});
  await G.say([[Q,'怪怪的是怎樣？'],[SF,'說不上來。人很客氣，東西也肯給。'],[SF,'我們有一組人去借過水。回來以後，沒有人想再去第二次。']],{cine:K});
  await G.say([[Y,'你們需不需要一些物資？'],[Y,'往南端還很遠，會不會撐不到？'],[SF,'不用。野地裡自己抓東西吃，都能吃飽。'],[SF,'共軍身上也一堆彈藥。我們什麼都不缺。'],[SF,'而且這裡是我們的地盤。哪裡有東西能用，我們比他們清楚。']],{cine:K});
  await G.say([[Q,'你們這麼強，怎麼不去幫忙守海岸？'],[Q,'他們枋寮那邊，整個排打到只剩他一個耶。']],{cine:Z2()});
  await G.say([[SF,'……我們擅長的是敵後，跟 CQC 作戰。'],[SF,'灘頭是陣地戰，靠的是火力跟縱深。四個人放上去，跟四十個人放上去——'],[Q,'敵後是什麼東西？']],{cine:K});
  await G.say([[Q,'他們登陸的時候，你們不能從敵後把他們打回去嗎？']],{cine:Z2()});
  await G.say([[SF,'……'],[SF,'平民閉嘴。'],[Q,'我又沒有說錯……'],[Y,'致晴。']],{cine:K});
  await G.say([[SF,'還有一件事。共軍最近在台 1 線設卡抓人。'],[SF,'查到有工程背景的，全部往南科送。'],[Y,'抓工程師？'],[SF,'要人去開那些機台。']],{cine:K});
  await G.say([[Q,'……小嵐是電機系的。'],[Q,'她在設備商上班。']],{cine:Z2()});
  await G.say([[Y,'南科我熟。我以前就在那裡面。'],[SF,'那就更不該去。'],[Y,'……'],[SF,'祝好運。'],[Y,'你們也是。祝好運。']],{cine:K});z.lookT=null;
  A.lookT=null;A.lowG=0;A.sign(.8,1);A.say('走。');A.order(20,-196.4,E,{sp:3.4});B.order(24,-195.2,E,{sp:3.4,d:.2});C.order(28,-197,E,{sp:3.4});D.order(18,-194.4,E,{sp:3.2});B.kn=D.kn=0;
  await G.wait(2.0);z.mode='follow';z.fo=null;z.noFight=false;G.say([[Q,'可是他們只有四個人耶。'],[Y,'他們剛剛殺了幾十個。'],[Q,'……也對。'],[Y,'走吧。去南科。']]);G.obj('離開高雄港，往南科',[-8,-200]);await G.reach(-8,-201,2.6,null);await G.ev(()=>!document.getElementById('sub').textContent)}]}}
// 推開門：與共軍面對面，特戰從後面開槍
// 牆頂守軍：左右張望，看到人就由上往下短點射
function post(G,S,i){let t=i*1.7,th=0,cd=1.2,bn=0,bf=0;return(m,dt)=>{const p=G.player,S1={grip:true};t+=dt;m.pos.y=5.2;const dx=p.pos.x-m.pos.x,dz=p.pos.z-m.pos.z,d=Math.hypot(dx,dz);
 if(S.over||p.dead){m.aware=false;m.see=false}else if((th-=dt)<0){th=.18;m.sense(d);if(!m.aware&&!G.cine&&d<(p.crouch>.5?9:19)&&Math.abs(angDiff(m.yaw,Math.atan2(dx,dz)))<1.3&&G.world.los(m.b.head.getWorldPosition(V()),p.eye(V()))){m.aw+=(d<10?.17:.09)*(G.diff.see||1);if(m.aw>=1)m.alert()}if(m.aware&&m.lost>7){m.aware=false;m.aw=0}}
 if(m.aware&&!G.cine){m.face(p.pos.x,p.pos.z,dt,7);S1.look={x:p.pos.x,y:1.4,z:p.pos.z};gunAim(S1,m.wk,-Math.atan2(5.2,Math.max(3,d)));cd-=dt;if(m.see&&cd<.8&&!bn)G.threat(m,clamp(1-cd/.8));if(m.see&&cd<0){bn=4;cd=rand(1.7,2.7)}if(bn>0&&(bf-=dt)<0){bf=.12;bn--;if(m.see)m.shoot(d)}}
 else{bn=0;const a=Math.sin(t*.4)*.75;m.face(m.pos.x+Math.sin(a)*6,m.pos.z+Math.cos(a)*6,dt,2);gunAim(S1,m.wk,-.32)}
 m.anim(dt,S1);m.root.position.copy(m.pos)}}
async function door(G,S){S.over=1;const p=G.player,w=G.world,z=G.ally;G.obj('');G.music('none');for(const e of G.enemies)if(!e.dead&&!e.o.script){e.gone=true;e.root.visible=false}
 const Y='陳佑任',Q='李致晴',m=G.spawn('pla',-20.1,-106.5,{g:'dr',yaw:0,hold:1});m.o.hold=1;m.o.cineKill=1;m.o.brave=1;let ph=0,mt=0;m.o.script=(a,dt)=>{mt+=dt;a.face(p.pos.x,p.pos.z,dt,9);const S1={grip:true};if(ph){gunAim(S1,a.wk,0);a.M.gw=Math.min(a.M.gw??1,clamp(mt*2.6))}a.step(0,0,dt,0);a.anim(dt,S1)};
 p.pos.x=-20;p.pos.z=-102.7;p.vel.set(0,0,0);z.mode='idle';z.goto(-18.7,-102.4,2);const C={look:V(-20.1,1.5,-106.5),fov:58};G.cine=C;S.sd.open(-1.24,0,0,.7);S.sd.b&&(S.sd.b.on=false);G.audio.play('door',{p:V(-20,1,-104)});await G.wait(.75);ph=1;mt=0;G.audio.play('cloth',{});p.shake(.25);p.punch(-2,0,0);G.ui.bark(PL,'——有人！不許動！');G.audio.play('heart',{});await G.wait(.75);
 const L=S.L=[op(G,'sofL',-16.4,-111.6,PI),op(G,'sof',-22.4,-112.6,0),op(G,'sof',-14,-112.4,-PI/2),op(G,'sof',-13.4,-110.2,-PI/2)],[A,B,CC1,D]=L;for(const o of L)o.free=false;A.yaw=Math.atan2(m.pos.x-A.pos.x,m.pos.z-A.pos.z);A.T=m;A.nx=9;A.rk=0;C.fov=46;G.audio.play('heart',{d:.1});await G.wait(.55);
 A.fire(m,false);await G.wait(.12);m.o.script=null;A.fire(m,true);if(!m.dead)m.hit({dmg:9999,stag:1.4,dir:V(-.4,0,1).normalize(),p:m.headP(V()),kind:'bullet',head:true});G.hitstop?.(.05);p.shake(.3);A.T=null;await G.wait(.7);
 // 其他人從兩側壓進來
 C.look=V(-17.6,1.5,-110);C.fov=52;A.order(-18.2,-108.0,0,{sp:2.6});B.order(-22.4,-107.0,PI/2,{sp:2.8});CC1.order(-13.3,-108.2,PI/2,{sp:3});D.order(-15.2,-106.4,PI/2,{sp:3});
 const far=[[6,-124,'sup'],[14,-140,'qbz'],[12,-138,'sup'],[-10,-150,'sup'],[-6,-168,'qbz'],[-8,-166,'sup'],[-9,-166,'sup'],[18,-112,'sup'],[-14,-175,'sup']];(async()=>{for(const[x,q,k]of far){for(let i=0;i<(k=='qbz'?3:2);i++){k=='sup'?G.audio.play('sup',{p:V(x,1.4,q)}):G.audio.play('gun',{g:'qbz',p:V(x,1.4,q)});await G.wait(.12)}await G.wait(rand(.3,.9))}})();
 await G.wait(1.7);C.look=H(A);C.fov=48;await G.ev(()=>!A.path);A.lookT=p;await G.wait(.5);G.ui.bark('無線電','二組，東側清空。三組，後門清空。');G.audio.play('radio',{l:.8});await G.wait(1.6);A.lowG=1;A.lookT=p;p.pos.set(-20,0,-105.4);z.pos.set(-18.9,0,-104.9);z.lookT=A;z.mode='idle';A.order(-19.4,-108.1,0,{sp:1.4});await G.wait(.8);A.lookT=p;G.music('calm');
 const K=()=>({look:H(A),fov:46,mood:'tension'}),Z=()=>({look:H(z),fov:46,mood:'tension'});
 await G.say([[SF,'這邊應該弄好了。'],[SF,'你們兩個。為什麼出現在這裡？'],[SF,'什麼單位的？是不是還有建制在活動？']],{cine:K()});
 z.lookT=A;await G.say([[Q,'你們是國軍？真的是國軍？'],[Q,'我們還以為都沒有人了！你們有幾個人？外面還有嗎？']],{cine:Z()});
 await G.say([[SF,'我在問他。'],[Y,'八軍團，枋寮海岸守備。義務役。'],[Y,'灘頭守了一晚，整個排只剩我一個。之後就失去指揮，聯絡不上任何人。'],[SF,'……枋寮。難怪。']],{cine:K()});
 await G.say([[SF,'跟你講現況。島內的政府高層已經跑光了——'],[Q,'跑光了？跑去哪裡？'],[SF,'吉隆坡。封鎖的時候人就已經走了，新聞都有講。']],{cine:K()});
 await G.say([[Q,'怎麼可能！'],[Q,'你們是職業軍人耶！連這種認知作戰都信？！']],{cine:Z()});
 await G.say([[SF,'……維安特勤也全部都在那邊。'],[SF,'現在還有戰力的，剩台中港的十軍團，跟蘇澳那邊的——'],[Q,'那總統府呢？總有人留下來吧？'],[SF,'……蘇澳那邊的六軍團。']],{cine:K()});
 await G.say([[Q,'那你們怎麼不去跟他們會合？你們在這裡幹嘛？'],[Q,'是誰派你們來的？總要有人下命令吧？']],{cine:Z()});
 A.lowG=0;await G.say([[SF,'……'],[SF,'叫那個平民閉嘴。'],[Q,'……'],[Y,'致晴。先聽他講完。'],[Q,'（小聲）……什麼態度。']],{cine:K()});A.lowG=1;
 await G.say([[SF,'各軍團現在沒有統一指揮。開戰初期就各打各的了。自己顧好自己吧。'],[Y,'難怪……那時候海軍、空軍，都沒有照之前排演的走。'],[Y,'其他軍團也沒有人來支援。我們一直以為是無線電壞了。']],{cine:K()});
 await G.say([[SF,'中部那邊聚集了一大批平民，現在靠中橫，慢慢往東部運。'],[SF,'日本人還願意收難民。前提是要跑得出來。'],[SF,'共軍說不炸民船。可是每天都有民船被「意外」炸沉。']],{cine:K()});
 await G.say([[SF,'十軍團自己都快守不住，急著把平民送走。'],[SF,'六軍團現在聚了一堆人，但一直沒聽說要發船。你們要找人，就去那邊找吧。']],{cine:K()});
 await G.say([[SF,'要去就快。聽說六軍團現在也準備要南撤了。'],[Y,'南撤？那北部呢？'],[SF,'整個北部，在封鎖的時候就已經亂了。現在什麼資源都沒有，到處在暴動，每天都有人餓死。'],[SF,'中央的人都跑光了。只剩那個什麼台民黨的主席，說要出來管。'],[SF,'結果問他接下來該怎麼辦，他也說不出來。']],{cine:K()});
 await G.say([[Q,'……台北也變成那樣了？'],[Q,'（小聲）……台中。小嵐說不定也在那裡。']],{cine:K()});
 await G.say([[Y,'你們呢？能不能一起走？'],[SF,'我們可以帶你們穿過這個哨點，把剩下的殘軍處理掉。'],[SF,'但我們有任務。南端現在有大人物，聽說是軍委自己來了。'],[SF,'我們要去碰碰運氣，看能不能打死他。'],[Y,'……四個人？'],[SF,'四個人比較安靜。']],{cine:K()});
 // 換主角交代一路上看到的事；有沒有破壞機場，對白不同
 const air=G.save.air||0;await G.say([[SF,'換你講。你們從枋寮一路走到這裡？'],[SF,'看到什麼都告訴我。兵力、車輛、位置，越細越好。']],{cine:K()});
 await G.say([[Y,'枋寮那晚，先上來的都是輕裝步兵。重裝備還在船上。'],[Y,'台 17 線沿路都是暴民。雙園大橋上有他們的檢查哨，手上有槍，裡面還混了我們的殘兵。'],[Y,'林園的石化廠炸了，整片都是毒氣。大部隊過不去。'],[SF,'嗯。繼續。']],{cine:K()});
 if(air){
  await G.say([[Y,'小港機場，他們在補跑道，油料車都到了。'],[Y,air>=5?'能炸的，我都炸了。':air>=3?'我進去炸了幾個地方。':'我進去炸了一點東西，沒有全部炸完。'],[SF,'……你炸的？']],{cine:K()});
  await G.say([[Q,'真的是他！我在旁邊看的！'],...(G.save.airTk?[[Q,'他還開了他們的戰車！']]:[])],{cine:Z()});
  A.lowG=0;G.audio.play('radio',{l:.5});await G.say([[SF,'難怪。'],[SF,'共軍最近一直往機場增派人手，高層暴跳如雷，在無線電裡從早罵到晚。'],[SF,'我們還在猜是哪一隊做的。'],[SF,'機場本來就在我們的清單上。這下提前完成了一個。']],{cine:K()});
  await G.say([[SF,'（無線電）二組，機場那條劃掉。有人先做了。'],['無線電','……誰？'],[SF,'（無線電）一個義務役。']],{cine:K()});A.lowG=1}
 else await G.say([[Y,'小港機場，他們在補跑道，油料車都到了。再過幾天，運輸機就能降落。'],[SF,'我們知道。那本來就在我們的清單上。'],[SF,'油料車到了這件事，有用。']],{cine:K()});
 await G.say([[SF,'桌上那把拿去。T112，紅點已經歸零，消音器也鎖上了。'],[SF,'四個彈匣，全滿。逃兵手上的 T65 跟它吃一樣的子彈，看到就退下來帶走。'],[SF,'好好保槍。你顧好它，它就會顧好你。'],[Y,'……是。']],{cine:K()});
 if(air>=4)await G.say([[SF,'還有這個。T75K3，我的備用槍。'],[SF,'機場那條算你的，這是工錢。'],[SF,'進到屋子裡就換它，舉槍比步槍快得多。街上那些改造手槍的子彈，它都吃。'],[SF,'卡彈不用拉滑套，再扣一次就好。']],{cine:K()});
 await G.say([[Q,'槍給我們，那你們怎麼辦？'],[SF,'補給點都還有。'],[Q,'那最近的在哪裡？能不能跟我們說？']],{cine:Z()});
 A.lowG=0;await G.say([[SF,'沒受過拷問訓練的，沒資格知道地點。'],[Q,'……'],[SF,'跟好。']],{cine:K()});A.lowG=1;
 A.lookT=null;z.lookT=null;z.mode='follow';if(p.gun('t65'))p.equip('t65',true);const it=G.item('t112',-15.6,-112.7,{y:.80,n:150,mags:5,ry:.5,keep:1});if(air>=4)G.item('k3',-14.75,-112.5,{y:.79,n:45,mags:3,ry:-.4,keep:1,eq:0});G.item('ammo',-15.0,-112.9,{y:.79,cal:'556',n:30});G.item('bang',-16.2,-112.9,{y:.79});G.item('heal',-16.4,-112.5,{y:.79});let got=false;if(it?.o)it.o.cb=()=>got=true;S.sd.open(0,0,0,.4);S.sd.b&&(S.sd.b.on=true);w.rebuild();for(const o of L){o.lowG=0}A.order(-14.6,-108.4,PI/2,{sp:2});B.order(-14.4,-110.4,PI/2,{sp:2});CC1.order(-16.4,-106.2,PI/2,{sp:2});G.obj(air>=4?'拿桌上的 T112 步槍和 T75K3 手槍':'拿桌上的 T112 步槍',[-15.6,-112.7,.8]);let t=0;await G.ev(d=>(t+=d)>14||got)}
