// 第六章後半：點數、托育營、分享會、配對公告、潛行帶人離開、突圍與下山追逐
// 場景補充 extra() 在 hill.js 的 build 裡呼叫；more() 回傳接在溪谷之後的關卡段落
import * as T from 'three';
import {Van} from './van.js';
import {folk,POSE,gearUp,Faction} from './mil.js';
import {makeChar,look,weaponMesh} from './models.js';
import {HOLD} from './actors.js';
import {carMesh} from './props.js';
import {rand,clamp,lerp,damp,smooth,angDiff,pick} from './util.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),PI=Math.PI,Z='周幹事',LAN='小嵐',ARM=0xf2eee2,YH='雅涵',NN='念念',TD='治安隊';
const HB=.45;// 椅面高度
// ---------- 時段 ----------
const LT={
 morn:{sk:'mist',sky:{top:'#6f8a94',hor:'#cfd2c8',glow:'#d8c49a',gd:[1,0,.2],moon:0,cloud:.55},fog:['#c6c9bd',.0125],amb:['#c9d3d0','#6f7358',1.95],moon:['#fff0d2',4.3,[.86,.55,-.1]],ex:.86,tint:[1,1.01,.97],sat:.98,fxa:.6,envk:1.5,al:.42,vm:.66},
 noon:{sk:'mist',sky:{top:'#6f8a94',hor:'#cfd2c8',glow:'#d8c49a',gd:[1,0,.2],moon:0,cloud:.55},fog:['#b4bab0',.0105],amb:['#c9d3d0','#6f7358',1.75],moon:['#ffe9c6',3.5,[.55,.85,.35]],ex:.86,tint:[1,1.01,.97],sat:.98,fxa:.6,envk:1.5,al:.42,vm:.66},
 dusk:{sk:'dusk',sky:{top:'#3c5068',hor:'#c79a70',glow:'#e08a48',gd:[-1,0,.2],moon:0,cloud:.6},fog:['#a08a74',.0115],amb:['#b6aba6','#6a5c48',1.35],moon:['#ffb478',3.4,[-.80,.42,.34]],ex:.88,tint:[1.05,1,.94],sat:1,fxa:.45,envk:1.2,al:.34,vm:.5,fark:.62},
 night:{sk:'night',sky:{top:'#0a1119',hor:'#1b2731',glow:'#22303a',gd:[1,0,0],moon:.8,md:[.4,.62,-.5],cloud:.5},fog:['#0f171d',.0165],amb:['#6f88a0','#1e221a',.78],moon:['#9ab8dc',1.05,[.4,.72,-.45]],ex:1.0,tint:[.96,1,1.05],sat:.9,fxa:.16,envk:.55,al:.10,vm:.26,fark:.10}};
const set=async(G,S,k)=>{S.lt9=k;await G.relight(LT[k]);const n=k=='night'||k=='dusk';for(const l of S.nl){l.on=n;if(l.bulb)l.bulb.visible=n}for(const g of S.ng9||[])g.visible=n};
// ---------- 場景 ----------
export function extra({w,K,P,S,hf,F,own,B,wd,bm}){const nl=S.nl=[],L=(x,y,z,I=12,d=11,c=0xffc27a,o={cone:0})=>{const l=w.lamp(x,y,z,c,I,d,o);nl.push(l);return l},cr=[.86,.82,.72],sgn={bg:'#7a6240',fg:'#d6cdb2'},wht={bg:'#e6e2d4',fg:'#2a2a26'};
 // 家庭小木屋兩間：獨立門鎖、熱水爐
 const cabin=(x0,nm,o={})=>{K.hut(x0,13,x0+6,19.5,2.7,{c:[.80,.72,.58],mat:'wood',rc:[.24,.32,.28],floor:'wood',cc:[.5,.42,.32],op:{s:[{at:3,w:1.5,h:2.1},{at:4.95,w:1.0,h:1,sill:1}],n:[{at:3,w:1.5,h:1,sill:1}]}});w.text(x0+1.35,1.75,19.64,1.1,.42,0,nm,sgn);
  w.cyl(x0+.55,1.0,19.9,.26,.95,'metal',{solid:false,c:[.78,.80,.80]});w.bar([x0+.55,0,19.9],[x0+.55,1.0,19.9],.025,'metal',{c:[.5,.5,.5]});w.bar([x0+.55,1.9,19.9],[x0+.55,3.3,19.9],.05,'metal',{c:[.45,.45,.45]});
  L(x0+3,2.3,20.1,9,8);L(x0+3,2.25,16,11,8);K.bench(x0+4.6,20.25,1.4,0)};
 cabin(-30,'陳家');cabin(-22,'林家');P.bed(-29,14.5,0);P.bed(-27.3,14.5,0);P.table(-25.1,15.2,1.1,.8);K.bench(-25.1,16.1,1.1,0);K.bench(-25.1,14.2,1.1,0);w.box(-29.6,0,18.3,.55,.85,1.6,'sqtile',{c:[.82,.86,.84],see:true});w.prop('thermos',-29.6,.85,18.0,.4,1);w.prop('bluebin',-28.6,0,18.9,.2,.8);B(-26.9,.006,17.4,2.4,.012,1.5,'fabric',[.50,.30,.24]);w.box(-24.4,0,18.6,.5,1.7,1.0,'wood',{c:[.48,.36,.24],see:true});
 for(const x of[-21,-19.3])P.bed(x,14.5,0);
 // 托育營
 K.hut(-29,24.6,-17,29.8,2.8,{c:[.90,.84,.66],rc:[.58,.40,.22],floor:'wood',op:{n:[{at:6,w:1.5,h:2.2},{at:2.4,w:1.8,h:1.0,sill:.9},{at:9.6,w:1.8,h:1.0,sill:.9}],e:[{at:2.6,w:1.4,h:1,sill:.9}]}});w.text(-23,2.62,24.42,2.6,.52,PI,'托　育　營',sgn);w.text(-20.1,1.9,24.46,1.5,.32,PI,'孩子是大家的孩子',wht);L(-23,2.5,24.1,8,7);L(-23,2.3,27.2,9,8);own(w,7301,r=>{const C=[[.80,.36,.26],[.88,.70,.26],[.36,.56,.46],[.34,.48,.66]];for(let i=0;i<22;i++){const t=i/21,x=lerp(-29,-9.4,t),y=2.95-Math.sin(t*PI)*.45;w.geo(S._fg||(S._fg=new T.ConeGeometry(.11,.24,3).rotateX(PI)),'fabric',{x,y:y-.12,z:23.9,ry:r()*.4,c:C[i%4]})}w.bar([-29,2.95,23.9],[-19.2,2.5,23.9],.006,'fabric',{c:[.6,.58,.5]});w.bar([-19.2,2.5,23.9],[-9.4,2.95,23.9],.006,'fabric',{c:[.6,.58,.5]});w.cyl(-9.4,0,23.9,.05,3.1,'wood',{c:wd})});
 for(const x of[-27,-25,-21,-19]){P.table(x,27.6,1.1,.6,.5);for(const z of[26.9,28.3])w.prop('wstool',x,0,z,x,.6)}
 // 沙坑與鞦韆：托育營東側
 B(-12.8,.0,27.2,4.2,.05,3.6,'sand',[.86,.78,.60]);for(const e of[-1,1]){w.box(-12.8,0,27.2+e*1.85,4.4,.20,.12,'wood',{solid:false,c:wd});w.box(-12.8+e*2.15,0,27.2,.12,.20,3.8,'wood',{solid:false,c:wd})}w.prop('bucket',-14.4,.05,28.5,1,1.2);P.junk('tyres',-15.6,28.9,0,2);
 // 積分兌換所：價目表、熱水爐、櫃檯
 K.shed(-14.6,13.4,-9.8,17.0,2.6,{c:[.44,.48,.44]});w.wall(-14.6,13.4,-9.8,13.4,2.6,'plaster',{c:cr});w.box(-12.2,0,16.9,4.4,1.0,.55,'wood',{c:[.56,.44,.30],see:true});w.text(-12.2,2.28,17.66,2.6,.46,0,'積 分 兌 換',sgn);w.text(-13.2,1.55,13.52,2.0,1.62,0,'熱水一桶　　180\n熱食一餐　　120\n床位一晚　　200\n飲水一壺　　 60\n肥皂一塊　　 90\n看診一次　1,500',wht);w.text(-10.9,1.6,13.52,1.5,1.05,0,'欠分者請先到\n後山報到',{bg:'#e6e2d4',fg:'#8a1f18'});w.cyl(-14.1,0,14.6,.45,1.7,'tank',{c:[.70,.74,.76]});w.cyl(-14.1,1.7,14.6,.10,1.4,'metal',{solid:false,c:[.4,.4,.4]});for(let i=0;i<4;i++)w.prop('thermos',-13.6+i*.34,1.0,16.9,i,1);P.junk('boxes',-10.5,14.2,.1,5);L(-12.2,2.35,15.6,11,9);
 // 積分榜：食堂旁
 {const x=-9.1,z=-10.4;for(const e of[-1.25,1.25])w.cyl(x,0,z+e,.05,2.5,'wood',{solid:false,c:wd});w.sign(x+.05,1.55,z,2.5,1.7,PI/2,(g,W,H)=>{g.fillStyle='#e3decb';g.fillRect(0,0,W,H);g.fillStyle='#6a5230';g.fillRect(0,0,W,H*.16);g.textBaseline='middle';const f=(s,w9=700)=>g.font=`${w9} ${H*s}px "ST Sans","Noto Sans TC",sans-serif`;g.fillStyle='#e6dcc0';g.textAlign='center';f(.095,900);g.fillText('本月積分',W/2,H*.085);const R=[['治安隊　陳佑任',38400],['幹部室　周',35200],['林家',12750],['糧倉　許家',9320],['十九號床　王',410],['三十一號床　李致晴',12],['七號床　張',-860],['二十二號床　蘇',-3040]];R.forEach(([n,v],i)=>{const y=H*(.235+i*.096);g.fillStyle=v<0?'#a32418':'#26261f';f(.066,700);g.textAlign='left';g.fillText(n,W*.06,y);g.textAlign='right';g.fillText(v.toLocaleString('en-US'),W*.94,y);g.fillStyle='rgba(60,50,30,.25)';g.fillRect(W*.05,y+H*.046,W*.9,1.5)})},{px:230})}
 // 舞台：感恩分享會
 {const y=.5,x0=4.4,x1=11.2,z0=12.4,z1=15.9;w.plat(x0,z0,x1,z1,y,'wood',{c:[.54,.43,.31]});w.box((x0+x1)/2,0,(z0+z1)/2,x1-x0,y-.01,z1-z0,'wood',{c:[.50,.40,.29],solid:false});w.plat(3.5,14,4.4,15.3,.26,'wood',{c:wd});w.box(3.95,0,14.65,.9,.25,1.3,'wood',{c:wd,solid:false});for(const x of[x0+.1,x1-.1])w.cyl(x,0,z1-.15,.07,4.1,'wood',{c:bm});w.bar([x0,4.0,z1-.15],[x1,4.0,z1-.15],.05,'wood',{c:bm});B((x0+x1)/2,y+.1,z1-.10,x1-x0-.3,3.3,.03,'fabric',[.80,.76,.64]);K.mark9((x0+x1)/2,2.75,z1-.13,1.5,PI);w.text((x0+x1)/2,3.66,z1-.14,4.6,.5,PI,'感 恩 分 享 會',{bg:'#7a6240',fg:'#e0d6b8'});w.cyl(x0+.7,y,z0+.5,.018,1.35,'metal',{solid:false,c:[.2,.2,.2]});S.mic=V(7.8,y,13.0);w.box(x1-.6,y,13.1,.6,.95,.6,'wood',{c:[.18,.18,.18],see:true});
  for(const x of[5.4,10.2]){w.cyl(x+(x<8?-1.5:1.6),0,11.2,.05,3.5,'wood',{c:wd});L(x+(x<8?-1.5:1.6),3.45,11.2,15,10,0xffd6a6)}L(7.8,3.8,z1-.9,7,7,0xffd09a).fx9=1;for(const[x,z]of[[2.9,7.2],[12.0,4.6],[6.9,1.6]]){w.cyl(x,0,z,.05,3.3,'wood',{c:wd});L(x,3.2,z,14,10,0xffc88e)}for(const z of[5.4,7.0,8.6])for(const x of[5.0,8.9])if(!(x>8&&z<6))K.bench(x,z,3.0,0);K.bench(9.6,5.4,1.7,0);S.st9=y}
 // 後山：挖石頭、燒炭。從托育營後面的小路上去
 w.raise(4,()=>{for(const[x,z,n]of[[-56,18,9],[-54,30,8],[-46,31.4,6]])own(w,(x*7|0)+7321,r=>{for(let i=0;i<n;i++)w.geo(S._rk2||(S._rk2=(()=>{const g=new T.IcosahedronGeometry(.42,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const f=.8+.35*Math.abs(Math.sin(p.getX(i)*9+p.getZ(i)*7));p.setXYZ(i,p.getX(i)*f,p.getY(i)*f*.8,p.getZ(i)*f)}g.computeVertexNormals();return g})()),'concrete',{x:x+(r()-.5)*2.4,y:.2+Math.max(0,(i-n*.6))*.28,z:z+(r()-.5)*2.0,ry:r()*6,c:[.58,.56,.50]});w.col(x,0,z,2.4,.8,2.0,{see:true})});
  // 炭窯
  w.geo(new T.SphereGeometry(1.7,20,10,0,PI*2,0,PI/2),'dirt',{x:-50,y:0,z:17,sy:.95,c:[.62,.44,.32]});w.col(-50,0,17,3.0,1.6,3.0);w.cyl(-50,1.4,17,.2,1.1,'metal',{solid:false,c:[.28,.26,.24]});B(-50,0,18.62,.8,.8,.14,'concrete',[.08,.07,.06]);L(-50,.7,19.2,10,7,0xff7a2a,{fire:true});
  // 工寮：竹欄、木閂
  K.shed(-57.4,21.4,-52.4,26.6,2.3,{c:[.42,.40,.36]});for(const q of[[-57.4,21.4,-52.4,21.4],[-57.4,26.6,-52.4,26.6],[-57.4,21.4,-57.4,26.6],[-52.4,21.4,-52.4,23.2],[-52.4,24.8,-52.4,26.6]])K.fence(...q,2.1);for(const z of[22.4,23.6,24.8,26])B(-55.6,.02,z,1.8,.06,.7,'fabric',[.40,.36,.28]);w.text(-52.3,2.0,22.3,1.4,.44,PI/2,'做工抵飯錢',{bg:'#e6e2d4',fg:'#8a1f18'});w.cyl(-46,0,27.6,.45,.9,'metal',{c:[.32,.34,.36]});K.bench(-44.6,20.6,1.5,PI/2);L(-46.5,2.6,20.6,10,9);w.cyl(-46.5,0,20.6,.05,2.7,'wood',{solid:false,c:bm});for(let i=0;i<5;i++)w.bar([-48.8+i*.16,0,28.8],[-48.9+i*.16,1.25,29.3],.02,'wood',{c:wd})});
 w.text(-33.4,1.6,20.0,1.5,.74,PI/2,'後山工作區\n非編組人員勿入',{bg:'#e6e2d4',fg:'#8a1f18'});w.bar([-33.45,0,20],[-33.45,1.9,20],.03,'wood');
 // 配對屋、致晴的通鋪
 K.hut(-10.5,-46.5,-4,-40,2.7,{c:[.86,.78,.66],mat:'wood',rc:[.50,.26,.22],floor:'wood',op:{e:[{at:3.2,w:1.1,h:2.1}],s:[{at:3.2,w:1.4,h:1,sill:1}]}});w.text(-3.84,1.8,-41.7,1.0,.40,PI/2,'新家　七',sgn);P.bed(-9.4,-45,0);P.table(-6.2,-45.2,1.2,.7);K.bench(-6.2,-44.4,1.2,0);L(-3.4,2.3,-42.6,9,8);L(-7.2,2.25,-43.2,10,8);
 w.text(-14.84,2.35,-32.6,1.5,.46,PI/2,'單身通鋪',sgn);P.bed(-19.9,-38.4,0);P.bed(-18.0,-38.4,0);P.bed(-19.9,-29.9,0);K.bench(-13.5,-31.2,1.8,PI/2);L(-14.4,2.4,-34,9,8);L(-14.4,2.4,-49,10,8);L(-18.4,2.2,-49,12,8);w.box(-18.0,.70,-49,.85,.06,1.7,'wood',{c:[.56,.44,.30],solid:false});for(const q of[-.75,.75])B(-18.0,0,-49+q,.7,.70,.06,'wood',wd);w.col(-18,0,-49,.85,.78,1.7,{see:true});for(let i=0;i<5;i++)B(-17.9+(i%2)*.02,.76+i*.003,-48.9+(i%3)*.02,.21,.003,.30,'plaster',[.93,.91,.84],{ry:i*.05});w.bar([-17.8,.785,-48.62],[-17.72,.785,-48.48],.006,'metal',{c:[.1,.1,.14]});K.bench(-18.9,-49,1.2,PI/2);w.text(-20.9,1.7,-49,2.0,.9,PI/2,'配對登記　須知\n一、完全自願\n二、尊重每個人的意思',{bg:'#e6e2d4',fg:'#2a2a26'});w.bar([-20.95,0,-49.9],[-20.95,2.2,-49.9],.03,'wood');w.bar([-20.95,0,-48.1],[-20.95,2.2,-48.1],.03,'wood');
 // 夜裡的路燈、牌樓的火
 {const y=hf.y(-2.6,62.6);w.cyl(-2.6,y-.2,62.6,.05,3.3,'wood',{solid:false,c:wd});L(-2.6,y+3.0,62.6,13,10)}for(const[x,z]of[[-8.6,22],[4.4,30],[-2.6,8.6],[10.9,-8],[3.2,-24],[2.4,-46],[-9.4,39],[4.6,47.6]]){w.cyl(x,0,z,.05,3.3,'wood',{c:wd});L(x,3.2,z,13,12)}w.fire(-6.2,0,47.2,.5);w.cyl(-6.2,0,47.2,.32,.5,'metal',{solid:false,c:[.25,.25,.25]});nl.push(w.lamps[w.lamps.length-1]);for(const l of nl){l.on=false;if(l.bulb)l.bulb.visible=false}
 for(const[x,z,t]of[[-31.6,22.8,'fern'],[-32.6,13.4,'areca'],[-15.6,20.4,'areca'],[-2.4,-36.8,'areca'],[-12.2,-46.2,'fern']])F.put(t,x,z,.9)}
// ---------- 積分簿 ----------
const LG={el:null,v:0,
 open(nm,v){let e=document.getElementById('pts');if(!e){e=document.createElement('div');e.id='pts';document.body.append(e)}e.innerHTML=`<i>${nm}</i><b></b><ul></ul>`;this.el=e;this.v=this.s=v;e.classList.toggle('neg',v<300);e.children[1].textContent=v.toLocaleString('en-US');e.classList.add('on')},
 add(t,d){const e=this.el;if(!e)return;const li=document.createElement('li');li.className=d<0?'m':'p';li.innerHTML=`<span>${t}</span><em>${d>0?'+':'−'}${Math.abs(d).toLocaleString('en-US')}</em>`;e.children[2].append(li);while(e.children[2].children.length>6)e.children[2].firstChild.remove();const a=this.v,b=this.v=a+d,t0=performance.now(),f=()=>{const k=clamp((performance.now()-t0)/500);e.children[1].textContent=Math.round(lerp(a,b,k)).toLocaleString('en-US');if(k<1&&this.v===b)requestAnimationFrame(f)};f();e.classList.toggle('neg',b<300)},
 set(v){this.v=v;const e=this.el;if(e){e.children[1].textContent=v.toLocaleString('en-US');e.classList.toggle('neg',v<300)}},
 off(){this.el?.classList.remove('on')}};
const book=async(G,L,w=.55)=>{for(const[t,d]of L){LG.add(t,d);G.audio.play('click',{v:.7,f:d<0?700:1300});await G.wait(w)}};
// ---------- 小工具 ----------
const shot=(l,p,fov=42,mood='emotion',o={})=>({look:V(...l),cut:1,pos:V(...p),fov,mood,...o});
const face=(n,f=40,m='emotion')=>({look:V(n.pos.x,n.pos.y+(n.seat?1.15:1.45)*(n.sc||1),n.pos.z),fov:f,mood:m});
const put=(n,x,z,y,o={})=>{n.mode='idle';n.sit=false;n.seat=o.seat||0;n.pose=o.pose||null;n.lookT=n.lookP=null;n.noGrip=true;n.pos.set(x,o.y??n.G.world.ground(x,z,o.h??6),z);n.yaw=y;n.vel.set(0,0,0);n.res?.();n.res=null;return n};
const sitP=(G,n)=>{const s=n.idleS;return t=>{const a=Math.sin(G.time*1.1+s)*.03;t.spine=[.10+a,0,0];t.head=[.06,Math.sin(G.time*.4+s)*.22,0];t.uaL=[-.62,-.10,.12];t.faL=[-.95,0,0];t.uaR=[-.62,.10,-.12];t.faR=[-.95,0,0]}};
const eatP=(G,n)=>{const s=n.idleS;return t=>{const a=Math.max(0,Math.sin(G.time*.9+s*3));t.spine=[.28,0,0];t.head=[.22+a*.1,0,0];t.uaL=[-.95,-.2,.1];t.faL=[-1.25,0,0];t.uaR=[-.90-a*.25,.22,-.1];t.faR=[-1.15-a*.75,0,0]}};
const clapP=(G,n)=>{const s=n.idleS;return t=>{const a=Math.sin(G.time*13+s)*.10;t.spine=[.05,0,0];t.head=[-.06,0,0];t.uaL=[-.80,-.34+a,.06];t.faL=[-1.35,0,0];t.uaR=[-.80,.34-a,-.06];t.faR=[-1.35,0,0]}};
const throwP=(G,n)=>{const s=n.idleS;return t=>{const u=((G.time*.9+s)%1.6)/1.6,k=u<.45?-smooth(0,.45,u):u<.62?lerp(-1,1,smooth(.45,.62,u)):1-smooth(.62,1,u);t.spine=[.06+k*.16,-k*.26,0];t.chest=[0,-k*.22,0];t.head=[-.05,0,0];t.uaR=[-1.5-k*.75,0,-.42];t.faR=[-1.05+Math.max(0,k)*.8,0,0];t.uaL=[-.55,-.15,.25];t.faL=[-.8,0,0]}};
const beatP=G=>t=>{const a=Math.sin(G.time*2)*.03;t.spine=[.42+a,0,0];t.head=[.46,Math.sin(G.time*.8)*.1,0];t.uaL=[.42,.10,.10];t.faL=[-.55,0,0];t.uaR=[.42,-.10,-.10];t.faR=[-.55,0,0]};
const tiredP=G=>t=>{const a=Math.sin(G.time*5.2)*.05;t.spine=[.62+a,0,0];t.head=[.10-a,0,0];t.uaL=[-.72,-.05,.16];t.faL=[-.35,0,0];t.uaR=[-.72,.05,-.16];t.faR=[-.35,0,0]};
const lowP=G=>t=>{const a=Math.sin(G.time*1.0)*.02;t.spine=[.44+a,0,0];t.head=[.42,0,0];t.uaL=[-1.0,-.34,.15];t.faL=[-1.45,0,0];t.uaR=[-1.0,.34,-.15];t.faR=[-1.45,0,0]};
const carryP=G=>t=>{t.spine=[-.06,0,0];t.head=[.10,0,0];t.uaL=[-.72,-.22,.16];t.faL=[-1.0,0,0];t.uaR=[-.72,.22,-.16];t.faR=[-1.0,0,0]};
// 五花大綁：繩圈繞過手臂，胸前交叉
const RM=new T.MeshStandardMaterial({color:0xb49a62,roughness:.95});RM._shared=true;
export function tie(G,n,k=1){const c=n.b.chest,A=(g,x,y,z,rx=0,ry=0,rz=0)=>{const e=new T.Mesh(g,RM);e.position.set(x,y,z);e.rotation.set(rx,ry,rz);e.castShadow=true;c.add(e);return e};for(let i=0;i<5;i++){const e=A(new T.TorusGeometry(.215,.0095,6,26),0,.10-i*.062,-.012,PI/2+(i%2?.05:-.04),0,0);e.scale.set((1.08-.02*i)*k,.80*(k>1?k*1.16:1),1)}for(const s of[-1,1])A(new T.CylinderGeometry(.0095,.0095,.40,6),s*.0,.03,.150*(k>1?1.5:1),-.10,0,s*.85);n.dropW?.();n.noFight=true;n.hit=()=>({});n.noGrip=true;n.pose=beatP(G);return n}
// 搬石頭的人
const stone=n=>{const e=new T.Mesh(new T.IcosahedronGeometry(.17,1),new T.MeshStandardMaterial({color:0x8d877a,roughness:.95}));e.position.set(0,1.02,.36);e.castShadow=true;n.fall.add(e);return e};
// 丟石頭：從人群飛向台上
function pelt(G,from,to,n=1){const g=pelt.g||(pelt.g=new T.IcosahedronGeometry(.045,0)),m=pelt.m||(pelt.m=new T.MeshStandardMaterial({color:0x7f7a6e,roughness:.95}));g._sharedGeo=m._shared=true;for(let i=0;i<n;i++){const a=pick(from).headP(V()),e=new T.Mesh(g,m),miss=Math.random()<.35,b=to.chest(V()).add(V(rand(-.18,.18)+(miss?rand(-.9,.9):0),rand(-.3,.2),miss?.9:0)),T0=.62+rand(.15),w=G.world;let t=-rand(.3);e.castShadow=true;w.add(e);e.visible=false;w.tick.push(dt=>{if(t>T0)return;t+=dt;if(t<0)return;const u=Math.min(1,t/T0);e.visible=true;e.position.lerpVectors(a,b,u);e.position.y+=Math.sin(u*PI)*1.1;e.rotation.x+=dt*9;if(t>T0){e.visible=false;G.audio.play(miss?'step':'thump',{p:b,v:miss?.5:.55,s:'wood'});G.fx.dust(b,V(0,.4,-1),4,[.34,.31,.27],.16);if(!miss)to.flinch(b.clone().sub(a).setY(0).normalize(),.55,pick(['chest','head','gut']),rand(-.3,.3))}})}}
const clean=(G,S)=>{for(const a of[...G.npcs,...G.enemies]){a.gone=true;a.dispose?.()}G.npcs.length=G.enemies.length=0;G.inter.length=0;G.ally=null;G.cine=null;G.obj('');for(const k of['y','n','q','x','z','az','g','D','ck','ms','rb','pp','pt'])S[k]=null;S.pp=0;S.quiet=1;S.raid=0;G.sight=0;G.save.lan=1};
// ---------- 段落 ----------
export function more({Y,Q,Cult,guard,people,fw,mist}){
 const base=async(G,S,t)=>{clean(G,S);const F=new Cult(G);F.arm=0;F.pn=-99;await set(G,S,t);return F};
 const home=(G,S)=>{S.y=G.npc('yahan',-25.9,15.2,0);S.n=G.npc('niannian',-25.3,16.1,0);S.y.hit=S.n.hit=()=>({});S.y.noFight=S.n.noFight=true};
 const zh=(G,S,x,z,y)=>{const q=S.q=G.npc('zhi2',x,z,y);q.noFight=true;q.hit=()=>({});q.noGrip=true;q.arm('mp5');q.wm.visible=false;return q};
 const mk=(G,k,x,z,y,o={})=>{const n=folk(G,x,z,y,o);n.pos.y=o.y??G.world.ground(x,z,6);return n};
 const cf=(G,x,z,y,o={})=>mk(G,'cult',x,z,y,{k:'cult',...o});
 const nm=(G,S,k,x,z,y)=>{const n=G.npc(k,x,z,y);n.kind=k;n.fr=1;n.noFight=true;n.hit=()=>({});n.pos.y=G.world.ground(x,z,6);return n};
 const at=(p,x,z,y,o={})=>{p.pos.set(x,o.y??p.G.world.ground(x,z,o.h??6),z);p.yaw=y;p.pitch=o.p||0;p.vel.set(0,0,0);p.want=false;p.hol=o.hol??1;p.shU=false};
 const vanAt=(G,S,x,z,ry)=>{if(!S.van){S.van=new Van(G,x,z,ry,{c:'#a9b3ac',pas:'zhi2'})}const v=S.van;v.on=false;v.pos.set(x,S.hf.y(x,z),z);v.yaw=ry;v.v=0;v.tilt(1);v.place();return v};
 // 台下的人：坐在長凳上
 const SEAT=[[3.9,5.4],[4.7,5.4],[5.6,5.4],[9.2,5.4],[10.1,5.4],[3.8,7],[4.8,7],[5.9,7],[7.9,7],[8.9,7],[10,7],[4.1,8.6],[5.2,8.6],[6.1,8.6],[8,8.6],[9.1,8.6],[10,8.6]];
 const crowd=(G,S)=>{const lo=G.q.low?10:17;S.C=SEAT.slice(0,lo).map(([x,z])=>{const n=cf(G,x,z,0,{seat:HB});n.pose=sitP(G,n);n.lookP={x:7.8,y:1.9,z:13};return n});return S.C};
 const zhou=(G,S)=>{const n=S.z=nm(G,S,'yg',7.8,13.0,PI);n.pos.y=S.st9;return n};
  return[
 // ==== 4：安頓 ====
 async(G,S)=>{const p=G.player,w=G.world;G.fdv=1;G.fadeT=1;const F=await base(G,S,'morn');people(G,S,1);S.quiet=1;home(G,S);put(S.n,-25.0,14.2,0,{seat:HB});S.n.pose=eatP(G,S.n);put(S.y,-26.3,15.5,-.5,{pose:POSE.stand(G,S.y)});at(p,-27.4,17.4,-.55);S.y.lookP={x:-27.4,y:1.5,z:17.6};G.music('calm');
  await G.card('幾天後','小木屋','有門，有鎖，晚上有熱水');await G.fade(0,1);
  await G.say([[NN,'爸爸你看！我們家有門！可以鎖的！'],[YH,'她昨天鎖了十幾次。'],[YH,'熱水一轉就有。我洗了二十分鐘，沒有人在外面敲門。']],{cine:shot([-25.6,1.05,15.7],[-27.6,1.5,17.9],46,'emotion',{hope:true})});
  LG.open('陳家　積分簿',6240);await G.say([[YH,'今天還是去撿菜、分菜。坐著做的，中午就收工。'],[Y,'一天多少？'],[YH,'一百五。他們說你那邊才是大的，我這個算零用錢。'],[YH,'念念送去托育營。免費的，早上送、傍晚接，裡面有十幾個小孩。']],{cine:shot([-26.1,1.4,15.3],[-27.9,1.5,16.9],40,'emotion',{hope:true})});LG.off();
  fw(S.n,1.0,-.5);fw(S.y,1.5,.9);G.obj('送念念去對面的托育營',[-23,22.9]);const bo=mk(G,'',-22.3,23.7,PI-.3,{k:'cultf'});for(const[x,z,k]of[[-26,27.2,'kg'],[-20,26.9,'kb']]){const c=nm(G,S,k,x,z,0);c.pose=POSE.stand(G,c)}await G.ev(()=>Math.hypot(p.pos.x+23,p.pos.z-22.6)<2.6);G.obj('');bo.lookT=p;
  await G.say([['保育員','念念早安。今天要唱新的歌喔。'],[NN,'是什麼歌？'],['保育員','感謝山的歌。學會了有點心。'],['保育員','爸爸媽媽放心去做工。白天都交給我們。']],{cine:face(bo,44)});S.n.mode='idle';S.n.goto(-23,26.6,2).then(()=>{S.n.yaw=0});S.y.mode='idle';S.y.lookT=p;await G.say([[YH,'她沒有回頭耶。'],[Y,'……是好事。'],[YH,'嗯。是好事。']],{cine:face(S.y,42)});S.y.lookT=null;S.y.goto(-2,24,2).then(()=>S.y.goto(6.6,33.2,2));
  // 隊部領點數
  const od=mk(G,'',17.6,-14.4,-PI/2,{k:'cult3'});G.obj('到治安隊隊部報到',[13.6,-14.5]);S.quiet=0;await G.ev(()=>Math.hypot(p.pos.x-14.4,p.pos.z+14.5)<3);S.quiet=1;G.obj('');od.lookT=p;LG.open('陳家　積分簿',6240);
  await G.say([['值班的隊員','陳先生，早。昨天那一班的先記給你。']],{cine:face(od,42)});await book(G,[['巡邏一班',2000],['幹部加給',1500]],.7);
  await G.say([[Y,'……一天三千五？'],['值班的隊員','一般隊員八百。你不一樣，老師特別交代的。'],[Y,'我太太撿菜一天一百五。'],['值班的隊員','會撿菜的人多，會打仗的人少嘛。很公平。']],{cine:face(od,40)});LG.off();
  // 後山
  G.obj('把飯桶送到後山的工作區',[-46,24],'從托育營旁邊的小路上去');const s1=nm(G,S,'pla',-48,27,1.2);s1.kind='serf';s1.dropW();s1.pose=carryP(G);const k1=stone(s1);let g9=1;(async()=>{while(g9&&G.world===w){await s1.goto(-53.4,29.2,1.0);if(!g9)break;k1.visible=false;s1.pose=tiredP(G);await G.wait(2.2);s1.pose=carryP(G);k1.visible=true;await s1.goto(-47.6,26,1.0);await G.wait(.6)}})();
  const s2=nm(G,S,'off',-53.6,19.4,-2.2);s2.pose=POSE.work(G,s2);const s3=mk(G,'',-47.6,30.4,.4,{k:'civ'});s3.pose=POSE.work(G,s3);s3.kind='civ';const gd=guard(F,-45.2,20.9,-1.2,'shotgun',{lk:'cultm'});gd.pos.y=4;gd.o.home=[-45.2,20.9];guard(F,-51,22.6,1,'estick').pos.y=4;
  await G.ev(()=>p.pos.x<-43.5&&p.pos.z>12);G.obj('和那個共軍俘虜說話',[-50,27]);await G.ev(()=>s1.pos.distanceTo(p.pos)<3.4);g9=0;G.obj('');s1.mode='idle';s1.res?.();s1.res=null;s1.pose=tiredP(G);k1.visible=false;s1.lookT=p;
  await G.say([['降兵','……是你。'],[Y,'有吃飯嗎？'],['降兵','有。一天兩頓，稀的，可是是熱的。'],['降兵','他們說，石頭搬完，飯錢抵掉，就可以走。'],[Y,'還要搬多久？']],{cine:face(s1,42)});gd.lookT=p;
  await G.say([['看守的隊員','做到抵完為止啊。'],[Y,'他來的時候欠多少？'],['看守的隊員','八百。現在一千一。'],[Y,'……怎麼越做越多？'],['看守的隊員','飯每天都要吃嘛。']],{cine:face(gd,40,'tension')});
  await G.say([[Y,'（比一槍打死好。……應該，是比較好。）'],[Y,'（旁邊那兩個不是軍人。手上沒有繭。）']]);await G.fade(1,1.2);
  // 晚上：想留下來
  await set(G,S,'night');put(S.n,-24.75,14.2,0,{seat:HB,pose:eatP(G,S.n)});put(S.y,-25.5,14.2,0,{seat:HB});S.y.pose=sitP(G,S.y);at(p,-27.2,16.6,-1.1);p.pos.y=w.ground(-27.2,16.6,1);G.cine=shot([-25.2,1.05,14.5],[-26.9,1.5,17.1],42,'emotion',{hope:true});await G.fade(0,1);
  await G.say([[NN,'爸爸，我今天會唱了！「感謝山，感謝——」'],[YH,'先把飯吃完。'],['','門鎖著。水是熱的。念念的頭髮有肥皂的味道。',5],[Y,'（乾脆就留在這裡，等戰爭結束。）'],['','那是他第一次這樣想，而且沒有覺得不對。',5]],{cine:shot([-25.2,1.05,14.5],[-26.9,1.5,17.1],38,'emotion',{hope:true})});await G.fade(1,1.2);
  // ---- 致晴 ----
  clean(G,S);new Cult(G).arm=0;await set(G,S,'noon');const q=zh(G,S,-12.2,18.1,PI),ck=mk(G,'',-12.0,16.1,0,{k:'cultf'});p.hol=1;at(p,-9,20,0);q.lookT=ck;cf(G,-16.5,21,1,{p:'talk'});
  const c1=shot([-12.1,1.3,17.2],[-9.3,1.6,19.5],42,'emotion',{hope:true});G.cine=c1;await G.card('李致晴','第一天','');await G.fade(0,.9);LG.open('三十一號床　李致晴',0);LG.add('歡迎積分',3000);
  await G.say([['兌換所的婦人','歡迎積分三千，先給妳。做多少，記多少，用多少，扣多少。'],[Q,'所以就是……把錢換成點數？'],['兌換所的婦人','對。沒有人情，也沒有特權。最公平了。']],{cine:c1});await book(G,[['毛巾',-20],['牙刷',-10],['拖鞋',-30]]);
  await G.say([[Q,'好便宜喔。'],[Q,'（不用看誰的臉色。比外面好懂多了。）']],{cine:shot([-12.2,1.45,18.1],[-11.0,1.5,16.2],38,'emotion',{hope:true})});await G.fade(1,.7);
  await set(G,S,'dusk');G.cine=shot([-12.1,1.3,17.2],[-15.2,1.7,19.9],42,'tension');await G.fade(0,.7);await G.say([['','第四天。',2.4]],{cine:G.cine});await book(G,[['熱水一桶',-180],['熱食　兩餐',-240],['床位一晚',-200],['飲水',-60],['熱水一桶',-180],['熱食　兩餐',-240],['床位一晚',-200],['肥皂',-90]],.34);
  await G.say([[Q,'等一下。熱水前天不是十點嗎？'],['兌換所的婦人','前三天是體驗價啊。牌子上都有寫。'],[Q,'飯也要扣？食堂不是給大家吃的？'],['兌換所的婦人','第一碗粥是老師請的。後面當然要算。不然對做工的人不公平，對不對？']],{cine:shot([-12.0,1.45,16.4],[-12.9,1.5,18.9],36,'tension')});await G.fade(1,.7);
  // 體能測試
  await set(G,S,'noon');put(ck,0,-90,0);const ex=mk(G,'',11.9,-16.6,-.6,{k:'cult3'});ex.pose=POSE.arms(G,ex);put(q,11.0,-15.2,2.6);q.sit=1;q.pose=tiredP(G);at(p,8.5,-13,0);for(const[x,z]of[[10.4,-18],[13.2,-18.2]])cf(G,x,z,.2,{k:'cultm',p:'stand'});const sb=new T.Mesh(new T.CapsuleGeometry(.19,.62,6,14).rotateZ(PI/2),new T.MeshStandardMaterial({color:0x8a7a58,roughness:.95}));sb.position.set(10.2,.19,-14.7);sb.castShadow=true;w.add(sb);G.cine=shot([11.3,1.05,-15.8],[8.7,1.25,-13.4],44,'tension');await G.fade(0,.7);
  await G.say([['','第六天。治安隊體能測試。',3],['考核的隊員','引體向上十二下。妳做了十下。'],['考核的隊員','四十公斤沙包上坡。妳慢了二十秒。'],[Q,'我拿槍，從高雄一路打到這裡。你可以去問陳大哥。'],['考核的隊員','標準是一樣的，男的女的都一樣。'],[Q,'有女生過過嗎？'],['考核的隊員','目前還沒有。']],{cine:G.cine});sb.visible=false;await G.fade(1,.6);
  // 一般勞務
  put(ex,0,-90,0);put(q,17.8,24.2,-2.2);q.pose=POSE.work(G,q);for(const[x,z]of[[18.0,28],[17.7,20.4]])cf(G,x,z,rand(6),{k:'cultf',p:'work'});at(p,7.9,16.6,0);G.cine=shot([17.8,1.1,24.2],[15.4,1.7,16.2],30,'emotion');await G.fade(0,.7);await book(G,[['除草　一日',150],['熱食　兩餐',-240],['床位一晚',-200],['撿菜　一日',150],['熱食　一餐',-120],['床位一晚',-200]],.42);
  await G.say([[Q,'（做一天一百五。睡一晚兩百。）'],[Q,'（……我不吃飯，也是負的。）']],{cine:shot([17.8,1.25,24.2],[16.6,1.45,26.0],34,'tension')});LG.add('熱水一桶',-180);LG.add('飲水　三日',-180);LG.add('床位　四晚',-800);LG.add('撿菜　半日',82);LG.set(12);await G.fade(1,.8);
  // 傍晚：小嵐來勸
  await set(G,S,'dusk');put(q,-13.5,-31.7,PI/2,{seat:HB});q.pose=lowP(G);const X=S.x=nm(G,S,'xl',-9.6,-27.4,-2.4);X.pose=carryP(G);{const b=new T.Mesh(new T.CylinderGeometry(.09,.07,.07,16),new T.MeshStandardMaterial({color:0xe2dccb,roughness:.6}));b.position.set(0,1.10,.38);b.castShadow=true;X.fall.add(b);S.bw=b}at(p,-10.2,-33.4,0);const c2=shot([-13.4,1.0,-31.2],[-10.6,1.35,-32.9],40,'emotion');G.cine=c2;await G.fade(0,.9);await X.goto(-12.4,-30.7,1.6);X.lookT=q;q.lookT=X;
  await G.say([[LAN,'妳今天又沒去食堂。'],[Q,'……我不餓。'],[LAN,'騙人。妳餓的時候會一直摳指甲。'],['','小嵐把碗放到她手裡。粥還在冒煙。',4]],{cine:c2});S.bw.position.y=-9;X.lookT=null;put(X,-13.5,-30.7,PI/2,{seat:HB});X.pose=sitP(G,X);q.pose=eatP(G,q);X.lookT=null;const c3=shot([-13.5,1.15,-31.2],[-11.3,1.3,-31.0],44,'emotion'),cx=shot([-13.5,1.2,-30.7],[-12.0,1.3,-31.7],34,'emotion'),cq=shot([-13.5,1.15,-31.7],[-12.0,1.3,-30.6],34,'tension');
  await G.say([[LAN,'妳剩多少？'],[Q,'十二。'],[LAN,'十二天？'],[Q,'十二點。'],[LAN,'…………']],{cine:c3});
  await G.say([[LAN,'簽了之後每天也發很多點數，連房子都能優先選，還有穩定熱水。'],[LAN,'重點是規定上完全不強迫一定要跟伴侶發生關係，一切自由。'],[LAN,'妳就當作換一張床睡。']],{cine:cx});
  await G.say([[Q,'那妳呢？妳跟他……'],[LAN,'阿哲人很好。他睡地上，會幫我提水。'],[LAN,'致晴，我不是要妳變成我。我是不想看到妳變成負的。'],[Q,'負的會怎樣？'],[LAN,'……妳不要變成負的就好了。']],{cine:cx});
  await G.say([['','她講得很清楚，一條一條，像以前幫致晴對帳的時候一樣。',5],[Q,'（她說的每一句，我都找不到哪裡不對。）'],[Q,'……我想一下。']],{cine:cq});await G.fade(1,1);
  // 夜裡：走到登記處門口（操作致晴）
  clean(G,S);new Cult(G).arm=0;await set(G,S,'night');S.quiet=1;const rg=mk(G,'',-18.9,-49.0,PI/2,{k:'cultf'});rg.seat=HB;rg.pose=sitP(G,rg);at(p,-12.6,-36.4,.1);G.music('none');await G.card('當天晚上','李致晴','');await G.fade(0,1.1);LG.el.classList.add('on');G.obj('走到配對登記處',[-13.5,-49]);G.ui.hint('你現在是李致晴');
  await G.ev(()=>p.pos.z<-41);await G.say([[Q,'（只是一張紙。簽名，領點數，洗一個熱水澡。）']]);await G.use(-14.6,1.2,-49,'推開門',{r:2.0});G.obj('');LG.off();const cd=shot([-15.4,1.35,-49],[-12.6,1.5,-48.3],40,'tension');
  await G.say([['','門沒有鎖。裡面的燈很亮，桌上放著一疊表格，和一支筆。',5],[Q,'（姓名。年齡。有沒有病史。）'],[Q,'（最後一行是空的。「配對對象，由幹部室安排。」）']],{cine:cd});
  await G.say([[Q,'（……會是誰？）'],[Q,'（那個顧車的？考核我的那個？還是一個，我連臉都沒看過的人？）'],['','她的手放在門上，放了很久。',4],[Q,'…………'],[Q,'（……再撐一天。明天再說。）']],{cine:{...cd,fov:32}});{let u=0;w.tick.push(dt=>{if(u<1.6){u+=dt;p.pos.x+=dt*.9}})}G.audio.play('step',{s:'dirt',v:.6});await G.wait(1.2);await G.fade(1,1.4)},

 // ==== 5：一週後、分享會 ====
 async(G,S)=>{const p=G.player,w=G.world;G.fdv=1;G.fadeT=1;const F=await base(G,S,'dusk');G.music('none');await G.say([['','一週後。',3]]);people(G,S,1);S.quiet=1;home(G,S);put(S.y,-6.0,22.8,-PI/2);fw(S.y,1.4,1.0);at(p,-7.4,21.9,PI/2);
  // 孩子們
  const kg=nm(G,S,'kg',-13.0,26.5,.65),kb=nm(G,S,'kb',-14.2,27.5,1.25),vk=nm(G,S,'kp',-11.7,28.3,-2.6);put(S.n,-11.9,25.9,.1);vk.sit=1;vk.pose=t=>{const a=Math.sin(G.time*6)*.02;t.spine=[.50+a,0,0];t.head=[.42,0,0];t.uaL=[-1.5,-.3,.2];t.faL=[-1.9,0,0];t.uaR=[-1.5,.3,-.2];t.faR=[-1.9,0,0]};for(const k of[kg,kb,S.n])k.pose=throwP(G,k);const bx=new T.Mesh(new T.BoxGeometry(.24,.07,.16),new T.MeshStandardMaterial({color:0xa9aeb2,metalness:.5,roughness:.4}));bx.position.set(-12.2,.10,27.6);bx.rotation.set(.3,.6,.9);w.add(bx);let hz=1;w.tick.push(dt=>{if(hz&&G.world===w&&!G.cine&&Math.random()<dt*1.4)pelt(G,[kg,kb,S.n],vk,1)});
  await G.fade(0,1);G.obj('和雅涵一起去接念念',[-13,24.4]);const g1=G.say([[YH,'今天他們說我手腳快，多給了二十點。'],[Y,'腰還好嗎？'],[YH,'坐著做的，哪有什麼腰。……你聽，在笑呢。']]);
  await G.ev(()=>Math.hypot(p.pos.x+13,p.pos.z-26)<6.4);await g1;G.obj('');const ck=shot([-12.5,.62,27.0],[-9.5,1.55,24.9],50,'tension');
  await G.say([['托育營的男孩','你們家是負的！負的不可以玩沙！'],['托育營的女孩','離遠一點，碰到會變窮！'],[NN,'負的小孩，走開！']],{cine:ck});hz=0;
  await G.say([[YH,'……念念？']],{cine:{...ck,fov:36}});for(const k of[kg,kb,S.n]){k.pose=null;k.lookT=p}
  S.y.mode='idle';S.y.goto(-12.5,24.7,3).then(()=>S.y.lookT=S.n);await G.say([[NN,'媽媽！'],[YH,'妳在做什麼？'],[NN,'老師說，他們家欠大家的點數，不能跟我們一起坐。'],[YH,'所以妳就拿沙子丟他？'],[NN,'大家都有丟啊。']],{cine:shot([-12.2,1.1,25.3],[-10.6,1.25,27.9],46,'tension')});
  await G.say([[Y,'跟他說對不起。'],[NN,'可是……'],[Y,'陳念念。'],[NN,'……對不起。'],['瘦小的男孩','沒關係。'],['瘦小的男孩','媽媽說不可以生氣。生氣會扣分。']],{cine:shot([-11.8,.62,28.2],[-12.6,1.05,25.9],38,'emotion')});
  await G.say([['','佑任把便當盒撿起來。裡面本來就是空的。',5],[Y,'（一個禮拜。她才來這裡一個禮拜。）']],{cine:shot([-12.2,.2,27.6],[-11.5,1.1,26.0],36,'emotion')});G.audio.play('radio',{l:1.4,p:S.spk});G.ui.bark('廣播','各位家人，感恩分享會十分鐘後開始。請到廣場集合。');await G.wait(1.6);await G.fade(1,1);
  // 分享會
  clean(G,S);const F2=new Cult(G);F2.arm=0;await set(G,S,'night');const C=crowd(G,S),zn=zhou(G,S);home(G,S);put(S.y,8.6,3.7,0);put(S.n,8.1,3.5,0);const q=zh(G,S,5.6,3.6,0);const X=S.x=nm(G,S,'xl',3.7,3.9,0);guard(F2,11.9,9.6,-PI/2,'estick',{lk:'cultm'});guard(F2,2.4,9.8,PI/2,'xbow',{lk:'cultm'});at(p,7.0,3.3,PI);G.cine=shot([7.8,1.9,14],[7.2,1.75,3.0],46,'emotion');for(const n of C)n.pose=clapP(G,n);G.music('calm');await G.fade(0,1.2);const cs=shot([7.8,1.95,13.2],[6.6,1.9,8.9],40,'emotion'),cw=shot([7.6,1.7,13.6],[7.0,2.3,3.3],48,'tension');
  await G.say([[Z,'謝謝。謝謝林家，今天多做了四十個便當。'],[Z,'也謝謝陳先生。溪谷那邊安靜了，大家這禮拜都睡得很好。']],{cine:cs});await G.say([['','所有人都轉過頭來，對著他鼓掌。',4],[NN,'是爸爸！']],{cine:shot([7.0,1.2,7.2],[7.3,1.7,2.4],54,'emotion',{hope:true})});for(const n of C)n.pose=sitP(G,n);
  await G.say([[Z,'不過，有感謝，就要有反省。'],[Z,'今天，有一個人要跟大家道歉。']],{cine:cs});G.music('iron');
  const bad=S.bad=nm(G,S,'suit',8.9,13.3,PI);tie(G,bad);bad.pos.y=S.st9;bad.sit=1;const ga=guard(F2,10.1,13.6,PI,'estick',{lk:'cultm'}),gb=guard(F2,6.2,13.8,PI,'estick',{lk:'cultm'});ga.pos.y=gb.pos.y=S.st9;ga.o.home=gb.o.home=null;zn.pos.set(7.1,S.st9,12.9);const cb=shot([8.7,1.3,13.3],[7.0,1.8,9.6],38,'tension');
  await G.say([[Z,'這個人，是舊政府的高官。'],[Z,'他把我們部隊的位置，一個一個賣給敵軍。再寫一張命令，叫國軍去那裡守。'],[Z,'去送死。'],['被綁的人','不是……我沒有……我只是……']],{cine:cb});
  await G.say([[Z,'海邊死了多少人？在座的，誰家裡沒有人在海邊？'],[Z,'他欠的，不是點數。是命。'],['居民','叛徒！'],['居民','還我兒子！']],{cine:shot([7.2,1.6,8],[7.6,2.1,14.6],52,'tension')});
  // 丟石頭
  G.music('fury');for(const n of C){n.seat=0;n.pose=throwP(G,n)}let on=1;w.tick.push(dt=>{if(on&&G.world===w&&Math.random()<dt*7)pelt(G,C,bad,1)});G.audio.play('shout',{p:C[6].pos});
  await G.say([['','第一顆石頭打在台板上。第二顆沒有。',3.6]],{cine:cw});G.audio.play('heart',{});
  await G.say([[Y,'（阿凱。小閔。整個排。）'],[Y,'（原來是你。）'],[Y,'（坐在辦公室裡，寫一張紙，就叫我們去那片沙灘的人，是你。）']],{cine:{...cb,fov:30}});G.audio.play('heart',{});
  await G.say([[Y,'丟啊！'],[Y,'再丟！讓他也知道，趴在那裡不能動是什麼感覺！']],{cine:{...cb,fov:26}});
  S.y.lookT=p;G.music('none');await G.say([[YH,'佑任。'],[YH,'佑任！'],[YH,'你手上，那是什麼？']],{cine:shot([8.6,1.45,3.7],[7.2,1.55,4.9],34,'tension')});
  await G.say([['','他低下頭。手裡有一顆石頭。',4],['','他不記得是什麼時候撿的。',4],[NN,'爸爸……你好可怕。']],{cine:shot([8.1,.95,3.5],[7.1,1.35,4.6],34,'emotion')});G.audio.play('thump',{v:.5});on=0;
  await G.say([[Y,'…………'],[Z,'好了，好了。老師說，打是為了讓他記得，不是為了讓他死。'],[Z,'帶去後山。欠大家的，慢慢還。']],{cine:cs});await G.fade(1,.7);
  // 隊部交班：聽到實話
  for(const n of[bad,ga,gb]){put(n,-50,24,0)}for(const n of C){const i=C.indexOf(n);n.seat=HB;n.pose=sitP(G,n);put(n,...SEAT[i],0,{seat:HB});n.pose=sitP(G,n);n.lookP={x:7.8,y:1.9,z:13}}const t1=mk(G,'',19.4,-13.3,2.6,{k:'cultm',p:'arms'}),t2=mk(G,'',21.2,-13.2,-2.4,{k:'cult3',p:'talk'});t1.lookT=t2;t2.lookT=t1;at(p,9.2,-3.4,-.6);p.yaw=-.55;await G.fade(0,.9);G.obj('中場休息。到隊部交班',[13.4,-14.5]);
  await G.ev(()=>Math.hypot(p.pos.x-13.2,p.pos.z+14.5)<2.7);G.obj('');await G.say([['','門半開著。裡面有人在講話。',3],['年輕的隊員','剛剛那個，真的是什麼高官喔？'],['年長的隊員','屁啦。戶政事務所蓋章的。公務員而已。'],['年輕的隊員','那西裝……'],['年長的隊員','幹部室借他穿的。']],{cine:shot([20.3,1.45,-13.4],[14.2,1.6,-14.9],32,'tension')});
  await G.say([['年長的隊員','他太太生病，看診一次一千五。扣到負三千，做一般的，做到死都還不完。'],['年長的隊員','前天晚上想翻牆出去，在溪邊被抓到。'],['年輕的隊員','那通敵是……'],['年長的隊員','跑出去，被外面的人抓到，就會講出我們在哪裡。這不是通敵是什麼？']],{cine:shot([21.1,1.45,-13.2],[18.0,1.55,-15.3],32,'tension')});
  await G.say([['','他站在門外。手心裡還有石頭的沙。',5],[Y,'（我叫他們丟的。）'],[Y,'（……是我叫他們丟的。）']],{cine:{look:V(15.2,.9,-14.5),fov:46,mood:'emotion'}});G.ui.bark(Z,'（廣播）各位家人，請回座。還有一件事要提醒大家。');G.obj('回到廣場',[7,4.2]);await G.ev(()=>Math.hypot(p.pos.x-7,p.pos.z-4)<3.4);G.obj('');
  // 公告
  zn.pos.set(7.8,S.st9,13);for(const k of[S.y,q])k.lookT=null;const cz=shot([7.8,1.98,13],[6.9,1.85,9.6],34,'tension');
  await G.say([[Z,'各位家人，提醒一下，本週五就是這個月的例行配對日了。'],[Z,'就像我們當初立下的規矩，為了促進人口復甦、打破傳統家庭帶來的生育阻力，所有成年男女每個月都要參加「繁殖配對」一次。'],[Z,'這次如果配對到高階幹部，一樣能額外拿高額點數！']],{cine:cz});for(const n of C)n.pose=clapP(G,n);
  await G.say([['','沒有人抬頭。有人在折衣角，有人在鼓掌，像聽到明天會停水。',5.5]],{cine:shot([7,1.1,7],[7.4,1.9,12.0],50,'tension')});at(p,7.0,4.9,0);S.y.lookT=p;q.lookT=p;await G.fade(1,.3);await G.fade(0,.3);
  await G.say([[YH,'他剛剛……說什麼？'],[Q,'所有人。他說所有人。'],[YH,'佑任，我們是夫妻。']],{cine:shot([7.9,1.4,3.7],[6.7,1.55,5.2],46,'tension')});await G.fade(1,.5);for(const n of C)put(n,rand(-8,-2),rand(8,16),0,{pose:null});put(zn,7.6,5.0,PI,{h:.4});at(p,7.3,2.8,PI);zn.lookT=p;await G.fade(0,.5);const cy=shot([7.6,1.45,5.0],[6.8,1.6,2.7],36,'tension');
  await G.say([[Z,'啊，陳先生，嚇到你們了吧。'],[Z,'本來想等你們住習慣再說的。剛來的人，一開始都比較不能接受。'],[Y,'我有太太。'],[Z,'當然，當然。沒有人要拆散你們。一個月一次而已。'],[Z,'前三個月可以先不用。之後為大局著想，還是要參加。']],{cine:cy});
  await G.say([[YH,'如果不要呢？'],[Z,'也可以啊，完全尊重。用點數扣抵就好。'],[Y,'多少？'],[Z,'一個人一次，三萬。'],[Z,'兩位的話，六萬。……大家都做得到的事，陳先生，不難的。']],{cine:{...cy,fov:30}});
  await G.say([['','念念牽著他的手，在哼那首歌。',4.5]],{cine:shot([8.1,.95,3.5],[7.2,1.2,4.9],36,'emotion')});await G.fade(1,1.6)},

 // ==== 6：白天的治安隊任務 ====
 async(G,S)=>{const p=G.player,w=G.world,D=G.save.diff;G.fdv=1;G.fadeT=1;const F=await base(G,S,'noon');at(p,1.0,76.6,PI,{hol:0,h:0});F.pn=-9;S.bar.rotation.z=1.15;S.bar.box.on=false;w.rebuild();vanAt(G,S,-9,-70,0).mesh.visible=false;const gy=(x,z)=>w.ground(x,z,0);
  const M=[[-2.6,78.6,'t65'],[2.4,78.4,'shotgun'],[-5.4,80.6,'xbow'],[5.6,80.4,'estick']].map(([x,z,k])=>{const m=guard(F,x,z,0,k,{hp:260});m.pos.y=gy(x,z);m.o.leash=26;return m}),hd=M[0];hd.lookT=p;G.item('ammo',-6.9,86.6,{y:-.82,cal:'556',n:60});G.item('ammo',-6.5,86.5,{y:-.82,cal:'38',n:12});G.item('heal',-7.3,86.6,{y:-.82});G.item('heal',-4.2,84.6,{y:-1.5});G.item('bang',-6.2,86.7,{y:-.82});if(p.inv.shield==null)G.item('riot',-4.4,77.4,{y:-1.5,ry:.4});
  G.music('none');await G.card('隔天','檢查哨','前一晚，沒有人睡著');await G.fade(0,1);await G.say([['帶隊的隊員','陳先生，下面又有一群上來了。'],['帶隊的隊員','前面是搶東西的混混，後面還有幾個逃兵，有步槍。'],[Y,'他們要什麼？'],['帶隊的隊員','還能要什麼。吃的。']],{cine:face(hd,42,'tension')});hd.lookT=null;if(D>1)for(const m of M)m.hp=m.max=180;
  const E=(k,x,z,o={})=>{const e=G.spawn(k,x,z,{g:'m6',vis:1,aware:1,hunt:1,...o});e.pos.y=w.ground(x,z,S.hf.y(x,z)+1);return e},ro=(s,d=0)=>{const a=S.rs(s,d);return[a.x,a.z]},T0=S.hf.at(0,100,0).s;G.obj('守住檢查哨');G.ui.hint('沙包後面有彈藥和繃帶');G.ui.bark(TD,'來了！轉彎那邊！');G.music('battle');
  const W1=['thug','thug','brute','thug','thug','thug'];W1.forEach((k,i)=>E(k,...ro(T0-34-i*2.4,i%2?1.3:-1.3)));await G.wait(5);await G.ev(()=>G.enemies.filter(e=>e.group=='m6'&&!e.dead&&!e.gone&&!e.crit&&e.st!='flee').length<=2);
  G.ui.bark(TD,'後面那幾個有槍！低頭！');for(let i=0;i<3+(D>1?1:0);i++)E('deserter',...ro(T0-44-i*4,i%2?1.6:-1.6),{r:10});for(let i=0;i<3;i++)E(i?'thug':'gunner',...ro(T0-38-i*2,i%2?.8:-.8),{r:6});await G.ev(()=>G.enemies.filter(e=>e.group=='m6'&&!e.dead&&!e.gone&&!e.crit&&e.st!='flee').length<=1);
  // 追到轉彎處
  const e0=ro(T0-64);G.obj('剩下的退到轉彎處了。推下去，清乾淨',e0);for(const m of M)if(!m.dead){m.o.leash=0;m.sq=null}const sq={r:[ro(T0-20),ro(T0-40),ro(T0-58)],i:0,w:0,m:M,esc:1};for(const m of M){m.sq=sq;m.o.home=null}
  const L=[E('deserter',...ro(T0-66,1.8),{aware:0,r:12}),E('deserter',...ro(T0-70,-1.8),{aware:0,r:12}),E('thug',...ro(T0-68,0),{aware:0}),E('brute',...ro(T0-73,.6),{aware:0})];G.item('ammo',...ro(T0-30,2),{cal:'556',n:20});G.item('heal',...ro(T0-46,-2));
  const ci=nm(G,S,'civ',...ro(T0-79,1.6),0),kd=nm(G,S,'kp',...ro(T0-80,2.3),0);for(const n of[ci,kd]){n.pose=POSE.cower();n.sit=1;n.pos.y=w.ground(n.pos.x,n.pos.z,S.hf.y(n.pos.x,n.pos.z)+1)}ci.fr=kd.fr=0;
  await G.ev(()=>p.pos.distanceTo(L[0].pos)<30||L.some(e=>e.aware||e.dead));for(const e of L)if(!e.dead)e.alert(true);await G.ev(()=>!G.enemies.some(e=>e.group=='m6'&&!e.dead&&!e.gone&&!e.crit&&e.st!='flee'));G.music('none');G.obj('車子後面還有人',[ci.pos.x,ci.pos.z]);await G.ev(()=>p.pos.distanceTo(ci.pos)<5);G.obj('');
  ci.pose=t=>{const a=Math.sin(G.time*8)*.02;t.spine=[.2+a,0,0];t.head=[.05,0,0];t.uaL=[-1.5,-.3,.3];t.faL=[-1.2,0,0];t.uaR=[-1.5,.3,-.3];t.faR=[-1.2,0,0]};ci.lookT=p;
  await G.say([['躲在車後的男人','不要開槍！我們沒有武器！我不是跟他們一起的！'],['躲在車後的男人','他們說跟著走有飯吃。孩子三天沒吃了，我就……'],[Y,'槍放下。他們是平民。']],{cine:face(ci,40,'tension')});const ld=M.find(m=>!m.dead)||hd;if(ld.dead||ld.gone){}else{put(ld,ci.pos.x-1.6,ci.pos.z-1.9,.6,{h:p.pos.y+1});ld.lookT=ci}
  await G.say([['帶隊的隊員','沒事，沒事。上面有飯，有熱水。歡迎你們。'],['帶隊的隊員','（小聲）大的送後山，小的送托育營。'],[Y,'他沒有犯什麼錯。'],['帶隊的隊員','沒有啊。可是他沒有點數。']],{cine:face(ld.dead?ci:ld,38,'tension')});
  await G.say([['','男人一直道謝。他把孩子的手，交到穿白衣服的人手上。',5.5],[Y,'（兩個禮拜前，是我們坐在車上。）']],{cine:{look:V(kd.pos.x,kd.pos.y+.7,kd.pos.z),fov:38,mood:'emotion'}});LG.open('陳家　積分簿',38400);await book(G,[['擊退外敵',4000],['帶回人手　兩名',1200]],.8);await G.wait(.8);LG.off();await G.fade(1,1.2)},

 // ==== 7：第二次晚會、決定 ====
 async(G,S)=>{const p=G.player,w=G.world;G.fdv=1;G.fadeT=1;const F=await base(G,S,'night');const C=crowd(G,S),zn=zhou(G,S);home(G,S);put(S.y,8.6,3.7,0);put(S.n,8.0,3.5,0);at(p,7.0,3.3,PI);G.music('calm');await G.card('當天晚上','感恩分享會','');const cs=shot([7.8,1.95,13.0],[6.7,1.9,9.2],38,'emotion',{hope:true});G.cine=cs;await G.fade(0,1);
  await G.say([[Z,'最後，有一件天大的喜事，要跟大家分享。'],[Z,'老師的孩子，在托育營裡認識了一個新朋友，特別、特別喜歡。'],[Z,'吵了好幾天，說想把她帶回家，每天都一起玩。']],{cine:cs});
  await G.say([[Z,'就是陳先生家的，念念！']],{cine:{...cs,fov:30}});for(const n of C){n.pose=clapP(G,n);n.lookP=null;n.lookT=p}G.audio.play('shout',{p:C[4].pos,v:.4});
  await G.say([[Z,'哎呀陳先生，你們這下，點數拿不完了！'],[NN,'……要去誰家？'],[YH,'…………']],{cine:shot([8.1,1.1,3.6],[7.0,1.4,5.3],40,'tension')});for(let i=0;i<5;i++){const n=C[i],a=[[5.4,4.4],[6.3,5.1],[7.6,5.2],[9.7,4.9],[5.3,3.2]][i];n.seat=0;n.pose=POSE.talk(G,n);put(n,a[0],a[1],0,{pose:clapP(G,n)});n.lookT=p}const cn=shot([6.9,1.4,4.9],[7.1,1.6,2.6],54,'tension');
  await G.say([['鄰居','恭喜啊！陳先生！'],['鄰居','我們家那個，在裡面兩年了，老師的孩子看都沒看過一眼。'],['鄰居','你女兒有福氣！以後吃的用的，跟我們都不一樣了！'],['鄰居','什麼時候搬上去？衣服要帶嗎？上面什麼都有！']],{cine:cn});
  await G.say([['','每一張臉都是真心替他高興。',4],['','他張開嘴。沒有聲音出來。',4.5],[Z,'明天早上，會有人來接。不用準備什麼。']],{cine:{...cn,fov:44}});G.music('none');await G.fade(1,1.2);
  // 小木屋
  clean(G,S);new Cult(G).arm=0;home(G,S);put(S.n,-28.3,15.3,1.0,{seat:.5});S.n.pose=sitP(G,S.n);put(S.y,-26.9,15.9,2.2);S.y.noGrip=true;at(p,-26.0,17.6,.3);for(const l of S.nl)if(Math.hypot(l.p.x+27,l.p.z-16)<1.5){l.I=6}const ch=shot([-27.0,1.35,16.0],[-25.1,1.55,18.3],42,'tension');G.cine=ch;S.y.lookT=p;await G.fade(0,1);
  await G.say([['','他把門鎖上，又確認了一次。',3.4],[YH,'他們不是在問我們。'],[Y,'不是。'],[Y,'我們現在，每天白天已經看不到她了。明天以後，晚上也看不到。'],[Y,'再拖下去，他們還會有別的。一個一個來，每一個聽起來都很有道理。']],{cine:ch});
  await G.say([[YH,'那天你手上那顆石頭。'],[YH,'我那時候就想走了。'],[Y,'……對不起。'],[YH,'不要說對不起。說什麼時候走。'],[Y,'現在。']],{cine:{...ch,fov:34}});
  await G.say([[Y,'車子他們開出去用過，停在牌樓外面的路邊。鑰匙插著。'],[Y,'先送妳們上車。燈不要開，趴低。我回去找致晴。'],[NN,'爸爸，我們要去老師家嗎？'],[Y,'不是。我們回家。'],[Y,'念念，來玩木頭人。看到手電筒就不能動，也不能講話。'],[NN,'……好。']],{cine:shot([-28.3,1.05,15.2],[-26.3,1.45,17.3],46,'emotion')});
  p.hol=0;if(p.inv.shield==null){p.inv.shield='riot';G.ui.toast('帶上 治安隊的鎮暴盾')}await G.fade(1,.6)},

 // ==== 8：潛行，送妻小上車 ====
 async(G,S)=>{const p=G.player,w=G.world;G.fdv=1;G.fadeT=1;const F=await base(G,S,'night');F.L=[];home(G,S);put(S.y,-27.8,17.5,0);put(S.n,-26.6,17.3,0);at(p,-27.0,18.2,PI,{hol:0});if(p.inv.shield==null)p.inv.shield='riot';p.light=false;fw(S.y,1.5,.55);fw(S.n,1.0,-.45);const v=vanAt(G,S,2.0,66,PI);v.mesh.visible=true;
  sneak(G,S,[['estick',[[-19.5,22.2],[-6.6,23],[-31,21.6]]],['estick',[[-13,37.4],[-27,36.4],[-27,42.4],[-9,42.6],[-8.4,38.4]]],['xbow',[[2.4,49],[6.0,43],[5.2,31],[6.0,43]]],['estick',null,[-7.3,47.8,-PI/2+.25],'smoke'],['shotgun',[[1.6,18],[1.4,33],[1.6,18],[-3,11]]]]);
  G.music('iron');await G.fade(0,.9);G.obj('帶雅涵和念念潛行到牌樓外的車子',[2,62],'不要被手電筒照到');G.ui.hint('{crouch} 蹲下比較不顯眼。從背後接近，按 {use} 可以無聲放倒。沒有消音的槍會驚動整座山');
  G.say([[Y,'（小聲）跟著我。等他走過去，再從後面繞。']]);let t0=G.time;G.ev(()=>p.pos.z>34).then(()=>!S.raid&&G.ui.bark(YH,'（小聲）門口那個在抽菸，沒有看這邊。'));
  await G.ev(()=>!S.raid&&p.pos.z>58.5&&Math.hypot(p.pos.x-2,p.pos.z-64)<5.4);G.obj('');S.y.mode=S.n.mode='idle';S.y.goto(3.4,65.4,2.4);S.n.goto(3.3,64.4,2.4);S.done8=1;await G.wait(1.3);{const q=p.pos;p.pos.set(-.3,S.hf.y(-.3,62),62)}put(S.y,.5,64.9,PI+.2);put(S.n,.15,64.1,PI+.2);S.y.lookT=S.n.lookT=p;
  await G.say([[Y,'進去，趴在後座下面。我沒有回來之前，誰敲都不要開。'],[YH,'多久？'],[Y,'二十分鐘。'],[YH,'那我數。你敢讓我數到二十一試試看。'],[NN,'爸爸，木頭人還要玩嗎？'],[Y,'要。玩到爸爸回來。']],{cine:shot([.5,S.hf.y(.5,65)+1.15,64.8],[-.9,S.hf.y(0,62)+1.5,61.9],44,'emotion')});await G.fade(1,.7)},

 // ==== 9：回頭找致晴、小嵐 ====
 async(G,S)=>{const p=G.player,w=G.world;G.fdv=1;G.fadeT=1;const F=await base(G,S,'night');F.L=[];at(p,1.0,57.4,0,{hol:0});if(p.inv.shield==null)p.inv.shield='riot';p.light=false;vanAt(G,S,2.0,66,PI).mesh.visible=true;const q=zh(G,S,-18.2,-36.6,0);put(q,-18.0,-37.3,0,{seat:.5});q.pose=lowP(G);
  sneak(G,S,[['estick',null,[-7.3,47.8,-PI/2+.25],'smoke'],['xbow',[[2.4,48],[5.6,40],[2.4,33]]],['estick',[[1.6,24],[2,2],[1.6,24],[3.6,31]]],['shotgun',[[9,-1],[-4,-7.6],[-5,4],[6,2]]],['estick',[[13,-12],[4,-21],[13,-12]]],['xbow',null,[13.7,-17,-PI/2],'talk'],['estick',[[3,-26],[-11,-28],[-11.6,-38],[-11,-28]]],['estick',null,[-13.2,-50.4,-PI/2],'smoke'],['shotgun',[[4.6,-50],[3.4,-34]]]]);
  G.music('iron');await G.fade(0,.9);G.obj('回聚落找致晴。她在北邊的單身通鋪',[-16.2,-34]);await G.ev(()=>!S.raid&&Math.hypot(p.pos.x+18,p.pos.z+35.6)<2.9);G.obj('');S.hush9=1;q.lookT=p;const cq=shot([-18.0,1.15,-37.3],[-17.2,1.45,-34.9],40,'tension');
  await G.say([[Q,'……陳大哥？'],[Y,'噓。起來，我們走。'],[Q,'走去哪裡？'],[Y,'外面。雅涵跟念念在車上了。'],[Q,'…………'],[Q,'我昨天，又走到那個門口。']],{cine:cq});q.seat=0;q.pose=null;
  await G.say([[Q,'今天早上我是負的了。負四十。'],[Q,'他們說，明天去後山報到，或者去登記。讓我自己選。完全尊重。'],[Y,'妳選了嗎？'],[Q,'還沒。'],[Y,'那就不用選了。']],{cine:{...cq,look:V(-18,1.4,-37.0),fov:36}});q.wm.visible=true;q.noGrip=false;
  await G.say([['','她從床板下面抽出那把衝鋒槍。繳械的時候，她只交了空彈匣。',5],[Q,'小嵐。我要帶小嵐一起走。'],[Y,'她不一定會走。'],[Q,'我知道。可是我要問她。']],{cine:{...cq,look:V(-18,1.4,-37.0),fov:38}});S.hush9=0;
  fw(q,1.4,.8);G.ally=q;G.obj('到新家七號找小嵐',[-3.2,-42.8]);S.lamp7=1;await G.ev(()=>!S.raid&&Math.hypot(p.pos.x+3.2,p.pos.z+42.8)<2.2);G.obj('');S.hush9=1;const X=S.x=nm(G,S,'xl',-5.6,-42.8,PI/2),AZ=nm(G,S,'cultn',-8.4,-44.0,PI/2);AZ.kind='cult';X.lookT=q;q.mode='idle';put(q,-2.9,-42.4,-PI/2);q.noGrip=false;q.lookT=X;const c1=shot([-5.4,1.4,-42.8],[-2.8,1.55,-43.6],34,'emotion'),c2=shot([-3.0,1.42,-42.4],[-5.1,1.5,-43.4],34,'emotion');
  await G.say([[LAN,'……致晴？'],[Q,'跟我走。現在。陳大哥有車。'],[LAN,'…………'],[LAN,'妳的頭髮，長回來一點了。']],{cine:c1});await G.say([[Q,'小嵐！']],{cine:c2});
  await G.say([[LAN,'外面有什麼？'],[LAN,'外面有斗六那條路。有躺在路上的人，有我爸媽。'],[LAN,'這裡有床，有水，每天都知道明天是什麼樣子。'],[LAN,'我知道妳覺得我被洗腦了。可能是吧。可是我睡得著了。']],{cine:{...c1,fov:30}});
  await G.say([[Q,'那我怎麼辦？'],[Q,'妳說過要一起回台北的。妳說的。']],{cine:{...c2,fov:30}});await G.say([['','小嵐的手抬起來，停在半空中，又放下。',4.5],[LAN,'妳快走。趁他還沒——']],{cine:{...c1,fov:28}});
  AZ.lookT=p;await G.say([['阿哲','……對不起。'],['阿哲','她要是走了，我會被扣到負的。']],{cine:shot([-8.4,1.45,-44.0],[-5.4,1.5,-42.2],34,'tension')});AZ.pose=t=>{t.uaR=[-2.6,0,-.2];t.faR=[-.3,0,0]};G.audio.play('alarm',{});G.audio.play('siren',{l:4});G.music('fury');G.cine=shot([-8.4,1.6,-44],[-5.6,1.5,-42.3],40,'tension');await G.wait(1.4);
  await G.say([[LAN,'致晴，跑！'],[LAN,'跑啊！']],{cine:{...c1,fov:32}});await G.fade(1,.35)},

 // ==== 10：突圍 ====
 async(G,S)=>{const p=G.player,w=G.world,D=G.save.diff;G.fdv=1;G.fadeT=1;const F=await base(G,S,'night');F.L=[];F.st='host';G.deadMsg='前排電棍、中間散彈槍、後排十字弓。舉盾頂住前排，再處理後面的人。';at(p,-1.6,-42.6,-PI/2,{hol:0});if(p.inv.shield==null)p.inv.shield='riot';p.hp=Math.max(p.hp,90);vanAt(G,S,2.0,66,PI).mesh.visible=true;const q=zh(G,S,-2.6,-41.2,-PI/2);q.wm.visible=true;q.noGrip=false;q.noFight=false;q.allyCombat=true;q.mode='follow';q.fo=[1.4,1.1];G.ally=q;q.hit=()=>({});
  G.item('ammo',.8,-40.6,{cal:'556',n:40});G.item('heal',1.4,-43.8);G.music('battle');let sr=0;w.tick.push((dt,t)=>{if(G.world!==w||!S.st10)return;if((sr-=dt)<0){sr=6.5;G.audio.play('siren',{l:4,p:S.spk})}for(const l of S.nl)if(l.red9)l.k9=1});S.st10=1;await G.fade(0,.4);G.ui.flash('警報響了');G.obj('突圍，回到牌樓外的車子',[2,62],'舉盾擋得住電棍、散彈槍和十字弓');G.ui.hint('{shield} 舉起鎮暴盾。正面能擋電棍、散彈槍和十字弓');G.ui.bark(Q,'他們從廣場過來了！');
  const ph=(x,z,a,b,c,g)=>phalanx(G,S,x,z,[a,b,c],g),left=g=>G.enemies.filter(e=>e.group==g&&!e.dead&&!e.gone).length,ex=D>1?1:0;
  ph(3.4,-24,3,1,1+ex,'p1');G.ev(()=>left('p1')<=2).then(()=>G.ui.bark(Q,'換彈！幫我擋一下！'));await G.ev(()=>p.pos.z>-20||left('p1')==0);if(left('p1')==0)G.obj('穿過廣場',[2,0]);G.item('ammo',4.6,-17,{cal:'556',n:24});G.item('ammo',5.4,-16.6,{cal:'38',n:8});await G.ev(()=>p.pos.z>-21);
  ph(1.8,3.4,3+ex,2,2,'p2');G.ui.bark(TD,'電棍在前！散彈槍中間！後面的先不要射，等他放下盾！');await G.ev(()=>p.pos.z>10||left('p2')==0);G.item('heal',2.6,9.4);G.item('ammo',-1.8,10.4,{cal:'556',n:24});G.obj('衝到牌樓',[1,44]);await G.ev(()=>p.pos.z>12);
  ph(1,42,4,2,2+ex,'p3');G.ui.bark(Z,'（廣播）陳先生，不要這樣。大家都是家人。外面什麼都沒有。');await G.ev(()=>left('p3')<=1&&left('p2')<=2&&p.pos.z>26);G.ui.bark(Q,'開了！車子在那裡！');G.obj('上車',[2,62]);await G.use(1.0,S.hf.y(1,63.6)+1.1,63.6,'上車',{r:3.2});S.st10=0;G.ui.bark(YH,'十九！我數到十九！');await G.fade(1,.5)},

 // ==== 11：下山追逐 ====
 async(G,S)=>{const p=G.player,w=G.world,D=G.save.diff;G.fdv=1;G.fadeT=1;const F=await base(G,S,'night');F.L=[];at(p,2,60,PI,{hol:0});p.hp=100;G.deadMsg='不要讓他們併排太久。往他們那側打方向盤，把車撞下去。';S.bar.rotation.z=0;S.bar.visible=true;S.bar.box.on=false;const v=vanAt(G,S,1.2,62,PI);v.stopS=null;v.dir=-1;v.max=14.6;v.pl=0;v.noexit='現在不能停';v.mount();v.lock=0;
  // 車燈
  const hl=new T.SpotLight(0xfff0cc,G.q.low?140:240,52,.52,.55,1.1),tg=new T.Object3D();hl.castShadow=false;G.scene.add(hl,tg);hl.target=tg;const off=()=>{G.scene.remove(hl,tg);hl.dispose()};S.off9=off;let dn=0;w.tick.push(()=>{if(dn)return;if(G.world!==w){off();dn=1;return}const s=Math.sin(v.yaw),c=Math.cos(v.yaw);hl.position.set(v.pos.x-s*2.1,v.pos.y+1.05,v.pos.z-c*2.1);tg.position.set(v.pos.x-s*16,v.pos.y-.9+Math.sin(v.pt)*14,v.pos.z-c*16)});
  const lg=logs(G,S,[[405,1.75],[338,-1.75],[268,1.75],[196,-1.75],[128,1.7]]),H=S.H9=new Hunt(G,S,v);w.rebuild();for(const[x,z]of[[-5.8,82.6],[5.9,84]]){const e=G.spawn('milg',x,z,{vis:1,w:'xbow',look:look('cultm'),g:'gt',aware:1});e.pos.y=w.ground(x,z,0)}
  G.ex=1.28;if(!v.tp)v.view3();v.far=4.2;G.music('pursuit');G.cine=null;await G.fade(0,.5);G.ui.bark(Y,'抓好！');G.obj('開下山，甩掉治安隊');G.ui.hint('{W}{S} 油門與煞車　{A}{D} 方向盤　{V} 車內／車外視角。把旁邊的車撞下去');
  const sv=()=>S.hf.at(v.pos.x,v.pos.z,0).s,s0=sv();let bk=0;w.tick.push(dt=>{if(!dn&&G.world===w&&!p.dead)p.hp=Math.min(100,p.hp+dt*.9)});w.tick.push(dt=>{if(!bk&&G.world===w&&v.pos.z>78.4){bk=1;G.audio.play('clank',{v:1.4});p.shake(.8);v.v*=.86;G.fx.sparks(V(0,-.3,80),V(0,.5,1),18,1);let u=0;w.tick.push(d=>{if(u>1.4)return;u+=d;S.bar.position.y+=d*(3-u*7);S.bar.rotation.y+=d*5;S.bar.rotation.z+=d*3;if(u>1.4)S.bar.visible=false})}});
  await G.ev(()=>v.pos.z>84);G.ui.bark(NN,'媽媽——！');H.add(-1,13);await G.wait(1);G.ui.bark(Q,'後面！兩台貨車！我來打，你開你的！');await G.ev(()=>sv()<s0-70);H.add(1,18);await G.ev(()=>sv()<s0-95);G.ui.bark(Y,'前面有木頭！抓緊！');
  await G.ev(()=>sv()<300);if(H.n<4)H.add(1,15);G.ui.bark(YH,'左邊！左邊又來一台！');await G.ev(()=>sv()<205);if(D>0||H.live<2)H.add(-1,15);G.ui.bark(Q,'剩最後一個彈匣！');await G.ev(()=>sv()<86);H.stop=1;G.ui.bark(Q,'他們停下來了……他們沒有追了。');await G.ev(()=>sv()<34);G.obj('');G.music('none');v.lock=1;v.max=5;await G.fade(1,1.6);H.off();lg.off();off();dn=1;v.dismount();v.v=0;LG.off();
  await G.say([['','沒有人說話。過了很久，天才開始亮。',4.5],[NN,'爸爸，木頭人結束了嗎？'],[Y,'結束了。妳贏了。'],[YH,'…………'],[Q,'她把我推出去的時候，手是冰的。'],[Q,'她說她睡得著了。可是她的手，是冰的。'],[Y,'…………'],[Q,'我會回來帶她。等這些都結束。'],[Y,'嗯。一起。'],[NN,'那個弟弟呢？我還沒有跟他好好說對不起。'],['','後照鏡裡，山上的燈一盞一盞熄掉，整整齊齊，像有人在點名。',6]]);S.van=null;v.dispose();await G.card('第六章　完','古坑山區','他們是真的覺得自己在救人')}]}
// ---------- 夜間巡邏 ----------
let GT=null;const glow=()=>{if(GT)return GT;const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),a=g.createRadialGradient(32,32,2,32,32,32);a.addColorStop(0,'rgba(255,255,255,1)');a.addColorStop(.5,'rgba(255,255,255,.42)');a.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=a;g.fillRect(0,0,64,64);GT=new T.CanvasTexture(c);GT._keep=true;return GT};
const torch=e=>{const g=new T.Group(),L=7.5,R=1.35,q=new T.ConeGeometry(R,L,18,1,true);q.translate(0,-L/2,0);q.rotateX(-PI/2);const m=new T.Mesh(q,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{k:{value:1}},vertexShader:'varying float a,f;void main(){a=clamp(position.z/7.5,0.,1.);vec4 m=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);f=abs(dot(n,normalize(m.xyz)));f*=smoothstep(.6,3.5,-m.z);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float a,f;uniform float k;void main(){gl_FragColor=vec4(vec3(1.,.92,.72)*(1.-a)*(1.-a)*.20*f*f*k,1.);}'}));m.position.set(.22,1.18,.28);m.rotation.x=.17;g.add(m);const d=new T.Mesh(new T.PlaneGeometry(3.0,4.6).rotateX(-PI/2),new T.MeshBasicMaterial({map:glow(),color:0xffe9b8,transparent:true,opacity:.17,blending:T.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4}));d.position.set(.15,.05,5.1);d.renderOrder=2;g.add(d);const b=new T.Mesh(new T.SphereGeometry(.03,8,6),new T.MeshBasicMaterial({color:new T.Color(7,6,4)}));b.position.set(.22,1.18,.27);g.add(b);e.root.add(g);return e.tc=g};
function sneak(G,S,L){const w=G.world,p=G.player;S.raid=0;S.hush9=0;S.done8=0;G.sight=25;G.deadMsg='被發現就走不了。蹲低、躲開手電筒，從他們背後過去。';const E=L.map(([k,rt,st,act])=>{const[x,z]=rt?rt[0]:st,g=k!='estick',e=G.spawn(g?'milg':'mil',x,z,{vis:1,w:k,look:look('cultm'),g:'pt',route:rt||undefined,yaw:st?st[2]:rt?Math.atan2(rt[1][0]-rt[0][0],rt[1][1]-rt[0][1]):rand(6),act,r:g?4:0,brave:1,noblood:1});gearUp(e,{vest:0,arm:ARM});torch(e);e.pos.y=w.ground(x,z,1);return e});S.pt9=E;const A=V();
 w.tick.push(dt=>{if(G.world!==w||S.raid>1)return;for(const e of E){if(e.gone)continue;if(e.tc)e.tc.visible=!e.dead&&!e.rd&&!e.grabbed;if(e.dead||e.aware||S.raid||G.cine||p.dead)continue;const dx=p.pos.x-e.pos.x,dz=p.pos.z-e.pos.z,d=Math.hypot(dx,dz);
   // 手電筒正照到：很快就會被看清楚
   if(d<8.5&&Math.abs(angDiff(e.yaw,Math.atan2(dx,dz)))<.26&&w.los(e.headP(A),p.eye(V()))){e.aw+=dt*(p.crouch>.5?.95:1.7)*(G.diff.see||1);if(e.aw>=1)e.alert()}if(e.aw>.10&&d<26)G.threat(e,clamp(e.aw))}
  if(!S.raid&&!S.hush9&&!S.done8&&E.some(e=>e.aware&&!e.dead))raid(G,S)})}
// 被發現：整座山的人出來，敵人不會停
function raid(G,S){const w=G.world,p=G.player;if(S.raid)return;S.raid=1;G.music('fury');G.audio.play('siren',{l:4});G.audio.play('alarm',{});G.ui.flash('被發現了');G.ui.bark(TD,pick(['在那裡！他要跑！','陳先生要帶孩子走！攔住他！']));G.obj('被發現了——沒有人走得出去');for(const e of G.enemies)if(!e.dead)e.alert(true);for(const n of[S.y,S.n])if(n){n.mode='idle';n.pose=POSE.cower()}let t=.4,n=0;const t0=G.time;w.tick.push(dt=>{if(G.world!==w||p.dead||S.raid!=1)return;if((t-=dt)<0){t=Math.max(.5,1.5-n*.02);const A=G.enemies.filter(e=>!e.dead&&!e.gone).length;for(let i=0;i<(n>12?3:2)&&A+i<(G.q.low?12:20);i++){n++;const a=rand(6.28),d=rand(13,22),k=w.free(p.pos.x+Math.sin(a)*d,p.pos.z+Math.cos(a)*d,10);if(k<0)continue;const q=w.pos(k);if(Math.abs(q.y-p.pos.y)>2.5)continue;const r=n%5,g=r>2,e=G.spawn(g?'milg':'mil',q.x,q.z,{w:r==3?'shotgun':r==4?'xbow':'estick',look:look('cultm'),g:'rd',brave:1,r:g?2:0,aware:1,noblood:1});gearUp(e,{vest:0,arm:ARM})}
   for(const e of[...G.enemies])if(e.dead&&e.rest&&e.group=='rd'&&!G.seen(e.pos.x,e.pos.z)){const i=G.enemies.indexOf(e);G.enemies.splice(i,1);e.gone=true;e.dispose()}
   if(G.time-t0>75)p.damage(26,V(p.pos.x+rand(-5,5),0,p.pos.z+rand(-5,5)),{un:1,gun:true})}})}
// 陣型：前排電棍、中間散彈槍、後排十字弓，一起往前壓
function phalanx(G,S,x,z,[a,b,c],g){const w=G.world,p=G.player,dx=p.pos.x-x,dz=p.pos.z-z,d=Math.hypot(dx,dz)||1,fx=dx/d,fz=dz/d,R=[[],[],[]],sp=(k,row,i,n)=>{const lat=(i-(n-1)/2)*(row?1.7:1.25),bk=[0,3.6,8][row],X=x-fx*bk+fz*lat,Z9=z-fz*bk-fx*lat,q=w.free(X,Z9,6),o=q>=0?w.pos(q):V(X,0,Z9),e=G.spawn(k=='estick'?'mil':'milg',o.x,o.z,{w:k,look:look('cultm'),g,brave:1,r:k=='shotgun'?3:0,aware:1,yaw:Math.atan2(fx,fz),acc:k=='xbow'?.55:1,noblood:1});e.pos.copy(o);gearUp(e,{vest:0,arm:ARM});torch(e);R[row].push(e);e.lat9=lat;e.D={...e.D};if(row==0){e.D.sp=2.55;e.cirR=2.4}else{e.D.sp=2.9;const bk9=[0,3.8,8.4][row];e.o.frm=q=>{const A=R[0].filter(m=>!m.dead&&!m.gone);if(!A.length)return null;let mx=0,mz=0;for(const m of A){mx+=m.pos.x;mz+=m.pos.z}mx/=A.length;mz/=A.length;const ux=p.pos.x-mx,uz=p.pos.z-mz,l=Math.hypot(ux,uz)||1,i=w.free(mx-ux/l*bk9+uz/l*q.lat9,mz-uz/l*bk9-ux/l*q.lat9,4);return i>=0?w.pos(i):null}}return e};
 for(let i=0;i<a;i++)sp('estick',0,i,a);for(let i=0;i<b;i++)sp('shotgun',1,i,b);for(let i=0;i<c;i++)sp('xbow',2,i,c);w.tick.push(()=>{if(G.world!==w)return;for(const r of R)for(const e of r)if(e.tc)e.tc.visible=!e.dead&&!e.rd;const A=R[0].filter(m=>!m.dead);if(A.length<a){for(const m of A)m.D.sp=3.4}});return R}
// ---------- 追逐 ----------
function logs(G,S,L){const w=G.world,A=[],M=new T.MeshStandardMaterial({color:0x6a5238,roughness:.95}),Rm=new T.MeshBasicMaterial({color:new T.Color(5,.7,.2)}),q=new T.CylinderGeometry(.16,.18,2.7,9).rotateZ(PI/2);for(const[s,d]of L){const a=S.rs(s,d),g=new T.Group();for(let i=0;i<5;i++){const m=new T.Mesh(q,M);m.position.set(rand(-.1,.1),.16+(i>2?.30:0),(i%3-1)*.34+(i>2?.17:0));m.rotation.y=rand(-.08,.08);m.castShadow=true;g.add(m)}for(const e of[-1,1]){const b=new T.Mesh(new T.SphereGeometry(.07,10,8),Rm);b.position.set(e*1.15,.66,0);g.add(b)}g.position.set(a.x,a.y,a.z);g.rotation.y=a.ry;w.add(g);A.push({g,b:w.col(a.x,a.y-.3,a.z,2.5,1.1,1.3,{see:true})})}return{off(){for(const a of A){a.b.on=false}}}}
class Hunt{
 constructor(G,S,v){this.G=G;this.S=S;this.v=v;this.L=[];this.n=0;this.zt=1.5;const w=G.world;w.tick.push(dt=>{if(G.world===w&&!this.end&&!G.player.dead)this.update(Math.min(dt,.05))})}
 get live(){return this.L.filter(t=>!t.x).length}
 add(side,gap){const G=this.G,S=this.S,g=new T.Group(),m=carMesh('truck',pick(['#2c6b4a','#3a5a7a','#8a8f88']));g.add(m);const lm=new T.MeshBasicMaterial({color:new T.Color(7,6.2,4.4)}),gl=new T.SpriteMaterial({map:glow(),color:new T.Color(2.2,1.9,1.3),blending:T.AdditiveBlending,depthWrite:false,transparent:true});for(const e of[-1,1]){const b=new T.Mesh(new T.CircleGeometry(.085,14).rotateY(PI),lm);b.position.set(e*.60,.78,-2.16);g.add(b);const s=new T.Sprite(gl);s.scale.setScalar(1.5);s.position.set(e*.60,.78,-2.3);g.add(s)}
  const crew=[[-.38,.15,'xbow'],[.40,.35,'shotgun']].map(([x,z,k])=>{const c=makeChar(look('cultm')),B=c.B;c.root.position.set(x,.72,z);c.root.rotation.y=PI;const P={spine:[.10,-.10,0],chest:[.04,-.18,0],uaR:[-1.28,.10,-.20],faR:[-.55,0,0],uaL:[-1.30,-.52,.10],faL:[-.62,0,0],thL:[-.30,0,.12],shL:[.48,0,0],thR:[-.10,0,-.12],shR:[.36,0,0]};for(const n in P)B[n].rotation.set(...P[n]);const wm=weaponMesh(k);wm.quaternion.copy(HOLD.gun);wm.position.set(.03,-.088,0);B.haR.add(wm);c.mesh.frustumCulled=false;g.add(c.root);return{c,B,wm,k,cd:rand(1.5,3.5)}});
  G.scene.add(g);const s=S.hf.at(this.v.pos.x,this.v.pos.z,0).s;this.L.push({g,crew,s:s+gap+6,d:side*1.2,v:this.v.v,hp:100,side,gap,mode:'tail',t:rand(3,5),x:0,hit:0,yw:0});this.n++}
 off(){this.end=1;for(const t of this.L)this.G.scene.remove(t.g)}
 shove(t,k){t.hp-=k;const G=this.G;G.audio.play('clank',{v:1.3});G.fx.sparks(t.g.position.clone().add(V(0,.8,0)),V(0,.6,0),16,1.1);if(t.hp<=0)this.wreck(t)}
 wreck(t){if(t.x)return;t.x=.001;const G=this.G;t.vy=1.6;t.sl=Math.sign(t.d)||1;G.audio.play('die',{p:t.g.position});G.ui.flash('撞下去了');G.ui.bark(Q9,pick(['下去了！','漂亮！','還有嗎？！']))}
 update(dt){const G=this.G,S=this.S,v=this.v,p=G.player,hf=S.hf,a=hf.at(v.pos.x,v.pos.z,0),n={x:-a.q.tz,z:a.q.tx},vd=(v.pos.x-a.q.x)*n.x+(v.pos.z-a.q.z)*n.z,lv=(vd-(this.pd??vd))/Math.max(dt,.001);this.pd=vd;
  // 致晴從副駕駛往後打
  this.zt-=dt;const B=this.L.filter(t=>!t.x&&t.s-a.s>2.5&&t.s-a.s<26);if(this.zt<0&&B.length&&!G.cine){this.zb=(this.zb||0)+1;this.zt=this.zb%4?.14:rand(1.4,2.4);const t=B[0],s=Math.sin(v.yaw),c=Math.cos(v.yaw),m=V(v.pos.x+c*1.0,v.pos.y+1.35,v.pos.z-s*1.0),q=t.g.position.clone().add(V(rand(-.6,.6),rand(.7,1.5),rand(-.6,.6))),d=q.clone().sub(m).normalize();G.fx.muzzle(m,d,.8);G.fx.tracer(m,q,[4,2.4,.9]);G.audio.play('gun',{g:'mp5',p:m});if(Math.random()<.6){t.hp-=4.6;G.fx.sparks(q,d.negate(),5,.7);if(t.hp<=0)this.wreck(t)}}
  for(const t of this.L){if(t.x){t.x+=dt;t.vy-=dt*8;t.d+=t.sl*dt*(4.5-t.x);t.s-=dt*Math.max(0,t.v*(1-t.x*.5));const o=S.rs(t.s,t.d),gy=hf.y(o.x,o.z);t.g.position.set(o.x,Math.max(gy+.1,(t.g.position.y+t.vy*dt)),o.z);t.g.rotation.z+=dt*t.sl*-2.3*Math.max(0,1-t.x*.45);t.g.rotation.y+=dt*t.sl*.8;if(Math.random()<dt*14&&t.x<1.6)G.fx.dust(t.g.position,V(0,1,0),5);if(!t.bm&&t.x>.55){t.bm=1;G.audio.play('fall',{p:t.g.position,v:1.4});G.audio.play('clank',{p:t.g.position,v:1.4})}if(t.x>3.2)t.g.visible=false;continue}
   const gap=t.s-a.s;t.t-=dt;t.hit-=dt;let wg=t.gap,wd=t.side*1.1;
   if(this.stop){wg=60}else if(t.mode=='tail'){if(t.t<0){const busy=this.L.some(o=>o!==t&&!o.x&&o.mode!='tail');if(busy)t.t=1.5;else{t.mode=Math.random()<.68?'side':'ram';t.t=t.mode=='side'?rand(5,7.5):3.4;t.side=vd>0?-1:1}}t.gap=damp(t.gap,15,.5,dt)}
   else if(t.mode=='side'){wg=-.2;wd=gap<3.4?(t.t<3.4?vd:clamp(vd+t.side*2.25,-3.1,3.1)):clamp(vd+t.side*2.35,-3.0,3.0);if(t.t<0){t.mode='tail';t.gap=15;t.t=rand(2.5,4.5)}}
   else{wg=3.6;wd=vd;if(t.t<0){t.mode='tail';t.gap=15;t.t=rand(2.5,4.5)}}
   const tv=clamp(v.v+(gap-wg)*(t.mode=='tail'?.55:.95),0,this.stop?4:18.5);t.v=damp(t.v,tv,2.0,dt);t.s-=t.v*dt;const od=t.d;t.d=damp(t.d,wd,t.mode=='side'&&t.t<3.4?2.6:1.9,dt);const tl=(t.d-od)/dt;
   // 接觸
   const g2=t.s-a.s,dd=t.d-vd,ad=Math.abs(dd);if(Math.abs(g2)<4.35&&ad<1.78){if(Math.abs(g2)>3.3){t.s=a.s+Math.sign(g2)*4.36;if(t.hit<0){t.hit=.9;v.v=Math.min(v.v+1.2,16);v.yaw+=rand(-.06,.06);p.shake(.7);G.audio.play('clank',{v:1.4});p.damage(3,t.g.position,{gun:true,un:true});t.v*=.86}}
     else{const sg=Math.sign(dd)||1,rel=(lv-tl)*sg;t.d=vd+sg*1.80;const k=rel>0?.18:.5;v.pos.x-=n.x*sg*k*dt*3.2*(rel>0?.3:1);v.pos.z-=n.z*sg*k*dt*3.2*(rel>0?.3:1);if(t.hit<0&&Math.abs(rel)>.55){t.hit=.55;p.shake(.55);if(lv*sg>.7){t.d+=sg*.9;this.shove(t,30+Math.min(40,lv*14));t.t=Math.min(t.t,1.2)}else{G.audio.play('clank',{v:1.1});G.fx.sparks(V((v.pos.x+t.g.position.x)/2,v.pos.y+.8,(v.pos.z+t.g.position.z)/2),V(0,.5,0),10,1);p.damage(2.2,t.g.position,{gun:true,un:true})}}}}
   if(Math.abs(t.d)>3.35){t.d=Math.sign(t.d)*3.35;if(t.hit<.3&&t.hp<45)this.wreck(t)}
   const o=S.rs(t.s,t.d),y=hf.y(o.x,o.z),f=S.rs(t.s-1.5,t.d),r=S.rs(t.s+1.5,t.d);t.g.position.set(o.x,y+.05+Math.sin(G.time*17+t.side)*.008*clamp(t.v/8),o.z);const yw=Math.atan2(-(f.x-r.x),-(f.z-r.z))-clamp(tl*.05,-.2,.2);t.yw+=angDiff(t.yw,yw)*(t.g.userData.i?1-Math.exp(-9*dt):1);t.g.userData.i=1;t.g.rotation.set(Math.atan2(hf.y(f.x,f.z)-hf.y(r.x,r.z),3),t.yw,clamp(tl*.02,-.06,.06),'YXZ');
   // 貨斗上的人射擊
   for(const c of t.crew){c.cd-=dt;const ya=Math.sin(G.time*3+c.cd)*.02;c.B.chest.rotation.y=-.18+ya;if(c.cd<0&&!this.stop&&!G.cine&&g2>-3&&g2<22){c.cd=rand(2.4,4.4)*(G.diff.cd||1);const mz=c.wm.localToWorld(V(0,.06,-.6)),q=V(v.pos.x+rand(-1,1),v.pos.y+rand(.6,1.7),v.pos.z+rand(-1,1)),d=q.clone().sub(mz).normalize();if(c.k=='shotgun'){G.fx.muzzle(mz,d,.9);G.audio.play('gun',{g:'shotgun',p:mz});G.fx.tracer(mz,q)}else{G.audio.play('swing',{p:mz,v:1,w:.45});G.fx.tracer(mz,q,[.9,.9,.8])}if(Math.random()<.42){G.audio.play('impact',{s:'metal',p:q});G.fx.sparks(q,d.negate(),6,.8);p.damage(c.k=='shotgun'?3:2.4,mz,{gun:true,un:true})}}}}}}
const Q9='李致晴';
