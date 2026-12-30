// 第一章加細：玄靈宮、屏南工業區廠房、魚塭、撤退車陣與省道沿線。全部用自己的亂數，不影響關卡原本的配置
import * as T from 'three';
import {own} from './sr.js';
const PI=Math.PI;
// 參數曲面：f(u,v)->[x,y,z]，雙面
function grid(f,n,m){const P=[],U=[],I=[];for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){P.push(...f(i/n,j/m));U.push(i/n,j/m)}for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i;I.push(a,a+1,a+n+1,a+1,a+n+2,a+n+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g}
// ---------- 閩南式廟宇（面向 +z） ----------
export function temple(w,P,cx,cz,name){own(w,9107,r=>{P._cut=P._cut||new T.IcosahedronGeometry(.1,0);const LO=!!w.G.q.low,V=(x,y,z)=>[cx+x,y,cz+z],B=(x,y,z,W,H,D,m,c,o={})=>w.box(cx+x,y,cz+z,W,H,D,m,{solid:false,c,...o});
 const RED=[.62,.12,.09],GOLD=[.80,.60,.20],GRN=[.14,.42,.34],BLU=[.14,.26,.52],CUT=[[.80,.20,.12],[.86,.62,.14],[.16,.48,.38],[.18,.32,.62],[.88,.82,.70],[.70,.30,.44]];
 // 屋面：W 面寬、D 進深、y0 簷口高、h 脊高、翹：簷角與正脊兩端上揚
 const roof=(W,D,y0,h,up,z0=0)=>{const hy=(u,v)=>{const a=Math.abs(u*2-1),k=v;return y0+h*(1-Math.pow(k,.62))+up*Math.pow(a,3.4)*(.45+.55*k)},px=u=>(u-.5)*W*1;
  for(const s of[1,-1]){const f=(u,v)=>{const q=s>0?u:1-u;return[px(q),hy(q,v),z0+s*v*D/2]};w.geo(grid(f,16,7),'rshutter',{x:cx,z:cz,c:[.86,.36,.15],uvs:6});w.geo(grid((u,v)=>{const p=f(1-u,v);p[1]-=.16;return p},16,7),'wood',{x:cx,z:cz,c:[.34,.12,.09],uvs:3});
   // 瓦壟與瓦當
   const n=Math.round(W/(LO?.62:.36));for(let i=0;i<=n;i++){const u=i/n;let p=null;for(let k=0;k<=4;k++){const v=k/4,q=V(px(u),hy(u,v)+.035,z0+s*v*D/2);if(p)w.bar(p,q,.055,'paint',{c:i&1?[.74,.31,.12]:[.66,.27,.11]});p=q}w.bar(p,[p[0],p[1]-.02,p[2]+s*.05],.085,'paint',{c:[.20,.44,.34]})}
   // 簷口彩繪封板
   for(let i=0;i<14;i++){const a=i/14,b=(i+1)/14;w.bar(V(px(a),hy(a,1)-.13,z0+s*(D/2-.03)),V(px(b),hy(b,1)-.13,z0+s*(D/2-.03)),.085,'paint',{c:i&1?[.20,.36,.58]:[.66,.16,.11]})}}
  // 正脊：燕尾
  const L=W/2+.25,ry=k=>y0+h+.18+up*1.5*Math.pow(Math.abs(k),3)+(Math.abs(k)>.86?(Math.abs(k)-.86)*5.2:0),N=26;for(let i=-N;i<N;i++){const a=i/N,b=(i+1)/N,t=1-Math.pow(Math.abs(a),6)*.65;w.bar(V(a*L,ry(a),z0),V(b*L,ry(b),z0),.15*t,'paint',{c:[.66,.20,.12]});w.bar(V(a*L,ry(a)+.2*t,z0),V(b*L,ry(b)+.2*t,z0),.09*t,'paint',{c:GOLD});w.bar(V(a*L,ry(a)+.33*t,z0),V(b*L,ry(b)+.33*t,z0),.055*t,'paint',{c:GRN})}
  // 垂脊
  for(const s of[1,-1])for(const e of[0,1]){let p=null;for(let k=0;k<=5;k++){const v=k/5,q=V(px(e?.985:.015),hy(e?.985:.015,v)+.14+(k==5?.24:0),z0+s*v*D/2);if(p)w.bar(p,q,.10,'paint',{c:[.24,.50,.40]});p=q}}
  // 剪黏花飾
  const g=P._cut||(P._cut=new T.IcosahedronGeometry(.1,0));for(let i=0;i<(LO?20:58);i++){const k=(r()*2-1)*.84;w.geo(g,'paint',{x:cx+k*L,y:ry(k)+.06+r()*.22,z:cz+z0+(r()<.5?.14:-.14),s:.7+r()*.8,rx:r()*3,ry:r()*3,c:CUT[r()*6|0]})}
  return{ry,L}};
 // 檯基、石階與欄杆
 B(0,.0,-1.65,16.4,.36,13.5,'concrete',[.74,.72,.68],{solid:true});B(0,.36,-1.65,15.9,.02,13.1,'sqtile',[.62,.40,.32]);for(let i=0;i<2;i++)B(0,0,5.3+.34*(1-i),6.4,.18*(i+1),.36,'concrete',[.78,.76,.72],{solid:true});
 for(const s of[-1,1])for(let i=0;i<5;i++){const x=s*(3.6+i*1.05);B(x,.36,4.95,.18,.85,.18,'concrete',[.80,.78,.74]);if(i<4){B(x+s*.52,.98,4.95,.9,.12,.12,'concrete',[.80,.78,.74]);B(x+s*.52,.46,4.95,.8,.42,.06,'concrete',[.66,.70,.66])}}for(const s of[-1,1])w.col(cx+s*5.7,.36,cz+4.95,4.6,.9,.2);
 // 前廊柱：石雕龍柱與素柱
 for(const x of[-6.4,-2.45,2.45,6.4]){const z=4.05,dr=Math.abs(x)<3;w.cyl(cx+x,.36,cz+z,.34,.26,'concrete',{c:[.66,.66,.62]});w.cyl(cx+x,.62,cz+z,dr?.20:.19,3.5,dr?'concrete':'paint',{c:dr?[.52,.54,.52]:[.58,.12,.09]});
  if(dr){let p=null;const n=LO?18:34;for(let i=0;i<=n;i++){const t=i/n,a=t*PI*5*(x<0?1:-1),R=.255+.03*Math.sin(t*40),q=V(x+Math.cos(a)*R,.8+t*3.0,z+Math.sin(a)*R);if(p)w.bar(p,q,.075-.03*Math.abs(t-.55),'concrete',{c:[.62,.64,.60]});p=q;if(i%4==2)w.bar(q,[q[0]+Math.cos(a+.8)*.16,q[1]+.05,q[2]+Math.sin(a+.8)*.16],.025,'concrete',{c:[.62,.64,.60]})}w.geo(P._cut,'concrete',{x:p[0],y:p[1]+.03,z:p[2]+.08,s:1.7,c:[.66,.68,.64]})}
  for(const e of[-1,1])w.bar(V(x,3.7,z),V(x+e*.75,4.12,z),.07,'paint',{c:BLU})}
 // 橫樑、斗栱、彩繪
 for(const[y,h,c]of[[4.02,.24,RED],[4.27,.13,BLU],[4.41,.10,GOLD]])B(0,y,4.05,14.2,h,.34,'paint',c);for(let i=0;i<15;i++){const x=-6.7+i*.957;B(x,4.5,4.05,.26,.14,.46,'paint',i&1?GRN:RED);B(x,4.64,4.12,.40,.11,.72,'paint',i&1?GOLD:BLU)}
 // 正面牆：石堵、門神、石窗
 const zf=4.14-0;for(const s of[-1,1]){const x=s*4.45;B(x,.36,zf-4.0+0,5.0,1.05,.10,'concrete',[.48,.50,.48],{});}
 const fz=0.12;// 牆面在 cz+fz 前緣
 const door=(x,s)=>w.sign(cx+x,1.95,cz+fz+.09,1.02,2.85,0,(g,W,H)=>{g.fillStyle='#5d1410';g.fillRect(0,0,W,H);g.strokeStyle='#c79a34';g.lineWidth=W*.035;g.strokeRect(W*.05,H*.02,W*.9,H*.96);g.save();if(s<0){g.translate(W,0);g.scale(-1,1)}// 自創武將門神：盔甲、長鬚、兵器
  const E=(c,x,y,a,b,q=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x*W,y*H,a*W,b*H,q,0,7);g.fill()},R=(c,...p)=>{g.fillStyle=c;g.beginPath();p.forEach((k,i)=>i?g.lineTo(k[0]*W,k[1]*H):g.moveTo(k[0]*W,k[1]*H));g.fill()};
  R('#1f5a4a',[.24,.40],[.78,.40],[.90,.86],[.12,.86]);R('#c08a2a',[.32,.34],[.70,.34],[.74,.60],[.28,.60]);for(let i=0;i<4;i++)for(let k=0;k<5;k++)E(k&1?'#8a2a1c':'#d8a83c',.34+k*.085,.40+i*.05,.036,.016);R('#a8321f',[.28,.60],[.74,.60],[.70,.84],[.50,.90],[.32,.84]);E('#2a4f86',.20,.40,.12,.05,.4);E('#2a4f86',.82,.40,.12,.05,-.4);E('#d79a78',.51,.235,.13,.062);R('#15100e',[.42,.26],[.60,.26],[.56,.44],[.51,.47],[.46,.44]);E('#15100e',.46,.225,.03,.006);E('#15100e',.57,.225,.03,.006);R('#c9982e',[.36,.215],[.38,.13],[.51,.06],[.64,.13],[.66,.215],[.51,.19]);E('#b9331f',.51,.085,.035,.02);g.strokeStyle='#d8c27a';g.lineWidth=W*.035;g.beginPath();g.moveTo(W*.86,H*.10);g.lineTo(W*.80,H*.88);g.stroke();R('#cfd3cf',[.80,.05],[.95,.09],[.84,.17]);R('#241a16',[.30,.88],[.46,.90],[.44,.94],[.28,.94]);R('#241a16',[.56,.90],[.72,.88],[.74,.94],[.58,.94]);g.restore();for(let i=0;i<3;i++){g.fillStyle='#c79a34';g.beginPath();g.arc(W*(s<0?.10:.90),H*(.3+i*.2),W*.03,0,7);g.fill()}});
 door(-2.36,1);door(2.36,-1);
 for(const s of[-1,1]){const x=s*4.95;B(x,1.42,fz+.03,2.6,.12,.16,'concrete',[.60,.62,.58]);B(x,2.86,fz+.03,2.6,.12,.16,'concrete',[.60,.62,.58]);B(x,1.54,fz+.012,2.4,1.32,.03,'rubber',[.03,.03,.03]);for(let i=0;i<11;i++){const X=x-1.05+i*.21;w.bar(V(X,1.54,fz+.08),V(X,2.86,fz+.08),.04,'paint',{c:GRN});for(let k=1;k<4;k++)w.bar(V(X,1.54+k*.33-.02,fz+.08),V(X,1.54+k*.33+.02,fz+.08),.056,'paint',{c:[.20,.52,.42]})}B(x,.42,fz+.05,2.7,.86,.06,'concrete',[.56,.58,.55]);for(let i=0;i<9;i++)w.geo(P._cut,'concrete',{x:cx+x-1.1+i*.275,y:.72+.12*Math.sin(i*1.9),z:cz+fz+.10,s:.9+.5*(i&1),sz:.4,ry:i,c:[.64,.66,.62]})}
 w.text(cx,3.62,cz+fz+.16,3.2,.72,0,name,{bg:'#3a0d0a',fg:'#e8c05a'});B(0,3.2,fz+.08,3.45,.06,.10,'paint',GOLD);B(0,3.98,fz+.08,3.45,.06,.10,'paint',GOLD);
 for(const[x,t]of[[-3.35,'玄天護境靈威遠'],[3.35,'聖德安民廟貌新']])w.sign(cx+x,2.35,cz+fz+.13,.46,2.7,0,(g,W,H)=>{g.fillStyle='#54100c';g.fillRect(0,0,W,H);g.strokeStyle='#c79a34';g.lineWidth=W*.06;g.strokeRect(W*.06,H*.01,W*.88,H*.98);g.fillStyle='#e2b850';g.font=`700 ${W*.62}px "ST Serif","Noto Serif TC",serif`;g.textAlign='center';[...t].forEach((c,i)=>g.fillText(c,W/2,H*(.115+i*.133)))});
 // 屋頂：前殿較低、正殿重簷
 B(0,4.2,-4,14.6,1.0,8.1,'brick',[.70,.28,.20]);const a=roof(17.2,7.0,4.78,1.55,.62,2.2);B(0,5.2,-4,11.8,1.75,6.2,'paint',[.56,.14,.10]);for(let i=0;i<9;i++)B(-5+i*1.25,5.95,-.87,.9,.7,.05,'paint',CUT[i%5]);const b=roof(14.6,9.6,6.55,2.1,.8,-4);
 // 脊頂雙龍與寶塔
 {const y=b.ry(0)+.35,z=-4;for(let k=0;k<4;k++){w.cyl(cx,y+k*.24,cz+z,.24-k*.045,.17,'paint',{solid:false,c:CUT[k]});w.cyl(cx,y+.17+k*.24,cz+z,.31-k*.05,.05,'paint',{solid:false,c:GOLD})}w.geo(P._cut,'paint',{x:cx,y:y+1.1,z:cz+z,s:1.4,c:[.95,.35,.14]});
  for(const s of[-1,1]){let p=null;for(let i=0;i<=16;i++){const t=i/16,x=s*(.75+t*2.9),q=V(x,b.ry(x/b.L)+.42+.26*Math.sin(t*9+1)+(1-t)*.28,z+.10*Math.sin(t*7));if(p){w.bar(p,q,.12*(1-t*.75)+.02,'paint',{c:i&1?[.16,.50,.38]:[.22,.60,.42]});w.bar(q,[q[0],q[1]+.2*(1-t*.6),q[2]],.028,'paint',{c:[.85,.32,.12]})}p=q}const h=V(s*.72,b.ry(0)+.84,z);w.geo(P._cut,'paint',{x:h[0],y:h[1],z:h[2],s:2.1,sx:2.6,c:[.20,.58,.42]});for(const e of[-1,1])w.bar(h,[h[0]+s*.22,h[1]+.3,h[2]+e*.12],.02,'paint',{c:GOLD})}}
 // 燈籠、石獅、供桌
 for(const x of[-5.2,-3.9,3.9,5.2,-1.2,1.2])if(P.lanterns)P.lanterns(V(x-.01,4.05,4.5),V(x+.01,4.05,4.5),1,0);for(const s of[-1,1]){w.prop('lion',cx+s*3.3,.72,cz+5.55,-PI/2,2.2);w.box(cx+s*3.3,0,cz+5.55,.75,.72,.85,'concrete',{c:[.70,.70,.66]})}
 P.altar(cx,cz-6.6,0);w.lamp(cx,3.4,cz+2.2,0xff7040,15,13,{f:1,cone:0,bulb:0});w.lamp(cx,3.0,cz-4.5,0xff5a30,9,9,{f:1,cone:0,bulb:0});
 // 廟埕：辦桌、棚架、三角旗
 for(const[x,z]of[[-9.2,7.2],[8.6,8.4],[11.3,6.0]])P.round(cx+x,cz+z,3);if(P.lanterns)for(const[p,q]of[[[-9.6,4.6,9.4],[-6.6,4.7,4.2]],[[9.6,4.6,9.4],[6.6,4.7,4.2]],[[-9.6,4.6,9.4],[9.6,4.6,9.4]]])P.lanterns(V(...p),V(...q),p[0]==-q[0]?14:5,.5);
 for(const s of[-1,1])w.cyl(cx+s*9.6,0,cz+9.4,.05,4.7,'tank',{c:[.7,.72,.72]});// 五營令旗
 const tf=P._tf||(P._tf=(()=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,0,0,0,1.25,0,.95,.55,.05,0,0,0,.95,.55,.05,0,1.25,0],3));g.setAttribute('uv',new T.Float32BufferAttribute([0,0,0,1,1,.5,0,0,1,.5,0,1],2));g.computeVertexNormals();return g})());[-8.2,-7.0,7.0,8.2,9.4].forEach((x,i)=>{w.cyl(cx+x,0,cz+6.6,.2,.16,'concrete',{solid:false,c:[.6,.6,.56]});w.bar(V(x,.1,6.6),V(x,3.3,6.6),.022,'wood',{c:[.5,.36,.22]});w.geo(tf,'fabric',{x:cx+x,y:1.95,z:cz+6.6,ry:.5+r()*.5,c:[[.16,.46,.34],[.74,.16,.12],[.86,.82,.74],[.12,.12,.14],[.86,.62,.14]][i]})});
 })}
// ---------- 工業區廠房 ----------
export function factory(w,P,x0,z0,x1,z1,name,seed){own(w,7000+seed*31,r=>{const LO=!!w.G.q.low,cx=(x0+x1)/2,cz=(z0+z1)/2,W=x1-x0,D=z1-z0,B=(x,y,z,A,H,C,m,c,o={})=>w.box(x,y,z,A,H,C,m,{solid:false,c,...o});
 const pal=[[[.46,.54,.56],[.30,.40,.46]],[[.58,.56,.50],[.36,.28,.22]],[[.40,.50,.46],[.26,.36,.34]],[[.52,.52,.56],[.24,.30,.44]]][seed%4],[c1,c2]=pal,H=6.4;
 w.box(cx,0,cz,W-.3,H,D-.3,'iron',{c:c1});B(cx,0,cz,W,1.1,D,'concrete',[.62,.60,.56],{solid:true});
 // 斜屋頂、天溝、落水管、通風器
 for(const s of[-1,1])w.geo(P._fr||(P._fr=new T.BoxGeometry(1,.09,1)),'iron',{x:cx,y:H+.62,z:cz+s*D/4,sx:W+.9,sz:D/2+.75,rx:s*.17,c:c2,uvs:6});for(const s of[-1,1]){const g=grid((u,v)=>[0,H-.05+v*(1.05-Math.abs(u-.5)*2.1*(1-0))*1,(u-.5)*D*(s>0?-1:1)],8,1);w.geo(g,'iron',{x:cx+s*(W/2-.14),z:cz,c:c1,uvs:3});B(cx,H-.12,cz+s*(D/2+.34),W+.9,.2,.2,'tank',[.62,.64,.64])}
 for(let x=x0+1;x<x1;x+=(W-2)/3.001)w.bar([x,H-.1,z1+.28],[x,.2,z1+.16],.06,'plaster',{c:[.72,.72,.70]});
 for(let x=x0+3;x<x1-2;x+=5.2){w.cyl(x,H+1.0,cz,.36,.55,'tank',{solid:false,c:[.70,.72,.73]});w.geo(P._vt||(P._vt=new T.SphereGeometry(.46,12,8)),'tank',{x,y:H+1.75,z:cz,sy:.8,c:[.78,.80,.80]});if(!LO)for(let k=0;k<10;k++){const a=k*.628;w.bar([x+Math.cos(a)*.2,H+2.08,cz+Math.sin(a)*.2],[x+Math.cos(a+.25)*.47,H+1.72,cz+Math.sin(a+.25)*.47],.012,'metal',{c:[.4,.42,.42]})}}
 // 正面：鋼柱、高窗帶、捲門、小門、雨遮
 const dn=W>26?3:2,ds=[];for(let i=0;i<dn;i++)ds.push(x0+W*(i+1)/(dn+1)+(i&1?.8:-.8));
 for(let i=0;i<=Math.round(W/4);i++)B(x0+W*i/Math.round(W/4),0,z1+.02,.2,H,.2,'metal',c2.map(v=>v*.8));
 for(const s of[1,-1]){const z=s>0?z1:z0;for(let i=0;i<Math.round(W/4);i++){const a=x0+W*(i+.5)/Math.round(W/4),lit=r()<.16,br=r()<.2;B(a,4.5,z+s*.0,2.9,1.05,.1,lit?'winl':'glassd',lit?[.62,.42,.20]:[.07,.10,.10]);for(let k=0;k<=4;k++)B(a-1.45+k*.725,4.5,z+s*.06,.05,1.05,.06,'metal',[.52,.54,.54]);B(a,5.0,z+s*.06,2.9,.05,.06,'metal',[.52,.54,.54]);if(br)B(a+.36,4.52,z+s*.07,.7,.5,.03,'wood',[.55,.46,.34])}}
 ds.forEach((x,i)=>{const half=i==1&&r()<.7?1.3:0,C=[[.40,.46,.50],[.50,.36,.28],[.34,.46,.40]][i%3];if(half)B(x,0,z1+.05,3.8,half,.05,'rubber',[.02,.02,.02]);B(x,half,z1+.07,3.8,3.5-half,.06,'rshutter',C);B(x,3.5,z1+.2,4.1,.42,.42,'metal',C.map(v=>v*.8));for(const s of[-1,1])B(x+s*1.98,0,z1+.1,.14,3.5,.16,'tank',[.62,.64,.62]);
  for(const s of[-1,1]){w.cyl(x+s*2.35,0,z1+.55,.09,.95,'paint',{c:[.80,.60,.08]});w.cyl(x+s*2.35,.5,z1+.55,.095,.16,'paint',{solid:false,c:[.06,.06,.06]})}
  w.geo(P._fr,'iron',{x,y:3.98,z:z1+1.05,sx:4.8,sz:2.1,rx:.12,c:c2,uvs:3});for(const s of[-1,1])w.bar([x+s*2.2,4.5,z1+.1],[x+s*2.2,3.92,z1+1.9],.025,'metal',{c:[.5,.5,.5]});B(x,0,z1+.9,4.4,.012,1.7,'patch',[.30,.30,.29])});
 {const x=x0+2.2;B(x,0,z1+.07,.95,2.1,.06,'metal',[.46,.50,.48]);B(x+.34,1.0,z1+.12,.05,.14,.05,'metal',[.7,.7,.66]);B(x,2.35,z1+.3,1.3,.06,.6,'iron',c2);w.sign&&w.text(x+1.35,1.75,z1+.12,1.0,.62,0,'出入登記',{bg:'#d8d4c4',fg:'#7a201a'})}
 // 招牌、標語
 w.box(cx,H-.25,z1+.16,Math.min(W*.62,13),1.55,.12,'metal',{solid:false,c:[.3,.32,.34]});w.text(cx,H+.52,z1+.235,Math.min(W*.6,12.6),1.4,0,name+'股份有限公司',{bg:'#e2ddcf',fg:'#23415a'});w.text(x1-4.4,3.0,z1+.13,3.6,.62,0,'工安第一　品質至上',{bg:'#2c6b46',fg:'#f0efe4'});
 // 側面：冷氣、配電箱、外梯、集塵筒
 const sx=x0-.18;for(let i=0;i<3;i++)w.prop('aircon',sx-.15,2.6+.0*i,z0+2+i*2.4,-PI/2,1.1);B(x1+.2,.4,cz-1,.4,1.5,1.1,'tank',[.62,.66,.62]);for(let k=0;k<4;k++)w.bar([x1+.2,1.9,cz-1.4+k*.24],[x1+.1,H-.2,cz-1.4+k*.3],.025,'plaster',{c:[.6,.6,.58]});
 if(seed%2==0){const X=x1+1.5,Z=z0+2.2;w.cyl(X,1.5,Z,.95,3.6,'tank',{c:[.66,.68,.68]});w.geo(P._cn||(P._cn=new T.ConeGeometry(.95,1.4,14)),'tank',{x:X,y:.85,z:Z,rx:PI,c:[.60,.62,.62]});for(const a of[-1,1])for(const b of[-1,1])w.bar([X+a*.8,0,Z+b*.8],[X+a*.8,2,Z+b*.8],.05,'metal',{c:[.44,.46,.46]});w.bar([X,5.3,Z],[X-1.6,5.3,Z],.22,'tank',{c:[.62,.64,.64]})}
 // 前院：棧板、鋼捲、油桶、料架、停擺的貨車
 const yz=z1+2.9,Y=(k,x,z)=>{if(k==0){const n=2+(r()*3|0);for(let i=0;i<n;i++)w.box(x,i*.15,z,1.1,.13,1.0,'wood',{ry:(r()-.5)*.3,c:[.72,.62,.46],solid:i==n-1})}else if(k==1){for(const o of[0,1.25]){w.geo(P._co||(P._co=new T.TorusGeometry(.42,.2,8,20)),'metal',{x:x+o,y:.62,z,sz:2.4,c:[.46,.47,.48]});w.col(x+o,0,z,1.2,1.2,1.0,{see:true})}}else if(k==2){for(let i=0;i<4;i++)P.barrel(x+(i%2)*.62,z+(i>>1)*.62,['#2c4a6b','#7d2a22','#3a4a3a'][r()*3|0])}else if(k==3){for(const e of[-1.6,1.6]){w.bar([x+e,0,z-.5],[x+e,2.0,z-.5],.05,'paint',{c:[.70,.36,.10]});w.bar([x+e,0,z+.5],[x+e,2.0,z+.5],.05,'paint',{c:[.70,.36,.10]});for(const y of[.5,1.2,1.9])w.bar([x+e,y,z-.5],[x+e,y,z+.5],.045,'paint',{c:[.70,.36,.10]})}for(const y of[.62,1.32])for(let i=0;i<7;i++)w.bar([x-2.3+r()*.3,y+(i%2)*.1,z-.42+i*.14],[x+2.3+r()*.3,y+(i%2)*.1,z-.42+i*.14],.05,'metal',{c:[.44,.36,.30]});w.col(x,0,z,3.6,1.9,1.1,{see:true})}else P.junkRow(x-1.4,z,x+1.4,z,0,r,{gap:.05})};
 const slots=[];for(let x=x0+2.5;x<x1-1.5;x+=3.6)if(!ds.some(d=>Math.abs(d-x)<3.3)&&!(x>-7&&x<11))slots.push(x);slots.forEach((x,i)=>Y((i+seed)%5,x,z1+1.35));
 w.lamp(ds[0],4.35,z1+2.0,seed%2?0xffd09a:0xd8e6ff,13,13,{cone:0,tube:1});
 })}
// 鐵絲網圍籬＋水泥墩；op：缺口 [a,b]
const fence=(w,x0,z0,x1,z1,op=[],h=2.1)=>{const L=Math.hypot(x1-x0,z1-z0),dx=(x1-x0)/L,dz=(z1-z0)/L,at=t=>[x0+dx*t,z0+dz*t],n=Math.round(L/2.4);let run=null;for(let i=0;i<=n;i++){const t=L*i/n,p=at(t),hit=op.some(([a,b])=>t>a&&t<b);if(hit){run=null;continue}w.cyl(p[0],0,p[1],.045,h,'tank',{solid:false,c:[.62,.64,.62]});w.bar([p[0],h,p[1]],[p[0]-dz*.22,h+.32,p[1]+dx*.22],.02,'tank',{c:[.6,.62,.6]});if(run!=null){const a=at(run),m=[(a[0]+p[0])/2,(a[1]+p[1])/2],l=t-run,ry=Math.atan2(-dz,dx);w.box(m[0],0,m[1],l,.32,.16,'concrete',{ry,c:[.66,.64,.6],solid:false});for(const y of[.36,h-.02])w.bar([a[0],y,a[1]],[p[0],y,p[1]],.018,'tank',{c:[.6,.62,.6]});for(let k=0;k<3;k++)w.bar([a[0]-dz*.07*(k+1),h+.1*(k+1),a[1]+dx*.07*(k+1)],[p[0]-dz*.07*(k+1),h+.1*(k+1),p[1]+dx*.07*(k+1)],.006,'metal',{c:[.4,.4,.4]});const N=Math.round(l/.34);for(let k=0;k<N;k++){const u=run+l*k/N,v=Math.min(t,u+1.15),A=at(u),C=at(v),hh=(v-u)/1.15*1.72;w.bar([A[0],.36,A[1]],[C[0],.36+hh,C[1]],.006,'tank',{c:[.58,.6,.58]});w.bar([A[0],.36+1.72,A[1]],[C[0],.36+1.72-hh,C[1]],.006,'tank',{c:[.58,.6,.58]})}w.col(m[0],0,m[1],Math.abs(dx)*l+.12,h,Math.abs(dz)*l+.12,{see:true})}run=t}};
// ---------- 全章佈置 ----------
export function dressCh1(w,P,G,water){const LO=!!w.G.q.low;own(w,5521,r=>{const B=(x,y,z,W,H,D,m,c,o={})=>w.box(x,y,z,W,H,D,m,{solid:false,c,...o});
 // 1. 撤退車陣：逃難的車塞在往西的車道，車主棄車離開
 const cs=['#7d8287','#d8d8d4','#2b333d','#7a3a2e','#3c4a58','#b9b6a8','#23272c'];[[-66.4],[-51.6,'van'],[-45,'pickup'],[-39.2],[-32.6],[-21.4],[-15.6,'van']].forEach(([x,t],i)=>{P.car(x,-50.9+(r()-.5)*.5,-PI/2+(r()-.5)*.14,cs[i%7],{type:t});if(r()<.8)P.junk(['bags','boxes','pots','crates'][r()*4|0],x+1.2-r()*2,-49.4+r()*.2,r()*6,r()*99|0,0)});
 // 翻覆的行李、散落紙張
 for(let i=0;i<(LO?20:46);i++){const x=-48+r()*40,z=-52.6+r()*7;w.box(x,.012,z,.21,.004,.30,'plaster',{ry:r()*6,solid:false,c:[.78,.76,.68].map(v=>v*(.7+r()*.4)),skip:'bnsew'})}
 // 2. 國軍撤離檢查哨：十字路口東側
 P.sandbags(11.6,-52.4,11.6,-48.6,.95);P.sandbags(11.6,-44.6,11.6,-41.4,.95);P.sandbags(11.6,-48.6,13.2,-48.2,.7);for(const z of[-51.2,-43])P.jersey(13.6,z,PI/2);
 for(const[x,z,a]of[[9.4,-51.6,.3],[9.8,-42.4,-.2],[14.8,-46.8,.5]]){// 拒馬
  const C=Math.cos(a+PI/2),S=Math.sin(a+PI/2),at=(u,v)=>[x+u*C+v*S,z-u*S+v*C];const p=at(-1.4,0),q=at(1.4,0);w.bar([p[0],.72,p[1]],[q[0],.72,q[1]],.06,'wood',{c:[.62,.50,.34]});for(const u of[-1.2,0,1.2])for(const e of[-1,1]){const m=at(u,e*.55),n=at(u,-e*.18);w.bar([m[0],0,m[1]],[n[0],1.15,n[1]],.05,'wood',{c:[.60,.48,.32]})}let o=null;for(let i=0;i<=(LO?30:70);i++){const t=i/(LO?30:70),an=t*PI*18,c=at(-1.4+t*2.8,Math.cos(an)*.38),d=[c[0],.74+Math.sin(an)*.38,c[1]];if(o)w.bar(o,d,.009,'metal',{c:[.5,.5,.48]});o=d}w.col(x,0,z,Math.abs(C)*2.6+.5,1.0,Math.abs(S)*2.6+.5,{see:true})}
 P.car(17.8,-51.2,PI/2+.18,'#4b553c',{type:'pickup'});P.crate(13.2,-46.2,.55);P.crate(13.3,-45.5,.55,0,.4);w.text(11.4,1.55,-40.2,2.6,.9,PI,'前方管制　軍車優先',{bg:'#c9a21a',fg:'#1a1814'});B(11.4,0,-40.15,.07,1.2,.07,'tank',[.6,.6,.58]);
 // 3. 路燈下的安全島與候車亭
 {const x=-72.5,z=-54.9;for(const s of[-1,1])for(const e of[-.5,.5])w.cyl(x+s*1.7,0,z+e,.05,2.4,'tank',{solid:false,c:[.60,.64,.66]});B(x,2.4,z,4.0,.1,1.7,'iron',[.24,.46,.40]);B(x,.35,z-.62,3.4,1.7,.05,'glassd',[.10,.14,.14]);B(x,.42,z-.35,2.8,.06,.4,'wood',[.62,.46,.30]);for(const s of[-1,1])B(x+s*1.2,0,z-.35,.08,.42,.36,'metal',[.5,.5,.5]);w.col(x,0,z-.5,3.8,2.3,.5);w.text(x,2.72,z+.87,2.6,.44,0,'枋寮分局站',{bg:'#1c4f8a',fg:'#f2f4f6'});w.text(x+1.05,1.35,z-.58,.8,1.1,0,'停駛\n公告',{bg:'#e4dfcf',fg:'#8a1a14'})}
 // 3b. 動物診所側牆：手繪農產廣告、鐵窗、冷氣、水管
 w.sign(-69.8,3.35,-38.06,6.2,3.4,PI,(g,W,H)=>{g.fillStyle='#d9c9a2';g.fillRect(0,0,W,H);g.fillStyle='#7c1d1a';g.fillRect(0,0,W,H*.10);g.fillRect(0,H*.9,W,H*.1);g.textAlign='center';g.fillStyle='#8a1f1b';g.font=`900 ${H*.25}px "Noto Sans TC",sans-serif`;g.fillText('黑珍珠蓮霧',W*.63,H*.42);g.fillStyle='#1f4a34';g.font=`900 ${H*.15}px "Noto Sans TC",sans-serif`;g.fillText('枋寮產地 批發零售',W*.63,H*.68);for(const[x,y]of[[.08,.36],[.17,.42],[.08,.68],[.17,.72]]){g.fillStyle='#7a1c22';g.beginPath();g.moveTo(W*x,H*(y-.13));g.bezierCurveTo(W*(x+.02),H*(y-.1),W*(x+.075),H*(y+.10),W*(x+.05),H*(y+.13));g.lineTo(W*(x-.05),H*(y+.13));g.bezierCurveTo(W*(x-.075),H*(y+.10),W*(x-.02),H*(y-.1),W*x,H*(y-.13));g.fill();g.fillStyle='rgba(255,220,200,.35)';g.beginPath();g.ellipse(W*(x-.02),H*(y+.03),W*.009,H*.05,.2,0,7);g.fill()}g.globalAlpha=.4;g.fillStyle='#4a3a28';for(let i=0;i<26;i++)g.fillRect(W*r(),H*r(),W*.004+W*.02*r(),H*.12*r())});
 for(const x of[-74.6,-65.3])for(const y of[1.3,4.4]){B(x,y,-38.03,1.2,1.2,.05,'glassd',[.05,.08,.08]);for(let k=0;k<=6;k++)w.bar([x-.6+k*.2,y-.05,-38.32],[x-.6+k*.2,y+1.25,-38.32],.012,'tank',{c:[.7,.72,.7]});for(const h of[-.05,.6,1.25])w.bar([x-.62,y+h,-38.32],[x+.62,y+h,-38.32],.012,'tank',{c:[.7,.72,.7]});w.prop('aircon',x+1.0,y+.2,-38.25,PI,1)}w.bar([-66.8,0,-38.12],[-66.8,6.4,-38.12],.05,'plaster',{c:[.72,.72,.7]});P.junkRow(-75.5,-38.5,-68.4,-38.5,PI,r,{gap:.2});
 P.slamp(-50.8,-24,-1);w.lamp(-52.9,7.6,-24,0xffd8a8,40,20,{cone:0,bulb:0});
 // 4. 台17 線南側：鐵皮圍籬、候選人看板、蓮霧園
 for(const[a,b]of[[-52,-47],[-31.5,-20]]){const n=Math.round((b-a)/1.0);for(let i=0;i<n;i++){const x=a+(i+.5)*(b-a)/n;B(x,0,-38.75+(r()-.5)*.03,(b-a)/n-.02,2.05+r()*.12,.05,r()<.2?'rshutter':'iron',[[.40,.52,.50],[.62,.60,.56],[.44,.50,.58],[.56,.44,.36]][r()*4|0])}w.col((a+b)/2,0,-38.75,b-a,2.1,.14)}
 [[-26,'堅守家園','３ 林阿土','#2c6b46'],[-49.4,'拚經濟　顧肚子','５ 王阿村','#1c4f8a']].forEach(([x,a,b,c])=>{for(const s of[-1,1])w.bar([x+s*2.1,0,-38.4],[x+s*2.1,4.6,-38.4],.06,'metal',{c:[.5,.5,.5]});w.sign(x,3.55,-38.45,4.8,2.3,0,(g,W,H)=>{g.fillStyle='#e9e4d4';g.fillRect(0,0,W,H);g.fillStyle=c;g.fillRect(0,H*.62,W,H*.38);g.beginPath();g.arc(W*.20,H*.34,H*.20,0,7);g.fill();g.beginPath();g.ellipse(W*.20,H*.66,H*.30,H*.17,0,PI,0);g.fill();g.fillStyle='#b3261c';g.textAlign='center';g.font=`900 ${H*.24}px "Noto Sans TC",sans-serif`;g.fillText(a,W*.66,H*.40);g.fillStyle='#f4f0e2';g.font=`900 ${H*.26}px "Noto Sans TC",sans-serif`;g.fillText(b,W*.56,H*.90);g.globalAlpha=.5;g.fillStyle='#2a241e';for(let i=0;i<7;i++)g.fillRect(W*r(),H*r(),W*.01,H*.3*r())})});
 // 5. 東南側：魚塭、水車、工寮（海岸養殖區）
 const pond=(x0,z0,x1,z1)=>{const c=[.60,.58,.53];for(const[a,b,d,e]of[[x0,z0,x1,z0+.5],[x0,z1-.5,x1,z1],[x0,z0,x0+.5,z1],[x1-.5,z0,x1,z1]])w.box((a+d)/2,0,(b+e)/2,d-a,.72,e-b,'concrete',{c});water(w,x0+.4,z0+.4,x1-.4,z1-.4,.42,0x101c1c);w.col((x0+x1)/2,0,(z0+z1)/2,x1-x0,.7,z1-z0,{see:true});
  const X=(x0+x1)/2,Z=(z0+z1)/2;for(const o of[-1,1]){const px=X+o*(x1-x0)*.2;for(const e of[-.55,.55])B(px,.40,Z+e,1.9,.16,.3,'plaster',[.24,.42,.62]);B(px,.62,Z,.4,.34,.34,'paint',[.62,.20,.14]);w.bar([px,.74,Z-1.1],[px,.74,Z+1.1],.03,'metal',{c:[.5,.5,.5]});for(const e of[-1,1])for(let k=0;k<8;k++){const a=k*PI/4;w.box(px+Math.cos(a)*.30,.70+Math.sin(a)*.30,Z+e,.26,.05,.20,'plaster',{solid:false,rz:a,c:[.86,.86,.82]})}}
  for(let i=0;i<4;i++)w.bar([x0+.3,.7,z0+1+i*(z1-z0-2)/3],[x0+.3,1.6,z0+1+i*(z1-z0-2)/3],.03,'tank',{c:[.6,.6,.58]})};
 pond(56,-38,72,-26);pond(74,-38,87,-26);pond(66,-68,86,-57);
 {const x=48,z=-31;w.box(x,0,z,6,2.7,5,'iron',{c:[.40,.48,.44]});w.geo(P._fr||(P._fr=new T.BoxGeometry(1,.09,1)),'iron',{x,y:2.95,z,sx:6.8,sz:6,rx:.08,c:[.50,.34,.26],uvs:3});B(x-3.03,0,z,.05,2.1,1.0,'metal',[.40,.42,.44]);B(x,1.1,z-2.53,1.6,.9,.05,'glassd',[.06,.09,.09]);for(let i=0;i<5;i++)P.junk(['drum','crates','foam','tyres','gas'][i],x-2.3+i*1.1,z-3.1,0,i*7+3,1);w.text(x-3.07,2.5,z,1.7,.42,-PI/2,'抽水站 請勿靠近',{bg:'#e4dfcf',fg:'#8a1a14'})}
 for(const[x,z]of[[44,-37],[54.5,-24.5],[73,-24.6],[88-1.2,-24.4],[53,-56]])P.tree(x,z,5.5+r()*2.5);
 // 6. 工業路兩側空地：料場、圍籬、貨櫃堆、警衛亭
 fence(w,-27.6,-89.4,-5.4,-89.4,[[9,14]]);fence(w,9.6,-107.2,32,-107.2,[[4,9.5]]);fence(w,9.6,-125.2,32,-125.2,[[4,9.5]]);fence(w,-27.6,-107.2,-5.4,-107.2,[[9,14]]);fence(w,43,-77,72,-77,[[10,17]]);fence(w,-72,-97,-38,-97,[[12,20]]);
 for(const[x,z,a,c,y]of[[-22,-102,.05,'#39596b',0],[-22,-99.4,-.04,'#7a5a2a',0],[-21.6,-100.7,.02,'#8c3b2a',2.6],[-22,-118.5,1.5,'#4a6b52',0],[24.4,-136,.02,'#5a5e66',2.6],[52,-100,.1,'#39596b',0],[52.4,-102.6,.02,'#8c3b2a',0],[58,-118,1.52,'#6e7a54',0]])P.container(x,z,a,c,y);
 {const x=10.6,z=-109.6;w.box(x,0,z,1.8,2.5,1.8,'plaster',{c:[.80,.80,.76]});B(x,1.0,z,1.84,.95,1.84,'glassd',[.07,.10,.10]);B(x,2.5,z,2.3,.12,2.3,'iron',[.30,.42,.50]);w.bar([x-1.2,1.0,z+1.4],[x-6.0,1.75,z+1.5],.05,'paint',{c:[.86,.84,.78]});for(let i=0;i<4;i++)w.bar([x-1.9-i*1.1,1.11+i*.17,z+1.41],[x-2.4-i*1.1,1.19+i*.17,z+1.42],.056,'paint',{c:[.72,.16,.12]})}
 for(const[x,z,a]of[[-11.5,-101.5,.9],[18,-92,1.7],[27.5,-111.5,.1],[-48,-92.6,1.6],[50,-93,PI/2+.05]])P.car(x,z,a,'#1a4aa6',{type:'pickup',burn:z<-110});
 for(const[x0,z0,x1,z1,a]of[[-26,-91,-16,-91,0],[14,-109,22,-109,0],[13,-127.4,30,-127.4,0],[-25,-112,-25,-108.5,PI/2]])P.junkRow(x0,z0,x1,z1,a,r,{gap:.12,mix:['drum','tyres','crates','boxes','foam','cart','drum','pots']});
 for(const[x,z]of[[-9.5,-111.5],[33.4,-109],[44,-112],[-37,-95],[-26.5,-142],[33,-143],[-6.4,-137],[10,-137]])P.tree(x,z,5+r()*3);
 // 冷卻水塔與高架管線橫過工業路
 for(const x of[-6.2,10.2])for(const z of[-104.4,-103.2]){w.bar([x,0,z],[x,6.0,z],.10,'metal',{c:[.42,.36,.30]});w.col(x,0,z,.24,6,.24)}for(const x of[-6.2,10.2]){w.bar([x,6,-104.4],[x,6,-103.2],.09,'metal',{c:[.42,.36,.30]});w.bar([x,2.5,-104.4],[x,5.8,-103.2],.03,'metal',{c:[.42,.36,.30]})}
 [[-104.35,.17,[.60,.62,.60]],[-103.95,.12,[.62,.44,.14]],[-103.6,.15,[.40,.50,.46]],[-103.25,.09,[.56,.24,.18]]].forEach(([z,q,c])=>{w.bar([-26,6.2,z],[32,6.2,z],q,'tank',{c});for(let x=-24;x<32;x+=5.5)w.bar([x,6.2,z],[x+.14,6.2,z],q*1.35,'metal',{c:[.4,.4,.4]})});for(const x of[-25,-16,19,31])for(const z of[-104.4,-103.2])w.bar([x,0,z],[x,6.0,z],.09,'metal',{c:[.42,.36,.30]});w.text(2,5.55,-103.1,4.6,.72,0,'限高 4.6 公尺',{bg:'#c9a21a',fg:'#191714'});
 // 7. 街角：路邊機車、反登陸標語、避難指標
 for(let i=0;i<13;i++)P.scooter(-61+i*.66+(i>6?6.2:0),-54.75,PI+(r()-.5)*.14,null,r()<.08);for(let i=0;i<8;i++)P.scooter(27+i*.66,-39.55+0,(r()-.5)*.14,null,r()<.1);
 [[-46.5,-55.4,0,'防空避難所　往北 200 公尺'],[8.9,-37.6,-PI/2,'防空避難所　往北 600 公尺']].forEach(([x,z,a,t])=>{w.text(x,2.55,z,3.0,.62,a,t,{bg:'#1d5a3a',fg:'#eef2ea'})});
 for(const x of[-79,-61,-43,-25,15,33])if(P.flag){P.flag(x+.7,-54.7,x&7,0)}
 // 地上的彈孔、焦痕
 for(const[x,z,q]of[[-36,-45,1.8],[4,-61,1.5],[1,-92,2.1],[-52,-18,1.5],[20,-18,1.8],[3,-116,1.7]]){w.geo(P._sc||(P._sc=new T.CircleGeometry(1,22).rotateX(-PI/2)),'patch',{x,y:.017,z,s:q,sy:1,c:[.05,.045,.04]});w.geo(P._sc,'patch',{x:x+.3,y:.021,z:z-.2,s:q*.45,sy:1,c:[.025,.022,.02]});for(let i=0;i<9;i++){const a=r()*6.3,d=q*(.5+r()*.8);w.box(x+Math.cos(a)*d,0,z+Math.sin(a)*d,.1+r()*.22,.05+r()*.1,.1+r()*.2,'concrete',{ry:r()*6,rx:r(),solid:false,c:[.30,.29,.28]})}}
 })}
// ---------- 拒馬：交叉鐵架、橫桿與蛇腹刀片網；ry=0 時沿 x 排開 ----------
let _coil;export function juma(w,x,z,L,ry=0,o={}){const LO=!!w.G.q.low,n=Math.max(1,Math.round(L/2.2)),u=L/n,cs=Math.cos(ry),sn=Math.sin(ry),at=(a,y,b)=>[x+a*cs+b*sn,y,z-a*sn+b*cs],YEL=[.82,.58,.10],BLK=[.10,.10,.11],RUST=[.44,.33,.27];
 if(!_coil){const p=[];for(let i=0;i<=72;i++){const a=i/72*6.283*9;p.push(new T.Vector3((i/72-.5)*2.15,Math.sin(a)*.40,Math.cos(a)*.40))}_coil=new T.TubeGeometry(new T.CatmullRomCurve3(p),LO?110:170,.0085,3)}
 for(let i=0;i<n;i++){const c=(i+.5)*u-L/2,j=((i*37)%7-3)*.02;for(const e of[-.86,0,.86])for(const s of[-1,1]){const A=at(c+e,.0,-.52*s+j),M=at(c+e,.62,0+j),B=at(c+e,1.24,.52*s+j);w.bar(A,M,.026,'metal',{c:YEL});w.bar(M,B,.026,'metal',{c:e?BLK:YEL})}
  w.bar(at(c-1.04,.62,j),at(c+1.04,.62,j),.030,'metal',{c:RUST});for(const[y,b]of[[1.20,.50],[1.20,-.50],[.06,.48],[.06,-.48]])w.bar(at(c-1.0,y,b+j),at(c+1.0,y,b+j),.012,'metal',{c:RUST});const q=at(c,.66,j);w.geo(_coil,'metal',{x:q[0],y:q[1],z:q[2],ry,c:[.66,.68,.70]})}
 const hx=Math.abs(cs)*L/2+.35,hz=Math.abs(sn)*L/2+.35;if(o.col!==0)w.col(x,0,z,hx*2,1.3,hz*2,{surf:'metal',see:true});
 if(o.t){const q=at(0,.86,.60*(o.f||1));w.box(q[0],.52,q[2],Math.abs(cs)*1.5+.04,.68,Math.abs(sn)*1.5+.04,'metal',{c:[.8,.8,.78],solid:false});const e=at(0,.86,.63*(o.f||1));w.text(e[0],.86,e[2],1.46,.62,ry+(o.f<0?PI:0),o.t,{bg:'#b3241c',fg:'#f6f0e2'})}}
// ---------- 第一章外圍：海岸矮堤與防風林、每個路口的拒馬 ----------
export function edgeCh1(w,P){const LO=!!w.G.q.low;own(w,7719,r=>{
 // 海岸線：台灣海邊常見的矮堤，後面是木麻黃；馬路口才擺拒馬
 const gaps=[[-62.6,-51.4],[-4.6,8.6]],segs=[[-88,-62.6],[-51.4,-4.6],[8.6,88]];
 for(const[a,b]of segs){w.wall(a,-10,b,-10,.92,'concrete',{c:[.74,.73,.68]});w.box((a+b)/2,.92,-10,b-a,.10,.42,'concrete',{c:[.82,.80,.74],solid:false});for(let x=a+3;x<b;x+=6)w.box(x,0,-9.86,.34,.94,.30,'concrete',{c:[.66,.65,.60],solid:false})}
 for(const e of[segs[0][1],segs[1][0],segs[1][1],segs[2][0]])w.box(e,0,-10,.55,1.25,.55,'concrete',{c:[.84,.80,.30],solid:false});
 w.box(0,-.1,-5.8,176,.1,8.5,'dirt',{solid:false,c:[.62,.60,.50]});for(const[a,b]of gaps)w.box((a+b)/2,-.02,-5.8,b-a,.03,8.5,'asphalt',{solid:false});
 w.col(0,0,-10,176,3.2,.3,{see:true});
 juma(w,-57,-11.9,10.8,0,{t:'軍事管制 禁止進入',f:-1});juma(w,-57,-8.6,10.8,.05,{col:0});juma(w,2,-11.9,12.4,0,{t:'前方海灘 禁止進入',f:-1});juma(w,2,-8.6,12.4,-.05,{col:0});for(const x of[-61,-53,-2.6,6.6])P.jersey(x,-6.4,0);
 // 木麻黃防風林：細高、略往內陸傾斜
 {const tm=new T.MeshStandardMaterial({color:0x4a3d31,roughness:.95}),fm=new T.MeshStandardMaterial({color:0x33463a,roughness:.95}),A=[];for(let x=-87;x<=87;x+=LO?4.6:3.1)for(const z of[-7.2,-3.6]){const X=x+(r()-.5)*2,Z=z+(r()-.5)*1.6;if(gaps.some(g=>X>g[0]-.6&&X<g[1]+.6))continue;A.push([X,Z,6.5+r()*4.5,r()*6])}
  const c=new T.SphereGeometry(1,LO?9:13,LO?7:10),p=c.attributes.position,v=new T.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const k=1+.20*Math.sin(v.x*7+v.y*5)+.16*Math.sin(v.z*9-v.y*4)+.10*Math.sin(v.x*15+v.z*13);v.multiplyScalar(k);p.setXYZ(i,v.x,v.y,v.z)}c.computeVertexNormals();{const n=c.attributes.normal,W=c.parameters.widthSegments+1;for(let j=0;j<n.count;j+=W){const a=j,b=j+W-1;for(const q of['x','y','z']){const g='get'+q.toUpperCase(),t='set'+q.toUpperCase(),m=(n[g](a)+n[g](b))/2;n[t](a,m);n[t](b,m)}}}const N=LO?3:5,a=new T.InstancedMesh(new T.CylinderGeometry(.07,.16,1,6),tm,A.length),b=new T.InstancedMesh(c,fm,A.length*N),d=new T.Object3D();
  A.forEach(([x,z,h,q],i)=>{d.position.set(x,h*.42,z-.2);d.rotation.set(-.07,q,0,'YXZ');d.rotation.set(0,0,0);d.scale.set(1,h*.86,1);d.updateMatrix();a.setMatrixAt(i,d.matrix);for(let k=0;k<N;k++){const u=k/(N-1),R=(1.15-u*.72)*(.85+.3*Math.sin(q+k*2));d.position.set(x+Math.sin(q+k*2.4)*.45*(1-u*.6),h*(.34+u*.60),z+Math.cos(q*2+k*1.9)*.45*(1-u*.6));d.scale.set(R,h*.17,R);d.rotation.set(Math.sin(q+k)*.2,q+k,Math.cos(q+k)*.2);d.updateMatrix();b.setMatrixAt(i*N+k,d.matrix)}});for(const m of[a,b]){m.castShadow=!LO;m.frustumCulled=false;w.add(m)}}
 // 其他路口
 juma(w,-86.6,-47,14,PI/2,{t:'道路封閉',f:1});juma(w,-83.4,-18,8,PI/2,{f:1});juma(w,51.2,-18,8,PI/2,{f:-1});juma(w,85.4,-46,18,PI/2,{t:'道路封閉',f:-1});
 for(const z of[-73,-93,-111,-129])for(const s of[-1,1])juma(w,s*79,z,6,PI/2,z==-73?{t:'禁止通行',f:-s}:{});
 juma(w,2,-145.6,12,0,{t:'前方封閉 請改道',f:1});juma(w,-32,-143.4,8,0,{f:1});juma(w,38,-143.4,8,0,{f:1});
 for(const[x,z,q]of[[-84.6,-51.5,1.5],[-84.8,-43,1.6],[83.2,-50,1.5],[83.4,-41,1.6],[-.6,-142.8,.1],[5,-143,-.1]])P.jersey(x,z,q)})}
