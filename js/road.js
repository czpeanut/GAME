// 第一章後段：台17線騎車趕路。整條省道沿 -z 方向，中心線微彎；兩側是沿海省道常見的魚塭、透天厝、檳榔攤、加油站、鐵皮廠房與橋
import * as T from 'three';
import {Bike,scooterMesh} from './ride.js';
import {own} from './sr.js';
import {gunAim} from './motion.js';
import {factory,juma} from './ch1.js';
import {heap} from './bridge.js';
import {rand,clamp,lerp,damp,angDiff,pick} from './util.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),PI=Math.PI,END=1590;
export const cx=z=>{const s=-z,e=clamp(s/90)*clamp((1640-s)/90);return e*(8.5*Math.sin(s*.0052)+3.6*Math.sin(s*.0137+1))};
const slope=z=>(cx(z-1)-cx(z+1))/2,head=z=>Math.atan2(-slope(z),1);   // 沿路前進時的偏航角
// 沿中心線的帶狀面：a、b 為左右偏移
function ribbon(w,a,b,y,mat,c,s0,s1,st=5,uv=1){const P=[],N=[],U=[],I=[],n=Math.max(1,Math.ceil((s1-s0)/st));for(let i=0;i<=n;i++){const s=lerp(s0,s1,i/n),z=-s,x=cx(z);P.push(x+a,y,z,x+b,y,z);N.push(0,1,0,0,1,0);U.push(a*uv,s*uv,b*uv,s*uv);if(i<n){const k=i*2;I.push(k,k+1,k+2,k+1,k+3,k+2)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);w.geo(g,mat,{c})}
const GREEN='#0d5a3a';
// 門架式綠底指示牌
function gantry(w,s,rows){const z=-s,x=cx(z);for(const e of[-1,1])w.cyl(x+e*10.2,0,z,.17,6.6,'tank',{c:[.70,.72,.72]});for(const y of[5.5,6.4])w.bar([x-10.2,y,z],[x+10.2,y,z],.09,'tank',{c:[.70,.72,.72]});for(let i=0;i<9;i++)w.bar([x-10+i*2.3,5.5,z],[x-8.9+i*2.3,6.4,z],.035,'tank',{c:[.66,.68,.68]});
 w.box(x+4.2,4.75,z+.12,7.2,2.5,.08,'metal',{c:[.5,.52,.52],solid:false});w.sign(x+4.2,6.0,z+.18,7.0,2.34,0,(g,W,H)=>{g.fillStyle=GREEN;g.fillRect(0,0,W,H);g.strokeStyle='#eef2ea';g.lineWidth=H*.03;g.strokeRect(H*.05,H*.05,W-H*.1,H-H*.1);g.fillStyle='#f4f6ee';g.font=`700 ${H*.24}px "ST Sans","Noto Sans TC",sans-serif`;g.textBaseline='middle';rows.forEach(([n,k],i)=>{const y=H*(.24+i*.27);g.textAlign='left';g.fillText(n,W*.27,y);g.textAlign='right';g.fillText(k,W*.94,y)});
  // 省道盾形編號
  g.save();g.translate(W*.13,H*.5);g.fillStyle='#174a9c';g.beginPath();g.moveTo(-H*.2,-H*.2);g.lineTo(H*.2,-H*.2);g.lineTo(H*.2,H*.06);g.quadraticCurveTo(H*.14,H*.2,0,H*.27);g.quadraticCurveTo(-H*.14,H*.2,-H*.2,H*.06);g.closePath();g.fill();g.strokeStyle='#fff';g.lineWidth=H*.02;g.stroke();g.fillStyle='#fff';g.textAlign='center';g.font=`900 ${H*.21}px sans-serif`;g.fillText('17',0,0);g.restore()},{glow:.16,px:90})}
// 大型 T 霸看板
function tbar(w,s,off,t1,t2,bg,fg){const z=-s,x=cx(z)+off;w.cyl(x,0,z,.42,9,'tank',{c:[.46,.48,.48]});for(const e of[-1,1])w.bar([x,8.2,z],[x+e*4.2,9.6,z],.12,'tank',{c:[.44,.46,.46]});w.box(x,9.2,z,11,5,.4,'metal',{c:[.42,.44,.44],solid:false});for(const f of[1])w.sign(x,11.7,z+f*.23,10.7,4.8,0,(g,W,H)=>{g.fillStyle=bg;g.fillRect(0,0,W,H);for(let i=0;i<90;i++){g.fillStyle=`rgba(40,28,18,${Math.random()*.22})`;g.fillRect(Math.random()*W,Math.random()*H,Math.random()*W*.09,Math.random()*H*.25)}g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.font=`900 ${H*.34}px "ST Serif","Noto Serif TC",serif`;g.fillText(t1,W/2,H*.38);g.font=`700 ${H*.15}px "ST Sans","Noto Sans TC",sans-serif`;g.fillText(t2,W/2,H*.75)},{px:64})}
export function makeRide({water,NIGHT,kit,gun,props,Y,Q,corpse}){
 const RD=z=>head(z);
 return{name:'第一章後段　台17線',side:1,at:0,next:8,bounds:[-31,-1650,31,18],
 env:{...NIGHT,sk:'over',lit:.35,wet:.22,fog:['#12171b',.0105],moon:['#b4c8de',1.9,[.45,.8,.35]],weather:{k:'ash',o:.35,c:0x8d857a},snd:{wind:.6,night:.6,space:1.7},
  far:{seed:19,vis:360,lit:.03,ruin:.12,sea:(dx,dz,X,Z)=>X<-150,town:{R:900,R2:240,step:21,den:.34,apt:.02,shed:.14,tree:.40,palm:.5,ad:50,fl:r=>2+(r()*3|0)},make(o){const{B}=o;for(let i=0;i<5;i++)B.line([o.cx+70+i*8,o.cz+760-i*330],[o.cx+120,o.cz+470-i*330],4,42);for(let i=0;i<4;i++)B.stack(o.cx+170+i*26,-1650-i*30,96,{smoke:.4});for(const[x,z]of[[120,-420],[-90,-760],[140,-1080],[90,-1500]])o.smoke(x,z,34,120,.7);B.hill(.15,1.7,900,120,[.10,.13,.14],3);B.flare(150,-1700,70)}}},
 kit:kit(['bat'],[gun('t65',{cur:12},3)],{ammo:{'556':30},heal:2,lamp:true,cur:'t65'}),cp:[[1.8,2,0,0]],restore:[],
 build(w,G){const P=props(w),S={},LO=!!G.q.low,at=(s,o)=>[cx(-s)+o,-s],lamps=[];
  w.plat(-31,-1650,31,18,0,'grass');for(const e of[-1,1])w.box(e*81,-.1,-816,100,.1,1680,'grass',{solid:false,c:[.80,.88,.72]});
  for(const e of[-1,1]){ribbon(w,e>0?9.2:-10.7,e>0?10.7:-9.2,.012,'dirt',[.62,.60,.52],-18,1650,6,.3);for(const[a,b]of e>0?[[-18,114],[370,522],[1073,1192]]:[[-18,114],[382,507],[1060,1182]])ribbon(w,e>0?9.2:-13.4,e>0?13.4:-9.2,.02,'concrete',[.62,.62,.60],a,b,6,.3)}
  own(w,8229,r=>{const T0=s=>s<114||s>370&&s<522||s>915&&s<1035||s>1060&&s<1192;for(let s=112;s<1640;s+=LO?4.4:1.7)for(const e of[-1,1]){if(T0(s)||r()<.22)continue;w.prop(r()<.62?'weeds':r()<.6?'grass':'shrub',cx(-s)+e*(10.1+r()*r()*5),0,-s+r(),r()*6,.6+r()*.8)}});
  for(let s=-18;s<1650;s+=12){const x=cx(-s-6);w.plats.push({x0:x-9.4,x1:x+9.4,z0:-s-12,z1:-s,y:.002,surf:'hard'})}
  // ---- 路面：四線道＋機慢車道、雙黃線、快慢車道線、路緣與側溝 ----
  ribbon(w,-8.6,8.6,.03,'asphalt',[.92,.94,.96],-18,1650,5,.25);const YL=[.74,.50,.08],WH=[.76,.75,.70];
  for(const d of[-.2,.08])ribbon(w,d,d+.12,.042,'paint',YL,-18,1650);for(const e of[-1,1]){ribbon(w,e*5.7-.05,e*5.7+.05,.042,'paint',WH,-18,1650);ribbon(w,e*8.1-.06,e*8.1+.06,.042,'paint',WH,-18,1650);ribbon(w,e>0?8.6:-9.25,e>0?9.25:-8.6,.05,'concrete',[.80,.78,.74],-18,1650,6,.4);for(let s=-14;s<1650;s+=9)ribbon(w,e*2.95-.05,e*2.95+.05,.042,'paint',WH,s,s+3.8,4)}
  own(w,8117,r=>{for(let s=10;s<1640;s+=26+r()*30){const o=(r()-.5)*13,a=1.4+r()*2.6;w.box(cx(-s)+o,.030,-s,1.2+r()*2.2,.008,a,'asphalt',{solid:false,c:[.55,.56,.58]})}
   for(const[t,s]of[['慢',44],['台17線',70],['慢',470],['台17線',900],['慢',1010],['台17線',1290]])for(const o of[4.3,1.4])w.text(cx(-s)+o,.05,-s,1.5,t.length>1?3.4:2.4,0,t,{flat:1,fg:'rgba(226,222,210,.82)'})});
  // ---- 沿線電桿、電纜、路燈、里程牌 ----
  {let pz=null;for(let s=-6;s<1640;s+=36){const[x,z]=at(s,-10.4),br=s>915&&s<1035;if(!br)P.pole(x,z,9);const q=[x,z];if(pz)for(const[h,o]of[[8.7,-.9],[8.7,.9],[7.8,-.8],[7.8,.8],[5.4,0],[5.1,.12]])P.cable([pz[0]+o,h,pz[1]],[q[0]+o,h,q[1]],.6+h*.03,h<6?.024:.012,LO?4:6);pz=q}
   for(let s=14;s<1640;s+=44){const[x,z]=at(s,10.3);P.slamp(x,z,-1);if((s/44|0)%3==0)w.lamp(x-1.9,7.5,z,0xffc890,34,20,{br:0})}
   for(let k=0;k<8;k++){const s=60+k*200,[x,z]=at(s,9.9);w.cyl(x,0,z,.03,1.1,'tank',{solid:false,c:[.8,.8,.8]});w.text(x,1.25,z+.03,.36,.5,0,`${251-k}`,{bg:'#0d5a3a',fg:'#fff'})}}
  for(const[s,L]of[[130,60],[250,40],[470,46],[700,50],[1210,70],[1420,50]])for(const e of[-1,1]){for(let k=0;k<L;k+=4){const a=at(s+k,e*9.6),b=at(s+k+4,e*9.6);w.box(a[0],0,a[1],.12,.72,.12,'metal',{solid:false,c:[.6,.62,.62]});w.bar([a[0],.58,a[1]],[b[0],.58,b[1]],.075,'metal',{c:[.72,.74,.74]})}const m=at(s+L/2,e*9.6);w.col(m[0],0,m[1],.7,.8,L,{see:true,surf:'metal'})}
  gantry(w,58,[['東港','8'],['林園','21'],['高雄','38']]);gantry(w,655,[['東港','6'],['新園','12'],['林園','19']]);gantry(w,1195,[['新園','8'],['林園','15'],['高雄','32']]);gantry(w,1520,[['雙園大橋','1'],['林園','4'],['高雄','21']]);
  // ---- 兩側聚落 ----
  const row=(s0,s1,e,o={})=>{let s=s0;let i=0;while(s<s1){const D=9+((i*7+(s0|0))%5)*1.7,W=9+((i*5)%3)*2;if(s+D>s1+4)break;const m=-(s+D/2),x=cx(m)+e*(12.6+(o.set||0));if(!(o.skip&&o.skip(i)))P.house(e>0?x:x-W,-(s+D),e>0?x+W:x,-s,2+((i*3)%2),e>0?'w':'e',{});s+=D+(((i*11)%4)==0?5:.15);i++}};
  row(-10,112,1);row(-10,112,-1,{skip:i=>i==3});row(372,520,1);row(384,505,-1);row(1062,1180,-1);row(1075,1190,1,{skip:i=>i==5});
  // 魚塭
  const pond=(s0,s1,e,o0=13,o1=29)=>{const m=-(s0+s1)/2,X0=cx(m)+(e>0?o0:-o1),X1=cx(m)+(e>0?o1:-o0),z0=-s1,z1=-s0,c=[.60,.58,.53];for(const[a,b,d,f]of[[X0,z0,X1,z0+.5],[X0,z1-.5,X1,z1],[X0,z0,X0+.5,z1],[X1-.5,z0,X1,z1]])w.box((a+d)/2,0,(b+f)/2,d-a,.72,f-b,'concrete',{c,solid:false});water(w,X0+.4,z0+.4,X1-.4,z1-.4,.42,0x101c1c);w.col((X0+X1)/2,0,(z0+z1)/2,X1-X0,.75,z1-z0,{see:true});
   const X=(X0+X1)/2;for(let k=0;k<Math.max(1,(s1-s0)/22|0);k++){const Z=z1-11-k*22,B=(x,y,z,A,H,C,m,c)=>w.box(x,y,z,A,H,C,m,{solid:false,c});for(const q of[-.55,.55])B(X,.40,Z+q,1.9,.16,.3,'plaster',[.24,.42,.62]);B(X,.62,Z,.4,.34,.34,'paint',[.62,.20,.14]);for(const q of[-1,1])for(let a=0;a<8;a++){const t=a*PI/4;w.box(X+Math.cos(t)*.30,.70+Math.sin(t)*.30,Z+q,.26,.05,.20,'plaster',{solid:false,rz:t,c:[.86,.86,.82]})}}};
  for(const[a,b,e]of[[122,160,-1],[164,204,-1],[208,246,-1],[126,170,1],[196,240,1],[1330,1368,-1],[1372,1410,-1],[1340,1384,1],[1388,1430,1]])pond(a,b,e);
  {const[x,z]=at(182,18);w.box(x,0,z,6,2.6,5,'iron',{c:[.40,.48,.44]});w.box(x,2.6,z,6.8,.1,5.8,'iron',{c:[.50,.34,.26],solid:false});w.text(x-3.05,1.7,z,2.6,.6,-PI/2,'虱目魚 批發',{bg:'#d8d2c0',fg:'#1d4f9a'})}
  // 檳榔攤、鐵皮屋、果攤
  for(const[s,e]of[[268,1],[330,-1],[860,-1],[1122,1],[1300,-1]]){const[x,z]=at(s,e*12.4);P.betel(x,z,e>0?-PI/2:PI/2);w.lamp(x-e*1.4,2.3,z,0x9fffc0,9,8,{f:1,br:0})}
  {const[x,z]=at(296,-19);w.box(x,0,z,12,4.6,20,'iron',{c:[.44,.52,.56]});w.box(x,4.6,z,12.8,.14,20.8,'iron',{c:[.30,.42,.50],solid:false});w.text(x+6.05,3.5,z,9,1.3,PI/2,'永發汽車修配廠',{bg:'#d9b43a',fg:'#8a1a14'});for(let i=0;i<3;i++)P.junk(['tyres','drum','crates'][i],x+6.9,z-6+i*3,PI/2,i*5+1)}
  {const[x,z]=at(306,20);w.box(x,0,z,13,4,24,'iron',{c:[.56,.58,.54]});w.box(x,4,z,13.8,.14,24.8,'iron',{c:[.50,.28,.22],solid:false});w.text(x-6.55,3.0,z,8,1.2,-PI/2,'大同水產冷凍',{bg:'#e6e2d4',fg:'#174a9c'});for(const q of[-6,0,6])w.box(x-6.53,0,z+q,.06,2.7,3.4,'metal',{c:[.5,.54,.56],solid:false})}
  for(const[s,o]of[[352,-14],[356,14.5],[1312,14],[610,-13.5]]){const[x,z]=at(s,o);w.box(x,.0,z,3.6,.8,1.6,'wood',{c:[.8,.7,.55]});w.box(x,2.3,z,4.4,.06,3,'fabric',{c:[.62,.14,.10],solid:false});for(const a of[-2,2])for(const b of[-1.3,1.3])w.bar([x+a,0,z+b],[x+a,2.3,z+b],.03,'metal',{c:[.6,.6,.6]})}
  tbar(w,236,-15,'海景建案 即將完工','訂金十萬 圓您安家夢','#1e3d6b','#f4e8c8');tbar(w,548,16,'枋寮蓮霧節','十二月 漁港廣場','#8a1f2a','#fbeecb');tbar(w,1050,-16,'安心接送 長照專車','偏鄉免費預約','#2a6a58','#f2f0df');tbar(w,1450,16,'全民防衛 人人有責','民防志工招募中','#4a4a2a','#f0e4b4');
  // 廟前牌樓：橫跨路面
  {const s=596,z=-s,x=cx(z),RE=[.62,.12,.09],GO=[.80,.60,.20];for(const e of[-1,1]){w.box(x+e*9.9,0,z,1.2,7.2,1.2,'plaster',{c:RE});w.box(x+e*9.9,0,z,1.6,.8,1.6,'concrete',{c:[.7,.68,.62]});}w.box(x,6.2,z,21,1.7,.8,'plaster',{c:RE,solid:false});w.text(x,7.05,z+.42,11,1.35,0,'保安宮 國泰民安',{bg:'#5a120c',fg:'#e8c25a'});for(const[W,y]of[[23.4,7.9],[13,9.4]]){w.box(x,y,z,W,.22,2.6,'tile',{c:GO,solid:false});w.box(x,y+.22,z,W-1.2,.55,1.3,'tile',{c:[.70,.36,.14],solid:false})}w.box(x,8.6,z,11,.9,.7,'plaster',{c:RE,solid:false});const q=at(604,17);P.shrine(q[0],q[1],-PI/2,'保安宮')}
  factory(w,P,cx(-560)+13,-585,cx(-560)+30,-545,'協泰飼料',21);
  // 農田、椰子樹
  for(let s=606;s<760;s+=9){for(const e of[-1,1]){const[x,z]=at(s+(e>0?4:0),e*(12+((s*7)%5)*.4));P.tree(x,z,6+((s*3)%7)*.4)}}
  own(w,8221,r=>{for(let s=625;s<765;s+=2.4)for(const e of[-1,1]){if(r()<(LO?.7:.25))continue;w.prop(r()<.6?'grass':'weeds',cx(-s)+e*(15+r()*14),0,-s,r()*6,.8+r()*.8)}for(const[a,b]of[[112,126],[246,262],[505,545],[760,790],[1035,1062],[1180,1330],[1430,1590]])for(let s=a;s<b;s+=5.5)for(const e of[-1,1])if(r()<.7)P.tree(cx(-s)+e*(13+r()*14),-s,4.5+r()*3.5)});
  // 加油站
  {const s=820,z=-s,x=cx(z)+18;w.box(x,5.0,z,13,.8,20,'metal',{c:[.86,.86,.84],solid:false});w.box(x,5.05,z,13.1,.3,20.1,'paint',{c:[.80,.16,.10],solid:false});for(const a of[-4,4])for(const b of[-6,6])w.box(x+a,0,z+b,.5,5,.5,'metal',{c:[.82,.82,.8]});for(const a of[-2.6,2.6])for(const b of[-5,1.5]){w.box(x+a,0,z+b,1.1,.18,3.4,'concrete',{c:[.8,.8,.76],solid:false});w.box(x+a,.18,z+b,.6,1.7,1.0,'metal',{c:[.80,.80,.78]});w.box(x+a,1.2,z+b,.63,.4,.8,'glassd',{c:[.05,.08,.09],solid:false})}
   w.box(x+9,0,z,6,3.4,12,'mosaic',{c:[.82,.80,.74]});w.text(x-6.6,5.4,z,9,.7,-PI/2,'台灣石油 枋寮站',{bg:'#f1efe6',fg:'#b3241c'});for(const b of[-6,0,6])w.lamp(x,4.8,z+b,0xe6f0ff,18,13,{tube:'z',f:b==0?1:0});w.cyl(cx(z)+11,0,z+13,.14,7,'tank',{c:[.8,.8,.8]});w.box(cx(z)+11,5.2,z+13,2.2,2.6,.3,'metal',{c:[.86,.86,.84],solid:false});w.text(cx(z)+11,6.5,z+13.17,2.0,2.4,0,'加油',{bg:'#b3241c',fg:'#fff',glow:.5});P.car(x-2,z+6,.2,'#d8d8d4',{type:'sedan'});P.barrel(x+4.8,z-8.4);S.gas=[x,z]}
  {const[x,z]=at(782,-17);w.box(x,0,z,12,9.6,18,'mosaic',{c:[.62,.44,.52]});w.text(x+6.06,7.6,z,9,1.8,PI/2,'金沙汽車旅館',{bg:'#5a1838',fg:'#ffd9a0',glow:.35});for(const q of[-6,-2,2,6])w.box(x+6.04,0,z+q,.06,2.4,3,'metal',{c:[.3,.3,.33],solid:false})}
  // 橋：林邊溪
  {const a=930,b=1020,m=-(a+b)/2;for(const e of[-1,1]){water(w,e>0?cx(m)+10.4:-140,-b,e>0?140:cx(m)-10.4,-a,.16,0x0b1316);for(let s=a;s<b;s+=3){const p=at(s,e*9.8);w.box(p[0],0,p[1],.24,1.1,.24,'concrete',{c:[.78,.76,.70],solid:false});for(const y of[.45,.82]){const q=at(s+3,e*9.8);w.bar([p[0],y,p[1]],[q[0],y,q[1]],.05,'metal',{c:[.60,.66,.62]})}}w.col(cx(m)+e*10.1,0,m,.9,1.2,b-a,{see:true})}w.text(cx(-a)+9.6,1.6,-a+1,.9,2.2,0,'林邊溪橋',{bg:'#cfcabb',fg:'#2a2a26'})}
  // 貨櫃場、報廢車場
  for(const[s,o,a,c,y]of[[1212,19,1.5,'#8c3b2a',0],[1226,19,1.56,'#39596b',0],[1226,19,1.52,'#6e7a54',2.6],[1242,20,1.6,'#a3632a',0],[1216,-19,.1,'#4a6b52',0],[1230,-18,1.5,'#7b7f82',0]]){const[x,z]=at(s,o);P.container(x,z,a,c,y)}
  for(const[s,o,a,c,t]of[[1254,-15,.3,'#7a4a30','sedan'],[1259,-19,1.2,'#59636b','van'],[1264,-14.5,2.2,'#2b333d','sedan']]){const[x,z]=at(s,o);P.car(x,z,a,c,{type:t,burn:1})}
  // ---- 路上的障礙 ----
  const car=(s,o,a,c,t={})=>{const[x,z]=at(s,o);P.car(x,z,head(z)+a,c,t)};
  car(96,-4.6,.05,'#7d8287');car(148,6.9,PI+.1,'#d8d8d4',{type:'van'});car(190,-1.6,.6,'#3c4a58');car(338,4.4,.35,'#7a3a2e',{burn:1});car(431,-4.2,-.2,'#b9b6a8',{type:'pickup'});car(444,2.6,1.35,'#23272c');car(462,-.8,.15,'#d8d8d4',{type:'van'});car(480,5.8,.05,'#7d8287');car(705,3.6,.5,'#59623f',{type:'pickup',burn:1});car(742,-5.4,-.1,'#2b333d');car(880,4.8,1.1,'#7d8287');car(1040,-4.6,.3,'#b9b6a8');car(1168,1.4,.9,'#7a3a2e',{burn:1});car(1276,-5.6,.05,'#3c4a58',{type:'van'});car(1352,4.6,.2,'#59623f',{type:'pickup',burn:1});
  for(const[s,o]of[[338,4.4],[705,3.6],[1168,1.4],[1352,4.6]]){const[x,z]=at(s,o);w.fire(x,.7,z,1)}
  // 攔車一：路邊拖來的雜物，只留左邊一個車道
  const br=(s,L)=>{for(const[k,o,q,d]of L){const[x,z]=at(s+(d||0),o);k=='barrel'?P.barrel(x,z,'#7a3a2a'):k=='tire'?P.junk('tyres',x,z,0,q|0):k=='juma'?juma(w,x,z,q,0):k=='jersey'?P.jersey(x,z,0):P.junk(k,x,z,q||0,3)}};
  br(262,[['board',1.2,.2],['crates',2.6,0],['tire',4,1],['boxes',5.4,.4],['drum',6.9,0],['cart',8,.6],['chairs',3.4,.2,1.4],['tire',6.2,2,1.2]]);
  // 攔車二：燒輪胎的路障，路面幾乎全堵，只剩右側檳榔攤前的路肩
  br(1112,[['juma',-6.2,4.6],['drum',-3.2,0],['crates',-2,0],['tire',-.8,1],['fridge',.6,.2],['boxes',1.9,.3],['tire',3.1,2],['cart',-4.6,.4,1.6],['drum',2.4,0,1.5]]);for(const o of[-1.6,2.4]){const[x,z]=at(1114,o);w.fire(x,.35,z,.9)}
  // 共軍臨檢哨
  br(1398,[['juma',5.2,7],['jersey',.6,0],['juma',-7.4,3.4],['jersey',-4.9,0,3]]);{const[x,z]=at(1404,-12);P.car(x,z,1.2,'#4d5640',{type:'pickup'});w.lamp(x+2,2.6,z+2,0xe8f1ff,40,20,{br:0})}P.sandbags(at(1401,2.0)[0],-1401,at(1401,5.8)[0],-1401);
  // 終點：雙園大橋橋頭被雜物堆死，只剩右側一個人能過的縫
  {const s0=1598,X=cx(-s0),rx=[.70,.69,.65];heap(w,P,-s0,1,-9,7.2,X);for(const e of[-1,1]){w.box(X+e*9.2,0,-1624,.34,1.12,50,'concrete',{c:rx});for(const y of[1.24,1.40])w.box(X+e*9.2,y,-1624,.07,.07,50,'metal',{solid:false,c:[.62,.66,.66]});w.box(X+e*9.6,0,-1598.4,1.1,3.0,1.1,'concrete',{c:[.74,.72,.66]});w.text(X+e*9.6,1.6,-1597.8,.8,2.3,0,'雙園大橋',{bg:'#cfcabb',fg:'#2a2a26'})}w.lamp(X+6.4,6.6,-1594,0xffc890,30,18,{br:0,f:1});
   own(w,8301,r=>{const cs=['#7d8287','#d8d8d4','#2b333d','#7a3a2e','#3c4a58','#b9b6a8','#23272c'];for(const[s1,o]of[[1586,-6.6],[1580,-2.6],[1587.5,-1.2],[1574,-6.4],[1606,-6.4],[1610,-1.8],[1613,3.4],[1620,-5.8],[1624,1.2]])car(s1,o,(r()-.5)*.5,cs[r()*7|0],{type:['sedan','van','pickup','sedan'][r()*4|0],burn:r()<.15})})}
  for(const e of[-1,1])w.col(cx(0)+e*24,0,12,14,3,1,{see:true});w.col(0,0,13,62,3,.6,{see:true});juma(w,0,11,17,0);
  // 隱形邊界：兩側退縮線後不能騎進去
  for(let s=-10;s<1640;s+=20)for(const e of[-1,1]){const m=-(s+10);w.col(cx(m)+e*30.6,0,m,1,3,20.5,{see:true})}
  S.P=P;return S},
 stages:[async(G,S)=>{const p=G.player,w=G.world;let pw=G.save.pw||0;const CPS=[0,500,905,1285],s0=CPS[pw]||0;
  const z0=-s0-2,q=LEVELQ(G,p);G.audio.setMood('explore',{chapter:0});
  const bk=G.bike=new Bike(G,cx(z0)+4.3,z0,head(z0),{c:'#b9382c',m:0,q2:'zhi',road:(z,f)=>f>=0?head(z):head(z)+PI});bk.tank=1690;bk.mid=cx;bk.left=()=>END+bk.pos.z;bk.dist=s0;p.pos.set(bk.pos.x,0,bk.pos.z);p.yaw=head(z0);p.pitch=-.04;bk.mount();
  q.mode='idle';const hideQ=v=>{q.root.visible=!v;if(!v){const s=Math.sin(bk.yaw),c=Math.cos(bk.yaw);q.pos.set(bk.pos.x-c*1.1,0,bk.pos.z+s*1.1);q.mode='follow'}else q.mode='idle'};hideQ(true);
  // 下車後，車子留在原地，按互動再騎上去
  bk.off=async()=>{hideQ(false);while(!bk.on&&!p.dead&&!bk.out){await G.wait(.4);const u=G.use(bk.pos.x,.9,bk.pos.z,'騎上機車',{r:2.1});await u;if(p.dead)return;bk.mount();hideQ(true)}};
  w.tick.push(()=>{if(bk.on){q.pos.copy(p.pos)}});
  const sAt=()=>-bk.pos.z,pt=(s,o)=>[cx(-s)+o,-s],mk={x:cx(-END),z:-END,y:2};G.obj('沿台17線往北，趕到雙園大橋',null,'撞開、閃過，或停下來打，都可以');
  // 走遠就清掉後面的人
  let cl=0;w.tick.push(dt=>{if((cl-=dt)>0)return;cl=.8;const z=bk.on?bk.pos.z:p.pos.z;for(const L of[G.enemies,G.npcs])for(let i=L.length-1;i>=0;i--){const e=L[i];if(e===q||e.pos.z<z+62)continue;e.gone=true;e.dispose?.();L.splice(i,1)}});
  const ev=[],on=(s,f)=>{if(s>=s0-20)ev.push({s,f})};w.tick.push(()=>{if(p.dead)return;const s=sAt()+Math.max(0,bk.on?bk.v-17:0)*2.4;for(let i=ev.length-1;i>=0;i--)if(s>ev[i].s){const e=ev.splice(i,1)[0];e.f()}});
  // 對話排隊，一句一句來；已經騎過頭的就跳過
  let sq=Promise.resolve(),st=0;const say=(L,t)=>{const k=++st;sq=sq.then(async()=>{await G.wait(t||0);for(const l of L){if(p.dead||k!==st)return;await G.say([l])}})},SF='共軍士兵',MB='攔路的暴民';
  // 站在路上揮手攔車的人：靠近、停下或被打才會動手
  const block=(k,s,o,opt={})=>{const[x,z]=pt(s,o),e=G.spawn(k,x,z,{yaw:0,...opt});let t0=0;e.o.script=(m,dt)=>{t0+=dt;m.face(p.pos.x,p.pos.z,dt,6);const d=Math.hypot(p.pos.x-m.pos.x,p.pos.z-m.pos.z),w2=Math.sin(G.time*7+m.idleS)*.35;m.anim(dt,{st:'fight',plant:true,grip:false,pose:T0=>{T0.uaL=[-2.3+w2*.4,-.1,.55+w2*.5];T0.faL=[-.35,0,0];T0.uaR=[-1.5-w2*.3,.1,-.3];T0.faR=[-.5,0,0];T0.chest=[-.05,w2*.2,0]}});if(d<(opt.r||7.5)||p.pos.z<m.pos.z+1||(bk.v<2.5&&d<16)||!bk.on&&d<24){m.o.script=null;m.alert(p.pos)}};return e};
  // ---- 沿途事件 ----
  on(2,()=>{G.ui.hint(p.touch?'左搖桿：往前推加速、往後拉煞車、左右轉向。停下來按「互動」下車':'W 油門、S 煞車、A D 壓車轉彎，空白鍵甩尾，Shift 趴低加速。{attack} 揮擊旁邊的人，V 換視角，停下來按 {use} 下車');say([[Q,'抓好了！……這台的煞車好像有點軟。'],[Y,'能動就好。抱緊。']],.8)});
  on(66,()=>say([[Q,'……都沒有人。平常這條路晚上還有很多砂石車。'],[Y,'不要看旁邊，看前面。']]));
  on(178,()=>{for(const[s,o,w2]of[[254,1.6,'bat'],[256,4.4,'pipe'],[259,-1.2,'machete']])block('thug',s,o,{w:w2,g:'r1'});G.wait(.7).then(()=>{G.audio.play('shout',{p:V(...[pt(255,2)[0],1.5,-255])});G.ui.bark(MB,'停車！給我停車！車留下來！')});say([[Q,'前面有人！路被擋住了！'],[Y,'左邊有空隙。坐穩！']],.2)});
  on(285,()=>say([[Q,'他們連冰箱都搬出來當路障……'],[Y,'有力氣搬冰箱，沒力氣去海邊。']],.5));
  on(400,()=>{G.ui.hint('路上都是棄車，放慢一點鑽過去');});
  on(500,()=>{if(pw<1){G.save.pw=pw=1;G.keep();G.ui.toast('進度已儲存')}});
  // 暴民被共軍追得四散
  on(552,()=>{const R=[[646,-3],[650,2.4],[654,-5.4],[660,5],[665,.4],[671,-2],[676,3.8]].map(([s,o],i)=>{const n=G.npc('thug',...pt(s,o),0);n.allyCombat=true;n.hp=34+i*9;n.pose=t=>{const j=Math.sin(G.time*9+i)*.3;t.uaL=[-1+j,0,.3];t.uaR=[-1-j,0,-.3];t.faL=t.faR=[-1.3,0,0];t.spine=[.2,0,0]};const go=async()=>{const e=[-12,12][i%2]*(i%3?1:.4);await n.goto(...pt(s-34-i*3,o*.6),4.3);if(!n.dead)await n.goto(...pt(s-62-i*4,e),4.3);n.allyCombat=false};go();return n});
   for(const[s,o]of[[694,-2.4],[699,2.2],[706,-5]])G.spawn('pla',...pt(s,o),{g:'c1',aware:true,yaw:0});G.wait(.6).then(()=>G.ui.bark('暴民','快跑！他們真的會開槍！'));G.audio.play('gun',{g:'qbz',p:V(cx(-690),1.4,-690)});say([[Q,'那些人……是在逃命？'],[Y,'共軍！低頭！']],1.1)});
  on(735,()=>say([[Q,'他們連流氓都殺……'],[Y,'對他們來說，路上的人都一樣。']],1));
  // 加油站：可停可不停
  on(735,()=>{const[gx,gz]=S.gas;for(const[a,b,w2]of[[-1,4,'pipe'],[3,-3,'bat']]){const e=G.spawn('thug',gx+a,gz+b,{w:w2,g:'gas',yaw:rand(6)});e.o.act='loot'}G.item('heal',gx+5,gz-7);G.item('ammo',gx+4.6,gz+2,{cal:'556',n:10});G.item('molo',gx-4.4,gz-8);say([[Q,'加油站！要不要停一下，看看有沒有東西？'],[Y,'……裡面有人。快一點就停，不行就走。']],.4)});
  on(905,()=>{if(pw<2){G.save.pw=pw=2;G.keep();G.ui.toast('進度已儲存')}
   // 橋上兩個零星共軍：先攔，再開槍
   const e=block('pla',986,1.6,{g:'b1',r:19}),e2=G.spawn('pla',...pt(992,-4.6),{g:'b1',yaw:0});e2.o.script=(m,dt)=>{m.face(p.pos.x,p.pos.z,dt,6);{const S={};gunAim(S,'qbz',0);S.st='gun';S.still=false;S.plant=true;m.anim(dt,S)}if(!e.o.script)m.o.script=null,m.alert(p.pos)};G.wait(1.1).then(()=>{G.ui.bark(SF,'停車！熄火！接受檢查！')});say([[Q,'橋上有兩個……他們看到我們了！'],[Y,'趴低，衝過去！']],1.3)});
  on(1000,()=>say([[Q,'你有沒有怎樣？！'],[Y,'沒事。……車有沒有漏油？'],[Q,'我怎麼知道！']],1.2));
  on(1040,()=>{for(const[s,o,w2]of[[1106,-3,'pipe'],[1108,.2,'bat'],[1107,3.2,'machete'],[1116,6.6,'bat']])block('thug',s,o,{w:w2,g:'r2',r:8});const g=G.spawn('gunner',...pt(1118,-1),{w:'pistol',g:'r2',yaw:0});g.o.act='smoke';G.wait(.8).then(()=>G.ui.bark(MB,'又來一台！不要讓他過去！'));say([[Q,'又是路障！這次整條都堵住了！'],[Y,'右邊，檳榔攤前面的路肩！']],1.2)});
  on(1140,()=>say([[Y,'前面在打仗，後面在搶。這條路到底還有沒有正常人。'],[Q,'……有啊。我們兩個。']],1));
  // 砲擊：落在路旁
  on(1190,()=>{(async()=>{for(const[s,o]of[[1262,-24],[1290,22],[1306,-19],[1330,25],[1322,-15]]){if(p.dead)return;const[x,z]=pt(s,o);G.audio.play('whistle',{p:V(x,5,z),l:1.1,v:.5});await G.wait(rand(.9,1.4));G.fx.boom(V(x,.5,z),2.6);const d=Math.hypot(p.pos.x-x,p.pos.z-z);if(d<30)G.audio.deaf(.5-d/80)}})();say([[Q,'砲擊——！'],[Y,'不要停！停下來才會被打到！']],.6)});
  on(1285,()=>{if(pw<3){G.save.pw=pw=3;G.keep();G.ui.toast('進度已儲存')}});
  on(1322,()=>{for(const[s,o]of[[1396,-2.2],[1402,3.6],[1407,-10.4]])G.spawn('pla',...pt(s,o),{g:'k1',yaw:0,aware:s>1400});block('pla',1392,-1.2,{g:'k1',r:26});G.wait(.8).then(()=>G.ui.bark(SF,'車輛靠近！鳴槍警告！'));say([[Q,'是檢查哨！這次人很多！'],[Y,'中間偏左有缺口。抓緊，不要放手！']],.9)});
  on(1428,()=>say([[Q,'……過了嗎？我們過了嗎？'],[Y,'過了。'],[Q,'你手在抖。'],[Y,'……油門震的。']],1.4));
  on(1490,()=>say([[Q,'雙園大橋！過去就是高雄了！'],[Y,'……前面是什麼。'],[Q,'橋上……橋頭有東西擋著！']],.4));
  await G.ev(()=>sAt()>END-14||!bk.on&&-p.pos.z>END-14);bk.lock=true;G.mark=null;G.obj('');G.save.pw=0;G.audio.play('clank',{v:.5});bk.out=true;await G.ev(()=>bk.v<1.2||!bk.on);
  if(bk.on){bk.v=0;await G.say([[Q,'……整個堵死了。沙發、冰箱、鐵門，什麼都有。'],[Y,'不是要擋共軍。是要擋人。'],[Y,'車過不去。下來用走的。']],{cine:{look:V(cx(-1598),1.5,-1598),fov:54}});bk.lock=false;bk.off=()=>hideQ(false);bk.dismount()}
  await G.wait(.4);G.say([[Q,'這台車……謝謝它的主人。'],[Y,'右邊有縫。側著身體過。']]);const X1=cx(-1598);G.obj('從右側的縫隙穿過路障',[X1+8.1,-1599]);await G.ev(()=>p.pos.z<-1600.6);await G.wait(.2);bk.off=null;await G.fade(1,1.4);bk.dispose();G.bike=null}]}}
const LEVELQ=(G,p)=>{const q=G.ally=G.npc('zhi',p.pos.x,p.pos.z,0,'mp5');q.b.haR.remove(q.wm);q.wm=null;q.isGun=false;q.wk='x';return q};
