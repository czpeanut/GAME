// 第五章「布袋鎮」：沿台17線北上，機車快沒油，進鎮找汽油。
// 鎮上沒有撤離，由海巡中隊帶著民兵守；布新橋本島側有逃兵和暴民遊蕩。座標：+x 東、-z 北，港口與布新橋在西側
import * as T from 'three';
import {Bike,scooterMesh} from './ride.js';
import {own} from './sr.js';
import {temple,factory} from './ch1.js';
import {policeCar} from './bridge.js';
import {Faction,Mil,folk,chat,hush,POSE} from './mil.js';
import {shieldMesh} from './shield.js';
import {rand,clamp,lerp,damp,smooth,angDiff,pick} from './util.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),PI=Math.PI,Z9='中隊長許志遠',NEED=10;
// 可以抽油的車：l 公升、why 抽不到的原因、al 防盜器、cap 要撬油箱蓋、own 有車主、gd 逃兵看守
const CARS=[
 {x:-25.6,z:-5.4,ry:.04,t:'sedan',c:'#8f9498',l:0,why:'油箱蓋開著。早就被抽乾了。'},
 {x:50.4,z:-15.2,ry:1.5,t:'hatch',c:'#1c3f7a',l:2.5},
 {x:57.4,z:-6.2,ry:.2,t:'truck',c:'#2c5a9a',l:0,why:'柴油。機車不能用。'},
 {x:51.5,z:-46.4,ry:.05,t:'van',c:'#d9d8d2',l:3,cap:1},
 {x:9.0,z:-57.4,ry:0,t:'sedan',c:'#6b2438',l:2,al:1},
 {x:-22.2,z:-94.5,ry:.03,t:'hatch',c:'#d8c040',l:0,why:'有人灌了水進去。這桶不能用。'},
 {x:-2.5,z:-102.4,ry:-.04,t:'sedan',c:'#17191c',l:2.5,own:1},
 {x:41.6,z:-100,ry:.06,t:'van',c:'#7b8a84',l:3.5,gd:1},
 {x:19.6,z:-104.5,ry:3.1,t:'hatch',c:'#9a9da0',l:1.5},
 {x:-52.6,z:-103.4,ry:1.45,t:'truck',c:'#c9c4b0',l:0,why:'柴油。發電機要用的，民兵登記過了。'},
 {x:-46.0,z:-92.0,ry:.3,t:'sedan',c:'#4a6b5a',l:3,mil:1},
 {x:51.6,z:-70.2,ry:-.03,t:'sedan',c:'#8c8478',l:2.5}];
export function makeBudai({water,kit,gun,props,Y,Q,corpse,dyn}){
 const ally=(G,x,z)=>{if(!G.ally||G.ally.gone)G.ally=G.npc('zhi2',x,z,PI);const a=G.ally;a.mode='follow';a.lookT=a.lookP=null;a.pose=null;a.sit=false;a.noFight=false;a.fo=null;if(a.pos.distanceTo(G.player.pos)>14)a.pos.set(x,0,z);a.arm('mp5');return a};
 return{name:'第五章　布袋鎮',bounds:[-66,-126,66,168],giBounds:[-66,-126,66,14],
 env:{sk:'dusk',wet:0,lit:1.5,grime:.55,sky:{top:'#2f6188',hor:'#bcc4c2',glow:'#d09a5c',gd:[-1,0,-.25],moon:0,cloud:.55},fog:['#aab0ad',.0068],amb:['#cfd6d8','#857a66',2.0],moon:['#ffe4bc',5.0,[-.62,.9,.30]],ex:.80,gif:.42,vm:.62,al:.42,fxa:.6,env:.3,vmc:0xfff0da,tint:[1.04,1,.95],sat:1.04,weather:{k:'ash',o:.16,c:0xd8d0c2,a:.4},snd:{space:.9},
  far:{seed:57,vis:300,br:.62,lit:0,ruin:.08,haze:.45,gcol:[.33,.33,.26],sea:(dx,dz,X,Z)=>X<-66&&Z<30||X<-150,town:{R:420,R2:200,den:.34,apt:.02,shed:.16,tree:.20,palm:.3,fl:r=>2+(r()*2|0)},make(o){const{B}=o;B.hill(1.2,2.4,560,90,[.26,.30,.33],17,90);for(let i=0;i<5;i++)B.turbine(-150-i*10,-170+i*62,62);B.line([o.cx+110,o.cz+190],[o.cx+120,o.cz-260],6,42);o.smoke(o.cx+190,o.cz+230,46,170,.6);o.smoke(o.cx+240,o.cz-60,40,150,.45);o.smoke(o.cx+40,o.cz+330,44,160,.5);B.viaduct([o.cx+96,o.cz+240],[o.cx+104,o.cz-300],11,24)}}},
 kit:kit(['axe'],[gun('t112',{cur:30},5),gun('revolver',{cur:6},1)],{ammo:{'556':110,'38':12},heal:3,molo:1,bang:2,nv:true}),
 cp:[[1.8,150,0],[-17,-22,PI/2],[-4,-62,0]],
 build(w,G){const P=props(w),S={},LO=!!G.q.low,Bx=(x,y,z,W,H,D,m,c,o={})=>w.box(x,y,z,W,H,D,m,{solid:false,c,...o}),gy=[.55,.56,.54],wh=[.84,.83,.78],ru=[.44,.25,.16];
  // ==== 台17線與兩側鹽田、魚塭 ====
  w.plat(-66,-2,66,168,-.02,'grass');w.plat(-7.6,-22,7.6,168,0,'asphalt');P.road(-6.4,6.4,168,-18,{park:0,text:[['慢',3.2,30],['台17線',3.2,96],['慢',-3.2,14]]});
  const pond=(x0,z0,x1,z1,salt)=>{const c=[.62,.60,.55];for(const[a,b,d,f]of[[x0,z0,x1,z0+.5],[x0,z1-.5,x1,z1],[x0,z0,x0+.5,z1],[x1-.5,z0,x1,z1]])Bx((a+d)/2,0,(b+f)/2,d-a,.5,f-b,salt?'dirt':'concrete',c);water(w,x0+.4,z0+.4,x1-.4,z1-.4,.26,salt?0x8a9a9a:0x1c3034);w.col((x0+x1)/2,0,(z0+z1)/2,x1-x0,.8,z1-z0,{see:true});
   if(salt)own(w,(x0*7+z0|0)+900,r=>{for(let i=0;i<7;i++){const X=lerp(x0+2,x1-2,r()),Z=lerp(z0+2,z1-2,r());w.geo(new T.ConeGeometry(.7+r()*.5,.7+r()*.4,12),'plaster',{x:X,y:.55,z:Z,c:[.96,.96,.94]})}});
   else for(let k=0;k<2;k++){const X=(x0+x1)/2,Z=lerp(z0,z1,.3+k*.4);for(const q of[-.55,.55])Bx(X,.24,Z+q,1.9,.16,.3,'plaster',[.24,.42,.62]);Bx(X,.46,Z,.4,.34,.34,'paint',[.62,.20,.14]);for(const q of[-1,1])for(let a=0;a<8;a++){const t=a*PI/4;Bx(X+Math.cos(t)*.30,.54+Math.sin(t)*.30,Z+q,.26,.05,.20,'plaster',[.86,.86,.82],{rz:t})}}};
  for(const[x0,x1]of[[-31,-11],[-54,-33],[11,31],[33,54]])for(const[z0,z1,s]of[[12,40,x0<0],[43,72,0],[75,104,x0<0],[107,136,0],[139,166,x0<0]])pond(x0,z0,x1,z1,s);
  for(const e of[-1,1]){w.col(e*58,0,86,3,4,164,{see:true});for(let z=6;z<166;z+=LO?60:34){P.pole(e*9.0,z,9);if(z<132)for(const[h,o]of[[8.6,-.8],[8.6,.8],[7.6,0],[5.3,0]])P.cable([e*9+o,h,z],[e*9+o,h,z+(LO?60:34)],.9,h<6?.022:.012,6)}}
  w.col(0,0,167.5,132,4,1,{see:true});own(w,5107,r=>{for(let i=0;i<(LO?120:420);i++){const e=r()<.5?-1:1;w.prop(r()<.62?'weeds':'grass',e*(7.9+r()*2.6),0,r()*160+4,r()*6,.6+r()*.8)}});
  {const g=(z,rows)=>{for(const e of[-1,1])w.cyl(e*8.4,0,z,.17,6.6,'tank',{c:[.70,.72,.72]});for(const y of[5.5,6.4])w.bar([-8.4,y,z],[8.4,y,z],.09,'tank',{c:[.70,.72,.72]});w.box(3.4,4.75,z+.12,6.4,2.5,.08,'metal',{c:[.5,.52,.52],solid:false});w.sign(3.4,6.0,z+.18,6.2,2.34,0,(g,W,H)=>{g.fillStyle='#0d5a3a';g.fillRect(0,0,W,H);g.strokeStyle='#eef2ea';g.lineWidth=H*.03;g.strokeRect(H*.05,H*.05,W-H*.1,H-H*.1);g.fillStyle='#f4f6ee';g.font=`700 ${H*.24}px "ST Sans","Noto Sans TC",sans-serif`;g.textBaseline='middle';rows.forEach(([n,k],i)=>{const y=H*(.24+i*.27);g.textAlign='left';g.fillText(n,W*.08,y);g.textAlign='right';g.fillText(k,W*.94,y)})},{glow:.16,px:90})};g(104,[['布袋','1'],['東石','13'],['口湖','27']]);g(20,[['布袋市區','直行'],['布新橋　商港','左轉'],['朴子','右轉']])}
  w.text(8.9,1.9,6,3.4,1.1,0,'歡迎光臨 布袋鎮',{bg:'#0d4a6b',fg:'#f2f2ea'});for(const e of[-1,1])w.cyl(8.9+e*1.5,0,5.95,.05,2.5,'tank',{solid:false,c:gy});
  P.car(-4.4,62,.15,'#7b4a34',{burn:1});P.car(4.6,84,2.9,'#8c8478');P.scooter(5.4,46,.3,'#2f5d8a',1);P.sandbags(-5.6,6.4,-2.6,6.4,1.0);P.sandbags(2.6,5.2,5.6,5.2,1.0);P.jersey(-4.2,8.4);P.jersey(4.4,7.6,.1);w.text(0,.0,0,0.01,.01,0,' ',{});
  w.text(-4.1,1.3,6.92,2.3,.62,0,'外人止步 先喊話',{bg:'#e6e2d4',fg:'#8a1f18'});
  // ==== 鎮區：大街廓切成小巷 ====
  w.plat(-66,-126,66,-2,0,'asphalt');
  const HS=[],H=(x0,z0,x1,z1,f,o={})=>{HS.push([x0,z0,x1,z1,f]);const X=(x0+x1)/2,Z=(z0+z1)/2,n=()=>2+(w.rnd()<.45?1:0);if(f=='ew'){P.house(X+.02,z0,x1,z1,n(),'e',o);P.house(x0,z0,X-.02,z1,n(),'w',o)}else if(f=='ns'){P.house(x0,Z+.02,x1,z1,n(),'s',o);P.house(x0,z0,x1,Z-.02,n(),'n',o)}else P.house(x0,z0,x1,z1,n(),f,o)};
  own(w,6203,()=>{
   H(-23.6,-10.4,-7.6,-3,'s');H(-23.6,-20,-7.6,-10.5,'ew');H(-43,-20,-27.4,-9,'n');H(7.6,-10.4,22.6,-3,'s');H(7.6,-20,22.6,-10.5,'ew');H(26,-20.6,43,-8,'n');
   H(-42.2,-49.6,-28,-24,'ew');H(-24.4,-34.6,-8.4,-23.6,'ew');H(-24.4,-48,-8.4,-37,'ew');H(-5.8,-47.6,12.4,-23.6,'ew');H(15.6,-37.6,31.6,-25,'ew');H(15.6,-49.8,31.6,-40.2,'ew');H(35.4,-49.8,48.8,-25,'ew');H(55,-49.8,64,-25,'w');
   H(-42.2,-69.4,-25,-53,'ew');H(-42.2,-77.6,-25,-69.5,'n');H(13.6,-64,31.4,-53,'ns');H(13.6,-77.6,31.4,-66.6,'ns');H(35.4,-62,48.8,-53,'ew');H(35.4,-70.6,48.8,-64.8,'ew');H(35.4,-78,48.8,-70.7,'n');H(55,-78,64,-53,'w');
   H(-41,-96.4,-25.4,-89,'s');H(-41,-107.6,-25.4,-96.5,'ew');H(-20,-96.4,-5,-89,'s');H(-20,-107.6,-5,-96.5,'ew');H(.2,-98,17,-89,'ns');H(.2,-108,17,-100.4,'n');H(22,-96.4,39,-89,'s');H(22,-108,39,-96.5,'ew');H(44.6,-96.4,62,-89,'s');H(44.6,-108,62,-96.5,'w');
   H(-40,-123,-6,-112.6,'s');H(-2,-123,62,-112.6,'s');H(-57,-52,-47,-24,'e')});
  // 側牆：鐵窗、冷氣、排水管、電表、雨漬與手寫廣告
  own(w,6257,r=>{const AD=['抽水肥　通水管','土地買賣','車庫前　請勿停車','此巷不通','鐵窗　採光罩','收購舊機車'];let ad=0;const inR=(x,z)=>HS.some(h=>x>h[0]&&x<h[2]&&z>h[1]&&z<h[3]);
   for(const[x0,z0,x1,z1,f]of HS)for(const[ax,at,sg,a,b]of[[1,z0,-1,x0,x1],[1,z1,1,x0,x1],[0,x0,-1,z0,z1],[0,x1,1,z0,z1]]){const nm=ax?(sg>0?'s':'n'):(sg>0?'e':'w');if(f.includes(nm)||b-a<3)continue;
    const q=(u,o)=>ax?[u,at+sg*o]:[at+sg*o,u],B=(u,o,y,wd,h,d,m,c)=>{const p=q(u,o);Bx(p[0],y,p[1],ax?wd:d,h,ax?d:wd,m,c)},ir=[.46,.36,.28],free=u=>{const p=q(u,.7);return!inR(p[0],p[1])};
    for(let u=a+1.3;u<b-1;u+=2.5+r()*1.5){if(!free(u))continue;for(let F=0;F<2;F++){const y=F*3.1+1.15,k=r();if(F==0&&k>.62)continue;
      if(k<.58){const W1=.9+r()*.5;B(u,.02,y,W1,1.05,.05,'glassd',[.05,.07,.08]);for(const e of[-1,1])B(u+e*(W1/2+.03),.04,y-.04,.06,1.13,.08,'metal',[.72,.73,.72]);B(u,.04,y+1.04,W1+.12,.06,.08,'metal',[.72,.73,.72]);B(u,.07,y-.1,W1+.2,.08,.16,'concrete',gy);
       if(r()<.65&&!LO){const D=F?.34:.14;for(let i=0;i<=6;i++)B(u-W1/2-.06+i*(W1+.12)/6,D,y-.06,.018,1.2,.018,'metal',ir);for(const h of[-.06,.5,1.12])B(u,D,y+h,W1+.14,.02,.02,'metal',ir)}if(r()<.4)B(u,.30,y+1.28,W1+.5,.03,.62,'iron',[[.34,.48,.42],[.44,.50,.54],[.52,.34,.26]][r()*3|0])}
      else if(k<.82){B(u,.24,y+.5,.78,.54,.32,'metal',[.78,.78,.74]);B(u+.1,.405,y+.56,.42,.42,.012,'metal',[.20,.21,.21]);for(const e of[-.3,.3])B(u+e,.2,y+.44,.03,.05,.38,'metal',ir);B(u-.3,.03,.3,.03,y+.2,.03,'plaster',[.82,.82,.78]);B(u-.1,.012,y-.9,.4,1.3,.006,'plaster',[.40,.38,.34])}}
     if(r()<.55){const g=u+1.25;if(free(g)){B(g,.07,0,.09,6.1,.09,'plaster',[.62,.62,.58]);for(const h of[1,2.9,4.8])B(g,.06,h,.16,.05,.12,'metal',gy)}}
     if(r()<.22)B(u+.7,.08,1.3,.32,.46,.14,'metal',[.62,.64,.60]);
     if(r()<.16){const p=q(u+.9,.03),t=AD[ad++%AD.length];if(free(u+.9))w.text(p[0],.95,p[1],1.5,.34,ax?(sg>0?0:PI):(sg>0?PI/2:-PI/2),t,{bg:'#d8d2c0',fg:ad%2?'#8a1f18':'#1d3a6b'})}}
    B((a+b)/2,.012,0,b-a,.55+r()*.3,.01,'concrete',[.42,.41,.38])}});
  // 街廓邊界
  for(const[a,b,c,d]of[[-46,-3,-43,-3],[-27.4,-3,-23.6,-3],[43,-3,46,-3],[-62,-2.4,-46,-2.4],[22.6,-3,26,-3],[46,-1.4,64,-1.4]])w.wall(a,b,c,d,2.6,'brick');for(const x of[-65.6,65.2])w.col(x,0,-62,1,5,128,{see:x<0});w.wall(64.4,-124,64.4,-2,2.8,'brick');w.wall(-58,-124,64,-124,3,'brick');w.wall(-46,-20.4,-46,-3,2.4,'brick');
  P.road(35.8-3.7,35.2,-20.6,-88,{park:0,lanes:0,plain:1});
  const mark=(x,z0,z1)=>{for(let z=z0;z>z1;z-=6)P.mark(x-.05,Math.max(z1,z-3),x+.05,z,[.70,.52,.10])};for(const[x,a,b]of[[-26.2,-24,-50],[14,-25,-50],[52,-25,-78],[19.4,-89,-108]])mark(x,a,b);for(let x=-56;x<60;x+=7)P.mark(x,-84.1,x+3.6,-83.98,[.70,.52,.10]);
  // 巷弄雜物：機車、盆栽、瓦斯桶、雨遮、曬衣、電線
  own(w,6311,r=>{const lane=(x0,z0,x1,z1,o={})=>{const L=Math.hypot(x1-x0,z1-z0),dx=(x1-x0)/L,dz=(z1-z0)/L;for(let t=1.5;t<L-1.5;t+=1.5+r()*2.4){const s=r()<.5?-1:1,x=x0+dx*t-dz*s*o.w,z=z0+dz*t+dx*s*o.w,q=r(),a=Math.atan2(dx,dz);if(q<.24)P.scooter(x,z,a+(r()<.5?0:PI)+(r()-.5)*.2,null,r()<.10);else if(q<.44)P.pots(x,z,a+PI/2,2+(r()*3|0));else if(q<.60)P.junk(pick9(r,['boxes','crates','bags','foam','pots','gas','tyres']),x,z,a+(r()<.5?0:PI),r()*12|0);else if(q<.66)P.basket(x,z)}
     for(let t=4;t<L;t+=7+r()*5){const x=x0+dx*t,z=z0+dz*t,y=4.4+r()*2,k=o.w+.9;P.cable([x-dz*k,y,z+dx*k],[x+dz*k,y+r()*.8,z-dx*k],.25+r()*.4,.011,4);if(r()<.35){for(let q=-2;q<3;q++)Bx(x+dz*q*.4,y-.62-.25,z-dx*q*.4,Math.abs(dz)*.34+.02,.62,Math.abs(dx)*.34+.02,'fabric',[[.62,.20,.16],[.80,.78,.70],[.20,.34,.52],[.66,.58,.30]][(q+9+(t|0))%4])}}};
   const pick9=(r,a)=>a[r()*a.length|0];
   lane(-25.5,-4,-25.5,-19,{w:1.1});lane(-44.2,-22,-44.2,-78,{w:1.15});lane(-26.2,-25,-26.2,-52,{w:1.15});lane(-7.1,-24.5,-7.1,-47,{w:.72});lane(14,-25,14,-51,{w:1.0});lane(24.3,-4.5,24.3,-19,{w:1.1});lane(51.9,-26,51.9,-52,{w:1.9});lane(51.9,-54,51.9,-78,{w:1.9});
   lane(-42,-22,-9,-22,{w:1.15});lane(9,-22.6,44,-22.6,{w:1.2});lane(-42,-51.3,-25,-51.3,{w:1.1});lane(14,-51.4,48,-51.4,{w:1.0});lane(14,-65.3,31,-65.3,{w:.72});lane(36,-63.4,48,-63.4,{w:.8});lane(-23,-35.8,-9.5,-35.8,{w:.7});lane(16,-38.9,31,-38.9,{w:.8});
   lane(-22.8,-90,-22.8,-108,{w:1.5});lane(-2.4,-90,-2.4,-108,{w:1.5});lane(19.4,-90,19.4,-108,{w:1.5});lane(41.8,-90,41.8,-108,{w:1.7});lane(-40,-110.1,60,-110.1,{w:1.5});lane(1,-99.2,16,-99.2,{w:.7});
   // 市場街：攤位與陽傘
   for(let x=-34;x<56;x+=6.4+r()*3){for(const s of[-1,1]){if(r()<.34)continue;const z=s<0?-87.0:-80.9;if(s>0&&x>-16&&x<8)continue;P.stall(x,z,s<0?0:PI,r()*8|0,{board:r()<.5});if(r()<.7)P.umb(x+.2,z+(s<0?.9:-.9),{tilt:r()<.3?.07:0})}}
   for(const[x,a]of[[-30,-88.2],[-6,-88.2],[20,-88.2],[48,-88.2]])P.pole(x,a,9);for(const q of[[-30,-6],[-6,20],[20,48]])for(let k=0;k<5;k++)P.cable([q[0],k<3?8.6:5.2+k*.1,-88.2+(k<3?(k-1)*.6:0)],[q[1],k<3?8.6:5.2+k*.1,-88.2+(k<3?(k-1)*.6:0)],.7,k<3?.012:.024,8)});
  // ==== 廟口：收容與訓練的地方 ====
  w.room(-12,-79.4,2,-73.4,4.2,{mat:'plaster',c:[.78,.22,.18],op:{s:[{at:7,w:3.6,h:3.2}]}});temple(w,P,-5,-73.4,'嘉應廟');
  for(const[x,z,W,D]of[[-17,-57.5,6.4,5],[-17,-65,6.4,5]]){for(const a of[-1,1])for(const b of[-1,1])w.bar([x+a*(W/2-.1),0,z+b*(D/2-.1)],[x+a*(W/2-.1),2.5,z+b*(D/2-.1)],.03,'metal',{c:gy});w.geo(new T.ConeGeometry(Math.hypot(W,D)/2,1.1,4).rotateY(PI/4),'fabric',{x,y:3.05,z,sx:W/Math.hypot(W,D)*1.42,sz:D/Math.hypot(W,D)*1.42,c:[.20,.34,.56]})}
  for(const[x,z]of[[-18.4,-57],[-16,-57]])P.bed(x,z,0);P.table(-17,-65.6,2.2,.8);P.table(-14.6,-63.8,.8,1.4);P.junk('bags',-19.2,-63.6,.3,5);P.junk('boxes',-19,-59.3,.2,8);P.junk('gas',-19.3,-67.2,0,2);w.fire(-14.2,.0,-66.9,.55);w.cyl(-14.2,.35,-66.9,.42,.34,'metal',{solid:false,c:[.3,.3,.3]});
  w.text(-5,3.5,-52.9,7,.9,0,'布袋鎮　自救民兵指揮所',{bg:'#8e211b',fg:'#f0e6c8'});for(const e of[-3.7,3.7])w.bar([-5+e,0,-52.9],[-5+e,4.1,-52.9],.06,'wood',{c:[.5,.42,.32]});w.text(-19.9,1.7,-70.6,2.2,1.5,PI/2,'今日班表\n橋頭　二十人\n市場街　十二人\n巡邏　三組',{bg:'#e6e2d4',fg:'#2a2a26'});
  // 訓練用草人、兵器架
  for(let i=0;i<4;i++){const x=3.2+i*1.7,z=-69.6;w.cyl(x,0,z,.05,1.5,'wood',{solid:false,c:[.5,.4,.3]});w.cyl(x,.75,z,.20,.62,'fabric',{solid:false,c:[.62,.52,.30]});w.geo(new T.SphereGeometry(.15,10,8),'fabric',{x,y:1.56,z,c:[.66,.56,.34]});w.bar([x-.5,1.24,z],[x+.5,1.24,z],.05,'fabric',{c:[.62,.52,.30]});w.col(x,0,z,.45,1.7,.45,{see:true})}
  w.bar([6,.9,-54.2],[9.2,.9,-54.2],.03,'wood',{c:[.5,.4,.3]});for(const e of[6.1,9.1])w.bar([e,0,-54.2],[e,.95,-54.2],.03,'wood',{c:[.5,.4,.3]});for(let i=0;i<7;i++){w.bar([6.3+i*.42,0,-54.0],[6.3+i*.42,1.9,-54.45],.016,'metal',{c:[.5,.52,.52]});if(i%3<2)Bx(6.3+i*.42+.03,1.75,-54.45,.08,.28,.006,'metal',[.75,.77,.78])}
  // ==== 布袋分駐所（人撤走了，留下裝備） ====
  Bx(22.5,3.3,-66.4,8,.9,.14,'metal',[.10,.20,.42]);w.text(22.5,3.75,-66.3,7.4,.72,0,'布袋分駐所',{bg:'#16305e',fg:'#f2f4f6',glow:.3});w.lamp(18.2,3.0,-66.0,0xff3a2a,6,7,{f:1,br:0});policeCar(w,P,27.8,-65.3,PI/2);
  // ==== 機車行 ====
  w.text(-27.9,3.2,-41,5,.8,PI/2,'進發機車行',{bg:'#d9b43a',fg:'#8a1a14'});P.junk('tyres',-27.2,-43.4,PI/2,0);P.junk('drum',-27.2,-38.6,PI/2,2);
  // ==== 加油站：空的 ====
  Bx(54,4.6,-10.4,13,.6,8,'metal',[.82,.84,.82]);Bx(54,4.9,-6.35,13,.34,.06,'paint',[.70,.12,.08]);for(const e of[-4,4])w.box(54+e,0,-10.4,.5,4.6,.5,'concrete',{c:wh});for(const e of[-2.2,2.2]){w.box(54+e,0,-10.4,1.1,.18,3,'concrete',{c:gy});w.box(54+e,.18,-10.4,.7,1.7,.5,'metal',{c:[.86,.86,.82]});Bx(54+e,1.2,-10.13,.5,.4,.02,'metal',[.05,.07,.07])}w.text(54,1.3,-9.0,2.8,.9,0,'沒油了 不要再問',{bg:'#e6e2d4',fg:'#8a1f18'});w.bar([52.8,0,-9.05],[52.8,1.7,-9.05],.03,'wood');w.bar([55.2,0,-9.05],[55.2,1.7,-9.05],.03,'wood');w.text(47.4,3.6,-4.4,2.2,1.5,0,'95 無鉛\n售完',{bg:'#0d4a3a',fg:'#fff'});w.cyl(47.4,0,-4.45,.09,3.4,'tank',{solid:false,c:gy});w.room(57,-19.6,64,-14.6,3,{mat:'plaster',c:[.8,.82,.8],op:{w:[{at:2.5,w:1.2,h:2.2}]}});
  // ==== 港邊與布新橋 ====
  water(w,-140,-170,-61,60,-1.5,0x1e3a40);w.plat(-62,-126,-44,-2,.0,'concrete');for(const[z0,z1]of[[-126,-88.4],[-79.6,-20]]){w.box(-61.4,0,(z0+z1)/2,.5,.5,z1-z0,'concrete',{c:gy});w.col(-61.4,0,(z0+z1)/2,.5,3,z1-z0,{see:true});for(let z=z0+3;z<z1;z+=7)w.cyl(-60.5,0,z,.16,.45,'metal',{c:[.12,.12,.12]})}
  {const D=.02;Bx(-98,-.35,-84,74,.36,9.6,'asphalt',[.9,.92,.94]);for(const e of[-1,1]){Bx(-98,.0,-84+e*4.7,74,.9,.24,'concrete',gy);for(let x=-62;x>-134;x-=3)w.bar([x,.9,-84+e*4.7],[x,1.5,-84+e*4.7],.03,'metal',{c:[.7,.7,.7]});w.bar([-62,1.5,-84+e*4.7],[-134,1.5,-84+e*4.7],.04,'metal',{c:[.7,.7,.7]})}for(let x=-72;x>-134;x-=14)for(const e of[-3,3])w.cyl(x,-4,-84+e,.7,3.7,'concrete',{solid:false,c:gy});
   // 橋塔：A 字鋼柱與斜拉索，鏽得很重
   const R=[.50,.30,.20],W2=[.72,.74,.74];for(const e of[-1,1]){w.bar([-98,-1,-84+e*6.2],[-98,25,-84+e*.9],.55,'metal',{c:W2});w.bar([-98,1,-84+e*5.8],[-98,8,-84+e*4.35],.58,'metal',{c:R});for(let k=1;k<7;k++)for(const s of[-1,1])w.bar([-98,24.4-k*.7,-84+e*.95],[-98+s*k*5.2,.9,-84+e*4.7],.045,'metal',{c:W2})}Bx(-98,13.4,-84,.9,1,6.6,'metal',W2);Bx(-98,24.4,-84,1.2,1.4,2.8,'metal',R);
   Bx(-176,-1,-84,80,1.0,110,'concrete',[.5,.5,.46]);for(let i=0;i<9;i++)Bx(-142-(i%3)*12,0,-124+i*10,9,5+(i*5)%7,8,i%2?'iron':'plaster',[[.44,.52,.56],[.82,.80,.74],[.56,.40,.30]][i%3]);w.text(-62.5,2.9,-84,0.01,.01,0,' ',{})}
  // 橋頭封鎖線
  {for(const e of[-1,1]){P.container(-59.4,-84+e*3.55,PI/2,e<0?'#39596b':'#7a4a34')}S.bg=dyn(w,-59.4,0,-84,.3,2.5,1.5,'metal',[.30,.34,.34]);w.text(-58.0,3.3,-84,7,.8,PI/2,'布新橋　非本鎮居民禁止通行',{bg:'#b3241c',fg:'#fff'});w.bar([-58.1,2.5,-87.4],[-58.1,3.8,-87.4],.05,'wood');w.bar([-58.1,2.5,-80.6],[-58.1,3.8,-80.6],.05,'wood');P.sandbags(-54.6,-87.4,-54.6,-85.2,1.05);P.sandbags(-54.6,-82.8,-54.6,-80.6,1.05);P.tetra?.(-51.6,-86.4,.8,1);P.tetra?.(-51.4,-81.8,.8,2);w.lamp(-57.4,4.2,-88.6,0xffe2b8,8,12,{});for(let i=0;i<5;i++){w.bar([-50.2,0,-87+i*1.5],[-49.4,1.3,-87+i*1.5],.03,'metal',{c:ru})}}
  // 防線：市場街西段的路障
  {P.car(-44.4,-87.0,1.5,'#5b6a60',{burn:1});P.sandbags(-43.4,-85.3,-43.4,-83.4,1.05);P.sandbags(-43.4,-81.8,-43.4,-80.4,1.05);P.junk('tyres',-44.2,-80.2,0,1);P.crate(-45.4,-82.6,.9);S.am=[-45.4,-82.6]}
  // 魚市場棚架、漁船、蚵殼堆
  {const x0=-56,x1=-43.6,z0=-121,z1=-109;for(const x of[x0,(x0+x1)/2,x1])for(const z of[z0,z1])w.box(x,0,z,.24,4.2,.24,'metal',{c:[.46,.52,.54]});Bx((x0+x1)/2,4.2,(z0+z1)/2,x1-x0+1.4,.12,z1-z0+1.4,'iron',[.40,.50,.56]);w.text((x0+x1)/2,3.8,z1+.3,8,.9,0,'布袋漁市場',{bg:'#0d4a6b',fg:'#f2f2ea'});for(let i=0;i<5;i++)P.junk(i%2?'foam':'crates',-54+i*2.3,-118+(i%2)*3.4,.1*i,i*3);P.table(-50,-112.6,3,.9);P.shelf(-47,-119.6,3,0,1.8)}
  for(const[x,z,s]of[[-48.2,-58,1.5],[-50.5,-61,1.9],[-47.8,-71,1.3]]){P.rubble(x,z,s,.9);own(w,(z*13|0)+9000,r=>{for(let i=0;i<(LO?30:90);i++){const a=r()*6.3,d=Math.sqrt(r())*s*1.1;w.geo(P._shl||(P._shl=new T.SphereGeometry(.07,5,3)),'plaster',{x:x+Math.cos(a)*d,y:.1+(1-d/s/1.1)*.8*r(),z:z+Math.sin(a)*d,sx:1.5,sy:.35,c:[.72,.72,.68]})}})}
  const boat=(x,z,ry,c)=>{const C=Math.cos(ry),Sx=Math.sin(ry),at=(a,b)=>[x+a*C+b*Sx,z-a*Sx+b*C],g=new T.BufferGeometry(),pr=[[-6,0],[-5.8,1],[-3,1.35],[2,1.3],[4.6,.8],[6.4,.05]],Pp=[],I=[];const ring=(y,k,up)=>{for(const s of[-1,1])for(const[a,b]of pr)Pp.push(a*(k<1?.94:1),y+(up?Math.max(0,a-1)*.16:0),s*b*k)};ring(-1.7,.55);ring(-.25,1,1);const n=pr.length;for(const s of[0,1])for(let i=0;i<n-1;i++){const a=s*n+i,b=a+1,c2=a+n*2,d=b+n*2;I.push(...(s?[a,b,c2,b,d,c2]:[a,c2,b,b,c2,d]))}for(let i=0;i<n-1;i++){const a=n*2+i,b=a+1,c2=n*3+i,d=c2+1;I.push(a,c2,b,b,c2,d)}I.push(0,n,n*2,n,n*3,n*2);g.setAttribute('position',new T.Float32BufferAttribute(Pp,3));g.setIndex(I);g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(Pp.length/3*2),2));const g2=g.toNonIndexed();g2.computeVertexNormals();w.geo(g2,'paint',{x,z,ry,c});
   const b=(a,y,q,W,H2,D,m,cc)=>{const p=at(a,q);Bx(p[0],y,p[1],W,H2,D,m,cc,{ry})};b(-2.6,-.3,0,3,2.1,1.7,'paint',wh);b(-2.6,1.8,0,3.4,.12,2.1,'paint',c);b(-1.08,.7,0,.04,.7,1.4,'glassd',[.05,.08,.09]);const m0=at(.6,0),m1=at(5.6,0),m2=at(-5.4,0);w.bar([m0[0],-.3,m0[1]],[m0[0],5,m0[1]],.05,'metal',{c:wh});w.bar([m0[0],4.9,m0[1]],[m1[0],.6,m1[1]],.012,'metal',{c:gy});w.bar([m0[0],4.9,m0[1]],[m2[0],1,m2[1]],.012,'metal',{c:gy});for(let i=0;i<5;i++){const p=at(.2+i*1.0,0);w.cyl(p[0],2.3+(i%2)*.1,p[1],.09,.2,'plaster',{solid:false,c:[.9,.9,.8]})}w.bar([at(-.6,0)[0],2.6,at(-.6,0)[1]],[at(5,0)[0],2.6,at(5,0)[1]],.02,'metal',{c:gy})};
  for(const[x,z,a,c]of[[-64.2,-30,PI/2,[.16,.36,.56]],[-64.4,-45,PI/2+.03,[.56,.16,.12]],[-67.6,-37,PI/2-.04,[.18,.44,.36]],[-64.3,-60,PI/2,[.20,.34,.60]],[-64.2,-101,PI/2+.02,[.50,.20,.12]],[-64.5,-115,PI/2,[.16,.40,.52]],[-67.8,-108,PI/2,[.60,.56,.20]]])boat(x,z,a,c);
  w.text(-46.9,3.3,-36,7,.9,PI/2,'東港製冰冷凍',{bg:'#e6e2d4',fg:'#174a9c'});P.shrine(-50,-7.6,.5);P.junk('crates',-57,-71,0,8);P.junk('foam',-57.4,-66,0,6);P.junk('foam',-52.6,-75.4,0,3);P.betel(60,-22.4,PI,0);P.slamp(-46.8,-79,1);P.slamp(10.6,-52.6,-1);P.slamp(50.4,-88,-1);
  // 抽油的車
  for(const c of CARS)P.car(c.x,c.z,c.ry,c.c,{type:c.t});
  for(const[x,z,a,c,t]of[[30.2,-82.0,1.57,'#8f9498','sedan'],[6.6,-87.2,1.6,'#39596b','hatch'],[-17.6,-87.0,1.52,'#d9d8d2','van'],[50.2,-34,0,'#5b2f28','sedan']])P.car(x,z,a,c,{type:t,burn:x==50.2?1:0});for(const[x,z,h]of[[30,-110,.6],[-31,-50.6,.5],[12,-83,.4]])P.rubble(x,z,1.4,h);w.fire(50.2,.5,-34,.7);
  for(const[x,z]of[[-45.0,-50.6],[33,-87.4],[46.4,-21]])P.tree(x,z,6);
  S.P=P;S.bikes=[[-3.1,10.6,.35,'#b9382c',0],[-4.5,11.4,.25,'#c9ccd0',1]];return S},
 restore:[()=>{},()=>{},()=>{}],
 stages:stages({Y,Q,ally,corpse})}}
// ================= 劇情 =================
const RT={a:[[-25.9,-22],[-26.2,-36],[-26.2,-51.3],[-22.4,-52],[-10,-54.6],[-5,-58]],
 p1:[[-44,-24],[-44,-50],[-36,-51.3],[-26.2,-44],[-26.2,-24],[-36,-22]],p2:[[14,-51],[14,-28],[28,-22.6],[33.6,-30],[33.6,-50],[24,-51.4]],p3:[[-22.8,-92],[-22.8,-109],[-2.4,-109.6],[-2.4,-90],[-12,-84]],p4:[[24,-84],[50,-84],[51.6,-62],[40,-51.4],[33.6,-70]]};
const SP=[{w:'kspear'},{w:'spg'},{w:'kspear',hat:0xd8b020},{w:'revolver',shield:'riot'}];
const FK=[// 廟口與巷弄的鎮民：位置、面向、姿勢、對話
 [-15.9,-66.4,-.8,'cook',['煮粥的阿姨',['先拿一碗。不要問裡面是什麼，熱的就好。',[A_(),'鎮上還有多少人？'],'兩千多吧。走得動的沒有走，走不動的更不用說。'],['魚塭還有魚，鹽田還有鹽。餓不死，就是怕人。']]],
 [-12.6,-65.2,-2.2,'stand',['排隊的老人',['廣播說要撤，車子等了三天。沒有一台來。','後來大家就不等了。']]],[-12.9,-64.0,-2.4,'arms',['排隊的婦人',['共軍？還沒看過。先來的是自己人，來搶的。']]],
 [-18.3,-60.0,1.2,'sit',['顧傷患的女孩',['我念護理的，才二年級。現在大家都叫我醫生。',[B_(),'妳做得很好。'],'……謝謝。昨天那個沒有撐過去。']]],
 [8.6,-60.5,-1.4,'work',['綁菜刀的阿伯',['水管、菜刀、兩個管束。一支五分鐘。','以前切魚，現在也是差不多的動作。',[A_(),'會用嗎？'],'不會也要會。']]],[9.4,-62.2,-1.8,'sit',['磨刀的少年',['隊長說，刺完要馬上退一步。','我昨天忘了退。手就變這樣。']]],
 [1.8,-56.4,2.6,'talk',['里長',['名單在我這裡。誰家幾口、誰會游泳、誰有藥，全部記著。','政府沒有名單，我們自己有。']]],[3.0,-57.2,-1.0,'arms',['雜貨店老闆',['店裡的東西我先搬出來分了。等到被搶，不如自己分掉。']]],
 [-9.6,-71.2,.3,'sit',['拜拜的阿嬤',['嘉應廟的神明很靈。你看，砲彈到現在都沒有落下來。']]],[-30.0,-51.3,1.5,'stand',['守巷口的媽媽',['小孩都在屋子裡。我站在這邊，聽到腳步聲就敲鐵門。']]],
 [-44.9,-62,1.5,'work',['補漁網的船長',['船還在，油沒有。有油也不敢出去，外面都是他們的船。',[A_(),'開不到澎湖？'],'開過。三台出去，一台回來。']]],[-52,-113.6,0,'work',['漁市場的工人',['魚槍是我改的。打魚用八公斤的氣，打人……隊長叫我灌到十二。']]],[-48.8,-113.4,-.4,'arms',['漁市場的老闆娘',['冰塊現在比錢好用。你們要的話，用電池來換。']]],
 [-21.6,-83.0,2.0,'stand',['抱著米的男人',['他們叫逃兵。穿國軍衣服，拿國軍的槍，來搶我家的米。','我跟他們說我兒子也在當兵。他們笑。']]],[31.2,-85.4,3.0,'stand',['修車師傅',['要汽油？停在路邊的都可以試。柴油車不要抽，機車喝了會壞。','有的油箱蓋鎖死了，要多撬一下。動作快，防盜器會響。']]]];
function A_(){return'陳佑任'}function B_(){return'李致晴'}
function stages({Y,Q,ally,corpse}){
 const CV=(G,S)=>{if(S.cv)return;S.cv=1;const F=G.mil;for(const[x,z,y,p,L]of FK){const n=folk(G,x,z,y,{p,L,sit:p=='sit'});(S.fk=S.fk||[]).push(n)}
  // 廟口的中隊長、教官與正在練槍的人
  S.cap=new Mil(G,{x:-5.6,z:-60.4,yaw:PI,lk:'cop',w:'revolver',cg:1,hp:420,home:[-5.6,-60.4]});S.cap.kind='mil';G.npcs.push(S.cap);F.L.push(S.cap);
  S.ins=F.add({x:5.6,z:-67.2+1.2,yaw:PI,lk:'cop',w:'kspear',cg:1,home:[5.6,-66],calm:0});S.ins.drill=0;S.dr=[];for(let i=0;i<6;i++){const m=F.add({x:3.2+(i%3)*2.2,z:-63.6+(i/3|0)*2.0,yaw:PI,w:'kspear',hat:i%3==1?0xd8b020:i%4==2?0xe6e6e0:0,home:[3.2+(i%3)*2.2,-63.6+(i/3|0)*2.0]});m.drill=0;S.dr.push(m)}
  // 橋頭守衛
  for(const[x,z,w,o]of[[-55.8,-86.2,'spg',{}],[-55.8,-81.8,'revolver',{shield:'riot',cg:1,lk:'cop'}],[-56.6,-84,'t65',{cg:1,lk:'cop'}],[-53,-80.9,'kspear',{hat:0xd8b020}]])F.add({x,z,yaw:PI/2,w,home:[x,z],...o})};
 const SQ=(G,S,n=3)=>{const F=G.mil;if(S.sq9)return;S.sq9=1;S.sqs=[F.squad([-44,-40],RT.p1,[SP[0],SP[1],SP[2]]),F.squad([24,-84],RT.p4,[SP[3],SP[0],SP[1]]),F.squad([-10,-84],RT.p3,[SP[2],SP[1]])].slice(0,n)};
 // 遊蕩的暴民與逃兵：只在看不到的地方補人
 const ROAM=[[28,-22.6],[45,-22.8],[51.6,-40],[40,-51.4],[33.6,-60],[51.8,-66],[40,-84],[56,-84],[30,-110],[52,-110],[41.8,-98],[19.4,-96],[-30,-110],[-44.4,-70],[-36,-22.2],[14,-40],[24,-65.3],[0,-110]];
 const mob=(G,S,cap)=>{const w=G.world,p=G.player;let t=0;w.tick.push(dt=>{if((t-=dt)>0||p.dead||G.cine||S.calm9||G.world!==w)return;t=2.2;const n=G.enemies.filter(e=>!e.dead&&!e.gone&&!/^mil/.test(e.kind)&&!e.crit).length;if(n>=cap)return;const L=ROAM.filter(([x,z])=>{const d=Math.hypot(x-p.pos.x,z-p.pos.z);return d>26&&d<78&&!G.seen(x,z,0)&&!(Math.abs(x+5)<18&&z<-50&&z>-80)});if(!L.length)return;const[x,z]=pick(L),des=Math.random()<.34,mx=!des&&Math.random()<.7,k=2+(Math.random()<.5?1:0),q=pick(ROAM),q2=pick(ROAM);for(let i=0;i<k;i++)G.spawn(des||mx&&i==k-1?'deserter':Math.random()<.12?'gunner':'thug',x+i*.8,z+(i%2)*.7,{g:'rm'+(S.gn=(S.gn||0)+1),r:des||mx&&i==k-1?10:0,route:[[q[0]+i*.6,q[1]],[q2[0]+i*.6,q2[1]],[x,z]]});});
  // 每隔一陣子清掉太遠的遺體，避免越積越多
  w.tick.push(()=>{let d=0;for(const e of G.enemies)if(e.dead&&!e.gone)d++;if(d>22){const e=G.enemies.filter(e=>e.dead&&!e.gone&&e.pos.distanceTo(p.pos)>34&&!w.los(p.eye(V()),e.chest(V())))[0];if(e){e.gone=true;e.root.visible=false}}for(let i=G.enemies.length-1;i>=0;i--){const e=G.enemies[i];if(e.gone&&e.dispose){e.dispose();G.enemies.splice(i,1)}}})};
 // 綁人：兩三個人拖著一個鎮民往外走。打倒他們，人就得救；走出鎮就帶走了
 const snatch=(G,S,{at,to,nm,line,gift,k=['thug','thug']})=>{const w=G.world,p=G.player,v=folk(G,at[0]+.9,at[1]+.5,0,{p:'drag'}),L=k.map((q,i)=>G.spawn(q,at[0]+(i?-.9:0),at[1]+(i==2?1.6:i?.7:0),{g:'sn'+at[0],route:[to],r:q=='deserter'?7:0}));S.sn=(S.sn||0)+1;let st=0,ct=rand(3,6);v.allyCombat=false;
  w.tick.push(dt=>{if(st||G.world!==w||v.gone)return;const A=L.filter(e=>!e.dead&&!e.gone&&!e.crit&&e.st!='flee'),a=A.find(e=>!e.aware);if((ct-=dt)<0&&v.pos.distanceTo(p.pos)<34){ct=rand(5,8);G.ui.bark(nm,pick(['救命——！放開我！','我不去！放手！','誰來幫幫我——！']));G.audio.play('grunt',{p:v.pos,v:.8,f:230,l:.4})}
   if(!A.length){st=1;v.pose=POSE.stand(G,v);v.mode='idle';G.wait(.8).then(async()=>{if(v.gone)return;v.lookT=p;const near=v.pos.distanceTo(p.pos)<14;if(near){await G.say([[nm,line],[Y,'往廟口跑。沿路喊，民兵會接你。']]);if(gift)for(const[k2,o]of gift)G.item(k2,v.pos.x+rand(-.5,.5),v.pos.z+rand(-.5,.5),o||{});S.saved=(S.saved||0)+1;G.ui.toast('救下 '+nm)}v.lookT=null;v.pose=null;v.goto(-8+rand(-3,3),-56,4.4).then(()=>v.pose=POSE.stand(G,v))});return}
   if(a){const s=Math.sin(a.yaw),c=Math.cos(a.yaw),x=a.pos.x-s*.95+c*.2,z=a.pos.z-c*.95-s*.2,d=Math.hypot(x-v.pos.x,z-v.pos.z);v.yaw+=angDiff(v.yaw,a.yaw)*Math.min(1,dt*6);if(d>.05){const k3=Math.min(1,dt*5);v.pos.x+=(x-v.pos.x)*k3;v.pos.z+=(z-v.pos.z)*k3;v.spd=1.1}if(Math.hypot(a.pos.x-to[0],a.pos.z-to[1])<1.5&&!G.seen(v.pos.x,v.pos.z)){st=2;for(const e of[...A,v]){e.gone=true;e.root.visible=false}const i=G.npcs.indexOf(v);if(i>=0)G.npcs.splice(i,1)}}
   else if(v.p9!=='c'){v.p9='c';v.pose=POSE.cower()}})};
 const KP=G=>{G.save.bd=G.save.bd||{};return G.save.bd};
 const bikes=(G,S)=>{if(S.bm)return;S.bm=S.bikes.map(([x,z,a,c,v])=>{const m=scooterMesh(c,v);m.position.set(x,0,z);m.rotation.set(0,a,-.1,'YXZ');G.scene.add(m);G.world.col(x,0,z,.8,1,1.6,{see:true});return m});G.world.rebuild?.()};
 return[
 // ---- 台17線、沒油、第一次接觸 ----
 async(G,S)=>{const p=G.player,w=G.world;G.save.bd={};const F=new Faction(G);G.music('none');ally(G,2.6,151);if(G.ally){G.ally.root.visible=false}
  const bk=G.bike=new Bike(G,1.8,150,0,{c:'#b9382c',m:0,q2:'zhi',road:(z,f)=>f>=0?0:PI});bk.mid=()=>1.8;bk.tank=170;bk.dist=0;p.pos.set(1.8,0,150);p.yaw=0;p.pitch=-.04;bk.mount();bk.lock=true;const hide=()=>{if(G.ally)G.ally.root.visible=false};let hid=1;w.tick.push(()=>{if(hid&&G.world===w)hide()});
  const sq=S.sq0=F.squad([-22,-22.4],RT.a,[SP[3],{...SP[1]},SP[0],SP[2]],{stop:null});sq.stop={pos:V(0,0,-20),eye:null};
  await G.card('第五章','布袋鎮','海線最後一個沒有撤走的鎮');G.fdv=0;G.obj('沿台17線往北',[1.8,20]);
  G.say([[Q,'台1線那邊都是他們的車隊。走海線，真的到得了民雄嗎？'],[Y,'從布袋轉進去，再四十分鐘。雅涵跟念念在那邊等我。'],[Q,'……油表在閃。']]);
  await G.ev(()=>p.pos.z<92);G.audio.play('dry');G.ui.bark(Y,'油不夠了。撐不到民雄。');w.tick.push(dt=>{if(!bk.on||G.world!==w||p.pos.z>74)return;const u=clamp((74-p.pos.z)/58),k=Math.exp(-(.10+u*u*1.9)*dt);bk.vx*=k;bk.vz*=k;if(Math.random()<dt*u*5){G.audio.play('clank',{v:.25});p.shake(.12)}});
  await G.ev(()=>p.pos.z<40);G.say([[Q,'前面有鎮！布袋……還有炊煙。'],[Y,'進去找油。']]);await G.ev(()=>p.pos.z<14||Math.abs(bk.v)<1.1&&p.pos.z<60);hid=0;await G.fade(1,.5);bk.dismount();bk.dispose?.();G.bike=null;bikes(G,S);p.pos.set(-1.6,0,8.8);p.yaw=.12;p.pitch=0;if(G.ally)G.ally.root.visible=true;ally(G,-.2,10.2);G.ally.pos.set(-.2,0,10.2);await G.fade(0,.6);
  F.watch=1;G.say([[Y,'熄火了。先停這裡。'],[Q,'門都關著，可是窗簾後面有人在看。'],[Y,'沙包是新的。有人在守。……槍不要舉起來，慢慢走。']]);G.obj('進入布袋鎮',[0,-16],'慢慢走，不要舉槍');G.ui.hint('前面可能有當地人。用走的靠近，不要奔跑、舉槍或開火');
  await G.ev(()=>p.pos.z<-4.6||F.st=='host');if(F.st!='host'){// 巡邏隊從左邊的巷口出來
   sq.stop=null;sq.r=[[-9,-22],[-4,-20.6]];sq.i=0;sq.alert=0;sq.esc=0;let seen=0;await G.ev(()=>{if(F.st=='host')return true;const m=sq.m[0];if(m.pos.x>-9.5||m.pos.distanceTo(p.pos)<15&&w.los(m.chest(V()),p.eye(V()))){seen=1;return true}return false});
   if(F.st!='host'){sq.alert=1;sq.stop=p;G.ally.lookT=sq.m[0];G.audio.play('radio',{l:1});G.ui.bark('民兵','站住！站在那邊！手舉起來讓我看到！');G.obj('慢慢走近，讓他們看清楚',[sq.m[0].pos.x,sq.m[0].pos.z],'不要奔跑，不要舉槍');
    await G.ev(()=>F.st=='host'||sq.m.some(m=>m.pos.distanceTo(p.pos)<7.2));}}
  const talk=F.st!='host';if(talk){F.watch=0;const a=sq.m[0],b=sq.m[1],c=sq.m[2],L=(n,f=46)=>({cine:{look:V(n.pos.x,1.35,n.pos.z),fov:f,mood:'tension'}});
   await G.say([['持盾的民兵','停。就站那裡。哪裡來的？'],[Y,'南邊。台17線騎上來的。機車沒油了。'],['拿魚槍的民兵','穿迷彩的。上禮拜那群也穿迷彩，進來第一件事就是搶米。'],['拿菜刀槍的民兵','後面那個女的，你手上那是什麼槍？'],[Q,'撿的。保險關著。你要看，我放地上。']],L(a));
   await G.say([[Y,'我們如果是來搶的，不會兩個人走大路。'],[Y,'枋寮那一晚我在海邊。一個連，剩我一個。'],['持盾的民兵','……枋寮？新聞說枋寮沒有人活下來。'],[Y,'新聞說的差不多對。']],L(b,42));sq.alert=0;
   await G.say([['拿魚槍的民兵','阿國，他鞋子是磨破的。搶東西的人，第一個換的就是鞋。'],['持盾的民兵','……好啦。槍可以帶著，手指不要放在扳機上。'],['持盾的民兵','我們隊長在廟口。要油、要過橋，都要他點頭。跟我走，不要亂跑。']],L(a));
   G.audio.play('radio',{l:1});await G.say([['持盾的民兵','（無線電）各組注意，南邊路口進來兩個。一男一女，男的穿迷彩，女的背衝鋒槍。'],['持盾的民兵','（無線電）不是暴民。重複，不是暴民。不要對他們動手，我帶去廟口。'],['民兵無線電','收到。市場街收到。……橋頭收到。']],L(a,40));
   F.st='ally';G.ally.lookT=null;G.save.bd.m=1;G.ui.toast('民兵不再敵視你們');sq.stop=null;sq.esc=1;sq.r=RT.a;sq.i=0;G.obj('跟著民兵去廟口',[-25.9,-22]);await G.ev(()=>p.pos.x<-13&&p.pos.z<-20||F.st=='host')}
  if(F.st=='host'){G.save.bd.m=2;G.say([[Q,'他們是鎮上的人！不是暴民！'],[Y,'來不及解釋了。先找掩護！']]);G.obj('穿過巷子，進入鎮區',[-16,-22]);await G.ev(()=>p.pos.z<-19.6&&p.pos.x<-9||p.pos.z<-26)}},
 // ---- 往廟口：巷戰、綁人、重逢 ----
 async(G,S)=>{const p=G.player,w=G.world,bd=KP(G);bikes(G,S);const fresh=!G.mil,F=G.mil||new Faction(G);if(fresh){F.st=bd.m==2?'host':'ally';ally(G,-15.6,-21.4)}if(!G.ally)ally(G,-15.6,-21.4);G.ally.mode='follow';F.watch=0;
  if(fresh)S.sq0=F.squad([-20,-22],RT.a,[SP[3],SP[1],SP[0],SP[2]],{esc:1});const sq=S.sq0;CV(G,S);SQ(G,S);mob(G,S,7+G.save.diff);if(F.st=='host'){F.st='ally';F.st='x';F.host('開槍')}
  G.music('iron');F.onHost=()=>{bd.m=2;G.say([[Q,'全鎮都在找我們了！'],[Y,'廟口！人最多的地方，總有一個肯聽的！']]);G.obj('設法抵達廟口',[-5,-56])};
  const M=(k,x,z,o)=>G.spawn(k,x,z,o);M('thug',-26.6,-43,{g:'l1',w:'machete',yaw:0}).o.act='loot';M('thug',-25.6,-45,{g:'l1',w:'bat',yaw:.4});M('thug',-26.8,-47.4,{g:'l1',w:'pipe',yaw:2.4}).o.act='talk';M('deserter',-28.2,-48.4,{g:'l1',r:12,yaw:1.2}).o.act='smoke';
  snatch(G,S,{at:[-34,-51.4],to:[-44.2,-77],nm:'年輕女人',line:'他們……他們說有車在外面等。要把人帶去換油。謝謝、謝謝你。',gift:[['heal'],['ammo',{cal:'38',n:6}]]});
  if(F.st=='ally'){sq.esc=1;sq.r=RT.a;sq.i=Math.max(sq.i,0);G.obj('跟著民兵去廟口',[-26,-34]);let gd=1;w.tick.push(()=>{if(!gd||G.world!==w||S.calm9||S.fam||F.st!='ally'||!G.mark)return;const l=sq.m.find(m=>!m.dead),e=RT.a[RT.a.length-1];if(!l||l.tgt||sq.i>=RT.a.length-1||l.pos.distanceTo(p.pos)<4){const k=Math.min(sq.i,RT.a.length-1),q=l?RT.a[k]:e;G.mark.x=q[0];G.mark.z=q[1]}else{G.mark.x=l.pos.x;G.mark.z=l.pos.z}});
   G.say([['持盾的民兵','橋這邊本來不用守。這禮拜開始，從東石跟義竹那邊一直有人過來。'],['持盾的民兵','先是要吃的，後來用搶的。現在連人都抓。'],[Q,'抓人做什麼？'],['持盾的民兵','換東西。女的、會修車的，都有人收。']]);
   G.ev(()=>G.enemies.some(e=>e.group=='l1'&&e.aware)||p.pos.z<-33).then(()=>{G.ui.bark('持盾的民兵','前面！三個！長槍上！');for(const e of G.enemies)if(e.group=='l1'&&!e.aware)e.alert(true)})}
  else G.obj('設法抵達廟口',[-5,-56],'民兵把你們當成暴民');
  G.item('ammo',-27.3,-41.6,{cal:'38',n:6});G.item('heal',-9.4,-35.8);
  await G.ev(()=>p.pos.x>-20.4&&p.pos.x<10.4&&p.pos.z<-52.4&&p.pos.z>-74);
  // 雅涵與念念在廟裡
  S.calm9=1;for(const e of G.enemies)if(!/^mil/.test(e.kind)&&!e.dead&&e.pos.distanceTo(p.pos)<40&&!w.los(p.eye(V()),e.headP(V()))){e.gone=true;e.root.visible=false}
  const y=G.npc('yahan',-5.4,-72.2,0),n=G.npc('niannian',-4.6,-72.6,0);S.fam=[y,n];y.fr=n.fr=1;y.hit=n.hit=()=>({});
  if(F.st=='host'){G.ui.bark('雅涵','不要開槍——！那是我先生！');F.truce();await G.wait(.3)}
  const L={look:V(-5,1.3,-71),fov:50,mood:'emotion',hope:true};G.obj('');G.cine=L;await G.wait(.5);await G.say([['雅涵','……佑任？'],[Y,'…………'],['雅涵','佑任！']],{cine:L});G.cine=L;y.goto(p.pos.x-.36,p.pos.z-1.45,3);n.goto(p.pos.x+.3,p.pos.z-1.3,3);const t0=G.time;await G.ev(()=>(L.look.set(y.pos.x,1.3,y.pos.z),y.mode!='go'||G.time-t0>7));y.lookT=p;n.lookT=p;
  y.pose=t=>{t.uaL=[-.32,.1,.16];t.faL=[-.35,0,0];t.uaR=[-.62,.42,-.05];t.faR=[-1.95,0,0];t.head=[.1,0,0]};n.pose=t=>{t.uaL=[-1.0,-.1,.12];t.faL=[-.7,0,0];t.uaR=[-1.0,.1,-.12];t.faR=[-.7,0,0];t.head=[-.12,0,0]};L.look.set(y.pos.x+.3,1.2,y.pos.z);
  await G.say([['念念','爸爸——'],[Y,'妳們……怎麼會在這裡？我們家在民雄。'],['雅涵','民雄第二天就待不住了。鄰居的貨車說要載大家來坐船。'],['雅涵','到了碼頭，船已經沒有了。是這裡的人把我們留下來的。'],[Y,'我以為……'],['雅涵','我知道。我也是。'],[Y,'不會再分開了。']],{cine:L});
  const z=G.ally;y.pose=n.pose=null;z.mode='idle';z.goto(p.pos.x+1.9,p.pos.z-1.2,2.4);await G.wait(.8);G.cine=L;await n.goto(z.pos.x-.7,z.pos.z-.3,1.5);n.lookT=z;n.pose=t=>{t.uaR=[-1.5,.1,0];t.faR=[-.2,0,0]};z.sit=1;z.noGrip=true;z.lookT=n;L.look=V((z.pos.x+n.pos.x)/2,.95,(z.pos.z+n.pos.z)/2);await G.say([['念念','短頭髮姊姊……給妳吃，不要哭。'],['','一顆壓扁的草莓糖。致晴接過來，想起了小嵐的笑容。',4.5],[Q,'……謝謝妳，念念。']],{cine:L});z.sit=false;z.noGrip=false;z.lookT=null;n.pose=null;n.lookT=null;
  // 中隊長
  const cp=S.cap;if(!cp.gone){cp.pos.set(-7.4,0,p.pos.z-2.6);cp.o.home=[-7.4,-60]}cp.lookT=p;const K={look:V(-7.4,1.4,p.pos.z-2.6),fov:44,mood:'tension'};
  if(bd.m==2)await G.say([[Z9,'所以全鎮追了半天的暴民，是你先生。'],['雅涵','對不起……他是軍人，他不知道……'],[Z9,'我躺在那邊的人，也不知道。'],[Y,'……是我的錯。'],[Z9,'人我不留難。帶著妳們要的東西，走。其他的不用談。']],{cine:K});
  else await G.say([[Z9,'海巡，許志遠。這裡現在歸我管。不是上面派的，是上面沒有人了。'],[Z9,'一個中隊剩十九個人，加上鎮上敢站出來的一百多個。菜刀、魚槍、分局沒帶走的左輪跟盾牌。'],[Y,'練得起來嗎？'],[Z9,'三天教一件事。第一件：站成一排，不准一個人衝出去。']],{cine:K});
  await G.say([[Y,'碼頭那邊，還有船嗎？'],[Z9,'布新橋過去是商港。那邊擠了快一千個人，水只夠喝四天。'],[Z9,'橋我封了。不是本鎮的，一個都不過。沒有例外。'],['雅涵','我們在這裡等了五天，也一樣。'],[Y,'那我們繼續往北。要油，兩台機車的量。']],{cine:K});
  await G.say(bd.m==2?[[Z9,'路邊沒有人要的車，自己去抽。抽到多少算你的。拿了就走。']]:[[Z9,'加油站三天前就乾了。路邊沒有人要的車，你可以去抽。'],[Z9,'抽油管和油桶，西邊巷子的進發機車行有。老闆走了，門沒鎖。'],[Z9,'還有一件事。東邊那群人在集結，天黑前會再來一次，這次人很多。'],[Z9,'你要是願意幫忙，來市場街的路障找我。不願意，我也不怪你。']],{cine:K});cp.lookT=null;S.calm9=0;y.goto(-7.6,-70.4,1.6);n.goto(-6.6,-70.8,1.6)},
 // ---- 找油；可選：守住市場街 ----
 async(G,S)=>{const p=G.player,w=G.world,bd=KP(G),D=G.save.diff;bikes(G,S);const fresh=!S.fam,F=G.mil||new Faction(G);F.watch=0;if(!G.ally)ally(G,-3,-60);ally(G,-3,-60);if(fresh){F.st=bd.m==2?'cold':'ally';CV(G,S);SQ(G,S);mob(G,S,8+D);const y=G.npc('yahan',-7.6,-70.4,0),n=G.npc('niannian',-6.6,-70.8,0);S.fam=[y,n];y.hit=n.hit=()=>({})}
  F.onHost=()=>{bd.m=2;G.ui.hint('民兵已經敵對。油抽夠了就盡快離開')};bd.f=bd.f||0;bd.c=bd.c||{};G.music('iron');
  if(!S.y9){S.y9=1;chat(G,S.fam[0],['雅涵',['念念這幾天都沒有哭。她說爸爸會騎車來。',[Y,'油找到就走。妳們先待在廟裡。'],'小心一點。……這次不要一個人扛。'],['那個短頭髮的女生，是誰？',[Y,'路上一起活下來的。'],'那就是家人。']]);chat(G,S.fam[1],['念念',['爸爸，這裡的伯伯教我綁繩結。','打了就不會鬆掉的那一種。'],['媽媽說，等一下要坐兩台車。我要坐爸爸那台。']])}
  const fam=S.fam,upd=()=>{G.ui.obj(bd.f>=NEED?'回到機車，加油離開':'找還有汽油的車，抽出油料',`汽油 ${bd.f.toFixed(1)}／${NEED} 公升`)};
  // 工具
  if(!bd.t){G.obj('到進發機車行找抽油管和油桶',[-27.2,-40.9,1]);const g=new T.Group(),M=(c,r=.6)=>new T.MeshStandardMaterial({color:c,roughness:r}),a=(q,m,x,y,z,rx=0)=>{const e=new T.Mesh(q,m);e.position.set(x,y,z);e.rotation.x=rx;e.castShadow=true;g.add(e)};a(new T.BoxGeometry(.34,.40,.20),M(0xa8281c),0,.20,0);a(new T.BoxGeometry(.05,.05,.10),M(0x16181a),.10,.43,0);a(new T.TorusGeometry(.20,.016,8,26),M(0xb8c8b0),.05,.05,.28,PI/2);a(new T.TorusGeometry(.17,.016,8,26),M(0xb8c8b0),.07,.08,.28,PI/2);g.position.set(-27.15,0,-41);w.add(g);await G.use(-27.1,.5,-40.9,'拿走抽油管和油桶',{r:2.2,hold:.5,snd:'pick'});g.visible=false;bd.t=1;G.keep();G.ui.toast('取得 抽油管與油桶');G.say([[Y,'管子沒破。兩台車，十公升夠了。'],[Q,'路邊的車一台一台試。']]);G.ui.hint('靠近路邊的車，從車尾附近「檢查油箱」。抽油需要時間，周圍有人時先處理掉')}
  G.mark=null;upd();
  // 每台車
  const busy=()=>G.enemies.some(e=>!e.dead&&!e.gone&&e.aware&&!e.crit&&e.pos.distanceTo(p.pos)<11&&(e.pos.distanceTo(p.pos)<4||w.los(p.eye(V()),e.chest(V()))));
  S.cars=CARS.map((c,i)=>{const s=Math.sin(c.ry),k=Math.cos(c.ry),side=c.x>0==Math.abs(k)>.5?-1:1;let bx=null;for(const q of[side,-side]){const x=c.x+k*q*1.45+s*1.2,z=c.z-s*q*1.45+k*1.2,i9=w.idx(x,z);if(i9>=0&&!w.blk[i9]){bx=[x,z,q];break}}const q=bx?bx[2]:side,px=c.x+k*q*.95+s*1.25,pz=c.z-s*q*.95+k*1.25;const o={c,i,x:bx?bx[0]:px,z:bx?bx[1]:pz,px,pz};
   const done=()=>{bd.c[i]=1;G.keep()},take=l=>{bd.f=Math.min(NEED+4,bd.f+l);G.ui.toast(`抽出 ${l} 公升`);done();upd();if(bd.f>=NEED&&!S.full)S.full=1},ask=(t,f,h=0,sn)=>G.opt(px,.8,pz,t,f,{r:2.1,hold:h,snd:sn}),suck=(l,t)=>{const go=()=>{if(busy()){G.ui.toast('附近還有敵人');ask('抽油',go,t);return}G.audio.play('steam9',{v:.25});take(l)};ask('抽油',go,t)};
   if(bd.c[i])return o;ask('檢查油箱',()=>{o.chk=1;if(c.gd&&!S.gd){ask('檢查油箱',()=>suck(c.l,3.4),0);return}
    if(c.mil){if(F.st=='ally'&&(bd.def||S.saved)){G.say([[Y,'這台呢？'],['市場街的民兵','隊長說你可以用。拿去。']]);suck(c.l,3)}else{G.ui.bark('民兵','那台是防線用的！沒有幫忙的人不要動！');ask('檢查油箱',()=>{if(F.st=='ally'&&(bd.def||S.saved))suck(c.l,3);else G.ui.bark('民兵','說過了，那台不行。')},0)}return}
    if(!c.l){G.ui.bark(Y,c.why);done();return}
    if(c.al){G.ui.bark(Y,'還有油。……糟了，防盜器！');G.ui.flash('防盜器響了');let n=0;const beep=()=>{if(n++>16||G.world!==w)return;G.audio.play('alarm',{p:V(c.x,1,c.z),v:.8});G.wait(.7).then(beep)};beep();for(let j=0;j<3+D;j++)G.wait(1+j*.8).then(()=>!p.dead&&G.spawn(j==2?'deserter':'thug',pick([c.x-6,c.x+5]),c.z+pick([-16,14]),{g:'al',aware:true,r:j==2?8:0}));suck(c.l,3.2);return}
    if(c.cap){G.ui.bark(Y,'油箱蓋鎖死了。用撬的。');ask('撬開油箱蓋',()=>{G.audio.play('clank',{p:V(px,1,pz),v:1});G.noise(p.pos,16);suck(c.l,3.2)},3.2,'metal');return}
    if(c.own){const m=S.ow||(S.ow=folk(G,c.x+1.9,c.z+2.6,-PI/2,{k:'oldman',p:'stand'}));m.lookT=p;G.say([['拄拐杖的老人','少年仔。那是我兒子的車。'],['拄拐杖的老人','他說會回來開。我每天幫他擦。'],[Y,'…………'],['拄拐杖的老人','你要抽，我也擋不住你。']]).then(()=>{G.opt(px,.8,pz,`抽油（${c.l} 公升）`,()=>{take(c.l);m.lookT=null;m.pose=POSE.sit(G,m);G.say([['拄拐杖的老人','……輕一點。蓋子記得鎖好。'],[Q,'佑任。'],[Y,'我知道。不要說了。']]);G.inter=G.inter.filter(q=>q.k9!=='ow')},{r:2.1,hold:3});G.opt(m.pos.x,1.2,m.pos.z,'不抽了，和老人道歉',()=>{done();G.inter=G.inter.filter(q=>!/抽油（/.test(q.label));G.say([[Y,'阿伯，對不起。車子留給他。'],['拄拐杖的老人','……等一下。割草機還有一罐，你拿去。'],['拄拐杖的老人','你媽媽有沒有在等你？那就快點回去。']]).then(()=>{bd.f+=1.5;G.ui.toast('老人給你 1.5 公升');G.keep();upd();m.lookT=null})});G.inter[G.inter.length-1].k9='ow'});return}
    G.ui.bark(Y,pick(['聞得到。還有油。','有，不多。','油表還有一格。']));suck(c.l,2.8)});return o});
  // 逃兵看守的車
  if(!bd.c[7]){for(const[x,z,y]of[[41.8,-96.2,PI],[43,-103.4,0],[40.6,-106.2,.4]])G.spawn('deserter',x,z,{g:'gd',r:10,yaw:y,hold:0}).o.nohunt=1;G.spawn('thug',42.8,-98.4,{g:'gd',w:'bat',yaw:1}).o.act='talk';G.ev(()=>!G.enemies.some(e=>e.group=='gd'&&!e.dead&&!e.gone&&!e.crit)).then(()=>S.gd=1);G.item('ammo',43.2,-106,{cal:'556',n:15});G.item('bang',40.4,-94)}
  // 分駐所留下的裝備；民兵陣亡時盾牌也會掉在地上
  if(p.inv.shield==null)G.item('riot',20.6,-65.2,{y:.02,ry:.4});G.item('ammo',23.6,-65.0,{cal:'38',n:12});if(!p.gun('revolver'))G.item('revolver',22.6,-65.1,{n:6});G.item('heal',61,-17);G.item('heal',-49.6,-112.6,{y:.77});G.item('ammo',14.2,-44,{cal:'556',n:12});G.item('molo',8.8,-56.2);G.item('kspear',7.4,-55.2,{y:.02});
  for(const[a]of[[0]]){snatch(G,S,{at:[33.4,-44],to:[56,-22.6],nm:'修冷氣的男人',line:'他們要會修東西的。我說我只會修冷氣，他們說一樣。……這個給你，我用不到了。',gift:[['ammo',{cal:'556',n:15}],['heal']],k:['thug','deserter']});}
  let sn=0;w.tick.push(()=>{if(!sn&&(p.pos.z<-88||p.pos.x>36)&&G.time>1&&G.world===w&&!G.cine){sn=1;snatch(G,S,{at:[-2.6,-109.8],to:[58,-110.2],nm:'賣鹽的女孩',line:'我哥在橋頭那邊，他一定以為我死了。……謝謝。這是他給我防身的。',gift:[['molo'],['ammo',{cal:'38',n:6}]],k:['thug','thug','gunner']})}});
  // 久久沒有進展才給下一台車的方向
  {let t=0,f0=-1,c0=-1;w.tick.push(dt=>{if(G.world!==w||S.df==1||bd.f>=NEED)return;const n=Object.keys(bd.c).length;if(f0!==bd.f||c0!==n){f0=bd.f;c0=n;t=0;if(G.mark?.h9)G.mark=null}t+=dt;if(t>75&&!G.mark){const o=S.cars.filter(o=>!bd.c[o.i]&&o.c.l>0&&!o.c.mil&&!(o.c.gd&&!S.gd)).sort((a,b)=>Math.hypot(a.x-p.pos.x,a.z-p.pos.z)-Math.hypot(b.x-p.pos.x,b.z-p.pos.z))[0];if(o){G.mark={x:o.px,z:o.pz,y:1,h9:1};G.ui.bark(Q,'那邊好像還有一台沒看過的。')}}})}
  // 中隊長在路障後面等
  if(F.st=='ally'&&!bd.def){const cp=S.cap;cp.drill=null;cp.o.home=[-46.6,-84.2];cp.o.yaw=PI/2;cp.pos.set(-46.6,0,-84.2);const ask=()=>G.opt(-46.6,1.3,-84.2,'和中隊長說：我留下來守',()=>{if(F.st!='ally')return;if(S.df)return;defend(G,S,F,{Y,Q,upd,fam}).catch(()=>{})},{r:2.4});ask();G.ui.toast('可選：到市場街路障幫忙防守')}
  await G.ev(()=>bd.f>=NEED&&S.df!==1);G.ui.toast('油夠了');G.say([[Y,'夠了。兩台都加得滿。'],[Q,'我去叫雅涵姊。路口會合。']]);
  // 家人先到路口
  fam.forEach(n=>hush(G,n));G.ev(()=>Math.hypot(fam[0].pos.x-p.pos.x,fam[0].pos.z-p.pos.z)>16&&!G.seen(fam[0].pos.x,fam[0].pos.z)&&!G.seen(-2,12)).then(()=>{fam[0].pos.set(-1.6,0,12.4);fam[1].pos.set(-.8,0,12.8);for(const n of fam){n.mode='idle';n.lookT=p}});
  const tip=F.st=='ally'&&!bd.def?'想幫忙守鎮，先去市場街找中隊長；加完油就會離開':'';G.obj('回到機車，加油離開',[-3.4,11,1],tip);const go=()=>new Promise(r=>G.inter.push({p:V(-3.8,.9,11),r:2.5,label:'把油加進機車，離開布袋',hold:2.4,fn:r,snd:'steam9'}));await go();while(S.df===1){G.ui.toast('防守還沒有結束');await go()}
  G.obj('');fam[0].pos.set(-1.6,0,12.4);fam[1].pos.set(-.8,0,12.8);for(const n of fam){n.mode='idle';n.lookT=p}S.calm9=1;
  if(F.st=='ally')await G.say([['持盾的民兵','（無線電）南邊路口，四個人要出去。放行。'],...(bd.def?[['市場街的民兵','（無線電）是早上那個。……路上小心，學長。']]:[]),[Y,'我載雅涵跟念念。妳騎另一台。'],[Q,'我只騎過五十西西的。'],[Y,'一樣。油門，煞車，不要停。']],{cine:{look:V(-2.2,1.2,12),fov:50,mood:'emotion'}});
  else await G.say([['雅涵','他們不送我們了。'],[Y,'應該的。'],[Y,'走吧。妳抱緊念念。']],{cine:{look:V(-1.4,1.2,12.4),fov:48,mood:'emotion'}});
  await G.say([['雅涵','你答應過念念，不會再分開了。'],[Y,'嗯。答應了。']],{cine:{look:V(-1.5,1.25,12.4),fov:42,mood:'emotion'}});await G.fade(1,1.3);for(const m of S.bm||[])G.scene.remove(m)}]}
// ---- 可選：大規模暴民攻擊市場街 ----
async function defend(G,S,F,{Y,Q,upd,fam}){const p=G.player,w=G.world,bd=G.save.bd,D=G.save.diff,cp=S.cap;S.df=1;S.calm9=1;
 await G.say([[Z9,'想清楚了？這跟你們沒有關係。'],[Y,'有人收留我老婆和女兒五天。有關係。'],[Z9,'……好。長槍站前面，魚槍在沙包後面，左輪等我口令。'],[Z9,'你站右邊。盾牌要用就自己拿。']],{cine:{look:V(cp.pos.x,1.4,cp.pos.z),fov:44,mood:'tension'}});
 // 兩支巡邏隊與練槍的人趕來排成一線
 const line=[[-42.4,-85.0],[-42.4,-84.0],[-42.4,-82.9],[-42.4,-81.8],[-44.6,-84.9],[-44.6,-81.4],[-45.6,-85.6],[-45.4,-80.8]],pool=F.live.filter(m=>m!==cp&&m!==S.ins&&m.pos.x>-52);pool.sort((a,b)=>(a.gunner?1:0)-(b.gunner?1:0));for(let i=0;i<line.length;i++){let m=pool[i];const q=line[i];if(!m)m=F.add({x:-50,z:-83+i*.3,yaw:PI/2,...SP[i%4]});m.drill=null;m.sq=null;m.o.home=q;m.o.leash=4.5;m.o.yaw=PI/2;if(!G.seen(m.pos.x,m.pos.z)&&!G.seen(q[0],q[1]))m.pos.set(q[0],0,q[1])}
 pool.slice(line.length).forEach((m,i)=>{if(!m.sq&&m.pos.z>-72)return;const q=[-48.6-(i%3)*1.1,-86+(i/3|0)*1.6];m.sq=null;m.drill=null;m.o.home=q;m.o.yaw=PI/2;m.o.leash=6;if(!G.seen(m.pos.x,m.pos.z)&&!G.seen(q[0],q[1]))m.pos.set(q[0],0,q[1])});
 if(!p.inv.shield)G.item('riot',-47.6,-82,{y:.02,ry:1.2});G.item('ammo',S.am[0],S.am[1],{y:.92,cal:'556',n:30});G.item('ammo',-45.7,-82.9,{y:.92,cal:'38',n:12});G.item('heal',-45.1,-82.4,{y:.92});G.item('heal',-47.8,-85.6);G.item('molo',-46.2,-86);G.item('molo',-46.6,-86.2);
 G.obj('守住市場街的路障',[-43,-83],'不要讓他們越過沙包');G.ui.bark(Z9,'全部站好！沒有我的命令，不准一個人衝出去！');await G.wait(4);G.music('fury');G.audio.play('siren',{l:3});G.ui.bark('民兵無線電','東邊！市場街東邊！……好多人，整條街都是！');
 const W=[[[['thug',10],['gunner',1],['deserter',2]],'第一波'],[[['thug',10],['brute',1],['deserter',4]],'第二波'],[[['thug',13],['brute',2],['gunner',2],['deserter',3]],'最後一波']];
 for(let k=0;k<3;k++){if(p.dead||F.st=='host')break;G.ui.flash(W[k][1]);const Ls=[];let n=0;for(const[kd,c]of W[k][0])for(let i=0;i<c+(kd=='thug'?D:0);i++,n++){const lane=n%5,at=lane<3?[-9+n*.9,-84+((n%4)-1.5)*1.3]:lane==3?[-22.8,-100-n*.7]:[-2.4-(n%2)*.8,-97-n*.5];Ls.push([kd,at])}
  for(const[kd,at]of Ls){await G.wait(rand(.10,.30));if(p.dead)return;const e=G.spawn(kd,at[0],at[1],{g:'df',aware:true,r:/des|gun/.test(kd)?8:0,vis:at[1]<-95||at[1]>-70?0:1});e.o.hunt=1}
  if(k==0)G.ui.bark(Z9,'穩住！等他們靠近！……刺！退！');if(k==1)G.ui.bark(Z9,'有槍！蹲到沙包後面！盾牌往前！');if(k==2){G.ui.bark('民兵','他們有大鐵鎚！後面還有！');G.wait(5).then(()=>G.ui.bark(Q,'這是最後一批！撐過去！'))}
  const left=()=>G.enemies.filter(e=>e.group=='df'&&!e.dead&&!e.gone&&!e.crit&&e.st!='flee').length;let t=0;await G.ev(dt=>p.dead||F.st=='host'||left()<=3||(t+=dt)>(k<2?90:110));if(p.dead)return;
  if(k<2){G.ui.bark(Z9,k?'補位！後面的往前站！還會再來！':'不要追！回到線上！');await G.wait(5);for(let i=0,c=0;i<line.length;i++){const q=line[i];if(!F.live.some(m=>m.o.home===q)&&c++<3){const m=F.add({x:-51,z:-84+c*.8,yaw:PI/2,...SP[(i+k)%4]});m.o.home=q;m.o.leash=4.5;m.o.yaw=PI/2}}}}
 if(F.st=='host'){S.df=2;return}
 for(const e of G.enemies)if(e.group=='df'&&!e.dead&&!e.gone&&e.set){e.alert(true);e.set('flee');e.pa2=null}for(const m of F.live)m.o.leash=0;G.music('iron');G.ui.flash('守住了');G.audio.cue('clear');await G.wait(2.6);
 cp.o.home=[clamp(p.pos.x-1.6,-47,-45),-83.4];const t1=G.time;await G.ev(()=>cp.pos.distanceTo(p.pos)<5||G.time-t1>6);if(cp.pos.distanceTo(p.pos)>6)cp.pos.set(p.pos.x-1.8,0,p.pos.z+.6);cp.lookT=p;const K={look:V(cp.pos.x,1.4,cp.pos.z),fov:42,mood:'emotion'};
 await G.say([[Z9,'……他們退了。'],[Z9,'第一次有人站在這條線上，不是因為家在後面。'],[Y,'我家就在後面。'],[Z9,'……也對。'],[Q,'那，橋呢？我們可以過去嗎？']],{cine:K});
 await G.say([[Z9,'不行。'],[Q,'我們剛剛才……'],[Z9,'我今天放四個人，明天橋頭就會站四百個。那邊的水只夠四天。'],[Z9,'人情是人情，橋是橋。這一條我不能破。'],[Y,'……換作是我，也不會放。']],{cine:K});
 const g=shieldMesh('bps');g.position.set(cp.pos.x+.55,.52,cp.pos.z+.2);g.rotation.y=1.2;w.add(g);await G.say([[Z9,'這個你帶走。特勤用的，步槍也打不穿。很重，走不快。'],[Z9,'我這裡的人扛著它跑不動。你用得到。'],[Y,'你們也需要。'],[Z9,'我們有牆。你沒有。']],{cine:{look:V(cp.pos.x+.4,1.0,cp.pos.z+.2),fov:42,mood:'emotion'}});w.group.remove(g);if(p.inv.shield&&p.inv.shield!='bps')G.item('riot',p.pos.x+.9,p.pos.z+.6);p.inv.shield='bps';G.ui.toast('取得 重型防彈盾');G.ui.hint('按 {shield} 舉盾。擋得住步槍彈，但舉著時走得慢、不能跑');cp.lookT=null;bd.def=1;S.df=2;S.calm9=0;G.keep();G.mark=null;if(bd.f>=NEED)G.obj('回到機車，加油離開',[-3.4,11,1]);else upd()}
