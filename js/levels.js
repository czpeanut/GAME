import {home,clinic,roadGap,own} from './sr.js';
// 七章關卡：場景、敵人配置、劇情流程。座標單位為公尺，往北為 -z
import * as T from 'three';
import {props,hex,weaponMesh,carGroup,ferry} from './models.js';
import {coneMat,mergeStatic} from './world.js';
import {makeShip} from './ship.js';
import {prop as scanProp} from './scan.js';
import {canvasTex,texSet} from './textures.js';
import {rand,clamp,damp,smooth,lerp} from './util.js';
import {beach} from './beach.js';
import {temple,factory,dressCh1,edgeCh1,juma} from './ch1.js';
import {gunAim} from './motion.js';
import {makeRide} from './road.js';
import {scooterMesh} from './ride.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),PI=Math.PI,Y='陳佑任',Q='李致晴';
export const FRAGS={
'M-01':{t:'新境界智庫選情推演簡報',w:'第一章，服務處',b:'（半焚毀，僅存第 7 頁）\n\n結論：維持「準戰爭邊緣」狀態，最有利於特別預算通過與基本盤催出。\n\n備註：民眾對實際登陸之預期低於 6%，毋須另行編列平民避難預算，避免引發不必要恐慌。'},
'K-01':{t:'趁民左黨垮台組和平維持會迎接王師',w:'第二章，招待所',b:'（手寫筆記，寫到一半）\n\n一、聯絡各里長，名單造冊。\n二、會長人選：由本人出任較為妥當。\n三、市長一職，待王師進城後\n\n（以下為血跡）'},
'A-01':{t:'防水平板：全面停止介入聲明',w:'第二章，海岸貨櫃',tab:1,b:'【即時新聞】北美聯邦總統：台島當局無能、拒絕談判，本國即日起全面停止介入。五十名船員已平安返家。\n\n熱門留言：\n「終於有人說實話了 #NotOurWar」\n「那座島在哪裡？ #NotOurWar」\n（另有 418,206 則）'},
'M-02':{t:'東南亞雲端遙控',w:'第三章，高雄港轎車',tab:1,b:'衛星視訊側錄檔，開戰前 6 小時。\n\n留守次長：萬一美國還是不來呢？島上兩千萬人怎麼辦？\n流亡幕僚長：那是你們守土有責的事。執行命令。\n\n（檔案末尾有四十秒的冰塊聲與音樂）'},
'T-01':{t:'保四特警密錄器',w:'第三章，BearCat 裝甲車',tab:1,b:'「主席，對方有槍，請求開火授權。」\n「照 SOP，柔性勸導。」\n「……收到。」\n\n「學長，我們只剩盾牌了。」\n「那就用盾牌。後面還有老百姓。」\n\n（錄影在十一分鐘後中斷）'},
'M-05':{t:'吉隆坡—廈門第 09 號秘密備忘錄',w:'第六章，南岸堤防',b:'一、流亡方承諾阻撓島內一切停火談判，協助以「平叛」名義清洗濁水溪以北人口。\n\n二、戰後三年內移入八百萬名新住民與建設兵團，進行人口置換。\n\n三、完成後迎回民左黨高層，擔任「新台灣特別自治政府」首長，保障其家族資產百億。'},
'T-05':{t:'泣血廣播',w:'第六章，北岸防線',tab:1,b:'「全台灣的兄弟姊妹們！他們要清空這座島，換成別人的家！\n\n我們不跑了。台中港的船，今天只載我們的媽媽、老婆跟孩子去澎湖保命。\n\n只要還拿得動槍的台灣人，現在就到台中港集合。這座島是我們的家，誰也別想把我們換掉！」'}};
// ---- 動態物件 ----
function dyn(w,x,y,z,W,H,D,mat,c=[1,1,1],o={}){const g=new T.BoxGeometry(W,H,D),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set(c,i*3);g.setAttribute('color',new T.BufferAttribute(a,3));const u=g.attributes.uv,s=w.mat(mat).userData.metres,m=new T.Mesh(g,w.mat(mat));for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*Math.max(W,D)/s,u.getY(i)*H/s);m.position.set(x,y+H/2,z);m.castShadow=m.receiveShadow=true;w.add(m);const b=o.solid===false?null:w.col(x,y,z,W,H,D,{surf:o.surf||'metal',...o});return{m,b,open(dx=0,dy=0,dz=0,t=.8){if(b)b.on=false;w.rebuild();let k=0;const p=m.position.clone();w.G.audio.play('door',{p});w.tick.push(d=>{if(k<1){k=Math.min(1,k+d/t);const e=k*k*(3-2*k);m.position.set(p.x+dx*e,p.y+dy*e,p.z+dz*e)}});return this},hide(){if(b)b.on=false;m.visible=false;w.blk&&w.rebuild()}}}
function oil(w,x,z,cb){const g=new T.Group(),m={};scanProp('barrel').then(p=>{if(!p)return;for(const q of p.parts){const e=new T.Mesh(q.g,q.red||(q.red=Object.assign(new T.MeshStandardMaterial({...q.par,color:0xff5a42}),{_shared:true})));e._sharedGeo=true;e.position.y=-.44;e.castShadow=e.receiveShadow=true;g.add(e)}const s=new T.Mesh(new T.CylinderGeometry(.288,.288,.13,20,1,true),new T.MeshStandardMaterial({color:0xe2b632,roughness:.6}));g.add(s)});g.position.set(x,.44,z);m.castShadow=true;w.add(g);const b=w.col(x,0,z,.56,.9,.56,{surf:'metal',tag:'expl',see:true});b.mesh=g;b.cb=cb;return b}
const water=(w,x0,z0,x1,z1,y,c=0x0c1418)=>{const g=new T.PlaneGeometry(x1-x0,z1-z0,1,1),m=new T.MeshStandardMaterial({color:c,roughness:.12,metalness:.3,normalMap:texSet('sand',256).normalMap.clone(),transparent:true,opacity:.96});m.normalMap.repeat.set((x1-x0)/9,(z1-z0)/9);m.normalMap.needsUpdate=true;m.normalScale.set(.7,.7);const q=new T.Mesh(g,m);q.rotation.x=-PI/2;q.position.set((x0+x1)/2,y,(z0+z1)/2);q.receiveShadow=true;w.add(q);w.tick.push((d,t)=>{m.normalMap.offset.set(t*.012,t*.02);q.position.y=y+Math.sin(t*.7)*.04})};
const corpse=(G,k,x,z,yaw=0,y)=>{const n=G.npc(k,x,z,yaw).lie();if(y!=null)n.pos.y=y;return n};
const sheet=(w,x,y,z,ry=0)=>{const g=new T.PlaneGeometry(1.1,2,14,24);g.rotateX(-PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i),Z=p.getZ(i);const body=Math.exp(-X*X*14)*.2*(Math.abs(Z)<.85?1:.3)+Math.exp(-(X*X*60+(Z+.75)**2*50))*.09;p.setY(i,body+Math.sin(X*31+Z*9)*.008)}g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshStandardMaterial({color:0xb9b4a6,roughness:.95,side:T.DoubleSide}));m.position.set(x,y,z);m.rotation.y=ry;m.receiveShadow=true;w.add(m)};
// 街道：騎樓透天厝、電桿電纜、標線、機車（見 tw.js）
const street=(w,P,x0,x1,z0,z1,o={})=>P.street(x0,x1,z0,z1,o);
const NIGHT={sk:'over',wet:.32,lit:1.1,mat:{concrete:'concrete',floor:'floor'},sky:{top:'#070b12',hor:'#1d2226',glow:'#7a2c10',gd:[-.3,0,-1],moon:.6,cloud:.8},fog:['#12171b',.02],amb:['#9db2c6','#4a433a',1.6],moon:['#b4c8de',1.75,[.45,.8,.5]],ex:1.18,vm:.16,al:.1,fxa:.2,env:.14,vmc:0xbfd0e4};
const gun=(k,n,mags)=>({k,cur:0,mags:Array(mags-1).fill(0),ch:false,...n});
const kit=(melee,guns,o={})=>({inv:{melee,guns,ammo:{},heal:2,molo:0,bang:0,filter:0,nv:false,mask:false,lamp:true,...o},cur:o.cur||melee[melee.length-1]});
// 超商前門的暴民群（從續打點重來時也要在）
function mobCh1(G,S){const p=G.player;
  const mob=S.mob=[[-19.6,-54.4,'bat'],[-17.4,-54.9,'pipe'],[-12.2,-54.3,'bat'],[-9.8,-54.8,'machete'],[-14.6,-52.6,'pipe']].map(([x,z,k],i)=>{const e=G.spawn('thug',x,z,{w:k,g:'mob',yaw:PI});e.mob=1;e.o.script=(m,dt)=>{const u=(G.time*1.1+i*.37)%1.5,h=i<4&&u<.5?Math.sin(u/.5*PI):0;m.face(m.pos.x,-60,dt,4);m.anim(dt,{st:'fight',plant:true,grip:false,pose:T0=>{T0.uaR=[-1.1-h*1.5,-.2,-.3];T0.faR=[-1.2+h*.9,0,0];T0.uaL=[-.9+Math.sin(G.time*3+i)*.4,.1,.35];T0.faL=[-1.1,0,0];T0.chest=[h*.25,h*.3,0];T0.head=[0,Math.sin(G.time*2+i)*.15,0]}});if(h>.96&&!m._k){m._k=1;G.audio.play('clank',{p:V(m.pos.x,1.3,-56),v:.9})}if(h<.2)m._k=0;const d=Math.hypot(p.pos.x-m.pos.x,p.pos.z-m.pos.z);if(m.hp<m.max||d<5.2||d<11&&G.world.los(V(m.pos.x,1.5,m.pos.z),p.eye(V()))&&p.expo>.6&&p.crouch<.5&&(m.sus=(m.sus||0)+dt)>2.2)for(const o of mob)if(!o.dead&&o.o.script){o.o.script=null;o.alert(p.pos)}};return e});
  {let ct=1;const YL=['開門啦！裡面有女的！','拿油壓剪來啦！','躲在裡面有什麼用！','出來啦！不出來就放火燒！','水跟香菸都是我們的！'];let yi=0;G.world.tick.push(dt=>{const n=mob.filter(e=>!e.dead&&!e.gone&&e.o.script).length,d=Math.hypot(p.pos.x+14.5,p.pos.z+54);G.audio.rloop?.('crowd','a_crowd',n&&d<60?clamp(1.15-d/52)*.5:0,{lp:lerp(2600,700,clamp(d/50)),rate:.95});if((ct-=dt)<0){ct=rand(1.1,2.6);if(!n||G.cine)return;const q=V(rand(-20,-9),1.6,-54);if(Math.random()<.6)G.audio.play('shout',{p:q});if(d<26&&Math.random()<.45)G.ui.bark('人群',YL[yi++%YL.length])}})}
}
export const LEVELS=[
// ============================== 第一章 ==============================
{name:'第一章　枋寮海岸 → 屏南街區',next:7,bounds:[-88,-148,88,64],giBounds:[-88,-148,88,64],env:{...NIGHT,weather:{k:'ash',o:.45,c:0x8d857a},snd:{wind:.5,night:.6,dark:.5,space:1.5}},kit:kit(['bayonet'],[gun('t65',{cur:15},4)],{ammo:{'556':45},heal:2,lamp:true,cur:'t65'}),
 cp:[[0,18,PI,0],[-78,-47,-PI/2,0],[-13,-55,0,0],[-13,-71,2.3,0]],
 build(w,G){const P=props(w),S={};
  // 序幕海灘（地形、船團、部隊都在 beach.js，完整保留）
  S.beach=beach(w,P,G,S);S.ready=()=>S.beach.arm?.();
  // 半開放式大場景：基地水泥地＋所有道路鋪設深色柏油路面（與遠景 B.road 無縫銜接）
  w.plat(-88,-148,88,-10,0,'concrete');
  // 空地：海岸側砂土、農地雜草、廠區舊柏油
  w.plat(40,-40,88,-10,0,'dirt');w.plat(49,-70,88,-54,0,'dirt');w.plat(-52,-40,-19,-36.5,0,'dirt');w.plat(-88,-40,-82,-10,0,'dirt');w.plat(-28,-78,-4,-68,0,'dirt');w.plat(8,-148,34,-68,0,'asphalt');w.plat(42,-148,88,-70,0,'dirt');w.plat(-28,-148,-4,-88,0,'dirt');w.plat(-88,-148,-36,-70,0,'dirt');
  w.plat(-88,-54,36,-40,.003,'asphalt');w.plat(-4,-148,8,-14,.003,'asphalt');
  w.plat(-62,-40,-52,-14,.003,'asphalt');w.plat(-84,-22,52,-14,.003,'asphalt');
  w.plat(-80,-76,80,-70,.003,'asphalt');w.plat(-80,-96,80,-90,.003,'asphalt');
  w.plat(-80,-114,80,-108,.003,'asphalt');w.plat(-80,-132,80,-126,.003,'asphalt');
  w.plat(-36,-144,-28,-54,.003,'asphalt');w.plat(34,-144,42,-54,.003,'asphalt');
  // 海岸線：矮堤、防風林，馬路口用拒馬（見 ch1.js 的 edgeCh1）
  // 東西向台灣道路繪製（雙黃線、快慢車道分道線、白色邊線、水溝蓋、人孔蓋、路燈、電線桿與架空電纜）
  const YEL=[.74,.50,.08],WH=[.76,.75,.70];
  const ewRoad=(x0,x1,z0,z1,o={})=>{
   const cz=(z0+z1)/2,W=z1-z0,sk=o.skip||[];
   const ok=x=>!sk.some(([a,b])=>x>a&&x<b);
   for(const e of[-1,1]){
    const Z=e<0?z0:z1;
    for(let x=x0;x<x1-.2;x+=1.2){const b=Math.min(x1,x+1.2),gr=w.rnd()<.15;w.box((x+b)/2,.0,Z-e*.26,b-x-.02,.015,.46,gr?'metal':'concrete',{solid:false,c:gr?[.30,.29,.27]:[.86,.84,.80]})}
    P.mark(x0,Z-e*.62,x1,Z-e*.52,WH);
   }
   for(let x=x0;x<x1;x+=2){
    const b=Math.min(x1,x+1.8);if(!ok((x+b)/2))continue;
    if(o.dbl){for(const d of[-.14,.14])P.mark(x,cz+d-.05,b,cz+d+.05,YEL)}
    else if((Math.floor(x/4)&1)===0)P.mark(x,cz-.05,b,cz+.05,YEL);
    if(o.lanes&&(Math.floor(x/4)&1)===0)for(const e of[-1,1])P.mark(x,cz+e*W*.22-.04,b,cz+e*W*.22+.04,WH);
   }
   for(let i=0;i<(x1-x0)/12;i++)P.manhole(x0+3+w.rnd()*(x1-x0-6),z0+1.5+w.rnd()*(W-3));
   for(const x of o.zebra||[])for(let z=z0+1.0;z<z1-1.0;z+=.85)P.mark(x-1.4,z,x+1.4,z+.42,WH);
   for(const t of o.text||[])w.text(t[1],.022,t[2],1.7,2.6,t[3]??-PI/2,t[0],{flat:1,fg:'rgba(226,222,210,.82)'});
  };
  // 台17線臨海路（z=-54..-40，西側無牆直通遠景公路）
  ewRoad(-88,36,-54,-40,{dbl:1,lanes:1,skip:[[-4.5,8.5]],zebra:[-5.8,9.8],text:[['台17線',-66,-47,-PI/2],['台17線',-26,-47,-PI/2],['台17線',22,-47,-PI/2]]});
  // 台17線沿線電線桿、成束架空電纜與省道高桿路燈（接續遠景 B.road）
  for(let x=-84;x<=32;x+=18){
   if(x>-8&&x<12)continue;
   P.pole(x,-54.8,9);P.slamp(x+8,-39.5,1,7.2);
   if(x+18<=32&&!(x+18>-8&&x<12)){
    for(const zOff of[-.6,0,.6])P.cable([x,8.6,-54.8+zOff],[x+18,8.6,-54.8+zOff],.45,.014,6);
    for(let k=0;k<3;k++)P.cable([x,6.2+k*.25,-54.8],[x+18,6.2+k*.25,-54.8],.65,.02,6);
   }
  }
  // 台17線東段彎向東海路（平滑接續東南方向遠景）
  for(let i=0;i<4;i++){
   const x0=34+i*13.5,z0=-47+i*1.8,x1=x0+14,z1=z0+1.8,mx=(x0+x1)/2,mz=(z0+z1)/2,ry=Math.atan2(x1-x0,z1-z0);
   w.box(mx,-.015,mz,14,.04,15,'asphalt',{ry,solid:false});
   for(const d of[-.14,.14])w.box(mx,.008,mz+d,.10,.01,14.4,'paint',{c:YEL,ry,solid:false});
  }
  // 工業路（中央南北向主幹道，x=-4..8，注意 z0=-14 > z1=-148 才會正確生成電桿、水溝蓋與街廓）
  P.street(-4,8,-14,-148,{skip:[[-1,-22,-14],[1,-22,-14],[-1,-28,-38],[-1,-38,-56],[1,-38,-56],[-1,-56,-68],[-1,-68,-78],[1,-68,-78],[-1,-78,-88],[1,-78,-88],[-1,-88,-98],[1,-88,-98],[1,-98,-106],[-1,-106,-116],[1,-106,-116],[1,-116,-124],[-1,-124,-134],[1,-124,-134]],lit:.05,zebra:[-56,-38],text:[['慢',2,-28],['工業路',2,-82],['工業路',2,-122]]});
  // 東林路（南北向：z0=-14 > z1=-40）與文明路／工業六~九街（東西向）
  P.road(-62,-52,-14,-40,{park:0,text:[['慢',-57,-24]]});
  ewRoad(-84,52,-22,-14,{skip:[[-4.5,8.5],[-62.5,-51.5]],text:[['文明路',-24,-18,-PI/2]]});
  ewRoad(-80,80,-76,-70,{skip:[[-4.5,8.5]]});ewRoad(-80,80,-96,-90,{skip:[[-4.5,8.5]]});
  ewRoad(-80,80,-114,-108,{skip:[[-4.5,8.5]]});ewRoad(-80,80,-132,-126,{skip:[[-4.5,8.5]]});
  P.road(-36,-28,-54,-144,{park:0});P.road(34,42,-54,-144,{park:0});
  // 台17線 × 工業路 十字路口：台灣懸臂式紅綠燈號誌桿＋綠底路名牌＋省道方向牌＋屏南工業區指標
  P.signal(-5.5,-55.5,1,1,'臨海路一段');P.signal(9.5,-38.5,-1,-1,'工業路');
  w.text(11.5,5.2,-39.2,7.6,1.5,0,'台 17 線　臨海路\n東港 18  │  林園 26',{bg:'#1d5a3a',fg:'#f2f2ec'});
  for(const x of[8.2,14.8])w.bar([x,0,-39.3],[x,6.1,-39.3],.1);w.bar([8.2,6,-39.3],[14.8,6,-39.3],.08);
  w.text(-9.5,4.6,-70.5,6.4,1.3,0,'經濟部屏南產業園區\n屏 南 工 業 區',{bg:'#144a72',fg:'#f4f6f8'});
  for(const x of[-12.2,-6.8])w.bar([x,0,-70.6],[x,5.4,-70.6],.09);w.bar([-12.2,5.3,-70.6],[-6.8,5.3,-70.6],.07);
  // 路邊停放車輛（一律平行道路停於路肩白線外，車道中央 100% 淨空）
  P.car(-68,-40.8,PI/2,'#7d8287');P.scooter(-48,-53.2,-PI/2,'#2f5d8a');
  P.car(-28,-53.2,-PI/2,'#3c4a58',{type:'van'});P.car(18,-40.8,PI/2,'#7a3a2e');
  P.car(-3.4,-84,0,'#6d6a62');P.car(7.4,-102,PI,'#2b333d',{type:'van'});
  // 省道旁台灣特色檳榔攤（不擋車道）
  P.betel(-66,-38.2,0,1);
  // 人行道與廠區邊緣雜物、木箱、燃燒桶（不佔用任何馬路車道）
  for(const[x,z]of[[-60,-39],[-36,-39],[14,-39],[-18,-55.5],[20,-55.5],[-40,-77],[18,-77],[-20,-106]])P.rubble(x,z,1.4);
  for(const[x,z]of[[-50,-39],[-26,-55.5],[12,-55.5],[-12,-77],[14,-97],[-14,-115]])P.crate(x,z,.6,0,x*.2);
  w.fire(-50,.72,-39,.8);P.barrel(-50,-39,'#3a2c22');w.fire(12,.72,-55.5,.9);P.barrel(12,-55.5,'#332');w.fire(-6,.72,-97,.9);P.barrel(-6,-97,'#3a2c22');
  // 沿線街燈光源
  for(const[lx,c]of[[-76,0xffd09a],[-58,0xffd09a],[-40,0xd8e6ff],[-22,0xffd09a],[32,0xffd09a]])w.lamp(lx+2.1,7.6,-41.2,c,40,24,{cone:0,bulb:0});w.lamp(3,6.2,-46,0xffd09a,30,20,{cone:0,bulb:0});
  w.lamp(-39,3.6,-25,0xffb478,16,14,{});w.lamp(31,3.6,-23,0xd0e4ff,18,16,{});
  for(const[z,c]of[[-25,0xffd09a],[-87,0xffd09a],[-118,0xd8e6ff]])w.lamp(5.2,7.6,z,c,44,22,{cone:0,bulb:0});
  // 西南角：魚醫師動物診所（東林路西側，入口朝東）
  P.house(-76,-38,-64,-26,2,'e',{g0:0});w.text(-63.9,3.2,-32,5.2,1.1,PI/2,'魚醫師動物診所',{bg:'#e9ecec',fg:'#1b5c7a'});
  w.box(-63.8,1.5,-28.5,.5,.4,.6,'metal',{c:[.78,.78,.75]});w.box(-63.8,1.5,-35.5,.5,.4,.6,'metal',{c:[.78,.78,.75]});
  // 西南角：玄靈宮文明堂（燕尾重簷、龍柱、門神、剪黏，見 ch1.js）
  w.room(-46,-36,-32,-28,4.2,{mat:'plaster',c:[.78,.22,.18],op:{s:[{at:7,w:3.6,h:3.2}]}});temple(w,P,-39,-28,'玄靈宮文明堂');
  w.cyl(-39,.32,-24.6,.56,.88,'metal',{c:[.56,.46,.28]});w.cyl(-39,1.20,-24.6,.64,.16,'metal',{c:[.72,.58,.32]});
  for(let k=0;k<3;k++){const a=k*2.094;w.cyl(-39+Math.sin(a)*.46,0,-24.6+Math.cos(a)*.46,.12,.38,'metal',{c:[.48,.40,.24]})}
  w.fire(-39,1.28,-24.6,.32);w.lamp(-39,3.4,-29,0xff7040,14,12,{f:1});
  w.cyl(-45.2,0,-25.6,.62,1.85,'brick',{c:[.76,.28,.20]});w.box(-45.2,1.9,-25.6,1.45,.25,1.45,'paint',{c:[.85,.62,.18]});
  // 民左黨鄉代服務處（保留碎片 M-01）
  w.room(-18,-38,-7,-28,3.2,{mat:'plaster',c:[.85,.9,.84],op:{s:[{at:5.5,w:2.2,h:2.5}],e:[{at:5,w:2.2,h:2.5}]}});
  P.house(-18,-38,-7,-28,3,'e',{shell:0,g0:0,roof:0,wall:['mosaic',[.66,.80,.72],[.70,.38,.32]]});
  w.text(-6.86,4.15,-33,6.4,1.3,PI/2,'民左黨　鄉代服務處',{bg:'#2c6b46',fg:'#f4f1e6'});
  w.sign(-17.88,1.8,-33,3.6,1.7,PI/2,(g,W,H)=>{g.fillStyle='#e9d9a8';g.fillRect(0,0,W,H);g.fillStyle='#c3322a';g.font=`900 ${H*.27}px "Noto Sans TC",sans-serif`;g.textAlign='center';g.fillText('戰貓出擊',W/2,H*.42);g.fillText('抗中保台',W/2,H*.76)});
  P.table(-14.2,-31.5,1.8,.8);P.table(-14.2,-35.2,1.8,.8);P.shelf(-11.5,-28.4,2.4,0);w.lamp(-12.5,2.95,-33,0xcfe6d8,11,9,{tube:1,f:1});
  // 文明路東段北側：角頭的院子
  w.wall(9,-39,20,-39,2.4,'brick');w.wall(9,-29,20,-29,2.4,'brick',{op:[{at:4.5,w:2.4,h:2.3}]});w.wall(20,-39,20,-29,2.4,'brick');w.wall(9,-39,9,-29,2.4,'brick',{op:[{at:5,w:2.2,h:2.3}]});
  P.car(16.6,-32,1.3,'#1d1d20');w.fire(13.4,.72,-34,1);P.barrel(13.4,-34,'#3b2a20');P.crate(11.4,-37,.9);P.table(17,-36.8,1.6,.8);
  // 東側：屏東縣政府警察局 東海派出所（二層藍白磁磚建築、洗石子門柱、雨遮門廊、警徽燈箱、警用巡邏車）
  w.room(22,-38,40,-24,3.4,{mat:'tile',c:[.88,.90,.94],op:{s:[{at:9,w:3.2,h:2.6}],n:[{at:9,w:2.2,h:2.4}]}});
  w.wall(32,-38,32,-24,3.4,'plaster',{inn:1,op:[{at:7,w:1.6,h:2.3}]});
  w.box(31,3.55,-31,18.4,3.3,14.4,'mosaic',{c:[.86,.88,.92]});
  w.box(31,6.95,-31,18.8,.35,14.8,'concrete',{c:[.62,.65,.70]});
  w.cyl(37,7.1,-35,.85,1.8,'metal',{c:[.78,.80,.82]});w.cyl(37,8.9,-35,.85,.25,'metal',{c:[.72,.74,.76]});
  w.box(31,3.68,-23.72,18.5,.48,.12,'paint',{c:[.12,.26,.54],solid:false});
  w.box(31,6.72,-23.72,18.5,.32,.12,'paint',{c:[.12,.26,.54],solid:false});
  for(const wx of[24.5,28.5,33.5,37.5]){
   w.box(wx,5.15,-23.76,2.1,1.35,.08,'glassd',{c:[.06,.08,.10],solid:false});
   for(const e of[-1.05,0,1.05])w.box(wx+e,5.15,-23.72,.06,1.35,.06,'metal',{c:[.75,.77,.78],solid:false});
   w.box(wx,4.45,-23.70,2.2,.08,.14,'concrete',{c:[.72,.74,.76],solid:false});
   if(wx<30)w.box(wx+1.2,4.3,-23.58,.65,.48,.32,'metal',{c:[.76,.76,.74],solid:false});
  }
  w.box(31,3.25,-22.6,8.2,.32,2.8,'concrete',{c:[.78,.80,.84]});
  for(const px of[27.4,34.6]){w.box(px,0,-21.6,.55,3.25,.55,'concrete',{c:[.18,.32,.56]})}
  for(const rx of[29.1,32.9]){w.bar([rx,.95,-23.8],[rx,.95,-21.2],.035,'metal',{c:[.82,.84,.86]});w.bar([rx,0,-21.2],[rx,.95,-21.2],.035,'metal',{c:[.82,.84,.86]})}
  w.sign(31,4.65,-23.62,1.6,1.9,0,(g,W,H)=>{g.fillStyle='#142a52';g.fillRect(0,0,W,H);g.strokeStyle='#e8c547';g.lineWidth=10;g.beginPath();g.moveTo(W*.18,H*.15);g.lineTo(W*.82,H*.15);g.lineTo(W*.82,H*.58);g.lineTo(W*.5,H*.86);g.lineTo(W*.18,H*.58);g.closePath();g.stroke();g.fillStyle='#f4f6f8';g.beginPath();g.arc(W*.5,H*.44,W*.16,0,7);g.fill();g.fillStyle='#c42820';g.fillRect(W*.34,H*.64,W*.32,H*.08)});
  w.text(31,3.45,-21.18,7.8,1.05,0,'屏東縣政府警察局　東海派出所',{bg:'#18305c',fg:'#f2f4f8'});
  w.lamp(27.4,3.1,-21.1,0x2e6bff,12,10,{f:1});w.lamp(34.6,3.1,-21.1,0xff2e2e,12,10,{f:1});
  w.lamp(27,3.0,-31,0xdbeaff,14,12,{tube:1});w.lamp(36,3.0,-31,0xdbeaff,14,12,{tube:1});
  P.car(24.8,-22.2,PI/2,'#191d24');w.box(24.8,1.12,-22.2,1.2,.08,1.45,'paint',{c:[.92,.94,.96],solid:false});
  w.box(24.8,1.48,-22.45,.28,.14,.45,'paint',{c:[.15,.45,1.9],solid:false});w.box(24.8,1.48,-21.95,.28,.14,.45,'paint',{c:[1.9,.18,.15],solid:false});
  P.table(26.5,-29,3.2,.8);w.box(26.2,.82,-29,.5,.38,.06,'metal',{c:[.15,.17,.20]});w.box(27.4,.82,-29.1,.3,.04,.22,'plaster',{c:[.92,.90,.84]});
  P.table(36.5,-34,2.2,.8);P.shelf(38.8,-29,2.8,PI/2,1.6);P.crate(37.5,-26,.8);
  for(let bx=32.4;bx<=34.0;bx+=.28)w.bar([bx,0,-31],[bx,2.4,-31],.025,'iron',{c:[.22,.24,.26]});
  // 民宅填充街廓（沿台17線北側與東林路兩側退縮排列，絕不突出車道）
  P.house(-82,-38,-78,-26,2,'e',{g0:0});P.house(-82,-68,-64,-56,3,'s',{g0:0});
  P.house(-62,-68,-44,-56,3,'s',{g0:0});P.house(-42,-68,-26,-56,2,'s',{g0:0});
  P.house(10,-68,28,-56,3,'s',{g0:0});P.house(30,-68,48,-56,2,'s',{g0:0});
  // 台17線 × 工業路 十字路口西北角：日日安超商（對應全家枋寮臨海店位置，x=-24..-5, z=-68..-56）
  w.room(-24,-68,-5,-56,3.3,{mat:'tile',c:[.92,.94,.94],op:{s:[{at:5,w:3.4,h:2.6},{at:13.4,w:3.6,h:2.6}],e:[{at:2.4,w:1.2,h:2.2}]}});
  w.wall(-24,-64.5,-5,-64.5,3.3,'plaster',{inn:1,op:[{at:16.6,w:1.3,h:2.2}]});w.wall(-18.6,-68,-18.6,-64.5,3.3,'metal',{inn:1,c:[.85,.88,.9],op:[{at:2.6,w:1.3,h:2.1}],t:.25});
  w.box(-14.5,3.5,-62,19.2,3.4,12.2,'mosaic',{c:[.90,.90,.86]});
  for(const[y,h,c]of[[3.95,.26,[.80,.16,.10]],[4.21,.26,[.90,.50,.08]],[4.47,.26,[.10,.46,.26]]])w.box(-14.5,y,-55.84,19.3,h,.1,'paint',{c,solid:false});
  w.box(-14.5,7.3,-56.6,12,2.2,.16,'metal',{c:[.5,.5,.48],solid:false});w.text(-14.5,8.4,-56.5,11.8,2.1,0,'日日安超商',{bg:'#e9e4d8',fg:'#0f6a3c'});
  w.text(-14.5,3.05,-55.8,17,.9,0,'日日安超商　生鮮 雜貨 冷飲　日日安超商',{bg:'#e8e4da',fg:'#b8322a',glow:.55,px:60});
  S.shut=[dyn(w,-19,0,-56,3.4,2.6,.08,'iron',[.7,.74,.76]),dyn(w,-10.6,0,-56,3.6,2.6,.08,'iron',[.7,.74,.76])];
  S.freezer=dyn(w,-18.6,0,-65.4,.16,2.1,1.3,'metal',[1.15,1.2,1.25]);
  w.lamp(-21.5,3.0,-66.4,0xaecbff,8,7,{tube:'z',f:1});w.lamp(-11.6,3.0,-66.4,0xffe6c4,8,8,{tube:1});w.lamp(-16,3.05,-60,0xd9ecff,14,11,{tube:1,f:1});w.lamp(-8.5,3.05,-60,0xd9ecff,9,9,{tube:1});
  for(const x of[-21,-17.5,-14])P.shelf(x,-60.4,3.4,PI/2,1.5);w.box(-7.3,0,-62.9,3.4,1.05,.7,'wood',{c:[.9,.9,.88]});w.box(-5.6,0,-60.6,.7,1.05,3.6,'wood',{c:[.9,.9,.88]});
  P.crate(-6.1,-67.1,.8);P.crate(-10.2,-67.2,.9,0,.2);P.shelf(-14,-67.6,3,0,2);P.crate(-23,-67,.7);P.crate(-23.1,-65.4,.8);
  // 北側：屏南工業區（屏南會館＋健合實業、東海倉儲、樂聯工業、聯超實業）
  w.room(-26,-88,-6,-78,3.4,{mat:'mosaic',c:[.82,.78,.72],op:{e:[{at:5,w:2.8,h:2.6}]}});
  w.box(-16,3.4,-83,20.2,3.4,10.2,'mosaic',{c:[.78,.74,.68]});w.box(-16,6.8,-83,20.8,.35,10.8,'concrete',{c:[.60,.58,.54]});
  for(const wz of[-86,-83,-80]){w.box(-5.86,4.6,wz,.06,1.3,2.0,'glassd',{c:[.06,.08,.10],solid:false});w.box(-5.84,4.6,wz,.08,1.3,.06,'metal',{c:[.74,.76,.76],solid:false})}
  w.text(-5.84,3.5,-83,6.2,1.2,PI/2,'屏南會館',{bg:'#7a2b24',fg:'#f2e6c8'});
  P.table(-16,-83,2.8,1.1);P.crate(-22,-86,.9);w.lamp(-16,3.0,-83,0xffe2b0,14,12,{});
  [[10,-88,32,-78,'健合實業'],[44,-88,72,-78,'東海倉儲'],[-72,-106,-38,-98,'樂聯工業'],[10,-106,32,-98,'聯超實業'],[-72,-124,-38,-116,'南科建材'],[10,-124,32,-116,'高屏物流']].forEach(([x0,z0,x1,z1,lb],i)=>factory(w,P,x0,z0,x1,z1,lb,i+1));
  P.container(22,-138,0,'#8c3b2a');P.container(30,-138,0,'#39596b');P.container(-22,-138,1.57,'#6e7a54');
  oil(w,-16,-122);oil(w,14,-97);oil(w,26,-55);
  for(const x of[-68,-48,-22,20,42,60])P.tree(x,-39.5,7+w.rnd()*2);
  P.tree(-5.2,-41,8);dressCh1(w,P,G,water);edgeCh1(w,P);S.P=P;return S},
 restore:[(G,S)=>{S.beach.end();},(G,S)=>{S.beach.end();},(G,S)=>{S.beach.end();S.freezer.open(0,0,1.2,.1);G.ally=G.npc('zhi',-16.4,-66.2,1,'mp5');G.ally.b.haR.remove(G.ally.wm);G.ally.wm=null;G.ally.isGun=false;G.ally.wk='x'}],
 stages:[
 async(G,S)=>{const p=G.player,w=G.world,B=S.beach,SG='班長',CM='通訊兵',BR='國軍弟兄';let pw=G.save.pw||0;   // pw：已守住的波數，陣亡後從這一波接著打
  G.fdv=1;G.fadeT=1;G.audio.setMood(pw?'combat':'tension',{chapter:0});p.equip('t65');await G.wait(.3);
  const allies=[[-4.6,21,'t65'],[-8.4,20.6,'t65'],[4.7,21,'t65'],[8.8,21.2,'t65'],[13.4,21,'t65'],[-13.6,21,'t65']].map(([x,z,g])=>{const a=G.npc('major',x,z,PI,g);a.allyCombat=true;a.hp=150;return a});
  const [sgt,comm]=allies,live=()=>allies.filter(a=>!a.dead),men=m=>{for(const a of allies)if(!a.dead)a.mode=m};
  for(const a of allies){a.mode='idle';a.lookP=V(a.pos.x*1.2,.9,60)}
  const calls=async L=>{for(const[n,s]of L)await G.say([[n,s]])};
  const wave=async(n,T,X,o={})=>{G.obj(`${o.t||'守住沙灘防線'}（第 ${n}/5 波）`,o.m||null,o.sub);let i=0;for(const[k,x,z]of X){G.spawn(k,x,z??48,{g:'w'+n,aware:true});if(++i%3==0)await G.wait(T)}
   // 殘敵太久沒解決就由弟兄收尾，避免卡關
   const g=()=>G.enemies.filter(e=>e.group=='w'+n&&!e.dead&&!e.gone);let t0=G.time;await G.ev(()=>{const L=g();if(L.length<=2&&G.time-t0>45)for(const e of L)if(Math.random()<.004)e.hit({dmg:200,stag:3,dir:V(0,0,1),p:e.chest(V()),kind:'bullet'});return !L.length&&(!o.also||o.also())})};
  const hold=n=>{G.save.pw=pw=n;G.keep();if(p.hp<70)p.hp=Math.min(100,p.hp+30);const c=n==1?3:n<4?5:4;G.item('ammo',2.1,20.4,{cal:'556',n:c*3});G.item('ammo',-2.1,20.5,{cal:'556',n:c*2});if(n==2||n==4)G.item('heal',.6,20.2);G.ui.toast('陣地補給送到：彈藥在沙包後面')};
  B.strikeN=n=>{B.strike(B.fates[n]);if(!sgt.dead)G.wait(.8).then(()=>G.ui.bark(SG,['砲兵營打過來了！打那些船！','砲兵！再補那兩艘！','船被打中了！繼續守！','滾裝船中彈了！','全部打沉！'][n]))};
  // 1. 待命：安靜、黑、什麼都看不到
  if(!pw){
   await G.card('序幕','枋寮海岸防線','Day 00','beach');G.fadeT=0;G.fadeS=.7;
   G.obj('在沙包後待命，注意海面',[0,21.2]);G.ui.hint(G.key('use')=='E'?'滑鼠轉動視角，W A S D 移動，{crouch} 蹲下躲沙包':'左搖桿移動，滑動畫面轉動視角。蹲下、手電筒在右上角「更多」');
   await calls([[BR,'欸，你覺得對岸這次是真的會打過來，還是又像之前那樣繞一繞而已？'],[BR,'天然氣船都在公海掉頭了啦，怎麼可能只是演習……'],[SG,'閉嘴！通通專心注意前面海面狀況！誰再聊天給我出列！']]);
   await G.wait(1.2);await G.say([[CM,'班長……雷達站斷線了。剛剛還在報數字，現在整個頻道都是雜訊。'],[SG,'通通不要出聲。……聽。']]);
   G.audio.play('horn',{});await G.wait(2);await G.say([[BR,'引擎聲……好多。在哪裡？我什麼都看不到……']]);
   // 第一發照明彈是共軍打的：黑海上一點火光升空，陣地跟整片海一起亮起來
   B.launch([...B.fish,...B.lcm]);B.reveal();G.cine={look:B.star(3,64,1),fov:58,hold:1};G.ui.bark(BR,'海上有光！有東西升上來了！');await G.wait(4.3);G.cine={look:V(0,8,120),fov:62,hold:1};B.star(-34,58,1);await G.wait(2.6);
   await G.say([[BR,'……幹。整片都是船。'],[SG,'那是他們打的照明彈！頭壓低，他們看得到我們了！']],{cine:{look:V(0,7,120),fov:54}});
   G.ui.bark(SG,'換我們打！照明彈！全員就射擊位置，等我口令！');B.star(-16,62);await G.wait(.8);B.star(20,104);await G.wait(1.4);
  }else if(pw<6){G.fadeT=0;G.fadeS=1;B.launch([...B.fish,...B.lcm]);for(const s of[...B.fish,...B.lcm]){s.z=s.tz+(s.sink?14:.2)}B.reveal();B.litter(pw*7);B.past(1);B.star(0,54)}else{B.launch([...B.fish,...B.lcm,...B.lcm2,...B.roro]);for(const s of[...B.fish,...B.lcm,...B.lcm2,...B.roro])s.z=s.tz+(s.sink?18:.2);B.reveal();B.past(5);B.litter(40)}
  if(pw<6){men('combat');G.audio.setMood('combat',{chapter:0});B.war=1}B.art=pw>=2?1.4:.7;B.max=pw>=2?44:24;
  // 照明彈輪流打：共軍、我方交替，熄掉之後會黑一小段
  const stars=async()=>{let n=0;while(B.on&&B.war){await G.ev(()=>!B.on||!B.war||B.flare<.16);if(!B.on||!B.war)break;await G.wait(rand(2.4,4));if(!B.on||!B.war)break;if(n++%2==0){B.star(rand(-22,22),rand(36,54),1);if(!sgt.dead&&n<3)G.ui.bark(SG,'他們又打照明彈了！頭低一點！')}else{if(!sgt.dead)G.ui.bark(SG,n<3?'看不到了！再打一發！':'照明彈！');B.star(rand(-24,24),rand(56,74));if(Math.random()<.5){await G.wait(1);B.star(rand(-30,30),rand(80,110))}}}};stars();
  if(pw<1){
   G.ui.bark(SG,'民船擋不住就讓它靠！人一下船就打！自由射擊！');G.ui.hint(G.key('alt')+' 瞄準。舉槍很慢，先抓一個目標再開槍');
   G.obj('擋住搶灘的船（第 1/5 波）');await G.ev(()=>B.lcm[1].z<=B.lcm[1].tz+1);
   await wave(1,2.2,[['pla',-8,48.6],['pla',-3,48.8],['pla',8,48.8],['pla',11,48.6],['pla',-14,48.4]],{t:'擋住搶灘的船'});hold(1);B.strikeN(0);await G.wait(3.5);
   await G.say([[BR,'……原來共軍侵台就是這樣？感覺靠我們這排就夠了嘛！'],[SG,'把彈匣壓滿。這才第一批。']]);
  }
  // 2. 滾裝船放下兩棲車：六六火箭彈
  if(pw<2){B.launch(B.roro);B.launch(B.lcm2);B.max=44;B.art=1.1;G.ui.bark(SG,'大的來了！滾裝船！兩艘……不對，三艘！');G.audio.play('horn',{});B.star(-14,56);
   await G.ev(()=>B.roro[0].z<=B.roro[0].tz+12);const v=G.ifv(-3,49,0);v.name='兩棲突擊車';v.st='hold';v.drive(-3,43,1.5);setTimeout(()=>{},0);G.boss=v;G.wait(4).then(()=>{if(!v.dead)v.st='fight'});
   G.item('law',-3.2,16.5,{n:1,ry:.4,y:.55});G.ui.bark(SG,'兩棲車上岸了！步槍打不穿！後面彈藥箱有六六火箭，快去拿！');
   let on=true,rt=0;w.tick.push(dt=>{if(!on)return;const has=p.gun('law'),q=has&&(has.cur>0||has.mags?.some(x=>x>0));if(v.dead||p.dead){on=false;G.mark=null;return}
    if(!q&&!G.items.some(i=>i.k=='law')&&!G.proj.length){if((rt+=dt)>2.5){rt=0;G.item('law',-3.2,16.5,{n:1,ry:.4,y:.55});G.ui.bark(BR,'又找到一發火箭！在彈藥箱上！')}}else rt=0;
    G.mark=q?{x:v.pos.x,z:v.pos.z,y:2.4}:{x:-3.2,z:16.5,y:.9}});
   await wave(2,2.5,[['pla',-13,48.6],['pla',-9,48.8],['pla',9,48.8],['pla',14,48.6]],{t:'用六六火箭擊毀兩棲車',m:[-3.2,16.5],also:()=>v.dead});G.boss=null;on=false;G.mark=null;G.hitstop(.12);
   if(comm&&!comm.dead)G.ui.bark(CM,'打中了！打中了！');hold(2);B.strikeN(1);
   await G.say([[SG,'不要往後退！擋住！等空軍跟砲兵營補過來！']]);
  }else{B.launch(B.roro);B.launch(B.lcm2);for(const s of[...B.roro,...B.lcm2])s.z=s.tz+(s.sink?18:.2);B.past(pw)}
  if(pw<3){B.art=1.6;G.ui.bark(SG,'左邊！他們從左邊消波塊繞過來了！');await wave(3,2.4,[['pla',-24,47],['pla',-21,48.6],['pla',-27,48.4],['pla',3,48.8],['pla',-18,48.8],['pla',7,48.6]],{t:'擋住左翼迂迴',m:[-16,30]});hold(3);B.strikeN(2);await G.wait(2)}
  if(pw<4){B.art=3.2;G.ui.bark(SG,'砲擊——！趴下！！');for(const[x,z]of[[-15,27],[12,26.4],[-7,28],[17,24.8]]){B.impact(x,z,1.2);await G.wait(.55)}{const a=live().filter(a=>a!==sgt&&a!==comm).pop();if(a){await B.impact(a.pos.x,a.pos.z+3.4,1);a.hit({dmg:999,dir:V(0,0,-1)});G.ui.bark(BR,'醫護兵！！有人中彈！！')}}B.art=1.8;
   await wave(4,2.6,[['plaH',0,48.8],['pla',-10,48.6],['pla',10,48.6],['pla',-15,48.4],['pla',15,48.4],['pla',5,48.8]],{t:'壓制重裝步兵'});hold(4);B.strikeN(3);await G.wait(3)}
  if(pw<5){B.art=2.2;G.ui.bark(SG,'彈藥剩這些了！刺刀都給我裝上！一個都不准過！');await wave(5,1.9,[['pla',-6,48.8],['pla',6,48.8],['plaH',-12,48.6],['pla',12,48.6],['pla',-18,48.4],['pla',18,48.4],['plaH',2,48.8],['pla',-3,48.6]],{t:'守到最後'});hold(5);B.strikeN(4)}
  const DN=()=>G.enemies.filter(e=>e.kind=='drone'&&!e.dead&&!e.gone).length;
  if(pw<6){
  // 3. 沙灘上的人打光了，突然安靜
  B.art=0;B.wipe();G.obj('清掉沙灘上剩下的人');{let t0=0;await G.ev(d=>(t0+=d)>9||!B.alive())}B.war=0;men('idle');for(const a of allies)a.lookP=V(a.pos.x*1.2,.9,60);G.audio.setMood('tension',{chapter:0});G.obj('');await G.wait(2.6);
  B.star(0,84);await G.say([[SG,'停火！停火！'],[BR,'……沒有人上來了。沙灘上……全部都沒有在動了。'],[BR,'我們守住了？欸，我們守住了欸！'],[CM,'班長，其他單位剛剛就沒有再回報了……整條海岸線，好像只剩我們有聲音。'],[SG,'繼續呼叫！不管哪個頻道，都給我叫！其他人清點彈藥！']]);
  // 4. 偵察無人機標定，接著滑翔炸彈
  await G.wait(1.4);const rt=(x,z,r)=>[0,1,2,3,4,5].map(i=>[x+Math.cos(i*1.047)*r,z+Math.sin(i*1.047)*r]);
  G.spawn('drone',-14,50,{y:13,recon:1,sp:6.5,route:rt(-3,23,9)});G.spawn('drone',20,54,{y:15,recon:1,sp:6,route:rt(7,24,8).reverse()});for(const a of allies)a.lookP=V(a.pos.x*.5,14,30);
  await G.wait(2.4);G.ui.bark(BR,'什麼聲音？……上面，上面有無人機！');await G.wait(1.8);G.obj('擊落頭上的偵察無人機');men('combat');{let t0=0;await G.ev(d=>(t0+=d)>15||(t0>5&&!DN()))}
  G.obj('');await G.say([[BR,DN()?'它就一直在上面繞……為什麼不炸我們？':'打下來了！……它剛剛怎麼不炸我們？'],[SG,'……那是在標我們的位置。'],[SG,'離開沙包！全部散開——！！']]);
  G.audio.setMood('boss',{chapter:0});B.star(0,40,1);G.obj('臥倒');G.ui.hint('{crouch} 蹲下，離開沙包線');
  // 從兩側往中間收，間隔越來越短；最後一發落在身邊
  const hitA=(x,z)=>{for(const a of allies)if(!a.dead&&Math.hypot(a.pos.x-x,a.pos.z-z)<6.5){a.hit({dmg:999,dir:V(a.pos.x-x,0,-.7).normalize(),stag:3,boom:1})}};
  const drop=(x,z,T0,k)=>B.glide(x,z,T0,k).then(()=>hitA(x,z));
  await drop(17,36,3.1,1.15);G.ui.bark(SG,'趴下！！是滑翔炸彈！！');await G.wait(.35);
  const LS=[[-19,33,1.1],[33,21,1.05],[-34,22,1.05],[5,37,1.15],[-22,20,1.1],[19,24,1.1],[-9,31,1.15],[12,19,1.1],[-10.5,24.5,1.15]];await Promise.all(LS.map(async([x,z,k],i)=>{await G.wait([0,.85,1.55,2.2,2.75,3.2,3.6,3.95,4.25][i]);await drop(x,z,2.1,k)}));
  G.ui.bark(BR,'班長——！！');await B.glide(clamp(p.pos.x,-6,6)*.5-2.2,Math.min(24.5,p.pos.z+4.2),1.25,1.25);
  p.hp=Math.max(p.hp,40);for(const a of allies)if(!a.dead)a.hit({dmg:999,dir:V(rand(-.5,.5),0,-1).normalize(),stag:3,boom:1});G.white=2.2;p.daze=2;p.shake(1.8);await G.wait(.45);await G.fade(1,.4);G.save.pw=6;G.keep()}
  // 5. 醒來，只剩自己
  else for(const[x,z]of[[17,36],[-19,33],[33,21],[-34,22],[5,37],[-22,20],[19,24],[-9,31],[12,19],[-10.5,24.5],[-2.2,22.8]])B.crater(x,z,2.2);
  G.obj('');G.audio.setMood('emotion',{chapter:0});B.war=0;B.art=0;B.past(5);
  for(const e of G.enemies){e.dead=true;e.gone=true;if(e.root)e.root.visible=false}for(const a of allies){if(!a.dead){a.allyCombat=true;a.hit({dmg:999,dir:V(rand(-.4,.4),0,-1).normalize(),stag:2.2,boom:1})}a.allyCombat=false}B.fallen();
  w.fire(-1.6,0,26,1);w.fire(-8,0,24.4,.9);w.fire(10.5,0,24.4,1.1);w.fire(-14.6,0,18,1);G.items.slice().forEach(i=>{if(i.k!='x')G.scene.remove(i.m)});G.items.length=0;
  p.inv.ammo['556']=0;let g5=p.gun('t65');if(!g5){p.giveGun('t65',0,1);g5=p.gun('t65')}g5.cur=9;g5.mags=[0];g5.jam=false;p.inv.guns=p.inv.guns.filter(q=>q.k!='law');p.hp=34;p.equip('t65',true);p.inv.lamp=true;p.light=false;p.pos.set(0,0,17);p.yaw=PI;p.pitch=-.5;p.limp=.55;p.sta=20;
  // 每具遺體現在的位置（被震飛過，重新量）
  await G.wait(2.4);const at=a=>{const q=a.rd?.p?.neck;return q?V(q.x,.45,q.z):V(a.pos.x,.45,a.pos.z)};const[,,kai,min]=allies;
  G.cine={pos:V(.2,.34,17.2),look:V(-4.4,.22,20.2),fov:66};G.audio.deaf(1);G.audio.play('heart',{});p.daze=2;await G.fade(0,3);G.audio.play('heart',{d:.3});await G.wait(1.6);await G.say([[Y,'……咳、咳……']]);p.daze=1.4;G.cine={pos:V(0,1.05,17),look:V(-3.2,.4,21.5),fov:64};await G.wait(1.5);G.cine=null;
  await G.say([[Y,'……班長？班長——！']]);
  // 6. 找人：班長、兩個鄰兵，順序不拘；喊到最後只剩自己的聲音
  const call=async(a,lb,L)=>{const q=at(a);await G.use(q.x,q.y,q.z,lb,{hold:.9,r:2.7,snd:'cloth'});p.daze=Math.max(p.daze,.5);await G.say(L,{cine:{look:q.clone().setY(.25),fov:52}})};
  let left=3;const mk=[[sgt,1],[kai,1],[min,1]],mt=dt=>{if(!mk)return;const L=mk.filter(m=>m[1]);if(!L.length)return;let b=null,bd=1e9;for(const m of L){const q=at(m[0]),d=Math.hypot(q.x-p.pos.x,q.z-p.pos.z);if(d<bd){bd=d;b=q}}G.mark={x:b.x,z:b.z,y:.9}};let find=1;w.tick.push(dt=>{if(find&&!p.dead)mt(dt)});
  G.obj('找還活著的人',null,'班長、阿凱、小閔');G.ui.hint('靠近倒地的弟兄，按住 {use} 叫他。{light} 開手電筒');
  await Promise.all([[0,'搖醒班長',[[Y,'班長！班長，醒醒！……你說句話啊！'],[Y,'……你不是說，不准退的嗎。']]],[1,'叫阿凱',[[Y,'阿凱！阿凱，聽得到就應我一聲！'],[Y,'不要開玩笑了……起來啊。']]],[2,'叫小閔',[[Y,'小閔！撐住，我幫你止血，我——'],[Y,'……對不起。']]]].map(async([i,lb,L])=>{await call(mk[i][0],lb,L);mk[i][1]=0;if(--left==1)G.ui.bark(Y,'有沒有人！二班！三班！有沒有人啊——！')}));
  find=0;G.mark=null;await G.wait(.8);await G.say([[Y,'還有人嗎——！'],[Y,'……誰都好……回我一聲……']],{cine:{look:V(-24,1.2,30),fov:62}});
  // 7. 無線電：只有雜訊
  const R=B.radio;G.obj('用無線電回報',[R.x,R.z,.6]);await G.use(R.x,.55,R.z,'拿起無線電話筒',{hold:.7,r:2.3,snd:'click'});G.obj('');
  const hiss=v=>G.audio.loop('hiss',v,{f:2100,t:'bandpass',q:.8,lfo:.7});hiss(.16);G.audio.play('radio',{l:2});
  const rc={pos:V(R.x+.62,.86,R.z-.80),look:V(R.x+.03,.36,R.z),fov:52};B.handset(rc.pos,rc.look);
  await G.say([[Y,'這裡是枋寮海岸……三排……有沒有人收到？'],['無線電','（沙沙——沙————）'],[Y,'連部？營部？……任何單位，聽到請回答！']],{cine:rc});G.audio.play('radio',{l:2.4});await G.say([['無線電','（沙————）'],[Y,'拜託……誰都好……']],{cine:rc});hiss(0);G.audio.play('click',{});B.handset();await G.wait(1);
  // 8. 共軍清掃小隊：先看到手電筒，再被照明彈照出人影
  G.audio.setMood('tension',{chapter:0});G.sight=17;const n=[3,4,5][G.save.diff??1]||4,MP=[[-7,49],[5,49.2],[-1,49.4],[11,49],[-13,49]].slice(0,n).map(([x,z],i)=>{const e=G.spawn('pla',x,z,{g:'mop',yaw:PI,route:[[x*.8,38],[x*.55+(i%2?5.5:-5.5)*.6,28.5],[i%2?5.6:-5.6,19.5],[x*.4,15]]});B.torch(e);return e});
  B.star(0,56,1);await G.wait(1.6);await G.say([['共軍清掃組','二組上去看看，還有沒有喘氣的。'],['共軍清掃組','有的話，補一槍。動作快。'],[Y,'（……還有人上來。）']],{cine:{look:V(-1,1.2,44),fov:32}});
  G.item('ammo',1.6,20.3,{cal:'556',n:15});G.item('ammo',-6.2,19.6,{cal:'556',n:12});G.item('heal',4.9,17.4);p.limp=.25;G.obj('解決清掃小隊',null,'彈藥只剩身上這些，地上可以撿');G.ui.hint('手電筒的光就是他們的位置。蹲低、等他們走近再打');
  G.wait(42).then(()=>{for(const e of MP)if(!e.dead&&!e.gone&&!e.aware)e.alert?.()});
  await G.clear('mop');G.obj('');G.sight=0;G.audio.setMood('emotion',{chapter:0});await G.wait(1.8);
  // 9. 待不下去，也不知道該去哪
  await G.say([[Y,'後面一定還有……這裡不能待了。'],[Y,'集合點……集合點在哪？班長有講過嗎？']]);G.audio.play('boom',{p:V(90,0,70)});B.star(24,86,1);await G.say([[Y,'……沒有人跟我說過，打輸了要去哪裡。']],{cine:{look:V(6,1.6,70),fov:56}});
  await G.wait(.5);await G.say([[Y,'雅涵……念念……'],[Y,'……回家。先往家的方向走。']]);p.limp=.3;
  await G.reach(0,11.4,2.6,'離開海岸，往家的方向走');G.obj('');p.limp=0;
  await G.fade(1,1.4);S.beach.end();G.save.pw=0;for(const a of allies){a.dispose?.();G.scene.remove(a.root)}G.npcs.length=0;
  await G.slides('march');
  p.hp=74;p.pos.set(-78,0,-47);p.yaw=-PI/2;p.pitch=0;p.light=true;G.audio.setMood('explore',{chapter:0});await G.fade(0,1.0)},
 async(G,S)=>{const p=G.player;G.player.inv.lamp=true;
  // 台17線臨海路 × 東林路口攔路混混（站於路肩人行道側，不擋車道）
  const e=G.spawn('thug',-56.5,-40.2,{w:'bat',yaw:1.4,hp:.8,g:'a'}),e2=G.spawn('thug',-58,-53.5,{w:'pipe',yaw:2.2,hp:.8,g:'a'});
  const stand=(self,dt)=>{self.face(p.pos.x,p.pos.z,dt,4);self.anim(dt,{st:'fight',plant:true,grip:false,pose:T0=>{T0.uaR=[-1.1,-.2,-.3];T0.faR=[-.8,0,0];T0.chest=[0,-.15,0]}})};
  e.o.script=stand;e2.o.script=stand;
  G.ui.hint('已抵達枋寮台17線臨海路，可自由探索南側街區（東林路、文明路）或沿省道東行');
  G.obj('穿越枋寮街區，前往台17線超商',[-14,-55],'可探索：玄靈宮（長矛）、東海派出所（2級防彈衣／左輪／鋼叉）、服務處');
  G.ev(()=>p.pos.x>-65||e.hp<e.max||e2.hp<e2.max).then(async()=>{
   if(!e.dead&&!e2.dead&&e.hp==e.max&&e2.hp==e2.max){
const n1=e.pos.distanceTo(p.pos)<e2.pos.distanceTo(p.pos)?e:e2,lk=()=>n1.headP(V()),M='路邊混混';
    await G.say([[M,'站住！前面台17線跟東林路現在歸我們管！'],[M,'喔，阿兵哥喔？不是去海邊打仗？怎麼一個人跑回來？'],[M,'打輸了喔？哈！槍跟背包留下，放你過去。']],{cine:{look:lk(),fov:46}});
    // 佑任一步一步走到他面前
    let ap=1;G.world.tick.push(dt=>{if(!ap||p.dead)return;const dx=n1.pos.x-p.pos.x,dz=n1.pos.z-p.pos.z,d=Math.hypot(dx,dz);if(d>2.3){const v=Math.min(.85,d-2.2)*dt;p.pos.x+=dx/d*v;p.pos.z+=dz/d*v}});
    G.audio.play('heart',{});await G.say([[Y,'……你們怎麼會在這裡。'],[M,'蛤？']],{cine:{look:lk(),fov:46}});
    await G.say([[Y,'海邊缺人缺到連我這種當四個月兵的都叫上去。你們有手有腳，為什麼不用去？'],[M,'我哪知道，名單上就沒我啊。去的人自己傻，怪誰？']],{cine:{look:lk(),fov:44}});
    G.audio.play('heart',{});G.audio.play('heart',{d:.8});await G.say([[Y,'阿凱死了。小閔死了。我們班長也死了。'],[Y,'他們在前面拿命擋，你們在後面收過路費。']],{cine:{look:lk(),fov:42}});
    await G.say([[M,'幹，瞪什麼瞪……兄弟，抄傢伙！'],[Y,'來啊。']],{cine:{look:lk(),fov:50}});ap=0;
   }
   e.o.script=null;e2.o.script=null;if(!e.dead)e.alert(p.pos);if(!e2.dead)e2.alert(p.pos);
   G.ui.hint('{attack} 輕擊／突刺，按住再放是重擊。{alt} 格擋，格擋中按 {attack} 推開對方')});
  G.item('heal',-64,-40.2);G.item('ammo',-54,-40.2,{cal:'556',n:4});
  // 玄靈宮文明堂（西南角廟宇：長柄突刺武器「鋼管長矛」與廟埕混混）
  G.spawn('thug',-39,-24.5,{w:'pipe',g:'temple',yaw:.4}).o.act='talk';G.spawn('thug',-35,-26,{w:'machete',g:'temple',yaw:-.6}).o.act='loot';
  G.item('spear',-39,-31.5,{y:.15,ry:.5});G.item('heal',-42,-31,{y:.15});
  G.ev(()=>p.pos.x>-45&&p.pos.x<-33&&p.pos.z<-25&&p.pos.z>-35).then(()=>G.say([[Y,'玄靈宮……香爐旁有人把鋼管焊成一把長矛。'],[Y,'會焊長矛，就是沒人拿去海邊。']]));
  // 民左黨鄉代服務處（文明路北側：碎片 M-01、西瓜刀、繃帶）
  G.spawn('thug',-12,-31,{w:'pipe',g:'off',act:'loot',yaw:-1}).o.act='loot';G.spawn('thug',-14.5,-34,{w:'bat',g:'off',yaw:3}).o.act='loot';
  G.ev(()=>p.pos.x>-18&&p.pos.x<-7&&p.pos.z<-28&&p.pos.z>-38).then(()=>G.say([[Y,'民左黨服務處……鐵門是用斧頭劈開的。'],[Y,'我們連挖壕溝的工具都不夠，他們拿斧頭來劈鐵門。']]));
  G.frag('M-01',-14.2,.77,-35.2).then(()=>G.say([[Y,'「維持準戰爭邊緣最有利特別預算通過」……'],[Y,'連這都算得這麼精，怎麼沒算到人家真的會登陸？']]));
  G.item('machete',-14.2,-31.5,{y:.77,ry:.8});G.item('heal',-11.5,-28.4,{y:.77});
  // 角頭的院子（可略過）
  const g=G.spawn('gunner',16,-33,{w:'pistol',g:'yard',yaw:PI,act:'smoke',r:5,loot:['heal']});g.o.act='smoke';
  G.spawn('thug',13.4,-32,{w:'bat',g:'yard',yaw:1.4,act:'talk'}).o.act='talk';G.item('ammo',17,-36.8,{y:.78,cal:'556',n:5});
  // 東海派出所（東側：警用防彈背心 2級、警用左輪手槍、.38 子彈、警用防暴鋼叉）
  G.spawn('thug',26,-21.5,{w:'bat',g:'cop',yaw:PI,act:'talk'}).o.act='talk';
  G.spawn('gunner',28,-30,{w:'revolver',g:'cop',yaw:.3,r:6,loot:['heal']}).o.act='loot';
  G.spawn('thug',35,-31,{w:'pipe',g:'cop',yaw:-1.2}).o.act='loot';
  G.item('armor2',36.5,-34,{y:.78});
  G.item('revolver',36.2,-33.2,{y:.78,n:6,mags:2,ry:.4});
  G.item('ammo',37.5,-26,{y:.8,cal:'38',n:12});
  G.item('fork',26.5,-29,{y:.78,ry:1.2});
  G.item('heal',27,-28.5,{y:.78});
  G.ev(()=>p.pos.x>22&&p.pos.x<40&&p.pos.z<-24&&p.pos.z>-38).then(()=>G.say([[Y,'東海派出所……該守的人都去前面了，剩這種人進來翻槍櫃。'],[Y,'看看還剩什麼能用。']]));
  // 台17線臨海路巡邏混混
  G.spawn('thug',-34,-46,{w:'machete',g:'hwy1',route:[[-42,-46],[-22,-46]]});
  G.spawn('thug',-18,-48,{w:'bat',g:'hwy1',route:[[-18,-48],[-2,-46]]});
  G.spawn('gunner',20,-47,{w:'pistol',g:'hwy2',yaw:PI/2,r:5}).o.act='smoke';
  G.spawn('thug',15,-45,{w:'pipe',g:'hwy2',yaw:-1}).o.act='talk';
  G.item('ammo',-28,-40.6,{cal:'556',n:6});G.item('molo',10,-40.6);
  // 超商門口的騷動：先聽到砸鐵門與叫罵，走近才看到人群；繞到側面後門才進得去
  mobCh1(G,S);
  G.ev(()=>Math.hypot(p.pos.x+14.5,p.pos.z+54)<38).then(()=>G.say([[Y,'……什麼聲音？'],[Y,'有人在砸鐵門。一大群人。']]));
  G.ev(()=>Math.hypot(p.pos.x+14.5,p.pos.z+54)<21).then(()=>{G.obj('繞到超商側面找後門',[-2.4,-60.5],'前門聚了一群暴民，別正面撞上');G.ui.hint('{crouch} 蹲低，從東側的巷子繞過去')});
  await G.reach(-2.2,-60,3.4)},
 async(G,S)=>{const p=G.player;if(!S.mob)mobCh1(G,S);const a=G.spawn('thug',-17.4,-64.9,{w:'machete',g:'store',yaw:-PI/2,st:'idle'}),b=G.spawn('thug',-14.6,-63.8,{w:'bat',g:'store',yaw:-1.9,st:'idle'});a.o.act='torch';b.o.act='talk';const tk=(d)=>{if(!a.dead&&!a.aware&&Math.random()<d*16)G.fx.sparks(V(-18.35,1.15,-65.2),V(1,.3,0),4,.8,[2,4,9])};G.world.tick.push(tk);const L=G.world.lamp(-18.2,1.2,-65.2,0x78a8ff,16,6,{f:1,fire:true});G.ev(()=>a.dead||a.aware).then(()=>L.on=false);
  G.spawn('thug',-2.8,-62.6,{w:'pipe',g:'back',route:[[-2.8,-61],[-2.8,-69]]});G.item('ammo',-6.1,-67.1,{y:.82,cal:'556',n:4});G.item('heal',-7.6,-62.9,{y:1.07});
  G.say([[Y,'前門是鐵捲門，他們一時進不來。後門開著……已經有人進去了。']]);G.obj('從後門潛入日日安超商',[-5.6,-65.6]);await G.inside(-18.6,-68,-4.5,-62);G.say([['混混','快點啦，裡面那個女的跑不掉。'],[Y,'（……我們在前面死，就是為了讓你們做這種事？）']]);await G.clear('store','解決冷凍庫前的兩個人');G.obj('打開冷凍庫',[-18.2,-65.4]);await G.use(-18.3,1.2,-65.4,'拉開冷凍庫',{hold:.7,r:2});S.freezer.open(0,0,1.25);
  const z=G.ally=G.npc('zhi',-20.6,-65.6,PI/2);z.lookT=p;z.pose=t=>{t.uaR=[-1.45,.2,0];t.faR=[-.2,0,0];t.uaL=[-1.2,-.5,0];t.faL=[-.8,0,0];t.spine=[.1,0,0]};G.obj('');const L2=V(-20.6,1.45,-65.6);await G.wait(.5);G.cine={look:L2,fov:54,mood:'emotion'};z.goto(-19.6,-65.5,1.4);
  await G.say([[Q,'別過來！我……我是戰貓部隊的！我有武器！'],[Y,'把剪刀放下吧，戰貓小姐。妳再抖下去，剪刀都要戳到自己動脈了。'],[Y,'巧克力，過期的。吃。']],{cine:{look:L2,fov:54,mood:'emotion'}});z.pose=null;
  await G.say([[Q,'你是八軍團的？你們主力呢？我跟小嵐從台北南下支援城鎮防衛，結果連半個解放軍都沒看到，就被一堆流氓圍攻……'],[Q,'小嵐為了引開他們，被拖走了！'],[Y,'我只當過四個月軍事訓練役，在南科做機台維護的。我們在枋寮海灘守了一整晚，把上來的都擋住了。然後幾顆炸彈掉下來，整個排只剩我一個。'],[Q,'四個月……那你還不趕快去跟軍隊會合？你就這樣拿著破槍想回家？！'],[Y,'想活著去高雄找妳女朋友，還是留在這裡等下一批流氓？'],[Y,'決定好就跟上。我右腿破片傷發炎了，妳背心裡那幾捲繃帶應該是真的吧？']],{cine:{look:L2,fov:54,mood:'emotion'}});p.inv.heal=Math.min(5,p.inv.heal+2);p.hp=Math.min(100,p.hp+40);G.ui.toast('致晴給了繃帶 ×2');G.ui.hint('按 {heal} 包紮傷口');z.mode='follow'},
 async(G,S)=>{const p=G.player,z=G.ally;z.mode='follow';for(const e of[...(S.mob||[])])if(!e.dead&&!e.gone){e.gone=true;e.root.visible=false}G.audio.rloop?.('crowd','a_crowd',.30,{lp:1500});for(let i=0;i<4;i++){G.audio.play('clank',{p:V(-19+i*3,1.3,-56),v:1.2});await G.wait(.35)}await G.say([['混混','油壓剪來了！把鐵門剪開！'],[Q,'他們一直在外面……剛剛只是去找工具。'],[Y,'站到櫃台後面。']]);G.obj('守住超商');S.shut[0].open(0,2.3,0,1);G.ui.hint('被圍住時先推再退，別讓人繞到背後。走道能限制他們一次來幾個');const D=G.save.diff,wv=(n,X)=>{for(let i=0;i<n;i++)G.spawn('thug',X+rand(-2,2),-52-rand(4),{g:'w',aware:true})};
  wv(3,-19);await G.wait(7);S.shut[1].open(0,2.3,0,1);wv(2+D,-10.6);await G.ev(()=>G.enemies.filter(e=>e.group=='w'&&!e.dead&&!e.gone&&!e.crit).length<=1);G.spawn('brute',-19,-53,{w:'sledge',g:'w',aware:true});G.ui.bark('暴民','阿龍哥來了！');G.ui.hint('壯漢的重擊擋不住。看到驚嘆號就往旁邊閃，再用重擊還手');wv(2,-11);await G.clear('w','守住超商');G.audio.combat=0;G.audio.rloop?.('crowd','a_crowd',0.0001,{lp:1500});await G.wait(1);await G.say([[Q,'……你真的只當過四個月兵？'],[Y,'在晶圓廠值過六年大夜班。'],[Q,'剛剛那個人早就倒了，你還一直打。'],[Y,'……前面在死人的時候，他們在這裡搶超商。'],[Y,'我一直在想，為什麼死的是阿凱，不是他們。'],[Q,'……這種事，想不出答案的。'],[Y,'走吧。天亮前要過林園。'],...(G.rode?[[Q,'外面那些車油都快見底了，撐不到林園。……店員的車昨天才加滿，鑰匙應該還在。']]:[[Q,'用走的？那要走到什麼時候！……等一下，店員都騎車上班，鑰匙應該還在。']])]);
  // 櫃台找鑰匙 → 門口那台速可達
  G.obj('在櫃台找機車鑰匙',[-7.4,-62.9,1.1]);const ky=new T.Group();{const m=new T.MeshStandardMaterial({color:0xc9ccd0,metalness:.9,roughness:.3}),a=new T.Mesh(new T.TorusGeometry(.018,.003,6,16),m),b=new T.Mesh(new T.BoxGeometry(.012,.003,.05),m),c=new T.Mesh(new T.BoxGeometry(.028,.012,.05),new T.MeshStandardMaterial({color:0xb3241c,roughness:.6}));b.position.z=.045;c.position.z=-.045;ky.add(a,b,c);ky.position.set(-7.4,1.075,-62.85);ky.rotation.y=.7;G.world.add(ky)}
  const bk=scooterMesh('#b9382c',0);bk.position.set(-7.6,0,-51.6);bk.rotation.set(0,.5,-.10,'YXZ');G.world.add(bk);G.world.col(-7.6,0,-51.6,.9,1.1,1.6,{see:true});
  await G.use(-7.4,1.1,-62.9,'拿機車鑰匙',{r:2.2,snd:'click'});ky.visible=false;G.ui.toast('機車鑰匙，吊牌寫著「小胖的，不要亂騎」');G.say([[Q,'門口那台紅色的！'],[Y,'小胖，對不起。借一下。']]);
  G.obj('騎上門口的速可達',[-7.6,-51.6,.9]);await G.use(-7.6,.9,-51.6,'發動機車',{hold:.8,r:2.4});G.obj('');
  for(let i=0;i<3;i++){G.audio.play('crank');G.audio.tone&&G.audio.on&&G.audio.tone(G.audio.out({v:.35}),G.audio.ctx.currentTime,.5,1,'sawtooth',46,i==2?92:40,.05);await G.wait(.75);if(i==0)G.say([[Q,'發不動？！'],[Y,'太久沒騎了……再一下。']])}
  G.audio.loop('eng',.09,{f:62,osc:'sawtooth'});G.audio.play('shout',{p:V(-20,1.5,-50)});await G.say([['混混','欸！那邊有車聲！'],[Y,'抓緊。'],[Q,'等等，你有駕照嗎——']],{cine:{look:V(-30,1.4,-47),fov:60}});await G.fade(1,1.1);G.audio.loop('eng',0)}]},
// ============================== 第二章 ==============================
{name:'第二章　高屏溪界線',bounds:[-46,-152,40,10],env:{sk:'night',wet:.12,lit:.7,sky:{top:'#0d141c',hor:'#39424a',glow:'#6b3414',gd:[1,0,-.5],moon:1,cloud:.85,md:[-.35,.42,-.8]},fog:['#2a333a',.0088],amb:['#9fb4c6','#3c3a34',.95],moon:['#b7cbe0',1.7,[-.5,.7,-.65]],ex:1.15,vm:.24,al:.13,fxa:.3,env:.2,vmc:0xc4d4e6,weather:{k:'ash',o:.25,c:0x9aa0a4,a:.6},snd:{wind:.6,sea:1,space:1.2}},
 kit:kit(['machete'],[gun('t65',{cur:9},3)],{ammo:{'556':4},heal:3}),
 cp:[[0,5.5,0],[6,-30,.3],[4,-80,0],[0,-104,0]],
 build(w,G){const P=props(w),S={};
  w.plat(-46,-8,40,10,0,'asphalt');w.plat(-46,-28,-13,-8,0,'dirt');w.plat(13,-28,40,-8,0,'dirt');w.plat(-13,-28,13,-8,0,'grass');w.plat(-30,-78,40,-28,0,'sand');w.plat(-46,-78,-30,-28,-3,'sand');water(w,-420,-420,-29.4,60,-1.7);
  // 招待所
  w.room(-10,-26,10,-8,3.4,{mat:'plaster',c:[1,.94,.8],op:{s:[{at:10,w:2,h:2.5},{at:4,w:2.4,h:1.4,sill:1},{at:16,w:2.4,h:1.4,sill:1}],n:[{at:15,w:1.3,h:2.3}],e:[{at:5,w:1.6,h:1.2,sill:1.1}]},floor:'wood'});w.wall(-10,-16,10,-16,3.4,'plaster',{inn:1,c:[1,.94,.8],op:[{at:9,w:2.2,h:2.5},{at:17.5,w:1.2,h:2.2}]});w.wall(2.5,-26,2.5,-16,3.4,'plaster',{inn:1,c:[1,.94,.8],op:[{at:3,w:1.3,h:2.2}]});w.box(0,3.6,-17,21,3.6,19,'mosaic',{c:[.92,.82,.70]});w.box(0,3.5,-17,21.2,.5,19.2,'mosaic',{c:[.60,.34,.27],solid:false});for(let i=0;i<6;i++){const x=-8.75+i*3.5;w.box(x,4.7,-7.47,2.2,1.4,.05,'glassd',{c:[.05,.06,.07],solid:false});for(const e of[-1.1,0,1.1])w.box(x+e,4.7,-7.43,.06,1.4,.05,'tank',{c:[.74,.75,.75],solid:false});for(const y of[4.66,6.06])w.box(x,y,-7.42,2.3,.07,.12,'tank',{c:[.74,.75,.75],solid:false})};w.box(0,7.2,-17,22,.5,20,'brick',{c:[.8,.5,.4]});for(const x of[-3,3]){w.cyl(x,0,-6.6,.24,3.5,'concrete',{c:[1.1,1.05,.95]})}w.box(0,3.4,-7,8,.3,2.6,'concrete',{c:[1,.95,.85]});
  w.sign(-3.7,1.8,-16.13+.26,4.6,2,0,(g,W,H)=>{g.fillStyle='#b3231b';g.font=`900 ${H*.52}px "ST Serif","Noto Serif TC",serif`;g.textAlign='center';g.save();g.rotate(-.03);g.fillText('黑龍堂口',W/2,H*.62);g.restore();for(let i=0;i<14;i++)g.fillRect(W*.12+Math.random()*W*.76,H*.6,4,H*(.1+Math.random()*.3))},{alpha:1});
  w.box(-6.4,0,-22.6,2.6,.42,.95,'fabric',{c:[.35,.14,.1]});w.box(-6.4,.42,-23.0,2.6,.5,.25,'fabric',{c:[.35,.14,.1]});w.box(-9.2,0,-20.4,.95,.42,2,'fabric',{c:[.35,.14,.1]});P.table(-6.4,-20.8,1.6,.8,.45);P.table(6.4,-20,2.4,1.1,.78);P.shelf(9.6,-24,2.4,PI/2,2);P.shelf(-9.6,-12,2.4,PI/2,2,0,.6);P.table(-6.5,-10.4,1.8,.7);w.box(8,0,-9.6,1.8,1.1,.6,'wood');w.lamp(-5,3,-21,0xffcf94,16,11,{});w.lamp(5.8,3,-20.6,0xffcf94,9,9,{f:1});w.lamp(0,3,-11.6,0xffd9a8,12,11,{});w.lamp(0,3.05,-7,0xffc080,7,8,{});w.box(-6.2,.001,-21,5,.02,4,'fabric',{c:[.4,.12,.1],solid:false});P.altar(-9.4,-23.6,PI/2);P.round(4.4,-12.6,5);P.round(-3.6,-12.8,4);w.prop('cabinet',9.4,0,-13.6,-PI/2,1);w.col(9.4,0,-13.6,.6,1.6,1);w.prop('fern',9.3,0,-8.7,1,1);w.prop('plant',-9.3,0,-8.8,2,1);w.prop('trashcan',2.2,0,-8.6,0,1);w.prop('tvcab',-9.35,.02,-17.6,0,1);w.prop('dfan',-9.35,.79,-17.3,.2,1);w.prop('thermos',-6.0,.46,-20.7,1,1);w.prop('calendar',9.87,1.5,-15.0,PI,1.2);w.prop('sofa',8.8,0,-23.2,-PI/2,1);w.col(8.8,0,-23.2,.9,.8,2,{see:true});for(let i=0;i<5;i++)w.prop('carton',8.6-w.rnd()*1.6,0,-17.2-w.rnd()*.8,w.rnd()*6,.9);for(const x of[-8,-3.4,3.4,8])w.box(x,1.15,-8.12,.9,1.5,.03,'fabric',{c:[.42,.20,.15],solid:false});
  P.road(-13,13,5.4,-6.6,{park:0,text:[['慢',-4,.5]]});P.betel(-11.4,-4.6,.5);P.pole(-12.6,4.2);P.pole(12.8,3.4);P.pole(30,3);for(let k=0;k<6;k++)P.cable([-12.6,k<3?8.8:5.2+k*.14,4.2],[12.8,k<3?8.8:5.2+k*.14,3.4],.5+k*.12,k<3?.012:.024,10);for(let k=0;k<4;k++)P.cable([12.8,k<2?8.8:5.4+k*.14,3.4],[30,k<2?8.8:5.4+k*.14,3],.6+k*.1,.016,8);P.car(6.4,1.5,1.4,'#101114');P.car(-8,3,1.75,'#6e6a5e',{type:'pickup'});P.scooter(3.4,-5.4,.6,'#2a2a2c');for(const x of[-13.5,13.5])w.wall(x,-28,x,-7,2.2,'brick',{op:x>0?[{at:3,w:2,h:2.2}]:[]});w.wall(-46,-7,-13.5,-7,2.2,'brick');w.wall(13.5,-7,40,-7,2.2,'brick');P.house(-26,6,-6,14,3,'n');P.house(-5,7.5,12,15,2,'n');P.house(13,6,34,14,3,'n');w.wall(-46,-28,-46,10,3,'brick');w.wall(40,-78,40,10,3,'brick');for(const p of[[-15,-10],[-16,-16],[16,-12],[17.5,-24],[-15,-24],[24,-15],[29,-22],[33,-11]])P.tree(p[0],p[1],6+w.rnd()*3);
  // 海岸
  for(let i=0;i<16;i++)P.tetra(-27-w.rnd()*3.4,-30-i*3.05,1+w.rnd()*.4,w.rnd()*3);w.col(-31,0,-53,1,3,50,{see:true});w.wall(-30,-28,-13.5,-28,1.2,'concrete');w.wall(13.5,-28,40,-28,2.6,'brick',{op:[]});P.container(6,-52,.0,'#2f5d78',0,1);P.container(6,-55.6,0,'#8c3b2a');P.container(-9,-44,1.57,'#6e7a54');P.container(18,-46,1.57,'#a3632a');P.container(18,-46,1.57,'#39596b',2.6);P.container(-14,-62,0,'#8c3b2a');P.container(24,-62,0,'#7b7f82');P.container(29,-40,.0,'#8c3b2a');P.container(-20,-50,0,'#39596b');w.text(6,1.5,-50.75,2.4,.9,0,'USAID',{fg:'#e8ecef'});P.rubble(1,-42,1.5,.3);P.crate(1.8,-48.6,.9);P.crate(11.4,-51,1);P.barrel(10.6,-57.6);P.barrel(-6.4,-61,'#3d5a6b');P.crate(-6,-39,.8);P.car(14,-36,.7,'#4b5a48',{type:'pickup'});w.fire(21,.72,-55,1);P.barrel(21,-55,'#332');w.lamp(6,2.35,-52,0xbcd8ff,5,5,{f:1,cone:0});w.lamp(-9,3.6,-40.6,0xffb870,14,12,{f:1});
  // 自由號殘骸
  {const sh=makeShip();const K=4.4,cx=-88,cz=-92,ry=.72;const o=new T.Group();sh.bow.rotation.z=-.155;sh.st.rotation.z=.125;o.add(mergeStatic(sh.ship));o.scale.setScalar(K);o.position.set(cx,-1.55*K-.4,cz);o.rotation.y=ry;sh.bow.rotation.z=-.155;sh.st.rotation.z=.125;o.traverse(e=>{e.castShadow=false;if(e.isLight)e.visible=false});w.add(o);const at=(l,h,d=0)=>[cx+Math.cos(ry)*l+Math.sin(ry)*d,h,cz-Math.sin(ry)*l+Math.cos(ry)*d];
   w.lamps.push({p:V(...at(-3,9)),c:new T.Color(0xff7a2a),I:900,dist:60,on:true,f:2,k:1,seed:3,o:{fire:true},fire:4,src:V(...at(0,10))});w.fires=(w.fires||[]).concat(w.lamps[w.lamps.length-1])}
  // 鐵橋南岸
  w.plat(-46,-100,40,-78,0,'dirt');w.wall(-46,-78,-2.4,-78,2.4,'iron',{c:[.7,.6,.5]});w.wall(5.6,-78,40,-78,2.4,'iron',{c:[.7,.6,.5]});w.box(5.4,0,-78,.4,3.4,.4,'concrete');w.box(-2.6,0,-78,.4,3.4,.4,'concrete');w.wall(-46,-100,-5,-100,1.1,'concrete');w.wall(5,-100,40,-100,1.1,'concrete');w.wall(-24,-100,-24,-78,2.6,'iron',{c:[.6,.62,.6]});w.wall(24,-100,24,-78,2.6,'iron',{c:[.6,.62,.6]});
  P.sandbags(-7.4,-93,-3,-93,1);P.sandbags(3,-93,7.4,-93,1);P.car(-11,-86,.5,'#59636b');P.car(11.6,-88.5,1.9,'#7a4a30',{type:'pickup'});P.container(17,-95,0,'#39596b');P.crate(-6.6,-83,.9);P.crate(6.4,-85.4,1);P.crate(6.3,-84.3,.7,0,.3);P.barrel(-14.4,-90.6);P.rubble(-17,-83.6,1.7);S.oil=[oil(w,4.6,-91.6),oil(w,-9.6,-96.6)];
  w.box(-17.6,0,-96,1.7,1.1,.95,'metal',{c:[.75,.6,.2]});w.box(-17.6,1.1,-96,1.2,.25,.6,'metal',{c:[.2,.2,.2],solid:false});P.wire([-17,1,-96],[-6,4.6,-98.6],.6,.02);
  for(const x of[-6,6]){for(const q of[-.7,.7])for(const r of[-.7,.7])w.bar([x+q,0,-98.6+r],[x+q*.6,5,-98.6+r*.6],.05);w.box(x,5,-98.6,1.8,.12,1.8,'metal',{solid:false});w.col(x,0,-98.6,1.5,5,1.5,{see:true})}S.sl=[];for(const x of[-6,6]){const s=new T.SpotLight(0xe8f1ff,900,60,.17,.4,1.5);s.position.set(x,5.7,-98.6);w.add(s);w.add(s.target);const c=new T.Mesh(new T.CylinderGeometry(.25,3.4,20,24,1,true),coneMat(0xdfeaff,.006));c.geometry.translate(0,-10,0);c.position.copy(s.position);w.add(c);S.sl.push({s,c,x,on:true,ph:x})}
  S.gate=dyn(w,0,0,-101,8,2.3,.12,'iron',[.55,.45,.35]);w.text(0,2.9,-99.7,6,.9,0,'過橋費：藥品　首飾　汽油',{bg:'#c9c2ae',fg:'#8e1f1a'});for(const x of[-4.6,4.6])w.box(x,0,-100.6,.3,3.5,.3,'metal');
  // 鐵橋
  w.plat(-4.6,-146,4.6,-100,0,'wood');water(w,-29.4,-151,420,-100.4,-1.7);w.box(5.3,-3,-100.45,69.4,2.98,.5,'concrete',{solid:false,c:[.5,.48,.44]});w.box(5.3,-3,-150.8,69.4,2.98,.5,'concrete',{solid:false,c:[.5,.48,.44]});for(let z=-103;z>-144;z-=6){for(const x of[-4.8,4.8]){w.box(x,-6,z,.28,12,.28,'metal',{c:[.45,.28,.2],solid:false});w.bar([x,0,z],[x,6,z-6],.09,'metal',{c:[.45,.28,.2]});w.bar([x,6,z],[x,0,z-6],.06,'metal',{c:[.45,.28,.2]})}w.box(0,6,z,9.8,.24,.24,'metal',{c:[.45,.28,.2],solid:false})}for(const x of[-4.8,4.8]){w.box(x,6,-123,.3,.3,46,'metal',{c:[.45,.28,.2],solid:false});w.box(x,0,-123,.12,1.15,46,'metal',{c:[.45,.28,.2],see:true})}P.car(1.8,-121,.3,'#7d6a58');P.rubble(-2,-130,1.3,.4);w.wall(-6,-146,6,-146,3,'iron',{op:[{at:6,w:2.6,h:2.8}]});
  P.tree(-21,-97.6,7);P.tree(20,-81,8);
  return S},
 restore:[()=>{},()=>{},(G,S)=>{S.gate.open(9,0,0,.1);S.sl.forEach(l=>{l.on=false;l.s.intensity=0;l.c.visible=false});G.ally=G.npc('zhi',1.5,-103,PI);G.ally.mode='follow'}],
 ally(G,x,z){if(!G.ally){G.ally=G.npc(G.level>=3?'zhi2':'zhi',x,z,PI)}G.ally.mode='follow'},
 stages:[
 async(G,S)=>{const p=G.player;LEVELS[1].ally(G,1.6,6.6);const sl=S.sl;G.world.tick.push((d,t)=>{for(const l of sl){if(!l.on)continue;const a=Math.sin(t*.42+l.ph)*.85,r=11+Math.sin(t*.27+l.ph)*3;const X=l.x+Math.sin(a)*r,Z=-98.6+Math.cos(a)*r;l.s.target.position.set(X,0,Z);l.c.quaternion.setFromUnitVectors(V(0,-1,0),V(X-l.x,-5.7,Z+98.6).normalize());l.hit=V(X,0,Z)}});
  await G.card('第二章','高屏溪界線與黃金海岸','渡河的代價');G.spawn('thug',1.6,-11.6,{w:'pipe',g:'v',route:[[2,-11],[-6,-12.6],[6,-14]]});G.spawn('thug',-4.4,-19.6,{w:'machete',g:'v',yaw:2}).o.act='loot';G.spawn('brute',6.4,-22.6,{w:'axe',g:'v',yaw:0,loot:['heal']}).o.act='talk';G.spawn('thug',4.6,-18,{w:'bat',g:'v',yaw:2.7});corpse(G,'suit',-6.4,-22.5,PI/2,.46);G.fx.decal('blood',V(-6.2,.48,-22.4),V(0,1,0),1);G.item('axe',8,-9.6,{y:1.12,ry:1});
  G.obj('穿過農漁會招待所',[5,-27.4]);G.ev(()=>p.pos.z<-16.4&&p.pos.x<2).then(()=>G.say([[Q,'藍的也真夠可笑，都什麼時候了還想著當買辦選市長。']]));G.frag('K-01',-6.4,.47,-20.8);G.opt(6.4,.95,-20,'拿走威士忌',()=>{p.inv.molo+=2;G.audio.play('pick');G.ui.toast('汽油彈 ×2');G.say([[Y,'酒精濃度 40%，拿來清傷口比他們寫的廢話有用。'],[Q,'塞塊布就能燒人，也有用。']]);G.ui.hint('按 {throw} 投擲汽油彈')});G.item('ammo',9.4,-24,{y:.7,cal:'556',n:5});G.item('heal',-6.5,-10.4,{y:.78});await G.reach(5,-28.8,1.8,null)},
 async(G,S)=>{const p=G.player;LEVELS[1].ally(G,6.5,-29);G.spawn('thug',0,-40,{g:'b1',route:[[0,-40],[11,-41],[10,-47]]});G.spawn('thug',-5,-50,{g:'b1',route:[[-5,-50],[0,-60]]});G.spawn('thug',12,-54.4,{w:'machete',g:'b2',yaw:-2}).o.act='loot';G.spawn('thug',14,-58,{w:'bat',g:'b2',yaw:1}).o.act='talk';
  const g=G.spawn('gunner',22.4,-56.6,{w:'shotgun',g:'b3',yaw:-1,r:5,loot:['heal','molo']});g.o.act='smoke';G.spawn('thug',19.4,-53.6,{w:'pipe',g:'b3',yaw:2}).o.act='talk';G.spawn('thug',23.6,-52.4,{w:'machete',g:'b3',yaw:3}).o.act='smoke';
  G.obj('沿著海岸往鐵橋走',[1.5,-77],'可選：東邊火桶旁的角頭有一把雙管獵槍');G.ev(()=>p.pos.z<-33).then(async()=>{await G.wait(.6);G.say([[Q,'那天貨輪擱淺的時候，我在高雄港幫忙發傳單。大家看著直升機把五十個美國人接走，軍艦掉頭開走。'],[Q,'碼頭上幾千個人跪在地上哭……']])});
  G.item('heal',4.2,-52,{y:.14});G.item('ammo',3.6,-52.6,{y:.14,cal:'556',n:6});G.frag('A-01',4.8,.14,-51.8).then(()=>G.say([[Q,'……現在他們還發新聞怪我們自己沒有接應？'],[Y,'他們保護了五十個家庭不失去父親。對美國人來說，這是零傷亡的完美撤退。'],[Y,'致晴，看清楚了，這世界上沒人有義務為台灣人流血。']]));await G.reach(1.5,-77,2.4,null)},
 async(G,S)=>{const p=G.player,w=G.world;LEVELS[1].ally(G,3,-79);const L=S.sl;const boss=G.spawn('brute',0,-97,{w:'axe',g:'br',yaw:0,hp:1.9,name:'黑龍幫副幫主',brave:1});boss.name='黑龍幫副幫主';boss.o.act='mega';for(const a of[[-3,-90,'bat'],[4,-88,'machete'],[8.6,-94.6,'pipe'],[-8,-90,'machete'],[-3.6,-96,'bat']])G.spawn('thug',a[0],a[1],{w:a[2],g:'br',yaw:rand(-.6,.6),route:a[0]==4?[[4,-88],[-3,-84],[-12,-83]]:null});const gn=G.spawn('gunner',2.8,-95.4,{w:'pistol',g:'br',yaw:0,r:6});gn.o.act='smoke';
  const m=G.npc('civ',-1.6,-94.6,PI),c=G.npc('niannian',-2.2,-94.4,PI);m.pose=c.pose=t=>{t.uaL=[-2.3,0,.25];t.uaR=[-2.3,0,-.25];t.faL=t.faR=[-.7,0,0]};let seen=false;w.tick.push(d=>{for(const l of L)if(l.on&&l.hit&&!p.dead&&!G.cine&&Math.hypot(l.hit.x-p.pos.x,l.hit.z-p.pos.z)<2.6&&w.los(l.s.position,p.eye(V()))){l.w=(l.w||0)+d;G.threat({pos:l.s.position,dead:false},clamp(l.w/.7));if(l.w>.7&&!seen){seen=true;G.ui.flash('探照燈照到你了');for(const e of G.enemies)if(e.group=='br')e.alert(true)}}else l.w=0});
  G.say([['副幫主','（大聲公）抗生素、金子放下來！沒有就回去游泳啦！'],[Q,'……靠，那個光頭？開戰前他每場戰貓造勢都贊助五百個便當，在台上喊得比誰都大聲！'],[Y,'他手下這麼多年輕人，沒有一個去過海邊。……到底憑什麼？'],[Y,'想幫他重溫一下政黨價值嗎？等我剪斷發電機的電線，妳就用那瓶威士忌，請他吃一顆熱的。']]);
  G.obj('避開探照燈，剪斷發電機電線',[-17.6,-95]);await G.use(-17.6,1,-95.4,'剪斷電線',{hold:1.4,r:2,snd:'click'});G.audio.play('spark',{p:V(-17.6,1,-96)});G.fx.sparks(V(-17.6,1.2,-96),V(0,1,0),30,1.6);L.forEach(l=>{l.on=false;l.s.intensity=0;l.c.visible=false});G.ui.bark('暴民','燈怎麼滅了？！');await G.wait(.9);
  G.ui.sub(Q,'吃我的便當啦！');const q=boss.dead?V(0,0,-95):boss.pos;G.throwObj('molo',V(q.x+3,3,q.z+9),V(-3,1.6,-9).normalize().multiplyScalar(11));await G.wait(1.3);G.ui.sub();for(const e of G.enemies)if(e.group=='br')e.alert(true);boss.max=boss.hp=Math.max(boss.hp,boss.max*.86);G.boss=boss;m.goto(-20,-80,3.4);c.goto(-20.6,-81,3.4);m.pose=c.pose=null;
  await G.ev(()=>boss.dead||boss.hp<boss.max*.5);for(let i=0;i<2+G.save.diff;i++)G.spawn('thug',14+rand(3),-91+rand(3),{g:'br',aware:true});await G.clear('br','解決黑龍幫');G.boss=null;G.item('heal',1,-96);await G.wait(.8);await G.say([[Y,'你們要是有一半的人肯站在海邊，我們排不會死光。'],[Y,'……算了。藥還給那對母子。'],[Q,'光頭身上有一整袋。……他連我們發的手環都還戴著。']]);G.obj('打開鐵橋閘門',[0,-100.4]);await G.use(0,1.1,-100.8,'推開閘門',{hold:.8,r:2.2});S.gate.open(9,0,0,2)},
 async(G,S)=>{const p=G.player;G.spawn('thug',-1,-119,{g:'e',w:'machete',yaw:0});G.spawn('thug',2,-126,{g:'e',w:'bat',yaw:.4});G.spawn('thug',-2.4,-134,{g:'e',w:'pipe'});G.item('ammo',2.6,-124,{cal:'556',n:5});await G.reach(0,-143.6,2.4,'過橋，進入高雄');await G.say([[Q,'過了這座橋，就是小嵐被帶走的方向。'],[Y,'空氣有股瓦斯味。前面是石化區，跟緊。']])}]},
// ============================== 第三章 ==============================
{name:'第三章　高雄焦土帶',bounds:[-30,-160,30,8],env:{sk:'over',wet:.95,lit:1.2,mat:{dirt:'mud',plaster:'plaster2'},sky:{top:'#0b0c0b',hor:'#3a3424',glow:'#a8481a',gd:[.4,0,-1],moon:.1,cloud:1},fog:['#2b2a1d',.025],amb:['#aeb0a0','#453d30',1.75],moon:['#c8b890',1.0,[.4,.8,.3]],ex:1.12,vm:.2,al:.12,fxa:.28,env:.16,vmc:0xe0d6b0,tint:[1.02,1,.94],weather:{k:'rain',o:.22,c:0x8d8f7c,a:.7},snd:{rain:.8,wind:.3,hum:.5,dark:.5,space:1.5}},
 kit:kit(['machete'],[gun('t65',{cur:12},3),gun('pistol',{cur:5},2)],{ammo:{'556':10,'9mm':4},heal:3,molo:2}),
 cp:[[0,4,0],[0,-61,0],[0,-104,0]],
 build(w,G){const P=props(w),S={};w.plat(-30,-60,30,8,0,'asphalt');w.wall(-30,8,30,8,4,'iron');w.wall(-30,-60,-30,8,5,'iron');w.wall(30,-60,30,8,5,'iron');const C=['#8c3b2a','#39596b','#6e7a54','#a3632a','#7b7f82','#4c3a5a'];let k=0;const ct=(x,z,r,o)=>{P.container(x,z,r?1.571:0,C[k++%6],0,o);if(k%3==0)P.container(x,z,r?1.571:0,C[(k*2)%6],2.6);if(k%5==0)P.container(x,z,r?1.571:0,C[(k*3)%6],5.2)};
  for(const a of[[-7,0,1],[7,-1,1],[-14,-4,0],[14,-5,0],[-4,-10,0],[9,-12,0],[-17,-12,1],[19,-14,1],[-11,-16,0],[3,-19,1],[12,-21,0],[-20,-24,0],[-6,-25,1],[22,-25,1],[7,-29,0],[-15,-32,0],[-1,-35,0],[16,-34,1],[-23,-38,1],[8,-41,0],[-10,-42,0],[24,-42,0],[-18,-49,0],[17,-48,0],[-26,-6,1],[26,-4,1]])ct(...a);
  // 吊車骨架
  for(const x of[-22,22])for(const z of[-14,-30]){w.box(x>0?28:-28.6,0,z,.9,22,.9,'metal',{c:[.7,.35,.15]})}w.box(0,22,-14,60,1.4,1.4,'metal',{c:[.7,.35,.15],solid:false});w.box(0,22,-30,60,1.4,1.4,'metal',{c:[.7,.35,.15],solid:false});w.box(4,21,-22,6,2.4,18,'metal',{c:[.6,.3,.14],solid:false});
  w.lamp(0,4.4,-3.6,0xffd9a0,20,14,{f:1});w.lamp(-11,4,-21,0x9ce0b4,18,13,{});w.lamp(12,4,-30,0xffcc88,18,13,{});w.lamp(-3,4,-47,0xd9ecff,20,14,{f:1});w.fire(-15,.72,-20.5,1);P.barrel(-15,-20.5,'#332');oil(w,11.6,-25.6);oil(w,-4.6,-29.6);P.barrel(4.6,-7);P.crate(-9.6,-8,.9);P.crate(15.4,-28,.9);P.crate(1.8,-31,.8);
  P.car(2.6,-51.6,1.3,'#0c0d10');w.box(3,.9,-51.6,.1,.02,.1,'metal',{solid:false});for(let i=0;i<8;i++)w.box(1+w.rnd()*4,.0,-50+w.rnd()*1.5,.09,.006,.06,'plaster',{solid:false,c:[1.2,1.2,1.2],ry:w.rnd()*3});
  w.wall(-30,-60,-4,-60,3.6,'concrete');w.wall(4,-60,30,-60,3.6,'concrete');w.text(-9,2.4,-59.88,7,1.1,0,'高雄港　第七貨櫃中心',{bg:'#24435c',fg:'#e9ecec'});w.tox=[[-30,-46,30,-6]];S.fumes=1;
  // 楠梓省道
  w.plat(-30,-110,30,-60,0,'asphalt');w.plat(-30,-160,30,-110,0,'asphalt');P.street(-11,11,-60.2,-104,{skip:[[1,-84,-95]],fence:1,lit:.06,dbl:1,lanes:1,red:-1,zebra:[-64.4],text:[['慢',3,-70],['慢',7.4,-70]]});P.road(-11,11,-104,-148,{park:0,dbl:1,lanes:1});P.betel(9.2,-101.4,-PI/2);P.signal(-10.3,-61.6,1,1,'楠梓路');P.bearcat(-3.4,-76.6,.5,'#1d2a44',0);P.car(5,-70,.4,'#d99a18');P.car(-6,-88,2.6,'#6f3a30');P.car(4.2,-91,.2,'#4a5b6a',{type:'van'});own(w,3131,r=>{for(const[x,z,a,t]of[[-6.9,-69.6,0],[-6.9,-75.0,PI],[-6.9,-93.6,0],[-6.9,-98.6,0,'truck'],[7.0,-76.4,PI],[7.6,-98.2,PI],[3.4,-83.2,.12]])P.park(x,z,a+(r()-.5)*.07,t?{type:t}:{})});P.rubble(8,-80,1.7);w.lamp(8.8,5.6,-73,0xffc070,24,16,{f:1});w.fire(6.6,.72,-86,1);P.barrel(6.6,-86,'#332');w.text(0,5.4,-99,8.4,1.7,0,'台 1 線　北上\n楠梓　岡山　台南',{bg:'#1d5a3a',fg:'#f2f2ec'});for(const x of[-5,5])w.bar([x,0,-99.1],[x,6.3,-99.1],.1);w.bar([-5,6.2,-99.1],[5,6.2,-99.1],.08);
  // 排水溝與紅線
  w.wall(-11.5,-160,-11.5,-104,3,'concrete',{op:[{at:16.6,w:1.9,h:2.1}]});w.wall(11.5,-160,11.5,-104,3,'concrete');{for(let x=-11;x<11.4;x+=1.5)w.box(x+w.rnd()*.1,.004,-108.5,.95,.01,.14,'plaster',{c:[.62,.1,.07],solid:false});for(const s of[-1,1]){w.cyl(s*11.4,0,-108.5,.06,1.5,'metal',{c:[.2,.2,.2]});w.box(s*11.4,1.35,-108.5,.16,.2,.16,'glassd',{c:[.5,.03,.02],solid:false})}for(const y of[.35,.8]){const e=new T.Mesh(new T.BoxGeometry(22.8,.012,.012),new T.MeshBasicMaterial({color:new T.Color(2.6,.12,.06),transparent:true,opacity:.55,blending:T.AdditiveBlending,depthWrite:false}));e.position.set(0,y,-108.5);w.add(e)}};for(let i=0;i<3;i++)for(let x=-11;x<11.4;x+=1.5)w.box(x+w.rnd()*.1,.004,-108.5-i*16,.95,.01,.12,'plaster',{c:[.55,.09,.06],solid:false});for(const a of[[-6,-113,1.2],[1.9,-113.6,.2],[8,-117,1.7],[-3.8,-119.6,.4],[4.4,-124.6,1.3],[-7.4,-126,.1],[0,-131,1.5],[7,-134.6,.3],[-5,-138,1.4]])P.car(a[0],a[1],a[2],['#6b6f72','#5b3a30','#3f4c55'][Math.abs(a[0]*7|0)%3],{type:a[0]>6?'van':'sedan'});P.rubble(-9,-120,1.4,.7);P.rubble(9.4,-128,1.4,.7);for(const c of[[-5.4,-134.3,2.6,1.7],[5.6,-122.2,2.4,1.6],[-.2,-121,2.4,1.25],[-8.6,-131.4,2.2,1.25],[3.6,-128,2.4,1.25],[-8.6,-139.2,2,1.25]])w.box(c[0],0,c[1],c[2],c[3],.5,'concrete',{c:[.8,.78,.72]});
  w.box(0,0,-152,14,1.2,.8,'concrete');P.sandbags(-7,-150.6,7,-150.6,1.1);w.box(-8.6,0,-155,3,6,3,'metal',{c:[.45,.48,.42]});w.lamp(-8.6,6.6,-153.4,0xe8f1ff,24,20,{});S.dr=dyn(w,-10.9,0,-143.4,1,2,2.2,'iron',[.5,.5,.48]);w.room(-20,-147,-11.6,-140,2.6,{mat:'concrete',floor:'concrete',op:{e:[{at:3.6,w:1.8,h:2}]}});w.box(-11.5,0,-150,.2,3,1,'concrete');w.fire(-17,0,-143.5,.45);
  return S},
 restore:[()=>{},()=>{}],
 stages:[
 async(G,S)=>{const p=G.player,w=G.world;LEVELS[1].ally(G,1.4,5);w.tick.push(d=>{const q=p.pos;if(q.z>-52&&q.z<0&&Math.random()<d*(G.q.low?3:6))G.fx.part({p:V(q.x+rand(-9,9),.3,Math.max(-46,Math.min(-6,q.z+rand(-9,9)))),v:V(rand(-.2,.2),.12,rand(-.2,.2)),g:0,l:4,s:1.6,gr:.4,c:[.42,.42,.2],a:.16,ty:1})});await G.card('第三章','高雄焦土帶','崩潰的城市文明');G.item('mask',.4,1.4,{});G.item('filter',-1.6,1);G.obj('拿起防毒面具',[.4,1.4,.4]);G.say([[Y,'石化廠燒了三個禮拜，前面是毒煙。'],[Q,'地上有面具……是港警的。']]);await G.ev(()=>p.inv.mask);G.ally&&(G.ally.mode='follow');
  G.spawn('thug',-1,-14.6,{g:'p',route:[[0,-14.6],[-1,-6.6],[9,-8]],look:'thug'});G.spawn('thug',8,-17,{g:'p',w:'machete',route:[[8,-16.6],[6,-25]]});G.spawn('thug',-13,-21.8,{g:'q',w:'pipe',yaw:-1}).o.act='smoke';G.spawn('brute',-9.6,-29,{g:'q',w:'sledge',yaw:0});G.spawn('thug',1.8,-38.6,{g:'r',route:[[2,-38.4],[13,-38.2]]});G.spawn('gunner',12,-44.8,{g:'r',w:'pistol',r:6,route:[[12,-45],[3,-45.6]],loot:['filter','heal']});G.spawn('thug',-4,-47,{g:'r',w:'machete',yaw:1});G.item('filter',15.4,-28,{y:.92});G.item('heal',-9.6,-8,{y:.92});G.item('ammo',1.8,-31,{y:.82,cal:'556',n:5});G.item('ammo',-22,-34.6,{cal:'9mm',n:8});G.item('molo',21.8,-20);
  G.obj('穿過貨櫃區，找到碼頭的防彈車',[2.6,-50]);await G.reach(2.6,-49.6,3.4,null);await G.clear(null,'確認周圍安全').catch(()=>{});G.obj('調閱後座的平板',[2.6,-50.6]);const fr=G.frags.has('M-02');if(fr)await G.use(2.6,1,-50.5,'播放平板',{r:2.4});else await G.frag('M-02',2.6,1.02,-50.6);G.obj('');
  await G.say([['平板語音・留守次長','總統，北美連過境簽證都拒發了！中蘇限我們明早交出港口安檢權，不能再硬頂了！'],['平板語音・流亡幕僚長','今晚授權屏東飛彈連打一發出去。只要見血了，美國人就算再不情願也得下水！'],['平板語音・留守次長','萬一美國還是不來呢？島上兩千萬人怎麼辦？！'],['平板語音・流亡幕僚長','那是你們守土有責的事。執行命令！'],[Q,'封鎖第七個月……新聞說總統去東南亞「搶購天然氣」……原來那時候他們就已經跑了？！'],[Q,'我們在島上吃過期飯糰幫他們發傳單，他們在吉隆坡的泳池邊叫我們開火？！']]);G.audio.play('glass',{});await G.say([[Y,'死在島上叫烈士，活在海外叫流亡領袖。烈士越多，他們在國外的募款餐會越感人。'],[Y,'車座底下有抗生素。省點眼淚吧，走。']]);p.hp=100;p.inv.heal=Math.min(5,p.inv.heal+1);await G.reach(0,-60.6,2.4,'離開港區')},
 async(G,S)=>{const p=G.player;LEVELS[1].ally(G,1.4,-59);LEVELS[2].mid=false;const a=corpse(G,'cop',-1.2,-74.4,.4),b=corpse(G,'cop',-5.6,-79.6,2.2);G.spawn('thug',3,-73.6,{g:'n',yaw:-1.6}).o.act='loot';G.spawn('thug',-7,-82,{g:'n',w:'machete',route:[[-7,-82],[6,-83]]});G.spawn('gunner',7.6,-83.4,{g:'n',w:'shotgun',yaw:2.6,r:5}).o.act='smoke';G.spawn('thug',5,-88,{g:'n',w:'bat'});G.obj('搜索保四總隊的裝甲車',[-2,-75]);
  const m=G.item('mp5',-1.9,-75.4,{n:32,mags:3,ry:.7});let got=false;m.o.cb=()=>got=true;G.item('bang',-2.4,-73.4);G.item('bang',-1.4,-76.4);G.item('ammo',8.4,-88,{cal:'9mm',n:10});G.frag('T-01',-1.2,.32,-74.2).then(()=>G.say([[Y,'至少這群警察跟那個老主席沒坐飛機跑掉……只是好人在這世道通常死得最快。']]));await G.ev(()=>got||p.pos.z<-88);await G.wait(.6);await G.clear('n','解決附近的黑幫');G.obj('沿台 1 線往北',[0,-101]);await G.reach(0,-98,5.5,null);
  // 皮卡遭機砲擊毀
  const c=carGroup('pickup','#9a3424');c.rotation.y=0;c.position.set(2.4,0,-66);G.scene.add(c);G.audio.play('horn',{p:c.position});G.ui.sub('黑幫','前面那兩個！給我撞死！');for(const n of G.npcs)if(n.lying&&n.pos.z>-90)n;const cam={look:V(0,1,-104),fov:60,mood:'tension'};await G.wait(.5);G.cine=cam;G.audio.setMood('tension',{});p.want=true;let z=-84,v=26;G.ally.mode='go';G.ally.goto(-8.4,-101,4);const sx=p.pos.x,sz=p.pos.z;c.position.z=z;const sp=[new T.PointLight(0xfff0d0,60,24,1.6)];sp[0].position.set(0,1,-3);c.add(sp[0]);await G.ev(d=>{z-=v*d;c.position.z=z;p.pos.x=damp(p.pos.x,-8,5,d);cam.look.set(c.position.x,1,Math.min(z,-100));return z<-111});
  const mk=x=>{const l=new T.Mesh(new T.CylinderGeometry(.02,.02,60,5),new T.MeshBasicMaterial({color:new T.Color(.3,5,1),transparent:true,opacity:.8}));l.position.set(x,2,-140);l.rotation.x=PI/2-.04;G.scene.add(l);return l};const l1=mk(1.9),l2=mk(2.9);G.audio.play('beep',{});v=8;let t=0;await G.ev(d=>{t+=d;z-=v*d;c.position.z=z;return t>.55});for(let i=0;i<3;i++){G.audio.play('gun',{g:'cannon',p:V(0,2,-150)});G.fx.tracer(V(-3,2,-150),c.position.clone(),[1,5,2]);G.fx.boom(c.position.clone().add(V(rand(-1,1),.8,rand(-1,1))),1.2+i*.3);await G.wait(.24)}c.children.forEach(o=>o.isMesh&&(o.material.color.set('#0b0a09')));sp[0].intensity=0;c.rotation.z=.2;const wx=c.position;const F=G.world.fire(wx.x,.3,wx.z,1.8);G.world.lamps.includes(F);G.world.col(wx.x,0,wx.z,2,1.6,4.4,{surf:'metal'});G.world.rebuild();G.scene.remove(l1,l2);G.ui.sub();await G.wait(1);G.world.add(c);
  await G.say([['擴音器','警告。前方為中蘇軍管第 09 號隔離線，持械越線者，格殺勿論。'],[Q,'三秒……那台車三秒就沒了。'],[Y,'紅外線雷射。它掃過去的空檔，躲在車後面就看不到我們。']],{cine:{look:V(2,1.4,-116),fov:56,mood:'tension'}});G.audio.setMood('explore',{chapter:G.level});p.want=false;G.ally.mode='follow'},
 async(G,S)=>{const p=G.player,w=G.world;LEVELS[1].ally(G,-1.4,-103);G.ally.mode='idle';G.ally.goto(-9.6,-104.6,3);// 雷射掃描區
  const B=[],LV=LEVELS[2];for(let i=0;i<3;i++){const mt=o=>new T.MeshBasicMaterial({color:new T.Color(.12,2.6,.5),transparent:true,opacity:o,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});const m=new T.Mesh(new T.PlaneGeometry(1,1),mt(.4));w.add(m);const fg=new T.BufferGeometry();fg.setAttribute('position',new T.Float32BufferAttribute([-.78,0,7,0,0,7,.78,0,7,-1.83,0,49,0,0,49,1.83,0,49],3));{const a=.3,q=[];for(const k of[a,1,a,a*.7,.7,a*.7])q.push(k,k,k);fg.setAttribute('color',new T.Float32BufferAttribute(q,3))}fg.setIndex([0,3,1,1,3,4,1,4,2,2,4,5]);const fm=mt(.05);fm.vertexColors=true;const f=new T.Mesh(fg,fm);f.frustumCulled=false;f.position.set(-3,.035,-150);f.renderOrder=2;w.add(f);const l=new T.PointLight(0x30ff70,0,8,2);w.add(l);B.push({m,f,l,ph:i*2.1,sp:.3+i*.06})}
  // 機砲：綠光＝搜索，紅光＝已鎖定即將開火，暗黃＝裝填空檔。掃到誰就打誰，不分玩家或暴民
  const org=V(-3,3.2,-150),CO={scan:[.12,2.6,.5],lock:[4,.22,.1],load:[.5,.36,.08]},gun={st:'scan',t:0,n:0,at:V(),who:null},aim=G.diff.aim,hot=new Map(),tmp=V();
  const lit=(q,x,z)=>{const dx=x-org.x,dz=z-org.z,r=Math.hypot(dx,dz),an=Math.atan2(dx,dz);return B.some(b=>Math.abs(Math.sin(b.a-an))*r<.6+r*.025)&&w.los(org,q)};
  const boom=()=>{const q=V(gun.at.x+rand(-.8,.8),.2,gun.at.z+rand(-.8,.8));G.audio.play('gun',{g:'cannon',p:org});G.fx.muzzle(org,q.clone().sub(org).normalize(),2);G.fx.tracer(org,q,[5,2.4,.8]);const nz=G.noise;G.noise=()=>{};G.explode(q,2.8,68,.65);G.noise=nz;for(const e of G.enemies)if(e.set&&!e.dead&&!e.gone&&e.pos.distanceTo(q)<1.9)e.hit({dmg:400,stag:5,dir:V(e.pos.x-q.x,0,e.pos.z-q.z+.4).normalize(),p:e.chest(V()),kind:'boom',push:5})};
  w.tick.push((d,t)=>{for(const b of B){b.a=Math.sin(t*b.sp+b.ph)*.3;const dir=V(Math.sin(b.a),-.055,Math.cos(b.a)).normalize(),hit=w.ray(org,dir,60,true),L=hit?hit.t:55,e=org.clone().addScaledVector(dir,L);b.m.position.copy(org).add(e).multiplyScalar(.5);b.m.scale.set(.1,L,1);b.m.quaternion.setFromUnitVectors(V(0,1,0),dir);b.f.rotation.y=b.a;b.l.position.copy(e).add(V(0,.2,.2));b.l.intensity=gun.st=='load'?1.5:6;b.l.color.set(gun.st=='lock'?0xff3018:0x30ff70);b.m.material.color.setRGB(...CO[gun.st]);b.f.material.color.setRGB(...CO[gun.st]);b.f.material.opacity=gun.st=='lock'?.04+.05*(Math.sin(t*30)>0):.05}
   if(G.cine||p.dead){hot.clear();if(gun.st=='lock'){gun.st='scan'}return}
   if(gun.st=='lock'){gun.t-=d;if(gun.who===p)G.threat({pos:org,dead:false},1);if(gun.t<=0){boom();gun.t=.27;if(++gun.n>=3){gun.st='load';gun.t=2.8*aim}}return}
   if(gun.st=='load'){gun.t-=d;if(gun.t<=0)gun.st='scan';return}
   const T0=[p,...G.enemies.filter(e=>e.set&&!e.dead&&!e.gone&&e.kind!='pla')];for(const k of T0){const me=k===p,z=k.pos.z;let s=false;if(z<-108.5&&z>-143){if(me){p.eye(tmp);tmp.y-=.25}else k.chest(tmp);s=lit(tmp,k.pos.x,k.pos.z)}const full=me?.75*aim*(p.crouch>.5?1.5:1):.6;const h=clamp((hot.get(k)||0)+(s?d/full:-d*.9));hot.set(k,h);if(me&&h>.03){G.threat({pos:org,dead:false},h*.9);if(s&&Math.random()<d*12)G.audio.play('beep',{f:1500+h*900})}if(h>=1){gun.st='lock';gun.t=.7*(me?aim:.6);gun.n=0;gun.who=k;gun.at.copy(k.pos);hot.clear();G.audio.play('beep',{f:2600});if(!me&&!LV.saw){LV.saw=1;G.ui.hint('綠光掃到誰就打誰，暴民也一樣。機砲打完會變暗黃裝填，那幾秒最適合衝')}break}}
   if(!LV.mid&&p.pos.z<-126.5){LV.mid=true;G.ui.flash('已過半，倒下會從這裡重來')}});
  if(LV.mid){p.pos.set(0,0,-128);p.yaw=0}else{G.spawn('thug',3.6,-111,{g:'z',w:'pipe',route:[[2.4,-115.6],[-2.4,-116.4]]});LV.saw=0}
  G.spawn('thug',5.6,-120.6,{g:'z',w:'machete',yaw:0});G.spawn('deserter',-5.4,-133,{g:'z',r:8,yaw:0,hp:.7});G.item('heal',-1.6,-122);G.item('ammo',7.6,-131,{cal:'9mm',n:12});G.item('ammo',-7.4,-117.6,{cal:'556',n:8});G.ui.hint('蹲在車輛或水泥墩後面，綠光照不到你。光變紅代表已鎖定，立刻離開原地',9);await G.reach(-9.4,-143.4,2.2,'穿過雷射封鎖線，躲進涵洞');S.dr.open(0,0,-2.3,.8);G.ally.pos.set(-13,0,-143);await G.reach(-14.6,-143.4,1.6,'進入涵洞');S.dr.open(0,0,0,.1);await G.fade(1,1);G.enemies.forEach(e=>{if(!e.dead)e.gone=true,e.root.visible=false});p.pos.set(-14.8,0,-144.6);const z=G.ally;z.mode='idle';z.pos.set(-17.4,0,-142.2);z.lookP=V(-17,0,-143.5);z.sit=1;z.noGrip=true;z.pose=(t,tm)=>{t.spine=[.28,0,0];t.head=[.32,0,0];t.uaL=[-.82,-.22,.12];t.faL=[-1.05,0,0];t.uaR=[-.86,.26,-.14];t.faR=[-1.08+.12*Math.sin(tm*3.2),0,0]};G.obj('');G.cine={look:V(-17.2,.85,-142.4),fov:52,mood:'emotion'};await G.wait(.4);G.fadeT=0;await G.wait(1.4);
  await G.say([['','暴雨下了一整夜。致晴吐完最後一口酸水，拔出美工刀，把「戰貓部隊」的臂章一針一線割下來。',5],[Q,'……燒起來，還挺快的。'],['','佑任什麼也沒說，遞給她一碗剛煮好的花雕雞泡麵。',4],[Q,'……謝謝。']],{cine:{look:V(-17.2,.85,-142.4),fov:52,mood:'emotion'}});z.pose=null;z.noGrip=false;p.hp=100}]},
// ============================== 第四章 ==============================
{name:'第四章　南科紅線',bounds:[-30,-128,30,8],env:{sk:'over',wet:.85,lit:.9,mat:{plaster:'plaster2',floor:'cfloor'},sky:{top:'#070a0f',hor:'#1b242c',glow:'#1d4a5a',gd:[0,0,-1],moon:.15,cloud:1},fog:['#0e151a',.026],amb:['#8fa9bd','#363c42',1.45],moon:['#9fb8d0',.8,[.3,.9,.2]],ex:1.22,vm:.15,al:.05,fxa:.18,env:.16,vmc:0xb4cce0,weather:{k:'rain',o:.3,c:0x9db4c4},snd:{rain:1,hum:1,wind:.2,drip:.4,dark:.5,space:2.6}},
 kit:kit(['axe'],[gun('t65',{cur:15},3),gun('mp5',{cur:24},3)],{ammo:{'556':8,'9mm':24},heal:3,molo:1,bang:2,mask:true,filter:1}),
 cp:[[0,5,0],[0,-56.5,0],[4,-94,PI-.4]],
 build(w,G){const P=props(w),S={};// 管溝：地下化以室內呈現
  w.plat(-30,0,30,8,0,'asphalt');w.wall(-30,8,30,8,4,'concrete');w.wall(-30,0,-1,0,7,'plaster',{c:[1.1,1.12,1.15]});w.wall(1,0,30,0,7,'plaster',{c:[1.1,1.12,1.15]});w.box(0,2.3,0,2,4.7,.2,'plaster',{c:[1.1,1.12,1.15]});w.text(-9,4.6,.13,7.5,1.3,0,'南科　第十八廠　C 棟',{fg:'#27405a'});S.door=dyn(w,0,0,0,2,2.3,.12,'metal',[.8,.85,.9]);w.lamp(2.2,2.7,.6,0xffd6a0,10,8,{});P.car(-9,4.4,1.5,'#a9adb0');P.car(9,4.6,1.6,'#5d6b78');
  const cor=(x0,z0,x1,z1,o={})=>w.room(x0,z0,x1,z1,2.9,{mat:'concrete',floor:'concrete',c:[.72,.76,.78],...o});
  cor(-2,-20,2,0,{op:{s:[{at:2,w:2,h:2.3}],n:[{at:2,w:2,h:2.3}]}});cor(-14,-30,14,-20,{op:{s:[{at:14,w:2,h:2.3}],n:[{at:4,w:2,h:2.3},{at:24,w:2,h:2.3}]}});cor(-12,-50,-8,-30,{op:{s:[{at:2,w:2,h:2.3}],n:[{at:2,w:2,h:2.3}]}});cor(8,-50,12,-30,{op:{s:[{at:2,w:2,h:2.3}],n:[{at:2,w:2,h:2.3}]}});cor(-14,-62,14,-50,{op:{s:[{at:4,w:2,h:2.3},{at:24,w:2,h:2.3}],n:[{at:14,w:2.2,h:2.3}]},mat:'plaster',c:[.8,.86,.84]});
  const pipes=(x,z0,z1,y,r,c)=>{w.bar([x,y,z0],[x,y,z1],r,'metal',{c:hex(c)});for(let z=z0-2;z>z1;z-=4)w.bar([x,y,z-.06],[x,y,z+.06],r*1.35,'metal',{c:hex(c)})};for(const X of[-1.72,1.72]){pipes(X,0,-20,2.5,.12,'#5f8a6a');pipes(X,0,-20,2.1,.08,'#a34a30');pipes(X*.95,0,-20,.25,.1,'#5a6a7a')}for(const c of[-10,10]){for(const s of[-1,1]){pipes(c+s*1.72,-30,-50,2.5,.13,'#5a7a94');pipes(c+s*1.72,-30,-50,2.05,.08,'#a34a30');pipes(c+s*1.74,-30,-50,1.7,.06,'#b99a3a')}}for(let i=0;i<4;i++)w.bar([-13.8,2.6-i*.2,-21.4],[13.8,2.6-i*.2,-21.4],.07,'metal',{c:hex(['#5f8a6a','#5a7a94','#a34a30','#b99a3a'][i])});
  for(const p of[[-6,-25],[6,-25]])w.box(p[0],0,p[1],1.4,1.9,2.6,'metal',{c:[.5,.6,.66]});w.box(0,0,-26,2.6,1.15,1,'metal',{c:[.45,.5,.55]});P.crate(12.6,-28.6,.9);P.crate(-12.8,-21.4,.9);for(const z of[-6,-15])w.lamp(0,2.7,z,0xcfe4ff,9,9,{tube:'z',f:z==-15?1:0});for(const x of[-9,9])w.lamp(x,2.7,-25.4,0xcfe4ff,11,10,{tube:1});for(const x of[-10,10])for(const z of[-35,-45])w.lamp(x,2.7,z,x<0?0xffb070:0xcfe4ff,9,8,{tube:'z',f:z==-45?1:0});
  // 發電機房
  for(const p of[[-9,-57],[-4.6,-57],[5,-57],[9.4,-57]]){w.box(p[0],0,p[1],2.2,1.7,3.6,'metal',{c:[.75,.62,.2]});w.cyl(p[0],1.7,p[1]-1,.16,1.2,'metal',{solid:false})}w.box(0,0,-53.4,1.8,2,.5,'metal',{c:[.62,.66,.68]});w.text(0,1.35,-53.14+.02,1.3,.8,0,'高壓危險\n22.8kV',{bg:'#d9b52c',fg:'#151310'});for(const x of[-9,0,9])w.lamp(x,2.7,-54.4,0xfff0d0,12,10,{tube:1});P.shelf(-13.5,-52.4,2.6,PI/2);
  // 廠區廣場
  w.plat(-30,-128,30,-62,0,'asphalt');w.wall(-30,-128,-30,-62,5,'plaster',{c:[1.1,1.12,1.15]});w.wall(30,-128,30,-62,5,'plaster',{c:[1.1,1.12,1.15]});w.wall(-30,-62,-14,-62,9,'plaster',{c:[1.1,1.12,1.15]});w.wall(14,-62,30,-62,9,'plaster',{c:[1.1,1.12,1.15]});w.box(0,3.1,-56,28.4,6,12.4,'plaster',{c:[1.1,1.12,1.15]});for(const s of[-1,1])w.box(s*42,0,-95,24,20,60,'plaster',{c:[1.15,1.17,1.2],solid:false});for(let i=0;i<9;i++)for(const s of[-1,1])w.box(s*29.9,13.5,-68-i*6.4,.2,2.2,4.6,'metal',{c:[.03,.05,.07],solid:false});
  const tent=(x,z,ry)=>{const c=hex('#4d5344');w.box(x,0,z-2.4,6,2,.1,'fabric',{c});for(const s of[-1,1])w.box(x+s*3,0,z,.1,2,4.8,'fabric',{c});w.box(x-2,0,z+2.4,2,2,.1,'fabric',{c});w.box(x+2,0,z+2.4,2,2,.1,'fabric',{c});for(const s of[-1,1])w.geo(new T.PlaneGeometry(6.4,2.9),'fabric',{x,y:2.45,z:z+s*1.24,rx:s*-(PI/2-.38)+(s<0?0:0),ry:0,c,uvs:3});for(const s of[-1,1])w.geo(new T.PlaneGeometry(6.4,2.9),'fabric',{x,y:2.44,z:z+s*1.24,rx:s*(PI/2+.38),c,uvs:3})};tent(-10,-84);tent(10,-90);tent(-12,-98);w.lamp(-10,2.2,-84,0xffd090,9,7,{cone:0});w.lamp(10,2.2,-90,0xffd090,9,7,{cone:0});w.lamp(-12,2.2,-98,0xffd090,9,7,{cone:0});P.table(-11.6,-85.4,1.7,.8);P.table(11.4,-91.4,1.7,.8);P.bed(8.2,-90.4,0);P.bed(-13.8,-98.6,0);P.crate(-9,-100,.8);
  P.sandbags(-4,-72,2,-72,1.1);P.sandbags(8,-78,13,-78,1);P.sandbags(-3,-104,4,-104,1.1);P.sandbags(-14,-108,-9,-108,1);P.container(20,-74,1.571,'#4d5348');P.container(-22,-74,1.571,'#4d5348');P.container(21,-104,0,'#4d5348');P.container(0,-88,1.571,'#5a5f55');P.crate(3.6,-82,1);P.crate(-4,-94,1);P.crate(-3.2,-95,.8);P.car(17,-84,.3,'#4a5042',{type:'pickup'});P.car(-19,-90,.1,'#4a5042',{type:'van'});oil(w,15,-98);oil(w,-6,-79);
  for(const x of[-16,16]){for(const q of[-1,1])for(const r of[-1,1])w.bar([x+q,0,-112+r],[x+q*.8,6,-112+r*.8],.07);w.box(x,6,-112,2.6,.2,2.6,'metal');w.col(x,0,-112,2.2,6,2.2,{see:true});w.lamp(x,6.6,-110.4,0xe8f2ff,40,26,{})}for(const p of[[-6,-68],[8,-70],[0,-98],[22,-92],[-24,-104]])w.lamp(p[0],5,p[1],0xe8f2ff,24,16,{});for(const p of[[-6,-68],[8,-70],[0,-98],[22,-92],[-24,-104]])w.bar([p[0],0,p[1]-.3],[p[0],5.1,p[1]-.3],.06);
  w.wall(-30,-122,-3,-122,3.4,'concrete');w.wall(3,-122,30,-122,3.4,'concrete');S.gate=dyn(w,0,0,-122,6,2.6,.15,'iron',[.5,.55,.5]);w.text(0,3.3,-121.7,5.6,.8,0,'04 號特種技術保全哨',{bg:'#8e211b',fg:'#f0e6c8'});return S},
 restore:[(G,S)=>{S.door.open(-2,0,0,.1)},(G,S)=>{}],
 out(G,S,v){for(const l of G.world.lamps)if(!l.o.fire&&l.on!==undefined&&!l.dead){l.on=v;if(l.bulb)l.bulb.material.color.copy(l.c).multiplyScalar(v?3.5:.03);if(l.cone)l.cone.visible=v}},
 stages:[
 async(G,S)=>{const p=G.player;LEVELS[1].ally(G,1.5,6);await G.card('第四章','台南平原・南科','紅線與 04 號裝甲哨所');G.obj('刷開員工側門',[0,.4]);await G.use(.9,1.3,.2,'刷員工識別證',{r:2,snd:'click'});S.door.open(-2,0,0);G.say([[Y,'以前在這裡值大夜班，每次機台當機我都走這條涵洞偷懶抽菸。'],[Y,'沒想到有一天要靠它來躲熱成像機槍塔。']]);G.ui.hint('這裡的士兵穿防彈衣、拿步槍。待在暗處，從背後解決，或射破燈泡');
  G.spawn('pla',1,-24,{g:'c1',route:[[3.4,-23.4],[-3.4,-23.4],[-3.4,-28.4],[3.4,-28.4]]});G.spawn('pla',-10,-38,{g:'c2',route:[[-10,-33],[-10,-47]]});G.spawn('pla',10,-46,{g:'c3',yaw:0}).o.act='smoke';G.item('ammo',12.6,-28.6,{y:.92,cal:'9mm',n:16});G.item('heal',-12.8,-21.4,{y:.92});G.obj('穿過管溝，前往發電機房',[0,-52]);await G.inside(-14,-62,14,-50.4);G.spawn('pla',5,-52,{g:'gen',route:[[6.6,-52],[-7,-52]]});G.obj('製造高壓短路',[0,-53]);await G.use(0,1.2,-53.1,'短路配電盤',{hold:1.6,r:2,snd:'spark'})},
 async(G,S)=>{const p=G.player,O=LEVELS[3].out;LEVELS[1].ally(G,1.4,-55);G.fx.sparks(V(0,1.4,-53),V(0,0,1),40,2);G.audio.play('spark',{p:V(0,1,-53)});O(G,S,false);G.fx.dust(V(0,1.4,-53),V(0,0,1),8);G.ui.flash('全區停電');await G.wait(.8);G.say([[Y,'他們的備援要九十秒才會跳起來。以前我修過，很準。'],[Q,'那我們有九十秒。']]);
  const mk=(x,z,o)=>G.spawn('pla',x,z,{g:'yd',...o});mk(-2,-75,{route:[[-2,-75],[8,-74]]});mk(-10,-86,{yaw:PI}).o.act='loot';mk(10.6,-92,{yaw:PI}).o.act='loot';mk(4,-86,{route:[[4,-84],[4,-94]]});const q=G.item('qbz',11.4,-91.4,{y:.79,n:44,mags:3,ry:.6});const nv=G.item('nv',-11.6,-85.4,{y:.79});G.item('heal',11.9,-91.6,{y:.79});G.item('heal',-9,-100,{y:.82});G.item('ammo',-12.2,-85.2,{y:.79,cal:'58',n:30});let tm=90,a=0,b=0;q.o.cb=()=>a=1;nv.o.cb=()=>b=1;
  const ob=()=>G.ui.obj(`趁停電潛入帳篷　剩 ${Math.max(0,Math.ceil(tm))} 秒`,`${a?'已':'未'}取得步槍　${b?'已':'未'}取得夜視儀`);await G.ev(d=>{tm-=d;ob();G.mark=!b?{x:-11.6,z:-85.4,y:1}:!a?{x:11.4,z:-91.4,y:1}:null;return tm<=0||(a&&b)});if(a&&b&&tm>4){G.audio.play('radio',{l:2});await G.say([['加密電台語音','……兒子啊，家裡銀行取不出錢了，縣城裡的工廠全倒閉了，街上到處都是武警在打罷工的人，你什麼時候能回來啊……'],[Q,'……他們自己國內也快撐不住了。']])}await G.ev(d=>{tm-=d*7;ob();return tm<=0});G.S.late=!(a&&b)},
 async(G,S)=>{const p=G.player,O=LEVELS[3].out;LEVELS[1].ally(G,p.pos.x+1,p.pos.z+1);G.ally.arm('mp5');if(!p.gun('qbz')&&!G.items.some(i=>i.k=='qbz'))G.item('qbz',p.pos.x+.8,p.pos.z,{n:44,mags:3});if(!p.inv.nv&&!G.items.some(i=>i.k=='nv'))p.inv.nv=true;O(G,S,true);G.audio.play('alarm',{});G.world.tick.push((d,t)=>{S.al=(S.al||0)-d;if(S.al<0){S.al=5;G.audio.play('alarm',{p:V(0,5,-110)})}});for(const e of G.enemies)e.alert&&e.alert(true);G.ui.sub('擴音器','入侵者在帳篷區！全哨戒備！');G.ui.hint('敵人現在會互相掩護。利用沙包和貨櫃，蹲著打比較穩');await G.wait(2);G.ui.sub();const D=G.save.diff;G.item('ammo',-4,-94,{y:1.02,cal:'58',n:30});G.item('ammo',3.6,-82,{y:1.02,cal:'9mm',n:24});G.item('bang',3,-104.8);G.item('heal',3.4,-103.2);
  G.spawn('pla',-8,-112,{g:'x',aware:1});G.spawn('pla',6,-114,{g:'x',aware:1});G.spawn('pla',14,-106,{g:'x',aware:1});G.obj('突圍，前往北側閘門',[0,-119.6]);await G.ev(()=>G.enemies.filter(e=>!e.dead&&!e.gone).length<=1);G.spawn('plaH',0,-117,{g:'x',aware:1});for(let i=0;i<2+D;i++)G.spawn('pla',-12+i*8,-116,{g:'x',aware:1});await G.clear('x','解決守門的重裝兵');G.obj('打開閘門',[0,-121]);await G.use(0,1.2,-121.7,'撬開閘門',{hold:2,r:2.4});S.gate.open(6,0,0,1.6);await G.say([[Y,'拿好那把九一式，往嘉義。'],[Q,'下一站是你家。']]);await G.reach(0,-124.6,1.6,'離開南科')}]},
// ============================== 第五章 ==============================
{name:'第五章　嘉義民雄',bounds:[-36,-118,36,10],env:{sk:'dusk',wet:0,lit:1.7,grime:.3,sky:{top:'#2d5f8e',hor:'#b9c0bd',glow:'#c98a4e',gd:[1,0,-.35],moon:0,cloud:.62},fog:['#a7aca8',.0062],amb:['#cdd2d2','#807664',2.05],moon:['#ffe2b8',5.2,[-.50,1.0,.34]],ex:.80,vm:.62,al:.42,fxa:.6,env:.3,vmc:0xfff0da,tint:[1.05,1,.94],sat:1.06,weather:{k:'ash',o:.25,c:0xd8d0c2,a:.5},snd:{wind:.6,night:.35,space:.9}},
 kit:kit(['axe'],[gun('mp5',{cur:30},3),gun('qbz',{cur:30},3)],{ammo:{'556':14,'9mm':30,'58':40},heal:3,molo:1,bang:2,nv:true,mask:true}),
 cp:[[0,6,0],[-9,-36,-.4],[0,-92,0]],
 build(w,G){const P=props(w),S={};w.plat(-36,-34,36,10,0,'asphalt');street(w,P,-7,7,9,-33,{skip:[[-1,-14.2,-25]],lit:0,plain:1,dense:1,lan:1,clear:[[-1,5.4,.6],[-1,-3.2,-8.2],[1,6,1],[1,-7.6,-13.4],[1,-22.6,-27]],mkt:[['u',-5.1,3.4,.05,0],['s',-5.3,3.4,PI/2,1],['b',-4.35,1.9,0,0],['b',-4.4,4.9,0,1],['u',-5.2,-5.4,0,2],['s',-5.4,-5.6,PI/2,2],['f',-4.9,-7.6,0,1],['u',5.1,3.8,.06,1],['s',5.3,3.9,-PI/2,3],['f',4.7,1.7,PI,3],['u',5.2,-9,.04,0],['s',5.4,-9.2,-PI/2,4],['u',5.2,-12,0,3],['s',5.4,-12.1,-PI/2,5],['b',4.4,-10.6,0,2],['f',4.8,-13.6,PI,6],['u',5.3,-24.8,.09,1],['s',5.5,-24.8,-PI/2,7]]});for(const s of[-1,1])w.wall(s*7,10,s*36,10,4,'brick');w.wall(-7,10,7,10,3,'iron');w.fc;
  P.car(3.45,-4,.16,'#1a4aa6',{type:'truck'});P.car(-3.6,-12,2.9,'#5b2f28');P.scooter(-5.6,-1,.2,'#d8d3c6');P.scooter(5.6,-15,1,'#2f5d8a',1);P.rubble(4.6,-21,1.8);P.sandbags(-1,-27,3.6,-27,1);P.crate(-5,-24.6,.9);w.fire(5,.72,-28.6,.8);P.barrel(5,-28.6,'#332');
  // 老家：一樓樓梯間直上二樓嬰兒房
  w.plat(-16,-24,-7,-15,.02,'floor');w.wall(-7,-24,-7,-15,9.3,'mosaic',{c:[.70,.86,.78],op:[{at:6.4,w:2.4,h:2.5}]});w.wall(-16,-24,-16,-15,9.3,'tile',{c:[.95,.92,.85]});w.wall(-16,-24,-7,-24,9.3,'tile',{c:[.95,.92,.85]});w.wall(-16,-15,-7,-15,9.3,'tile',{c:[.95,.92,.85]});P.house(-16,-24,-7,-15,3,'e',{shell:0,g0:0,roof:0,wall:['mosaic',[.70,.86,.78],[.70,.36,.30]]});for(const z of[-23.85,-15.15])w.box(-6.9,0,z,.3,9.3,.3,'mosaic',{c:[.70,.36,.30],solid:false});w.box(-11.5,6,-19.5,9,3.2,9,'plaster',{c:[.9,.88,.8]});w.box(-11.6,9.2,-19.5,8.2,2.7,8.2,'iron',{c:[.70,.30,.24],solid:false});w.box(-11.6,11.9,-19.5,9.2,.12,9.4,'iron',{c:[.62,.66,.64],solid:false});w.box(-7.42,10.1,-19.5,.06,1.1,5.2,'glassd',{c:[.045,.105,.10],solid:false});w.stairs(-8.3,-20.9,1.6,13,.02,[-1,0],'floor',.24,.34);w.box(-12.5,0,-21.7,7,2.9,.12,'plaster');home(w);
  w.plat(-16,-24,-12.7,-15.1,3.14,'wood',{t:.2});w.box(-12.72,3.14,-17.4,.1,1.05,4.6,'wood',{see:true});w.box(-15.4,3.14,-16.2,.7,1.2,1.6,'wood');// 嬰兒床
  {const cx=-14.6,cz=-22.6,y=3.14;for(let i=0;i<=8;i++)for(const s of[-1,1])w.box(cx-.6+i*.15,y+.3,cz+s*.35,.03,.6,.03,'wood',{solid:false,c:[1.8,1.8,1.7]});for(const s of[-1,1]){w.box(cx,y+.9,cz+s*.35,1.3,.05,.05,'wood',{solid:false,c:[1.8,1.8,1.7]});w.box(cx+s*.63,y,cz,.05,1,.75,'wood',{solid:false,c:[1.8,1.8,1.7]})}w.box(cx,y+.3,cz,1.2,.1,.65,'fabric',{solid:false,c:[1.3,1.1,1.1]});w.col(cx,y,cz,1.3,.9,.75,{see:true})}w.text(-15.88,4.9,-19.6,1.5,1.1,PI/2,'念念　兩歲\n身高 86 公分',{bg:'#f0d8b8',fg:'#a4543c'});w.lamp(-14,5.8,-20,0xffd8a8,9,8,{cone:0});w.lamp(-10.4,2.8,-17.6,0xffd8a8,8,8,{f:1});P.table(-11.4,-16.2,1.5,.8);P.shelf(-14.6,-15.4,1.8,0,1.7);for(const p of[[3.2,'#777'],[5.1,'#777']])w.box(-6.88,p[0],-19-p[0]*.4,.03,.12,.12,'metal',{solid:false,c:[.02,.02,.02]});
  // 衛生所廣場
  w.plat(-36,-118,36,-34,0,'asphalt');w.wall(-36,-34,-7,-34,2.2,'brick',{op:[{at:27,w:2.4,h:2.2}]});w.wall(7,-34,36,-34,2.2,'brick');w.wall(-7,-34,7,-34,1.1,'concrete',{op:[{at:7,w:3.4,h:1.1}]});w.wall(-36,-118,-36,-34,3,'brick');w.wall(36,-118,36,-34,3,'brick');P.house(-34,-60,-26,-40,5,'e',{dense:1});P.house(27,-62,35,-38,5,'w',{dense:1});P.house(27,-90,35,-64,5,'w',{dense:1});P.house(-35,-92,-27,-62,5,'e',{dense:1});own(w,633,r=>{for(const s of[-1,1]){const X=s<0?-25:25.8,O=s<0?-PI/2:PI/2;for(const[z,k]of s<0?[[-64.5,0],[-68,1],[-76,2],[-86,3]]:[[-55.5,1],[-59,0],[-67,2],[-71,3],[-82,0]]){P.umb(X-s*1.5,z,{c:[[[.66,.075,.06],[.12,.14,.42]],[[.70,.09,.07]],[[.10,.16,.46],[.62,.64,.62]],[[.68,.09,.07],[.70,.30,.32]]][k],tilt:k==1?.07:0});P.stall(X-s*1.35,z+.1,-O,k+(s<0?4:0),{board:k&1})}for(let z=-41;z>-90;z-=.72)if(!(z<-54&&z>-61)&&!(z<-63&&z>-73)&&!(z<-74.5&&z>-77.5)&&!(z<-80.5&&z>-87.5)&&r()<.5)P.scooter(X,z,O+(r()-.5)*.2,null,r()<.12);P.lanterns([X-s*.9,4.1,-40],[X-s*.9,4.1,-49],6,.5);P.lanterns([X-s*.9,4.1,-49],[X-s*.9,4.1,-58],6,.5)}
   // 老家門前、圍牆邊、廣場停車格與島狀車陣
   const row=(x0,z0,x1,z1,ry,p=.9)=>{const L=Math.hypot(x1-x0,z1-z0),n=L/.64|0;for(let i=0;i<=n;i++)if(r()<p){const t=i/n;P.scooter(x0+(x1-x0)*t,z0+(z1-z0)*t,ry+(r()-.5)*.12,null,r()<.03)}};
   row(-5.95,-19.9,-5.95,-24.2,-PI/2+.3+PI);P.junkRow(-6.62,-14.7,-6.62,-15.9,PI/2,r,{slim:1,gap:0});
   row(9.6,-35.7,33,-35.7,PI);row(-33,-35.7,-11,-35.7,PI);for(const[a,b]of[[8,35],[-35,-10.8]])P.junkRow(a,-34.45,b,-34.45,PI,r,{slim:1,gap:.5});
   row(-19.4,-89.2,-9.6,-89.2,0,.86);row(12.6,-89.2,25.6,-89.2,0,.86);
   row(-17.6,-64,-17.6,-73.5,PI/2,.86);row(-15.5,-64,-15.5,-73.5,-PI/2,.8);row(15.4,-66.5,15.4,-78,PI/2,.86);row(17.5,-66.5,17.5,-78,-PI/2,.8);
   for(const[x,z]of[[-11.2,-41.5],[-11.2,-47.2],[11.6,-42],[11.6,-62],[-20.8,-82.4]])P.car(x,z,(r()-.5)*.08+(r()<.5?PI:0),['#8f9498','#d9d8d2','#1c3f7a','#17191c','#6b2438'][r()*5|0],{type:['sedan','hatch','van'][r()*3|0]});
   for(const[x,z,a,t]of[[-11.2,-53,0],[-13.8,-41.8,PI],[-13.8,-47.4,0],[-13.8,-53,0,'truck'],[11.6,-47.6,PI],[14.3,-42.4,0],[14.3,-48,PI,'truck'],[22.4,-56,0],[22.4,-62,PI],[22.4,-68,0],[22.4,-74,0],[-21,-58,0],[-21,-64,PI],[-21,-70,0],[-20.9,-76,0]])P.park(x,z,a+(r()-.5)*.08,t?{type:t}:{});P.junkRow(-24.9,-39,-24.9,-54,PI/2,r,{gap:.3,slim:1});P.junkRow(25.7,-40,25.7,-47,-PI/2,r,{gap:.3,slim:1});for(const X of[-11.6,11.6])P.junkRow(X-3.2,-94.0,X+1.2,-94.0,0,r,{gap:.25,slim:1})});
  // 三樓水塔（竹林旁外梯）
  w.stairs(-23,-38,1.8,26,0,[0,-1],'concrete',.24,.34);w.plat(-26,-54,-18,-46.8,6.24,'concrete',{t:.3});w.box(-22,0,-51,8,5.9,6,'mosaic',{c:[.93,.84,.72],nonav:1});for(const y of[2.9,5.6])w.box(-22,y,-51,8.12,.28,6.12,'mosaic',{c:[.62,.36,.28],solid:false});for(const s of[-1,1])w.box(-23+s*.98,0,-42.4,.08,7.4,8.9,'iron',{c:[.6,.62,.6],solid:false});w.col(-24.05,0,-42.4,.1,8,8.8,{see:true});w.col(-21.95,0,-42.4,.1,8,8.8,{see:true});w.box(-18,6.24,-50.4,.2,.95,7.2,'concrete',{see:true});w.box(-22,6.24,-54,8,.95,.2,'concrete',{see:true});w.box(-26,6.24,-50.4,.2,.95,7.2,'concrete',{see:true});w.cyl(-24.4,6.24,-52.2,.8,1.7,'metal',{c:[1.1,1.15,1.2]});P.crate(-19,-47.8,.7,6.24);for(let i=0;i<46;i++){const x=-34+w.rnd()*9.4,z=-36.4+-w.rnd()*3;w.bar([x,0,z],[x+w.rnd()*.8-.4,6+w.rnd()*3,z+w.rnd()*.8-.4],.035,'wood',{c:[.7,1.1,.4]})}
  // 衛生所
  P.road(-7,7,-34.4,-94,{park:0,lanes:0,text:[['慢',-3.4,-44]]});for(let i=0;i<7;i++)for(const X of[-20,12])P.mark(X+i*2.6-.05,-93,X+i*2.6+.05,-88);for(const X of[-20,12])P.mark(X,-88,X+15.6,-87.9);P.shrine(21,-47.4,-.55);P.betel(-13,-56,.9,0);P.signal(8.2,-37.4,-1,1,'文化路　民雄');P.pole(-9,-37);P.pole(-9,-58);P.pole(-9,-79);for(const z of[-37,-58])for(let k=0;k<8;k++)P.cable([-9+(k<4?(k-1.5)*.55:.12),k<4?8.85:5.1+k*.13,z],[-9+(k<4?(k-1.5)*.55:.12),k<4?8.85:5.1+k*.13,z-21],k<4?.45:.6+(k%3)*.35,k<4?.012:.026,10);for(let k=0;k<5;k++)P.scooter(9.4+k*.7,-91.6,PI+.3);P.slamp(16,-60,-1);P.slamp(-17,-86,1);w.box(0,0,-102,26,9.3,14,'sqtile',{c:[.93,.95,.93]});for(const y of[3.05,6.15,9.0])w.box(0,y,-102,26.2,.34,14.2,'mosaic',{c:[.46,.66,.60],solid:false});for(let i=0;i<9;i++)w.box(-12+i*3,3.3,-94.9,.34,6,.24,'sqtile',{c:[.93,.95,.93],solid:false});for(let f=1;f<3;f++)for(let i=0;i<8;i++){for(const e of[-.95,0,.95])w.box(-10.5+i*3+e,f*3.1+.8,-94.93,.05,1.4,.05,'tank',{c:[.74,.75,.75],solid:false});w.box(-10.5+i*3,f*3.1+.72,-94.86,2.1,.08,.26,'concrete',{c:[.9,.9,.86],solid:false});if(i%2)w.prop('aircon',-9.4+i*3,f*3.1+.1,-94.8,0,.95)}for(const X of[-9,-6,6,9]){w.box(X,.9,-94.97,2.2,1.5,.05,'glassd',{c:[.05,.06,.07],solid:false});for(let k=0;k<9;k++)w.box(X-1.08+k*.27,.85,-94.86,.02,1.6,.02,'metal',{c:[.76,.77,.76],solid:false})}for(const e of[-1,1])w.cyl(e*2.3,0,-92.6,.14,2.9,'plaster',{});w.box(0,2.9,-93.6,5.6,.24,3,'sqtile',{c:[.46,.66,.60],solid:false});w.cyl(-11,0,-91.4,.05,9.5,'metal',{});for(let f=1;f<3;f++)for(let i=0;i<8;i++)w.box(-10.5+i*3,f*3.1+.8,-94.98,1.9,1.4,.06,'glassd',{c:[.045,.105,.10],solid:false});w.box(0,4.1,-94.8,9.1,1.2,.12,'metal',{solid:false,c:[.5,.5,.48]});w.text(0,4.7,-94.7,9,1.1,0,'嘉義縣民雄鄉衛生所',{bg:'#e6ebe4',fg:'#2b6a4a'});w.box(0,0,-94.6,5,2.9,1,'concrete',{c:[.7,.7,.68]});w.box(0,0,-94.09,2.1,2.25,.04,'plaster',{c:[.02,.02,.02],solid:false});S.door=dyn(w,0,0,-94.0,2.2,2.3,.14,'metal',[.55,.62,.5]);w.text(1.9,1.8,-94.06,.8,1.1,0,'防空\n避難',{bg:'#c9b23a',fg:'#161410'});w.lamp(0,2.75,-93.4,0xff5a3a,9,8,{f:3,cone:0});
  for(const a of[[-9,-58,-3,-58],[4,-62,10,-62],[-14,-70,-8,-70],[0,-76,6,-76],[12,-78,17,-78],[-7,-84,-1,-84]])P.sandbags(...a,1.05);P.car(-1,-50,1.2,'#7b7f82');P.car(14,-54,.4,'#4b553c',{type:'pickup'});P.car(-15,-80,1.8,'#4b553c',{type:'van'});P.car(18,-68,2.7,'#8c8478');P.crate(8,-70,1);P.crate(-4,-66,1);P.crate(-5,-66.4,.8);P.crate(20,-84,1);P.rubble(-18,-60,2,.8);P.rubble(10,-48,1.6,.7);for(const p of[[12,-46],[-14,-90],[22,-96],[24,-56],[-20,-96]])P.tree(p[0],p[1],7);
  clinic(w);
  // 屋頂機槍
  P.sandbags(4,-95.4,9,-95.4,.01);for(let k=0;k<4;k++)w.box(6.5,9.3+k*.18,-95.4,4.4,.17,.4,'fabric',{c:[.75,.66,.45],solid:false});S.oils=[oil(w,-2.4,-90),oil(w,2.6,-89.6),oil(w,3.3,-89.9)];w.plat(3,-99,11,-95.6,9.3,'concrete',{t:.05});return S},
 restore:[()=>{},(G,S)=>{}],
 stages:[
 async(G,S)=>{const p=G.player;LEVELS[1].ally(G,1.5,7);G.ally.arm('mp5');await G.card('第五章','嘉義民雄','老家的廢墟與重逢');G.say([[Y,'前面那棟磁磚的，三樓。……鐵門是開的。']]);G.spawn('deserter',2,-23.8,{g:'h',r:10,yaw:0,route:[[2,-24],[-3,-22]]});G.spawn('thug',-10.8,-18,{w:'machete',g:'h',yaw:0}).o.act='loot';G.spawn('deserter',-2,-29,{g:'h',r:10,yaw:.3});G.item('ammo',-11.4,-16.2,{y:.79,cal:'9mm',n:20});G.item('heal',-14.6,-15.4,{y:1.2});G.obj('回家',[-8.6,-17.8]);await G.reach(-8.6,-17.8,1.8,null);p.pos.y<1&&G.say([[Y,'雅涵？……念念？']]);G.obj('上二樓嬰兒房',[-14.4,-22,4]);
  const r=new T.Group(),m=c=>new T.MeshStandardMaterial({color:c,roughness:1});const b=new T.Mesh(new T.SphereGeometry(.09,14,10),m(0xd8c8bc)),h=new T.Mesh(new T.SphereGeometry(.07,14,10),m(0xd8c8bc)),e=new T.Mesh(new T.CapsuleGeometry(.02,.1,4,8),m(0xd8c8bc));b.scale.y=1.2;h.position.y=.15;e.position.set(.03,.26,0);r.add(b,h,e);r.position.set(-13.8,3.25,-22.1);r.rotation.set(.4,1.2,1.2);G.world.add(r);await G.use(-13.8,3.35,-22.1,'缺耳絨毛兔',{r:2.4,hold:.8,snd:'cloth'});G.audio.play('paper');await G.say([[Y,'念念的兔子……縫線是新的，雅涵縫的。'],['雅涵的字條','去我們第一次領媽媽手冊、幫念念打預防針的地方地下室。',5],[Y,'衛生所。她們在衛生所。']],{cine:{look:V(-13.8,3.3,-22.1)}});r.visible=false;for(let i=0;i<2;i++)G.spawn('deserter',-2+i*3,-10+i*2,{g:'h2',r:10,aware:i>0});await G.reach(-8,-35.4,2.6,'前往民雄衛生所')},
 async(G,S)=>{const p=G.player,D=G.save.diff;LEVELS[1].ally(G,-7,-35);const z=G.ally;z.arm('mp5');G.cine={look:V(0,3,-92),fov:58,mood:'tension'};await G.say([['逃兵','裡面的聽好！再不開門，汽油就從通風口灌進去！'],[Q,'陳大哥，那是你老婆跟女兒。正面交給我用汽油彈跟閃光彈鬧大。'],[Q,'你從竹林旁邊爬上水塔，先把那個機槍手打掉！']],{cine:{look:V(6,8,-94),fov:56,mood:'tension'}});
  const mg=G.spawn('deserter',6.5,-97,{g:'mg',yaw:0,hp:.7,script(e,dt){e.pos.y=9.3;e.t+=0;const v=p.eye(V()),q=V(e.pos.x,10.6,e.pos.z+.6),hd=Math.max(1,Math.hypot(v.x-q.x,v.z-q.z)),elev=clamp(Math.atan2(v.y-q.y,hd),-.55,.45);e.face(p.pos.x,p.pos.z,dt,2);const S0={grip:true};gunAim(S0,'t65',elev);e.anim(dt,S0);e.mc=(e.mc??3)-dt;if(p.pos.z<-40&&p.pos.y<4&&G.world.los(q,v)&&!G.cine){if(e.mc<0){e.ch=(e.ch||0)+dt;G.threat(e,clamp(e.ch/1.1));if(e.ch>1.1){e.bn=14;e.mc=rand(2,3.4);e.ch=0}}}else e.ch=0;if(e.bn>0){e.bf=(e.bf||0)-dt;if(e.bf<0){e.bf=.09;e.bn--;const d=v.sub(q).normalize();d.x+=rand(-.02,.02);d.y+=rand(-.014,.014);d.z+=rand(-.02,.02);G.bullet(q,d.normalize(),{dmg:9,from:e,mz:q,stag:1});G.fx.muzzle(q,d,1.2);G.audio.play('gun',{g:'mg',p:q})}}}});mg.arm('t65');mg.pos.set(6.5,9.3,-97);
  const spots=[[-6,-60],[7,-64],[-11,-72],[3,-78],[14,-80],[-4,-86]];for(const s of spots.slice(0,4+D))G.spawn('deserter',s[0],s[1]-1.2,{g:'q',r:9,yaw:0});G.spawn('thug',0,-88.6,{w:'machete',g:'q',yaw:PI}).o.act='loot';G.item('ammo',-19,-47.8,{y:6.96,cal:'556',n:15});G.item('ammo',-19.3,-47.6,{y:6.96,cal:'58',n:20});G.item('heal',-19.4,-52.6,{gy:7});G.item('heal',8,-70,{y:1.02});G.item('ammo',-4,-66,{y:1.02,cal:'556',n:15});G.item('ammo',20,-84,{y:1.02,cal:'9mm',n:24});G.item('molo',-15,-60);
  z.mode='idle';z.goto(-2,-37,3).then(()=>{z.lookP=V(0,0,-80);const w=G.world;let n=0,t=2;w.tick.push(d=>{t-=d;if(n<3&&t<0&&!mg.dead){t=7;n++;G.throwObj(n%2?'molo':'bang',V(z.pos.x,1.7,z.pos.z),V(rand(-3,3),6,-15))}})});G.obj('從竹林旁的外梯爬上水塔',[-22,-49,7.4]);G.ev(()=>p.pos.y>5.8).then(()=>{if(!mg.dead){G.obj('打掉屋頂的機槍手',[6.5,-97,11]);G.ui.hint('把槍架穩再開。蹲下可以減少晃動，舉槍完成前先別急著扣扳機')}});await G.ev(()=>mg.dead);G.boss=null;G.say([[Q,'機槍啞了！上！']]);z.mode='follow';for(const e of G.enemies)if(e.group=='q')e.alert(true);await G.ev(()=>G.enemies.filter(e=>e.group=='q'&&!e.dead&&!e.gone).length<=2);for(let i=0;i<2+D;i++)G.spawn('deserter',22,-90+i*2,{g:'q',r:9,aware:1});G.spawn('brute',-22,-88,{w:'sledge',g:'q',aware:1});await G.clear('q','清除衛生所外的逃兵')},
 async(G,S)=>{const p=G.player;LEVELS[1].ally(G,2.4,-90);G.ally.arm('mp5');G.obj('敲開避難室的門',[0,-94]);await G.use(0,1.3,-93.9,'用力拍門',{hold:.6,r:2.2});G.obj('');for(let i=0;i<4;i++){G.audio.play('impact',{s:'metal',p:V(0,1,-94)});await G.wait(.28)}await G.say([[Y,'雅涵！念念！是我！佑任！']]);await G.wait(.6);S.door.open(-2.2,0,0,1.6);const y=G.npc('yahan',-.3,-94.1,0),n=G.npc('niannian',.5,-94.1,0);y.lookT=p;n.lookT=p;const L={look:V(0,1.35,-93.6),fov:52,mood:'emotion',hope:true};G.cine=L;await G.wait(1);const fx=p.pos.x,fz=p.pos.z;y.goto(p.pos.x-.36,p.pos.z-1.45,2.6);n.goto(p.pos.x+.2,p.pos.z-1.3,2.6);const hug=t=>{t.uaL=[-1.0,-.1,.12];t.faL=[-.7,0,0];t.uaR=[-1.0,.1,-.12];t.faR=[-.7,0,0];t.head=[-.12,0,0]};await G.wait(.9);y.pose=t=>{t.uaL=[-.32,.1,.16];t.faL=[-.35,0,0];t.uaR=[-.62,.42,-.05];t.faR=[-1.95,0,0];t.head=[.1,0,0];t.spine=[.06,0,0]};n.pose=hug;L.look.set(p.pos.x-.05,1.14,p.pos.z-1.4);L.fov=56;
  await G.say([['雅涵','佑任……你真的回來了……'],['念念','爸爸——'],[Y,'我在。爸爸在。不會再分開了。']],{cine:L});const z=G.ally;z.mode='idle';z.goto(p.pos.x+1.9,p.pos.z-1.5,2);await G.wait(1);n.pose=y.pose=null;await n.goto(z.pos.x-.75,z.pos.z+.2,1.3);n.lookT=z;n.pose=t=>{t.uaR=[-1.5,.1,0];t.faR=[-.2,0,0]};z.sit=1;z.noGrip=true;z.lookT=n;z.pose=t=>{t.spine=[.18,0,0];t.head=[.12,0,0];t.uaL=[-.85,-.22,.1];t.faL=[-.75,0,0];t.uaR=[-.95,.22,-.1];t.faR=[-.65,0,0]};L.look=V((z.pos.x+n.pos.x)/2,.95,(z.pos.z+n.pos.z)/2);await G.say([['念念','短頭髮姊姊……給妳吃，不要哭。'],['','一顆壓扁的草莓糖。致晴接過來，想起了小嵐的笑容。',4.5],[Q,'……謝謝妳，念念。']],{cine:L});z.pose=null;z.noGrip=false;await G.fade(1,1.4)}]},
// ============================== 第六章 ==============================
{name:'第六章　濁水溪',bounds:[-32,-168,32,8],env:{sk:'mist',wet:0,lit:.8,sky:{top:'#5a4a34',hor:'#8a7048',glow:'#a07a40',gd:[-1,0,-.2],moon:0,cloud:.4},fog:['#77603f',.026],amb:['#d6bf94','#5f4c32',1.0],moon:['#ffdca0',.9,[-.6,.6,.2]],ex:.92,vm:.5,al:.3,fxa:.65,env:.25,vmc:0xf6dcae,tint:[1.06,.99,.84],weather:{k:'sand',o:.42,c:0xd9bd8a},snd:{wind:1.6,dark:.4,space:.7}},
 kit:kit(['axe'],[gun('mp5',{cur:30},3),gun('qbz',{cur:30},4)],{ammo:{'556':20,'9mm':30,'58':50},heal:4,molo:2,bang:2,nv:true,mask:true}),
 cp:[[0,4,0],[0,-73,0],[0,-138,0]],
 build(w,G){const P=props(w),S={};w.plat(-32,-20,32,8,0,'dirt');w.wall(-32,8,32,8,4,'brick');for(const s of[-1,1])w.wall(s*32,-168,s*32,8,5,'concrete');for(const p of[[-10,3],[12,2],[-20,-4],[21,-6]])P.tree(p[0],p[1],7);
  P.car(-6.5,-3.5,.5,'#7b4a34',{burn:1});P.car(8.5,-6.5,2.4,'#6b6f72',{type:'van'});P.jersey(-3.6,-9.6);P.jersey(4.2,-9.2,.2);for(const q of[[-10.5,-8,1.8,.7],[13.5,-2.5,1.5,.5],[-4.8,1.5,1,.25]])P.rubble(...q);P.sandbags(5.2,-1.2,8.6,-1.2,1.05);P.crate(9.6,-1.9,.9);P.crate(9.4,-3,.6);P.barrel(-8.2,-1.2);P.barrel(-8.8,-.6,'#4d5a3a');P.pole(-13,-10.5);P.pole(14.5,-10.5);for(const y of[7.2,7.9])w.bar([-13,y,-10.5],[14.5,y,-10.5],.02,'metal',{c:[.05,.05,.05]});w.fire(-6.2,.55,-3.6,.9);
  // 南岸堤防
  w.stairs(0,-12,5,9,0,[0,-1],'concrete',.25,.36);w.plat(-32,-19.5,32,-15.2,2.25,'concrete',{t:.3});w.box(-17.2,0,-17.4,29.6,2.2,4.2,'concrete',{nonav:1});w.box(17.2,0,-17.4,29.6,2.2,4.2,'concrete',{nonav:1});w.box(0,0,-17.4,5,2.2,4.1,'concrete',{nonav:1});for(const s of[-1,1])w.box(s*17.4,2.25,-15.3,29,.8,.2,'concrete',{see:true});for(let i=0;i<9;i++){w.box(0,0,-19.5-(i+.5)*.36,6,2.25-(i+1)*.25+.02,.36,'concrete',{solid:false});w.plats.push({x0:-3,x1:3,z0:-19.5-(i+1)*.36-.01,z1:-19.5-i*.36+.01,y:2.25-(i+1)*.25,surf:'hard'})}for(const s of[-1,1])w.box(s*17.5,2.25,-19.4,29,.8,.2,'concrete',{see:true});w.text(-7,3,-15.18,6,.55,0,'濁水溪　西螺南岸堤防',{fg:'#2c2720'});P.car(12,-17.4,1.57,'#4b553c',{type:'pickup'});
  // 河床
  w.plat(-32,-72,32,-19.4,0,'sand');for(let i=0;i<26;i++){const x=w.rnd()*56-28,z=-25-w.rnd()*44;if(Math.abs(x)<3)continue;const s=.6+w.rnd()*1.6;w.geo(new T.IcosahedronGeometry(1,1),'concrete',{x,y:s*.25,z,sx:s,sy:s*.7,sz:s*.9,ry:w.rnd()*6,c:[.8,.72,.58]});w.col(x,0,z,s*1.5,s*.85,s*1.4)}for(const a of[[-9,-36,-4,-36],[6,-44,11,-44],[-14,-52,-9,-52],[2,-58,7,-58]])P.sandbags(...a,1.1);P.car(-6,-29,.7,'#6b5a40');P.car(9,-33,2.2,'#4b553c',{type:'van'});P.car(-13,-44,.3,'#7a6a50');P.container(16,-54,.0,'#7a5a3a');P.crate(4,-49,1);P.barrel(-3,-62);w.lamp(-13,3,-52,0xffa050,12,12,{f:1});
  for(const x of[-28,-21,-14.5,-8,8.5,15,22,28.5])P.tetra(x+w.rnd()*2,-23.6-w.rnd()*1.5,.9+w.rnd()*.4,w.rnd()*6);for(const q of[[-21,-38],[22,-40],[-24,-60],[13,-28]])P.rubble(q[0],q[1],1.6,.5);
  // 橋頭引道與西螺大橋
  w.stairs(0,-68,8,9,0,[0,-1],'concrete',.25,.36);w.box(-18,0,-73.6,28,2.2,4.4,'concrete',{nonav:1});w.box(18,0,-73.6,28,2.2,4.4,'concrete',{nonav:1});w.plat(-32,-76,32,-71.2,2.25,'concrete',{t:.3});for(const s of[-1,1]){w.box(s*18,2.25,-71.4,28,.85,.2,'concrete',{see:true});w.box(s*18.4,2.25,-75.8,27,1.1,.2,'concrete')}
  const seg=(z0,z1,x0=-4.6,x1=4.6)=>w.plat(x0,z1,x1,z0,2.25,'asphalt',{t:.4});seg(-76,-98);seg(-98,-103,-4.6,.6);seg(-103,-116);seg(-116,-121,-.4,4.6);seg(-121,-136);const R=[.62,.16,.1];for(let z=-78;z>-134;z-=7){for(const x of[-5,5]){w.box(x,-3,z,.36,11.6,.36,'metal',{c:R,solid:false});w.bar([x,2.4,z],[x,8.5,z-3.5],.13,'metal',{c:R});w.bar([x,8.5,z-3.5],[x,2.4,z-7],.13,'metal',{c:R})}w.box(0,8.5,z,10.4,.34,.34,'metal',{c:R,solid:false});w.bar([-5,8.5,z],[5,8.5,z-7],.08,'metal',{c:R})}for(const x of[-5,5]){w.box(x,8.4,-106,.4,.4,60,'metal',{c:R,solid:false});w.box(x,2.25,-106,.2,1.1,60,'metal',{c:R,see:true})}water(w,-32,-136,32,-76.4,-2,0x4a3c28);w.raise(2.25,()=>{for(const[a,b,X]of[[-77,-98,0],[-104,-115,0],[-122,-135,0]]){for(let z=a;z>b;z-=6)P.mark(X-.06,Math.max(b,z-3.4),X+.06,z,[.62,.44,.08]);for(const e of[-1,1])P.mark(e*4.2-.05,b,e*4.2+.05,a)}});w.box(0,7.1,-77.9,5.4,1.25,.1,'metal',{c:[.5,.5,.48],solid:false});w.text(0,7.72,-77.8,5.3,1.15,0,'西螺大橋',{bg:'#e9e2cf',fg:'#8e1a12'});w.box(3.4,6.1,-77.86,1.3,.8,.06,'metal',{solid:false});w.text(3.4,6.5,-77.8,1.25,.75,0,'限高 3.2 m',{bg:'#e8e4da',fg:'#b3180f'});P.shrine(-14.5,-13.2+7,.7);
  P.car(-2,-86,.2,'#6b6f72',{y:2.25});P.car(2.4,-94,1.3,'#5b3a30',{y:2.25});P.car(-2.6,-108,1.9,'#4b553c',{type:'van',y:2.25});P.car(2,-126,.4,'#7b7f82',{y:2.25});
  // 北岸
  w.plat(-32,-168,32,-136,2.25,'dirt',{t:.3});for(const s of[-1,1])w.box(s*18.5,2.25,-136.4,27,.9,.4,'concrete',{see:true});
  w.raise(2.25,()=>{P.cm11(-17,-152,.35);P.cm11(19,-149,-.3);for(const a of[[-28,-145,-22,-145],[-13,-147,-8,-147],[9,-146,14,-146],[23,-143,29,-143],[-25,-161,-19,-161],[16,-162,22,-162]])P.sandbags(...a,1.15);for(const x of[-10,-7.6,8,10.4])P.jersey(x,-141.5);for(const q of[[-23,-158],[-21.6,-158.4],[24,-157],[11,-155]])P.crate(q[0],q[1],.95);for(const q of[[-12,-156],[-11.3,-155.4],[13,-157],[28,-150]])P.barrel(q[0],q[1],'#4d5a3a');for(const s of[-1,1]){const X=s*24,Z=-164;for(const a of[-3.4,3.4])for(const b of[-2,2])w.bar([X+a,0,Z+b],[X+a,2.6,Z+b],.04,'metal');w.box(X,2.6,Z,7.4,.05,4.6,'fabric',{c:[.32,.36,.24],solid:false})}P.pole(-27,-139);P.pole(27,-140);w.fire(-15,.0,-142,.8);w.fire(6.6,0,-143.6,.7);for(const x of[-5.6,5.6]){w.box(x,0,-139.4,.12,3.4,.12,'metal',{c:[.3,.3,.28]})}w.box(0,3.05,-139.4,11.2,.62,.06,'fabric',{c:[.34,.38,.26],solid:false});P.car(-6.4,-148.5,.35,'#59623f',{type:'pickup'});P.car(8.4,-156,2.9,'#59623f',{type:'van'});w.prop('gen2',-9.4,0,-157,.4);w.prop('jerry',-8.6,0,-157.2,1);w.prop('ammobox',12,.0,-153.6,.3)});return S},
 restore:[()=>{},()=>{}],
 fam(G,x,z){if(!G.yh){}const y=G.npc('yahan',x-1,z,PI),n=G.npc('niannian',x-1.7,z+.2,PI);y.mode=n.mode='idle';return[y,n]},
 stages:[
 async(G,S)=>{const p=G.player;LEVELS[1].ally(G,1.6,5.4);G.ally.arm('mp5');G.sight=24;const[y,n]=LEVELS[5].fam(G,-1.6,6);y.lookP=n.lookP=p.pos;let g=0;G.world.tick.push((d,t)=>{const k=smooth(.55,.9,Math.sin(t*.32));G.gust=k;G.scene.fog.density=.034+k*.05;G.audio.loop('wind',.8+k*.7,{f:420})});await G.card('第六章','北行濁水溪','騰籠換鳥');corpse(G,'major',2.8,-17,1.2,2.25);G.obj('登上堤防',[0,-17,3.4]);G.say([['雅涵','我跟念念躲在這裡。你們先探路，安全了再叫我們。']]);await G.reach(0,-17.2,3.2,null);G.obj('檢查聯絡官的公文包',[2.8,-17,2.8]);if(G.frags.has('M-05'))await G.use(2.4,2.5,-16.8,'重讀備忘錄',{r:2.2});else await G.frag('M-05',2.3,2.27,-16.6);await G.say([[Q,'……原來我們不死乾淨，他們就不敢回來。'],[Q,'陳大哥，我不會死在濁水溪了。我要活到看這群畜生敢不敢踏上台灣土地的那一天。'],[Y,'先把雅涵跟念念送上船去澎湖。這筆帳，我們留在島上慢慢算。']]);
  G.spawn('drone',-6,-32,{y:4.6,route:[[-9,-30],[7,-34],[4,-42],[-8,-40]]});G.spawn('drone',6,-56,{y:4.8,route:[[8,-50],[-6,-48],[-8,-60],[9,-62]]});G.spawn('pla',-6.4,-37.4,{g:'r1',yaw:0});G.spawn('pla',8,-45.4,{g:'r1',route:[[8,-46],[1,-46]]});G.spawn('pla',4,-59.6,{g:'r2',yaw:0});G.spawn('pla',-11,-53.6,{g:'r2',yaw:.6});G.item('ammo',4,-49,{y:1.02,cal:'58',n:30});G.item('heal',-13,-47);G.item('ammo',17,-51.6,{cal:'556',n:15});G.item('bang',9.4,-46.6);G.ui.hint('無人機的紅光照到你就會俯衝。躲進遮蔽物，或直接打下來。強風起時大家都看不遠');await G.reach(0,-73.4,2.8,'越過河床，登上西螺大橋',{y:3.4})},
 async(G,S)=>{const p=G.player,D=G.save.diff;LEVELS[1].ally(G,1.4,-72.6);G.ally.arm('mp5');G.sight=26;G.obj('通過西螺大橋',[0,-134,3.6]);G.spawn('pla',1.4,-90,{g:'b1',yaw:0});G.spawn('pla',-2.4,-96.4,{g:'b1',yaw:0});G.spawn('drone',0,-100,{y:7.4,route:[[-2,-92],[2,-112]]});for(let i=0;i<3+D;i++)G.spawn('pla',-2.6+i*1.7,-132-i,{g:'b2',yaw:0});G.spawn('plaH',2,-135,{g:'b2',yaw:0});G.item('ammo',-3.4,-92,{gy:3,cal:'58',n:30});G.item('heal',3.4,-105.6,{gy:3});G.item('ammo',-3.4,-118.4,{gy:3,cal:'9mm',n:30});await G.ev(()=>p.pos.z<-104||!G.enemies.some(e=>e.g=='b1'&&!e.dead));G.ui.bark('中蘇士兵','橋上有人！封住北端！');for(const e of G.enemies)if(e.g=='b2'&&!e.dead)e.alert(p.pos);await G.clear('b2','突破橋頭封鎖');await G.reach(0,-137.4,2.4,'前往北岸堤防',{y:3.4})},
 async(G,S)=>{const p=G.player,P=props(G.world);LEVELS[1].ally(G,1.4,-137);G.sight=30;G.ally.arm('mp5');
  const mk=(x,z,r)=>{const n=G.npc('major',x,z,r,'t65');n.gunMode='carry';return n};mk(-5,-150,0);mk(5,-151,0);mk(8,-148,.2);mk(-9,-149,-.2);G.obj('走向十軍團的陣地',[0,-148,3.6]);await G.reach(0,-147,3,null);G.obj('');G.audio.play('siren',{l:4});await G.say([['十軍團哨兵','站住！……後備軍人？你們從南邊活著過來的？'],['廣播','全台灣的兄弟姊妹們！東南亞那群吸血鬼已經把我們兩千三百萬人的命賣給對岸了！'],['廣播','我們不跑了！台中港的船，今天只載我們的媽媽、老婆跟孩子去澎湖保命！']],{cine:{look:V(0,4,-154),fov:54,mood:'emotion'}});if(!G.frags.has('T-05')){G.obj('抄下完整的廣播內容',[1.6,-149,2.6]);await G.frag('T-05',1.6,2.27,-149)}await G.say([['廣播','只要還拿得動槍的台灣人，現在就到台中港集合。這座島是我們的家，誰也別想把我們換掉！'],[Q,'台中港……小嵐說不定也在那裡。'],[Y,'走。去接雅涵跟念念，然後去台中。']]);await G.fade(1,1.4)}],
 late(w,P){}},
// ============================== 最終章 ==============================
{name:'最終章　台中港',bounds:[-40,-156,40,10],env:{sk:'sun',wet:.3,lit:1,sky:{top:'#0b0c12',hor:'#54301c',glow:'#e0641e',gd:[.2,0,-1],moon:.25,cloud:1},fog:['#33211a',.0125],amb:['#bba79e','#5a4234',1.75],moon:['#ffa468',2.0,[.25,.55,-.8]],ex:1.12,vm:.28,al:.2,fxa:.32,env:.2,vmc:0xffc8a0,weather:{k:'ash',o:.55,c:0xff9a50,a:1.3},snd:{wind:.5,sea:.6,crowd:.7,fire:.4,space:1.8}},
 kit:kit(['axe'],[gun('mp5',{cur:30},4),gun('qbz',{cur:30},5)],{ammo:{'556':20,'9mm':40,'58':70},heal:4,molo:2,bang:2,nv:true,mask:true}),
 cp:[[0,5,0],[0,-52,PI],[0,-84,0]],
 build(w,G){const P=props(w),S={};w.plat(-40,-156,40,10,0,'asphalt');w.wall(-40,10,40,10,4,'iron');for(const s of[-1,1])w.wall(s*40,-156,s*40,10,5,'iron');
  // 野戰醫院
  const c=hex('#a3a78c'),tent=(x0,z0,x1,z1)=>{w.box(x0,0,(z0+z1)/2,.1,2.3,z1-z0,'fabric',{c});w.box(x1,0,(z0+z1)/2,.1,2.3,z1-z0,'fabric',{c});const m=(x0+x1)/2,W=(x1-x0)/2,q=Math.atan2(1.3,W),L=Math.hypot(W,1.3)+.3;for(const s of[-1,1])for(const f of[0,PI])w.geo(new T.PlaneGeometry(L,z1-z0+.4),'fabric',{x:m+s*W/2,y:2.95,z:(z0+z1)/2,rx:f?PI/2:-PI/2,ry:0,rz:0,c,uvs:4});};w.room(-9,-16,9,0,3,{mat:'fabric',c,floor:'concrete',ceil:'fabric',cc:c,op:{s:[{at:9,w:2.6,h:2.4}],n:[{at:9,w:2.6,h:2.4}]}});for(const x of[-6.6,6.6])for(const z of[-3,-7,-11]){if(z==-7&&x<0)P.bed(x,z,0);else{w.prop('hbed',x,0,z,x<0?0:PI,1);w.col(x,0,z,2.2,.72,1,{see:true,surf:'metal'})}}for(const s of[-1,1])w.prop('hscreen',s*6.6,0,s<0?-9.1:-5,PI/2,.95);w.prop('wheelch',4.4,0,-8.6,2.6,1);w.prop('wheelch',-3.1,0,-13.4,.4,1);for(const z of[-4,-11])for(const x of[-4,4])w.lamp(x,2.7,z,0xffe2b4,20,11,{cone:0});P.table(3.4,-14.4,1.6,.7);P.table(-3.8,-1.3,1.4,.6);w.box(3.9,.75,-14.4,.42,.26,.16,'metal',{c:[.2,.22,.2],solid:false});P.shelf(-8.6,-14.4,2,PI/2,1.7);w.sign(0,2.65,.12,1.2,1.2,0,(g,W,H)=>{g.fillStyle='#eee8da';g.fillRect(0,0,W,H);g.fillStyle='#b3262a';g.fillRect(W*.4,H*.16,W*.2,H*.68);g.fillRect(W*.16,H*.4,W*.68,H*.2)});P.car(-14,4,.3,'#4b553c',{type:'van'});for(const x of[-6.2,-2.6,2.6,6.2]){w.lamp(x,2.45,.5,0xffd9a0,5,7,{cone:0,see:true})}for(let x=-9;x<=9;x+=1.8)if(Math.abs(x)>1.7)w.box(x,0,.1,.09,3,.09,'wood',{c:[.8,.74,.62],solid:false});for(const s of[-1,1]){w.box(s*5.3,.35,.1,6.8,.08,.07,'wood',{c:[.8,.74,.62],solid:false});w.box(s*5.3,2.7,.1,6.8,.08,.07,'wood',{c:[.8,.74,.62],solid:false});P.sandbags(s*3.2,1.1,s*8.6,1.1,.9);for(let k=0;k<4;k++)w.bar([s*(2.4+k*2),2.95,.15],[s*(2.4+k*2),.02,2.1],.012,'metal',{c:[.5,.47,.4]})}w.text(-5.4,1.75,.17,4.2,.62,0,'第三野戰醫院',{fg:'#e6e0cc'});w.text(5.4,1.75,.17,4.2,.62,0,'傷患優先　檢傷分類',{fg:'#e6e0cc'});P.crate(9.8,1,.9);P.crate(-9.9,.9,.9);w.prop('gen2',10.9,0,.8,.3);P.car(14,2,2.8,'#4b553c',{type:'pickup'});w.fire(-20,0,-10,1.6);w.fire(24,0,-22,1.8);
  roadGap(w,P,[-3.6,3.6,8,-33,{park:0,dbl:1}],-16.1,.1);for(let i=0;i<5;i++){P.mark(12+i*4-.06,-31,12+i*4+.06,-20,[.62,.44,.08])}P.car(17.4,-25,0,'#e9e6dc',{type:'truck'});P.car(-17,-26,.1,'#1a4aa6',{type:'truck'});for(let k=0;k<5;k++)P.scooter(-13-k*.72,-19,PI-.25);P.betel(-13.6,-31.2,0,0);P.slamp(12,-14,-1);P.slamp(-12,-14,1);P.pole(-24,-12);P.pole(-24,-31);for(let k=0;k<7;k++)P.cable([-24+(k<4?(k-1.5)*.55:.1),k<4?8.85:5+k*.14,-12],[-24+(k<4?(k-1.5)*.55:.1),k<4?8.85:5+k*.14,-31],.4+k*.1,k<4?.012:.024);
  // 檢疫哨
  w.wall(-40,-34,-3,-34,2.6,'iron',{c:[.6,.62,.6]});w.wall(3,-34,40,-34,2.6,'iron',{c:[.6,.62,.6]});S.gate=dyn(w,0,0,-34,6,2.4,.1,'iron',[.6,.62,.55]);P.sandbags(-8,-31,-3.6,-31,1);P.sandbags(3.6,-31,8,-31,1);P.table(5.2,-29,1.4,.7);w.text(0,3.1,-33.9,7,1,0,'第 34 號碼頭　檢疫哨',{bg:'#b9b29c',fg:'#23201a'});w.lamp(0,3.9,-32,0xfff0d0,20,14,{cone:0});for(const x of[-3.2,3.2])w.box(x,0,-34,.35,3.7,.35,'concrete');
  // 碼頭岸壁與船在西側
  // 貨櫃迷宮
  const C=['#8c3b2a','#39596b','#6e7a54','#a3632a','#7b7f82'];let k=0;const ct=(x,z,r)=>{P.container(x,z,r?1.571:0,C[k++%5]);if(k%2)P.container(x,z,r?1.571:0,C[(k*3)%5],2.6)};for(const a of[[-10,-46,0],[9,-45,0],[-20,-52,1],[19,-53,1],[-3,-56,1],[7,-60,0],[-12,-63,0],[24,-64,0],[-25,-66,1],[14,-70,1],[0,-72,0],[-17,-76,1],[27,-78,1],[-31,-50,0],[31,-48,0],[-33,-78,0],[7,-80,0]])ct(...a);P.sandbags(-6,-50,-2,-50,1.05);P.sandbags(3,-66,7,-66,1.05);P.sandbags(-8,-69,-4,-69,1.05);P.crate(12,-50,1);P.crate(-15,-57,1);P.crate(20,-60,1);P.crate(3,-52.6,.9);oil(w,13,-57);oil(w,-8,-58.6);oil(w,20.6,-68);w.fire(-22,0,-60,1.3);w.fire(16,0,-76,1.2);for(const p of[[0,-48],[-14,-70],[18,-62]])w.lamp(p[0],5.4,p[1],0xffd9a8,26,17,{f:1,cone:0});
  // 決戰碼頭
  w.wall(-40,-86,-7,-86,3.4,'concrete');w.wall(7,-86,40,-86,3.4,'concrete');for(const a of[[-16,-98,0],[15,-97,0],[-24,-112,1],[24,-111,1],[-9,-108,1],[10,-110,1],[8,-121,0],[-17,-124,0],[17,-125,0]])ct(...a);P.sandbags(-4,-94,4,-94,1.1);P.sandbags(-20,-106,-14,-106,1.1);P.sandbags(15,-105,20,-105,1.1);P.car(9,-101.6,.4,'#4b553c',{type:'pickup'});P.car(-6.4,-114,2,'#59636b');S.trap=[oil(w,-1.6,-132),oil(w,1.6,-131.6),oil(w,0,-133),oil(w,-13,-116),oil(w,13,-117)];w.fire(-30,0,-120,2);w.fire(30,0,-102,2);w.fire(6,0,-146,2.2);for(const p of[[-12,-92],[12,-92],[0,-126]])w.lamp(p[0],6,p[1],0xffb070,30,20,{f:1,cone:0});for(const x of[-34,34]){const O=[.78,.36,.14],B=(X,y,z,W,H,D)=>w.box(X,y,z,W,H,D,'paint',{c:O,solid:false}),s=Math.sign(x);for(const z of[-110,-130]){w.box(x,0,z,1.2,26,1.2,'paint',{c:O});w.box(x,0,z,1.9,1.1,2.4,'metal',{c:[.2,.2,.2]});w.bar([x,3,z],[x,14,z<-120?-111:-129],.22,'paint',{c:O})}for(const y of[14,25])B(x,y,-120,1.1,1.3,21.2);for(const z of[-118.4,-121.6]){B(s*18,26.3,z,46,1.7,.7);w.bar([x,35,-120],[s*2,27.8,z],.12,'metal',{c:[.3,.3,.3]})}for(let k=0;k<11;k++)B(s*(-3+k*4.1),26.5,-120,.3,.4,3);B(x,26.3,-120,1.2,9,1.2);B(s*12,24.4,-120,3,2,3.6);w.box(s*30,23.2,-116.6,2.6,2.8,2.4,'glassd',{c:[.08,.09,.1],solid:false});for(const q of[-1,1])w.bar([s*12+q,24.4,-120],[s*12+q*.6,13,-120],.05,'metal',{c:[.1,.1,.1]});if(s<0)P.container(s*12,-120,1.571,'#39596b',10.4)}
  water(w,-300,-420,300,-155.6,-.6,0x14100f);w.wall(-40,-155.4,40,-155.4,1,'concrete');S.f1=ferry();S.f1.position.set(-18,-.6,-178);S.f1.rotation.y=PI/2;w.add(S.f1);S.f2=ferry();S.f2.scale.setScalar(.55);S.f2.position.set(34,-.6,-172);S.f2.rotation.y=PI/2;w.add(S.f2);return S},
 restore:[(G,S)=>{S.gate.open(6,0,0,.1)},()=>{}],
 stages:[
 async(G,S)=>{const p=G.player;LEVELS[1].ally(G,1.5,6.4);const z=G.ally;z.arm('mp5');await G.card('最終章','台中港','焦土走廊與生死狀');const ch=G.npc('chair',-4.9,-7.4,-PI/2);ch.pose=t=>{t.spine=[.45,0,0];t.uaL=[-.9,-.2,0];t.uaR=[-.9+Math.sin(G.time*3)*.12,.2,0];t.faL=t.faR=[-.6,0,0]};const bd=[[-6.6,-7,'major'],[-6.6,-3,'civ'],[6.6,-7,'civ'],[6.6,-11,'major'],[6.6,-3,'civ']];for(const b of bd)corpse(G,b[2],b[0],b[1]+.82,0,.46);const y=G.npc('yahan',2.6,-9,-PI/2),n=G.npc('niannian',2.4,-9.8,-PI/2);G.obj('進入野戰醫院',[0,-6]);let bo=0;G.world.tick.push(d=>{bo-=d;if(bo<0&&!G.cine){bo=rand(5,11);G.audio.play('boom',{p:V(rand(-60,60),0,-190),v:1.3});p.shake(.12)}});await G.reach(0,-6.4,2.6,null);y.lookP=n.lookP=p.pos;
  G.audio.play('radio',{l:2});await G.say([['收音機','……焦土抗戰，絕不投降！海外同胞與你們同在……']],{cine:{look:V(3.9,.9,-14.4),fov:54,mood:'emotion'}});G.audio.play('gun',{g:'pistol'});G.fx.sparks(V(3.9,.9,-14.3),V(0,.5,1),24);G.audio.play('spark',{});G.cine={look:V(-4.9,1.4,-7.4),fov:54,mood:'emotion'};ch.pose=null;ch.lookP=p.pos;await G.say([['老主席','別浪費子彈了。我昨天還想著跟對岸磕頭換四十八小時停火，結果連投降的資格，南洋的人都不肯給我們。'],['老主席','他們需要我們死光，這樣他們才能在國外的國會山莊繼續領掌聲。'],['老主席','孩子的退燒糖漿，拿著。……妳的朋友小嵐，在南側漁港的醫療駁船上，還活著。'],[Q,'……活著？她還活著？'],['老主席','我這老頭子不走，我要留在坑道醫院陪這些年輕人。快帶她們上船吧。']],{cine:{look:V(-4.75,1.4,-7.4),pos:V(-3.2,1.5,-6.75),fov:50,mood:'emotion'}});y.goto(.6,-28.6,2.8);n.goto(1.4,-28.2,2.8);z.goto(-1.6,-28.6,3);const mj=G.npc('major',3.6,-30.6,0,'t65');const po=G.npc('major',-3.8,-32,0,'t65');mj.gunMode=po.gunMode='carry';mj.lookP=p.pos;await G.reach(1.6,-28,3,'帶家人到第 34 號碼頭檢疫哨');const L={look:V(3.6,1.55,-30.6),fov:54,mood:'emotion'};
  await G.say([['憲兵','僅限現役留守官兵之直系婦孺眷屬與重傷病患登船！後備役不算！'],['十軍團少校','等等。QBZ-191，保養得很好……南科工程師？'],['十軍團少校','陳佑任，我們的地下坑道缺一個懂配電跟修槍的機械士官。'],['十軍團少校','你現在簽字，自願放棄撤退，編入大肚山留守游擊支隊。你簽字，你老婆跟女兒現在就是現役軍眷，馬上上船。']],{cine:L});G.obj('在生死狀上按下手印',[5.2,-29,1]);await G.use(5.2,.85,-29,'簽下留守生死狀',{hold:2,r:2.2,snd:'paper'});G.obj('');y.goto(p.pos.x-.8,p.pos.z+.9,3);n.goto(p.pos.x-1.3,p.pos.z+.5,3);await G.wait(.7);const Y2={look:V(p.pos.x-.9,1.35,p.pos.z+.8),fov:52,mood:'emotion'};y.lookP=n.lookP=p.pos;
  await G.say([[Y,'筆給我。'],['雅涵','佑任！你在民雄答應過念念不再分開的！你不走我也不走！'],[Y,'雅涵，聽話。對岸自己也快撐不住了，等冬天過去，我就去澎湖接妳跟念念回家。'],[Y,'這一次，爸爸不是被抓去當砲灰的，是我自己選的。']],{cine:Y2});S.gate.open(6,0,0,1.4);y.goto(0,-42,2.6);n.goto(.6,-41.4,2.6);await G.wait(2.6);G.cine={look:V(-1.6,1.4,-36),fov:54,mood:'emotion'};await G.fade(1,1.2);y.root.visible=n.root.visible=false;y.pos.set(38,0,8);n.pos.set(38,0,7);z.pos.set(1.2,0,-37);p.pos.set(0,0,-39.4);z.lookP=p.pos;z.mode='idle';G.fadeT=0;await G.say([[Q,'小嵐跟大嫂都在船上了。'],[Q,'陳大哥，戰貓學苑最後一堂課叫「城鎮游擊戰」。你只有四個月新訓底子，沒有我幫你綁止血帶、設詭雷，你怎麼活到冬天去澎湖接念念？'],[Y,'……跟緊一點。']],{cine:{look:V(1.2,1.4,-37),fov:54,mood:'emotion'}});p.hp=100;p.inv.heal=Math.min(5,p.inv.heal+2)},
 async(G,S)=>{const p=G.player,D=G.save.diff;LEVELS[1].ally(G,1.4,-51);G.ally.arm('mp5');p.yaw=0;G.audio.play('alarm',{});G.say([['十軍團少校','中蘇裝甲突擊隊突破外圍！船還要時間，把他們擋在貨櫃區！']]);for(const a of[[12,-50,'58',40],[-15,-57,'556',20],[20,-60,'9mm',40],[3,-52.6,'58',30]])G.item('ammo',a[0],a[1],{y:1.02,cal:a[2],n:a[3]});G.item('heal',-4,-51);G.item('heal',5,-67);G.item('bang',-6,-70);G.item('molo',11.4,-50.4);const wv=(n,k='pla')=>{for(let i=0;i<n;i++)G.spawn(k,-12+i*24/Math.max(1,n-1||1)+rand(-2,2),-82-rand(2),{g:'m',aware:1})},left=()=>G.enemies.filter(e=>e.group=='m'&&!e.dead&&!e.gone).length;
  G.obj('守住貨櫃區','','');wv(4);await G.ev(()=>left()<=1);await G.wait(1.5);G.spawn('drone',-10,-80,{y:6,route:[[-10,-70],[0,-60],[10,-66],[4,-76]]});wv(3+D);G.spawn('plaH',0,-83,{g:'m',aware:1});await G.ev(()=>left()<=1);
  G.say([['本土角頭','林北就算當流氓，也輪不到南洋那群雜碎把林北的家賣給阿共！']]);const c=carGroup('pickup','#9a3424');c.position.set(-2,0,-40);G.scene.add(c);G.audio.play('horn',{});wv(4+D);let q=-62;await G.ev(d=>{q-=22*d;c.position.set(-6+Math.sin(q*.1),0,q);return q<-83});G.scene.remove(c);G.explode(V(-6,.4,-82.6),13,260,2.2);G.world.fire(-6,0,-83.4,1.8);await G.clear('m','清除剩餘的突擊隊');await G.say([[Q,'那些角頭……就這樣衝過去了。'],[Y,'他們也住這裡。']]);await G.reach(0,-85,2.6,'推進到碼頭前緣')},
 async(G,S)=>{const p=G.player,D=G.save.diff,w=G.world;LEVELS[1].ally(G,1.4,-83);const z=G.ally;z.arm('mp5');z.mode='follow';for(const a of[[-3,-93,'58',40],[3,-93,'556',20],[-17,-105,'58',40],[17,-104,'9mm',40]])G.item('ammo',a[0],a[1],{cal:a[2],n:a[3]});G.item('heal',0,-92.8);G.item('heal',-18,-104.6);G.item('heal',18,-103.8);G.item('molo',-1,-92.8);G.item('molo',1,-92.8);
  for(let i=0;i<3+D;i++)G.spawn('pla',-12+i*7,-122-rand(3),{g:'f',aware:1});await G.ev(()=>G.enemies.filter(e=>e.group=='f'&&!e.dead).length<=1);const t=G.ifv(0,-147,PI);t.name='ZBL-08 步兵戰車';t.max=100;Object.defineProperty(t,'hp',{get(){return this._hp??100},set(v){this._hp=v<=100&&v>1?v:v<=0?0:v}});t._hp=100;t.hit=function(h){if(h.kind=='rocket'){this._hp=0;this.dead=true;const c=this.pos.clone().setY(1.5);G.fx.boom(c,2.3);G.audio.play('boom',{p:c,v:2.4});this.root.turret.position.set(1.2,2.6,.6);this.root.turret.rotation.set(.5,.8,.5);this.root.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.color&&o.material.color.setScalar(.12)}});setTimeout(()=>G.fx.boom(c.clone().add(V(1,1,0)),1.8),380);p.shake(1.2);return{killed:true}}if(h.kind=='boom'){this._hp=Math.max(12,this._hp-9)}else if(h.p)G.fx.sparks(h.p,h.dir.clone().negate(),5);return{}};
  G.audio.cue('alert');t.drive(0,-137,4);G.cine={look:V(0,2,-140),fov:56,mood:'boss'};await G.say([[Q,'步戰車！步槍打不動它！'],[Q,'它前面那幾桶油……我去引它過來，你點火！']],{cine:{look:V(0,2,-140),fov:56,mood:'boss'}});G.boss=t;t.st='fight';z.mode='idle';z.goto(-10,-113.4,4.6);G.obj('射爆油桶，用火海致盲步戰車',[0,-132,1.4]);G.ui.hint('機砲會先瞄準再開火。看到警示就換掩體，不要停在同一個地方');for(const b of S.trap.slice(0,3))b.hp=20;const tr=S.trap.slice(0,3);await G.ev(()=>tr.some(b=>!b.on)||t.blind>0);t.blind=16;w.fire(0,0,-134.6,3);G.ui.flash('步戰車熱像儀失效');G.audio.play('boom',{p:V(0,0,-132)});z.mode='follow';await G.wait(1);
  await G.say([[Q,'它看不見了！憲兵的火箭筒在右邊貨櫃後面！']]);corpse(G,'cop',19.6,-115.4,.6);const rk=G.item('rocket',18.4,-114.6,{n:1,ry:.4});let got=0;rk.o.cb=()=>got=1;G.obj('撿起紅隼反裝甲火箭',[18.4,-114.6,.6]);G.spawn('pla',22,-128,{g:'f2',aware:1});G.spawn('pla',-6,-136,{g:'f2',aware:1});await G.ev(()=>got);t.blind=Math.max(t.blind,9);G.ui.hint('舉起瞄準，等準星穩定再發射。沒打中可以回來拿備用彈');G.obj('擊毀步戰車',[0,-139,2]);G.world.tick.push(()=>{const nr=!p.gun('rocket')&&!G.proj.length;if(!t.dead&&nr&&!S.nr)G.ui.toast('備用火箭在右側貨櫃後方');S.nr=nr;G.mark=t.dead?null:nr?{x:18.4,z:-114.6,y:.6}:{x:t.pos.x,z:t.pos.z,y:2.4};if(!t.dead&&!p.gun('rocket')&&!G.items.some(i=>i.k=='rocket')&&!G.proj.length)G.item('rocket',18.4,-114.6,{n:1})});await G.ev(()=>t.dead);G.boss=null;for(const e of G.enemies)if(!e.dead&&e.group)e.set&&e.set('flee');G.obj('');await G.wait(1.6);G.audio.play('horn',{});const f1=S.f1,f2=S.f2;G.world.tick.push(d=>{f1.position.x-=d*3.4;f1.position.z-=d*2;f2.position.z-=d*4;f2.position.x-=d*1.6});G.mark=null;const L={look:V(-22,6,-180),fov:54,mood:'emotion'};G.world.tick.push(()=>L.look.set(f1.position.x,6,f1.position.z));await G.say([['','台澎輪與醫療駁船鳴響汽笛，駛入通往澎湖的黑水溝走廊。',5],[Y,'雅涵，念念……等冬天過去。'],[Q,'陳大哥，迫擊砲！'],],{cine:L});G.audio.play('whiz',{});await G.wait(.4);G.fx.boom(p.pos.clone().add(V(2,0,-3)),1.6);G.white=1.1;await G.fade(1,.8)}]}
];
// 第一章後段：台17線騎車（接在第一章與第二章之間）
LEVELS.push(makeRide({water,NIGHT,kit,gun,props,Y,Q,corpse}));

