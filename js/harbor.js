// 第二章後段　旗津港區：沉船、林警員父子留守、暴民營地、失去理智
import * as T from 'three';
import {own} from './sr.js';
import {shock,startFury,autoWalk,breakLimb,bloody} from './fury.js';
import {team} from './bridge.js';
import {rand,clamp,damp,pick,angDiff,lerp} from './util.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),PI=Math.PI,LIN='林警員',YU='小宇';
const CAMP=[[-3,-85,'bat','talk'],[-1.2,-86,'pipe','smoke'],[2.4,-87,'machete','talk'],[1.6,-90,'bat','talk'],[-9,-85.6,'cleaver','smoke'],[-10.8,-88.6,'bat','talk'],[-14.6,-88.6,'machete','loot'],[8.8,-89.4,'pipe','talk'],[11,-92.4,'bat','smoke'],[14.2,-87.2,'machete','loot'],[-6,-95,'pipe','talk'],[5,-96.6,'bat','talk']];
const KD={x:18.6,z:-37.4,a:1.9},H=n=>n.headP(V());
export function harborBuild(w,P,S,dyn){
 // 港務辦公室：父子兩人留守的房子。門朝西
 w.room(24,-39,33,-30.6,3.1,{mat:'plaster',c:[.86,.90,.88],op:{w:[{at:4.4,w:1.15,h:2.15}],n:[{at:4.5,w:1.6,h:1.1,sill:1.2}]},floor:'floor'});w.box(28.5,3.3,-34.8,9.6,.35,9,'concrete',{c:[.7,.7,.66]});w.text(23.86,2.62,-34.6,3.4,.62,-PI/2,'高雄港務　旗津辦公室',{bg:'#24435c',fg:'#e9ecec'});
 w.lamp(28.4,2.9,-35,0xffe2b4,11,9,{tube:'z',f:1});w.lamp(23.4,2.7,-36.6,0xffc890,7,7,{br:0});
 P.table(30.4,-37.6,1.9,.8,.76);w.box(31.6,0,-31.6,1.7,1.9,.5,'metal',{c:[.46,.52,.50]});w.prop('cabinet',32.5,0,-34.4,-PI/2,1);w.col(32.5,0,-34.4,.6,1.6,1);w.prop('calendar',32.86,1.5,-36.4,-PI/2,1.1);P.junk('chairs',27.2,-37.9,.4,3);P.junk('boxes',25.0,-31.4,.3,6);w.prop('sofa',28.2,0,-31.5,PI,1);w.col(28.2,0,-31.5,2,.8,.9,{see:true});
 S.door=dyn(w,24,0,-34.6,.07,2.12,1.12,'wood',[.52,.40,.28]);
 // ---- 東側小通道：圍牆與營地鐵皮之間，一人寬，堆滿雜物，鐵皮有缺口能看進營地 ----
 {const B=(x,y,z,W,Hh,D,m,c,o={})=>w.box(x,y,z,W,Hh,D,m,{c,...o});
  // 通往通道的路：貨櫃與圍牆之間
  P.container(29.4,-56,0,'#39596b');P.container(30.4,-66.4,1.571,'#7b4a3a');P.junk('crates',36.6,-50,.3,3);P.junk('tyres',35.2,-59.6,0,2);P.junk('boxes',37.8,-66,1,4);P.junk('bags',34.6,-72,.4,5);
  w.wall(27.6,-100,27.6,-78,2.5,'iron',{c:[.52,.56,.54],op:[{at:15.4,w:.8,h:.9,sill:.9}]});w.wall(30.2,-91.4,30.2,-79.8,2.7,'brick',{c:[.8,.74,.68]});w.wall(30.2,-91.4,40,-91.4,2.7,'brick',{c:[.8,.74,.68]});w.wall(30.2,-79.8,31.2,-79.8,2.7,'brick',{c:[.8,.74,.68]});w.wall(32.9,-79.8,40,-79.8,2.7,'brick',{c:[.8,.74,.68]});
  for(const z of[-81,-84.4,-87.6,-90.8])w.bar([27.7,2.45,z],[30.1,2.62,z],.035,'wood',{c:[.5,.4,.3]});for(const[z,c]of[[-83,[.30,.38,.48]],[-86.4,[.50,.24,.20]],[-89.6,[.46,.46,.40]]])B(28.9,2.0,z,2.2,.02,1.5,'fabric',c,{solid:false,rz:(z%2)*.06});
  P.junk('crates',30.0-.45,-83.2,0,1);P.junk('tyres',28.1,-86.0,0,1);P.junk('drum',29.7,-88.4,0,1);B(28.95,.002,-85.6,2.3,.01,12,'dirt',[.42,.38,.32],{solid:false});w.lamp(29,2.5,-81.2,0xffb870,5,6,{f:1,br:0})}
 // ---- 暴民營地（鐵橋前廣場）----
 const tent=(x,z,W,D,c)=>{for(const a of[-1,1])for(const b of[-1,1])w.box(x+a*W/2,0,z+b*D/2,.07,2.3,.07,'metal',{c:[.5,.5,.5]});w.box(x,2.3,z,W+.5,.07,D+.5,'fabric',{c,solid:false})};
 tent(-15,-86,6,5.4,[.12,.24,.42]);tent(15.4,-84,6.4,5,[.36,.13,.10]);tent(-15.6,-94.6,5.6,5.4,[.24,.28,.20]);
 w.fire(0,.72,-88,1.1);P.barrel(0,-88,'#332');w.fire(-9.4,.72,-87.6,.9);P.barrel(-9.4,-87.6,'#332');w.fire(9.6,.72,-91.6,.9);P.barrel(9.6,-91.6,'#332');w.lamp(-15,2.1,-86,0xffd9a0,13,10,{});w.lamp(15.4,2.1,-84,0xffcf94,13,10,{f:1});
 P.table(-15,-86,1.8,.8,.74);P.table(15.4,-84.4,1.8,.8,.74);P.junk('chairs',-12.6,-84.6,.5,2);P.junk('chairs',13,-86.4,2,5);P.junk('crates',18.4,-88,.6,3);P.junk('fridge',-19.6,-88,PI/2,4);P.junk('boxes',5.6,-81,.5,7);P.junk('bags',-5.2,-81.6,1.4,8);P.junk('tyres',7.6,-96.4,0,2);
 for(const[x,z]of[[-16.4,-95],[-14.4,-94]])w.box(x,0,z,1.9,.16,.8,'fabric',{solid:false,c:[.30,.32,.36]});
}
export function harborStages(LEV,Y,Q){
 const need=(G,S,x,z)=>{LEV(G,x,z);if(!S.cop){S.cop=G.npc('police',x-1.8,z+1,PI,'pistol');S.kid=G.npc('kid',x-2.4,z+2,PI);team(G,S)}};
 // 門被撞開之後的屋內：林警員還剩一口氣，旁邊倒著他打中的人
 const scene=(G,S)=>{for(const n of[S.cop,S.kid])if(n){n.dispose?.();const i=G.npcs.indexOf(n);i>=0&&G.npcs.splice(i,1)}S.cop=S.kid=null;const w=G.world,M=w.mat('wood'),D=(x,y,z,W,H,Z,ry,rx=0)=>{const m=new T.Mesh(new T.BoxGeometry(W,H,Z),M);m.position.set(x,y,z);m.rotation.set(rx,ry,0,'YXZ');m.castShadow=m.receiveShadow=true;const a=new Float32Array(m.geometry.attributes.position.count*3).fill(.62);m.geometry.setAttribute('color',new T.BufferAttribute(a,3));w.add(m)};D(30.35,.40,-34.2,.06,.80,1.7,.10);for(const q of[-.72,.72])for(const y of[.10,.70])D(30.65,y,-34.2+q,.62,.06,.06,.10);
  for(const[x,z,a,k]of[[25.5,-33.2,.6,'pipe'],[26.4,-36.9,2.4,'bat'],[21.9,-32.9,-1.2,'machete'],[27.2,-32.6,3.5,'bat']]){G.npc('thug',x,z,a,k).lie();G.fx.decal('pool',V(x+.2,.014,z),V(0,1,0),rand(.8,1.2))}
  const c=S.lin=G.npc('police',28.9,-34.9,2.75).lie();c.bl=.2;c.mood={blink:.38,fear:.4};const p0=c.pose;c.arm=0;c.pose=T0=>{p0(T0);const j=c.end?0:Math.sin(G.time*3.4)*.035,k=c.arm;T0.chest=[.03+j,T0.chest[1],0];T0.spine=[.05+j,T0.spine[1],T0.spine[2]];if(!c.end)T0.head=[.38+j,.30,0];T0.uaR=[lerp(-.2,-1.35,k)+j,-.1,lerp(-.35,-.1,k)];T0.faR=[lerp(-.35,-.45,k),0,0]};
  G.fx.decal('pool',V(28.9,.014,-34.9),V(0,1,0),1.4);G.fx.decal('blood',V(27.4,.012,-34.4),V(0,1,0),.9);G.fx.decal('blood',V(25.2,.012,-34.8),V(0,1,0),.6);return c};
 // 屋外：木箱擋著，只看得到一雙小鞋
 const kid=(G,S)=>{const k=S.kid=G.npc('kid',KD.x,KD.z,KD.a).lie();const w=G.world,b=(x,y,z,s,r)=>{const m=new T.Mesh(new T.BoxGeometry(s,s,s),w.mat('wood'));const c=new Float32Array(m.geometry.attributes.position.count*3).fill(.7);m.geometry.setAttribute('color',new T.BufferAttribute(c,3));m.position.set(x,y+s/2,z);m.rotation.y=r;m.castShadow=m.receiveShadow=true;w.add(m)};b(19.75,0,-37.55,.62,.4);b(19.55,0,-36.85,.5,1.1);b(19.7,.62,-37.5,.4,.8);return k};
 const LOW=['等一下……','先不要過去……','佑任……你等一下……','等一下，拜託……','他們人很多……你等一下……','你聽我說一下……好不好……'];
 // 營地裡的人
 const camp=(G)=>{const E=[];const A=CAMP;
  for(const[x,z,k,a]of A){const e=G.spawn('thug',x,z,{w:k,g:'m',yaw:rand(6)});e.o.act=a;E.push(e)}const b=G.spawn('brute',-1,-94,{w:'sledge',g:'m',yaw:0});b.o.act='talk';const g=G.spawn('gunner',4.4,-93.6,{w:'pistol',g:'m',yaw:0,r:5});g.o.act='smoke';E.push(b,g);return E};
 return[
 // ---- 0：穿過招待所到海邊 ----
 async(G,S)=>{const p=G.player;need(G,S,1.6,6.6);await G.card('第二章後段','旗津港區','一個貨櫃都沒有到');
  G.spawn('thug',1.6,-11.6,{w:'pipe',g:'v',route:[[2,-11],[-6,-12.6],[6,-14]]});G.spawn('thug',-4.4,-19.6,{w:'machete',g:'v',yaw:2}).o.act='loot';G.spawn('thug',4.6,-18,{w:'bat',g:'v',yaw:2.7}).o.act='loot';
  G.say([[LIN,'港區的外圍。過了這棟招待所就是碼頭。'],[LIN,'裡面有手電筒的光。小宇，走我後面。'],[YU,'叔叔，那台戰車……下次可以讓我坐嗎？'],[Y,'……等到了安全的地方，我開給你坐。'],[YU,'打勾勾。']]);G.obj('穿過招待所，前往碼頭',[5,-27.4]);
  G.item('axe',8,-9.6,{y:1.12,ry:1});G.frag('K-01',-6.4,.47,-20.8);G.opt(6.4,.95,-20,'拿走威士忌',()=>{p.inv.molo+=2;G.audio.play('pick');G.ui.toast('汽油彈 ×2');G.say([[Y,'酒精濃度 40%，拿來清傷口比他們寫的廢話有用。'],[Q,'塞塊布就能燒人，也有用。']]);G.ui.hint('按 {throw} 投擲汽油彈')});G.item('ammo',9.4,-24,{y:.7,cal:'556',n:5});G.item('heal',-6.5,-10.4,{y:.78});await G.reach(5,-28.8,1.9,null)},
 // ---- 1：沉船 ----
 async(G,S)=>{const p=G.player,w=G.world;need(G,S,6.5,-28.6);const c=S.cop,k=S.kid,z=G.ally;w.tick.push(()=>{const n=S.quiet?0:clamp(1.1-Math.hypot(p.pos.x,p.pos.z+88)/64)*.42;G.audio.rloop?.('crowd','a_crowd',G.fury?0:n,{lp:900+n*3000,rate:.95})});
  G.obj('走到碼頭邊',[-5,-37]);G.item('heal',4.2,-52,{y:.14});G.item('ammo',3.6,-52.6,{y:.14,cal:'556',n:6});await G.reach(-4,-36,4.6);
  const sh=V(-74,9,-86);for(const n of[c,k,z])n.mode='idle';k.goto(p.pos.x-3.7,p.pos.z-.9,1.6).then(()=>k.lookP=sh.clone().setY(3));z.goto(p.pos.x-1.2,p.pos.z-2.9,2).then(()=>z.lookP=sh.clone().setY(3));c.goto(p.pos.x-4.6,p.pos.z-.2,2).then(()=>c.lookP=sh.clone().setY(3));
  await G.say([['','港口外側，一艘比整排房子還高的貨輪斜斜卡在那裡，船身斷成兩截。',4.2],[YU,'爸爸，為什麼有這麼大的船卡在那邊？'],[LIN,'……'],[Q,'那個原本是美國人要送食物和水過來的船。']],{cine:{look:sh,fov:44,mood:'emotion'}});
  await G.say([[Q,'那天它都快要靠岸了。岸邊一堆餓了好多天的人在歡呼，有人還把小孩舉起來看。'],[Q,'結果就在港口外面，活生生被卡住了。新聞說船上的人一直喊，引擎被東西絞死了。'],[Q,'共軍的船又圍上去，說要「救援」。兩邊就這樣卡了一個禮拜。']],{cine:{look:V(-70,7,-84),fov:32,mood:'emotion'}});
  await G.say([[Q,'最後直升機過來，把船上的美國人都接走了。'],[Q,'船就留在那邊。一個貨櫃都沒有到台灣。'],[Q,'我們本來以為終於有東西吃了……結果還是什麼都沒有。']],{cine:{look:V(-84,13,-92),fov:26,mood:'emotion'}});
  await G.wait(.4);z.lookP=null;z.lookT=k;await G.say([[Q,'（低聲）中國人什麼都不留給我們……這樣是要我們怎麼活？'],[Y,'……哼。']],{cine:{look:H(z),fov:40,mood:'emotion'}});
  for(const n of[c,k,z]){n.lookP=null;n.lookT=null}team(G,S);G.obj('沿著碼頭往前',[1,-60]);await G.ev(()=>p.pos.z<-50);
  for(const n of[c,k,z])n.mode='idle';c.goto(p.pos.x+2,p.pos.z+.6,2.6);k.goto(p.pos.x+2.6,p.pos.z+1.6,2.6);await G.wait(1);
  await G.say([[LIN,'……等一下。前面，鐵橋那邊。'],[Q,'好多火堆。那些人在幹嘛？'],[LIN,'在分東西。至少二十個，還有槍。我帶著他，過不去。']],{cine:{look:V(1,1.6,-90),fov:30}});c.lookT=k.lookT=p;
  await G.say([[Y,'後面那間港務辦公室，門鎖還是好的。你們先進去，把門關起來等。'],[Y,'我跟她去找路。找到了就回來接你們。'],[LIN,'……好。敲三下，我就知道是你。'],[Y,'三下。'],[YU,'叔叔，你們要快點回來喔。'],[Y,'嗯。']],{cine:{look:V(c.pos.x,1.4,c.pos.z),fov:44}});
  // 遠遠看著他們進屋、關門
  c.lookT=k.lookT=null;await G.fade(1,.45);S.door.open(0,0,1.05,.05);c.pos.set(20.4,0,-35.2);k.pos.set(19.2,0,-34.2);G.cine={pos:V(15.6,1.75,-39.4),look:V(23.4,1.15,-34.7),fov:42};c.goto(28.6,-35.6,2.3);k.goto(23.0,-34.6,1.9);G.fade(0,.6);await G.ev(()=>k.mode=='idle');k.lookP=V(15.6,1.2,-39.4);await G.wait(.35);G.ui.sub(YU,'（揮手）');await G.wait(1.5);G.ui.sub();k.lookP=null;k.goto(28.8,-33.4,2.1);await G.wait(1.5);
  {const m=S.door.m,x=m.position.clone();let u=0;G.audio.play('door',{p:x});w.tick.push(d=>{if(u<1){u=Math.min(1,u+d/.8);m.position.z=x.z-1.05*u*u*(3-2*u)}});if(S.door.b)S.door.b.on=true;w.rebuild()}await G.wait(1.3);G.audio.play('click',{p:V(24,1,-34.6)});await G.wait(.7);
  await G.fade(1,.4);for(const n of[c,k]){n.dispose();const i=G.npcs.indexOf(n);i>=0&&G.npcs.splice(i,1)}S.cop=S.kid=null;G.cine=null;z.mode='follow';G.fade(0,.5)},
 // ---- 2：繞過營地 ----
 async(G,S)=>{const p=G.player,w=G.world;LEV(G,p.pos.x+1,p.pos.z+1);const z=G.ally;z.noFight=true;z.mode='follow';S.quiet=S.quiet||0;if(!S.crowd){S.crowd=1;w.tick.push(()=>{const n=S.quiet?0:clamp(1.1-Math.hypot(p.pos.x,p.pos.z+88)/64)*.42;G.audio.rloop?.('crowd','a_crowd',G.fury?0:n,{lp:900+n*3000,rate:.95})})}G.music('iron');
  // 營地裡的人、空地上閒晃的人
  for(const[x,q,k,a]of CAMP.slice(0,G.q.low?7:11)){const e=G.spawn('thug',x,q,{w:k,g:'c2',yaw:rand(6)});e.o.act=a}
  G.spawn('thug',2,-60,{g:'b1',w:'bat',route:[[2,-60],[-8,-57],[-6,-68]]});G.spawn('thug',12.6,-73,{g:'b1',w:'pipe',route:[[12.6,-73],[-3,-72]]});G.spawn('thug',13.4,-57,{w:'machete',g:'b2',yaw:-2}).o.act='smoke';G.spawn('thug',20.6,-68.4,{w:'bat',g:'b2',route:[[20.6,-68.4],[20,-74.6],[26,-73.4]]});G.spawn('thug',-12,-71,{w:'pipe',g:'b2',yaw:1}).o.act='loot';
  G.frag('A-01',4.8,.14,-51.8).then(()=>G.say([[Q,'……現在他們還發新聞怪我們自己沒有接應？'],[Y,'他們保護了五十個家庭不失去父親。對美國人來說，這是零傷亡的完美撤退。']]));
  horde(G,S);G.obj('從東側的小通道繞過營地',[32,-77],'貼著東邊的圍牆走');G.ui.hint('空地上有人在晃。蹲低繞開他們，被發現的話整個營地都會追過來',8);
  await G.say([[Q,'（小聲）左邊是海，正面都是人……從中間過不去。'],[Y,'右邊。鐵皮跟圍牆中間，好像有一條縫。']]);
  await G.ev(()=>!S.hord&&Math.hypot(p.pos.x-32,p.pos.z+77.6)<2.4);
  G.say([[Q,'（小聲）好窄……'],[Y,'（小聲）側著身體。不要碰到鐵皮。']]);G.obj('穿過小通道',[29,-86.8]);await G.ev(()=>!S.hord&&p.pos.z<-82.4&&p.pos.x<30.4&&p.pos.x>27.6);await G.say([['暴民','欸，你們有沒有聽到，今天晚上有人會來收貨？'],['暴民','管他，先喝啦。']],{});await G.ev(()=>!S.hord&&Math.hypot(p.pos.x-29,p.pos.z+86.6)<1.5);z.mode='idle';z.goto(p.pos.x,p.pos.z+1.1,2);
  await G.say([[Q,'（小聲）前面就是橋了。我們先記住路，然後回去接——']]);
  // 槍聲從後面傳來：他一直在開槍，然後停了
  S.quiet=1;const g=V(29,1.4,-35);G.music('none',1);for(const e of[...G.enemies])if(!e.dead&&/^b/.test(e.group)){e.gone=true;e.root.visible=false}for(const d of[0,.5,.35,1.2,.4]){await G.wait(d);G.audio.play('gun',{g:'pistol',p:g})}G.audio.play('shout',{p:g});await G.wait(1.3);G.audio.play('gun',{g:'pistol',p:g});p.punch(1,0,0);await G.wait(1.1);
  await G.say([[Q,'……那個方向……'],[Q,'是小宇他們那邊！']],{cine:{look:V(24,1.6,-36),fov:44}});z.mode='follow';scene(G,S);opened(w,S);S.ready=1;
  G.obj('回到港務辦公室！',[23,-34.6]);G.ev(()=>p.pos.z>-46).then(()=>G.world===w&&G.say([[Q,'門……門是開著的……']]));await G.ev(()=>!S.hord&&Math.hypot(p.pos.x-22.6,p.pos.z+34.6)<2.4)},
 // ---- 3：林警員 ----
 async(G,S)=>{const p=G.player,w=G.world;LEV(G,20.4,-33.6);const z=G.ally;z.noFight=true;S.quiet=1;S.over=1;if(!S.ready){scene(G,S);opened(w,S)}const c=S.lin;for(const e of G.enemies)if(!e.dead){e.gone=true;e.root.visible=false}
  G.audio.setMood('tension',{chapter:1});G.music('none',1);z.mode='follow';G.obj('進去看看',[28,-34.7,.6]);G.ev(()=>p.pos.x>24.6).then(()=>G.world===w&&G.ui.sub(Q,'林警員……！'));
  await G.use(28.5,.55,-34.8,'扶住林警員',{r:2.3,snd:'cloth'});G.obj('');p.sprint=false;p.light=false;z.mode='idle';z.goto(27.4,-33.8,2.2).then(()=>{z.sit=true;z.lookT=c});const L=()=>c.headP(V()),C=(f=40)=>({look:L(),fov:f,mood:'emotion'});G.audio.play('heart',{});
  await G.say([[Y,'林警員！看著我！看著我！'],[LIN,'……三下……'],[LIN,'我一直在等……三下……'],[LIN,'他們……沒有敲門……']],{cine:C(44)});
  await G.say([[LIN,'門直接撞開……我打倒了幾個……'],[LIN,'後面又衝進來……更多人……我擋不住……'],[Q,'小宇呢？！小宇在哪裡？！']],{cine:C(40)});
  await G.say([[LIN,'拖出去了……他們把他拖出去了……'],[LIN,'說我打死他們的人……要拿我兒子……來還……'],[Y,'……']],{cine:C(36)});c.arm=0;{let u=0;w.tick.push(d=>{if(u<1&&!c.end){u=Math.min(1,u+d/1.1);c.arm=u}})}G.audio.play('cloth',{});
  await G.say([[LIN,'他什麼都沒做……拜託你……'],[LIN,'救他……救救他……'],[Y,'我去帶他回來。你撐著，聽到沒有，你撐著！'],[LIN,'……他怕黑……跟他說……爸爸在……']],{cine:C(32)});
  c.end=1;c.mood={blink:1};{let u=1;w.tick.push(d=>{if(u>0){u=Math.max(0,u-d/.5);c.arm=u}})}await G.wait(.5);G.audio.play('rustle',{});G.cine={look:L(),fov:32};await G.wait(2.0);G.cine=null;
  // 屋外一聲槍響
  kid(G,S);const O=V(17,1.2,-38);G.audio.play('gun',{g:'pistol',p:O});p.shake(.2);p.punch(1,0,0);await G.wait(.7);G.ui.sub(Q,'……外面！');z.sit=false;z.lookT=null;z.mode='follow';G.obj('去救小宇！',[22.2,-34.7]);
  {const pts=[[8,-41],[-8,-50],[-9.5,-64],[-4,-80]];[0,1,2].forEach(i=>{const e=G.spawn(i?'thug':'gunner',15.4-i*1.3,-39.4-i*.7,{w:['pistol','pipe','machete'][i],g:'go',yaw:PI});let n=0,t=0;e.o.script=(m,dt)=>{t+=dt;const q=pts[n];if(p.pos.x>23.4&&t<30){m.anim(dt,{grip:false});return}if(!q){m.gone=true;m.root.visible=false;return}const dx=q[0]-m.pos.x,dz=q[1]-m.pos.z,l=Math.hypot(dx,dz);if(l<.9)n++;m.face(q[0],q[1],dt,8);m.step(dx/l,dz/l,dt,4.6);m.anim(dt,{grip:false})};e.hit=()=>({})})}
  await G.ev(()=>p.pos.x<22.9);G.ui.sub();G.obj('');G.ui.bark('暴民','一命還一命啦！走，快走！');const K=V(KD.x,.35,KD.z);z.mode='idle';z.goto(22.6,-33.4,2.4).then(()=>z.lookP=K);
  G.wait(1.7).then(()=>G.ui.sub(Q,'小宇……？'));G.wait(3.6).then(()=>G.ui.sub(''));
  const quiet=await shock(G,K,()=>{});
  // 強光退去：剩下的只有紅色，走到營地的路斷斷續續
  const F=startFury(G,{spl:.2});S.fury=F;p.equip(p.inv.melee[0]);p.daze=1;await G.wait(.7);quiet();F.mute=1;G.audio.play('heart',{});
  z.lookP=null;z.lookT=p;z.fo=[2.2,1.3];z.mode='follow';G.obj('');for(const e of G.enemies)if(!e.dead){e.gone=true;e.root.visible=false}p.hp=Math.max(p.hp,70);const go=autoWalk(G,1.6,-73,{r:1.6});G.wait(1.2).then(()=>G.audio.play('pant',{v:.7}));mumble(G,z);const bk=blackouts(G,z,1.6,-73);await go;await bk},
 // ---- 4：營地 ----
 async(G,S)=>{const p=G.player,w=G.world,D=G.save.diff;LEV(G,p.pos.x+1,p.pos.z+3);const z=G.ally;z.noFight=true;z.fo=[5,1.6];z.mode='follow';S.quiet=1;const F=G.fury||startFury(G,{spl:.25});p.equip(p.inv.melee[0]);if(!S.low)low(G,S,LOW,z);const E=camp(G);
  F.mute=1;G.obj('');autoWalk(G,.6,-82,{r:.6,v0:.95,v1:1});await G.ev(()=>p.pos.z<-79.8||!G.auto);F.mute=0;G.audio.setMood('combat',{chapter:1});G.audio.bgm?.hit('fury');G.ui.bark('暴民','喂！你誰啊——');for(const e of E)if(!e.dead)e.alert(true);await G.wait(.5);F.roar('剛剛是誰去港務辦公室！！是誰！！');S.lowOff=1;G.auto?.stop();G.obj('殺光他們');G.ui.hint('{attack} 攻擊。倒在地上的人也打得到',6);
  const alive=()=>G.enemies.filter(e=>!e.dead&&!e.gone),stand=()=>alive().filter(e=>!e.crit).length;let wv=0;
  const add=n=>{for(let i=0;i<n;i++){const s=i&1?1:-1,e=G.spawn('thug',s*rand(18,21),rand(-97,-82),{g:'m',aware:true,w:pick(['bat','pipe','machete','cleaver'])});E.push(e)}};
  await G.ev(()=>stand()<=6);add(5+D);G.ui.bark('暴民','這個當兵的瘋了！全部過來！');await G.ev(()=>stand()<=4);add(4+D);const br=G.spawn('brute',-19.6,-93,{w:'axe',g:'m',aware:true});E.push(br);
  // 他們開始怕
  G.ev(()=>stand()<=5).then(async()=>{for(const s of['等、等一下！不是我們！','他打都打不倒……','不是我開的槍！是阿坤他們！']){if(p.dead)return;G.ui.bark('暴民',s);await G.wait(4.5)}});
  // 站著的人剩最後一個時，留他說話
  await G.ev(()=>stand()<=1);let last=alive().find(e=>!e.crit)||alive()[0];if(!last){const q=w.free(2,-90,6),v=w.pos(q);last=G.spawn('thug',v.x,v.z,{g:'m',aware:true,w:'bat'})}
  let trig=0;const hit0=last.hit.bind(last);last.hit=h=>{if(trig)return{};if(last.hp-h.dmg*(last.aware?1:2)<=last.max*.34||last.kind=='brute'&&last.hp<last.max*.45){trig=1;last.hp=last.max;last.tok=false;bloody(last,.4);if(last.wm){last.b.haR.remove(last.wm);last.wm=null}last.isGun=false;last.heavy=false;last.grip=null;return{}}return hit0(h)};
  if(last.crit){trig=1}
  await G.ev(()=>trig||last.dead);
  // 其餘還在爬的，交給血自己流完
  if(last.dead){const v=last.pos;last=G.spawn('thug',v.x+1.4,v.z+.6,{g:'m',aware:true,w:'bat'});if(last.wm){last.b.haR.remove(last.wm);last.wm=null}}
  last.hit=()=>({});last.crit=0;const t9=G.time;F.mute=1;G.obj('');for(const e of alive())if(e!==last&&e.crit)e.crT=Math.min(e.crT,e.t+2.5);
  last.rd=null;last.up=null;last.hp=last.max=999;last.o.brave=1;last.root.position.copy(last.pos);last.fall.rotation.set(0,0,0);last.fall.position.set(0,0,0);let bt=0,back=1;last.o.script=(m,dt)=>{bt+=dt;const u=clamp(bt/.5),j=Math.sin(G.time*13)*.03;m.st='fear';const d=Math.hypot(p.pos.x-m.pos.x,p.pos.z-m.pos.z);m.face(p.pos.x,p.pos.z,dt,8);if(back&&d<2.3){const k=dt*.7/(d||1);m.push((m.pos.x-p.pos.x)*k,(m.pos.z-p.pos.z)*k)}m.anim(dt,{crouch:u,plant:true,grip:false,look:{x:p.pos.x,y:1.6,z:p.pos.z},pose:T0=>{T0.spine=[.05+j,0,0];T0.head=[-.18,j*2,0];T0.uaL=[-1.55+j,.25,.42*u];T0.faL=[-1.25,0,0];T0.uaR=[-1.5-j,-.25,-.42*u];T0.faR=[-1.3,0,0]}})};
  await G.ev(()=>Math.hypot(p.pos.x-last.pos.x,p.pos.z-last.pos.z)<3.6||G.time-t9>9);const lk=()=>last.headP(V()).setY(1.05);
  await G.say([['暴民','不要……不要打了……拜託……'],['暴民','我們只是要東西……是他先開槍的……我也不想……'],['暴民','我家裡也有小孩……拜託你……']],{cine:{look:lk(),fov:46,mood:'tension'}});
  await G.say([[Y,'戰場上那些共軍，也只是被叫去送死的人。'],[Y,'你們不是。'],[Y,'你們是自己決定要當垃圾的。']],{cine:{look:lk(),fov:38,mood:'tension'}});
  await rampage(G,S,F,last);
  // ---- 結束 ----
  F.mute=1;z.fo=null;z.mode='idle';await G.wait(.6);for(let i=0;i<3;i++){G.audio.play('pant',{v:.8-i*.12});G.audio.play('heart',{});await G.wait(1.25)}
  {const s=Math.sin(p.yaw),c=Math.cos(p.yaw),q=w.free(p.pos.x+c*1.5+s*1.6,p.pos.z-s*1.5+c*1.6,6);if(q>=0&&z.pos.distanceTo(p.pos)>5)z.pos.copy(w.pos(q));else z.goto(p.pos.x+c*1.4+s*1.2,p.pos.z-s*1.4+c*1.2,2.2)}z.lookT=p;await G.wait(1.4);G.audio.play('rustle',{});
  await G.say([[Q,'……'],[Q,'……先包紮一下吧。'],[Q,'你流很多血。']],{cine:{look:V(last.pos.x,.5,last.pos.z),fov:58,mood:'emotion'}});F.end();
  for(let i=0;i<2;i++){G.audio.play('pant',{v:.7});await G.wait(1.5)}G.fade(1,3.6);G.audio.play('pant',{v:.6});await G.wait(1.7);G.audio.play('pant',{v:.4});await G.wait(2.6)}]}
const opened=(w,S)=>{S.door.m.position.z=-34.6+1.1;if(S.door.b)S.door.b.on=false;w.rebuild()};
// 被發現：營地的人不斷湧出來，直到倒下為止
function horde(G,S){const p=G.player,w=G.world;let al=0,t=0,sp=0,rf=0;const act=()=>G.enemies.filter(e=>!e.dead&&!e.gone&&e.aware);
 w.tick.push(dt=>{if(G.world!==w||p.dead||S.over||G.cine)return;
  if(!S.hord){const a=act().some(e=>!e.crit&&e.st!='flee');al=a?al+dt:Math.max(0,al-dt*.5);if(al>2.6||p.pos.z<-78.7&&p.pos.x<27.2&&p.pos.x>-23.6){S.hord=1;G.ui.bark('暴民','有人！在那邊！全部過來！！');G.obj('被發現了',null,'人太多，擋不住');G.music('battle',1);if(G.ally)G.ally.noFight=false;for(const e of G.enemies)if(!e.dead&&!e.gone&&!e.aware)e.alert(true)}return}
  t+=dt;if((rf-=dt)<0){rf=1.5;for(const e of G.enemies)if(!e.dead&&!e.gone&&!e.crit){if(!e.aware)e.alert(true);e.lost=0}}
  if((sp-=dt)>0||act().length>=Math.min(G.q.low?9:13,7+t/9))return;sp=Math.max(.35,1.3-t*.02);
  const c=[[-14,-84],[-6,-84],[2,-83],[9,-85],[16,-88],[26,-73],[-20,-72]].filter(q=>Math.hypot(q[0]-p.pos.x,q[1]-p.pos.z)>11),q=pick(c),gn=t>12&&Math.random()<Math.min(.6,.2+t*.008);
  const k=w.free(q[0]+rand(-1.5,1.5),q[1]+rand(-1,1),5);if(k<0)return;const v=w.pos(k),e=t>25&&Math.random()<.12?G.spawn('brute',v.x,v.z,{g:'hd',w:'sledge',aware:true}):G.spawn(gn?'gunner':'thug',v.x,v.z,{g:'hd',aware:true,w:gn?pick(t>30?['mp5','t65']:['pistol','t65']):pick(['bat','pipe','machete','cleaver']),acc:Math.max(.35,1-t*.012)});e.o.brave=1})}
// 走路時嘴裡一直重複同一句
function mumble(G,z){const w=G.world,A=G.auto,L=['你們拿小孩洩憤……？','拿小孩……洩憤……？','你們……拿小孩洩憤？',0,'他還那麼小……','你們拿小孩洩憤？','拿小孩洩憤……？',1,'……洩憤？','你們拿小孩洩憤？！','你們拿小孩洩憤？！',2],Z=['佑任……你等一下……','等一下，拜託……','你聽我說一下……好不好……'];let i=0,t=.9;w.tick.push(dt=>{if(G.world!==w||G.auto!==A||(t-=dt)>0)return;const s=L[i++%L.length];t=typeof s=='number'?1.9:2.0;if(typeof s=='number'){G.ui.sub('李致晴',Z[s]);z.fc.talk(Z[s])}else{G.ui.sub('陳佑任',s);G.audio.play('grunt',{v:.34+.03*Math.min(10,i),f:92,l:.34})}})}
// 意識斷片：畫面一次次慢慢沉到全黑，再亮起時人已經走到前面
async function blackouts(G,z,x,q){const w=G.world,p=G.player,A=G.auto,on=()=>G.world===w&&G.auto===A&&!p.dead;await G.wait(2.0);
 while(on()&&Math.hypot(p.pos.x-x,p.pos.z-q)>7){await G.fade(1,1.5);await G.wait(.45);G.audio.play('heart',{});if(on()){const pa=w.path(p.pos,{x,z:q},60000);let d=0;if(pa)for(let i=1;i<pa.length;i++){d+=Math.hypot(pa[i].x-pa[i-1].x,pa[i].z-pa[i-1].z);if(d>4){const n=pa[Math.min(i+3,pa.length-1)];if(Math.hypot(pa[i].x-x,pa[i].z-q)<4)break;p.pos.x=pa[i].x;p.pos.z=pa[i].z;p.yaw=Math.atan2(-(n.x-p.pos.x),-(n.z-p.pos.z));z.pos.set(pa[Math.max(0,i-4)].x,0,pa[Math.max(0,i-4)].z);A.replan();break}}}await G.wait(.25);await G.fade(0,1.7);await G.wait(rand(1.1,1.9))}
 if(G.world===w){G.fadeT=0;G.ui.sub()}}
// 致晴一直在旁邊低聲喊
function low(G,S,L,z){S.low=1;let t=1.6,i=0;const w=G.world;w.tick.push(d=>{if(S.lowOff||G.world!==w||G.cine)return;if((t-=d)<0){t=rand(2.7,3.8);const p=G.player;if(z.mode!='go'&&z.pos.distanceTo(p.pos)>2.4){z.noFight=true;z.fo=[2.2,1.3];z.mode='follow'}const s=L[i++%L.length];G.ui.sub('李致晴',s);z.fc.talk(s);G.wait(2.1).then(()=>{if(document.getElementById('sub').textContent.includes(s))G.ui.sub()})}})}
// 最後一個人：鏡頭鎖住，不停地揮
async function rampage(G,S,F,m){const p=G.player,w=G.world;let hits=0,on=1;const f=V(m.pos.x-p.pos.x,0,m.pos.z-p.pos.z).normalize();
 // 第一下打倒，之後是地上的人
 const aim=dt=>{if(!on||G.world!==w)return;const c=m.rd?m.rd.p.neck:m.pos,dx=c.x-p.pos.x,dz=c.z-p.pos.z,d=Math.hypot(dx,dz);p.yaw+=angDiff(p.yaw,Math.atan2(-dx,-dz))*(1-Math.exp(-9*dt));p.pitch=damp(p.pitch,m.rd?-Math.atan2(1.25,Math.max(.7,d)):-.18,7,dt);if(d>1.35){const k=Math.min(d-1.35,dt*3.2)/d;const x=p.pos.x+dx*k,z=p.pos.z+dz*k,q=w.idx(x,z);if(q>=0&&!w.blk[q]){p.pos.x=x;p.pos.z=z}}G.input.mx=G.input.mz=0;G.input.dx=G.input.dy=0;G.input.down.delete('attack');G.input.pressed.clear();p.vel.x=p.vel.z=0};w.tick.push(aim);G.lockIn=1;
 const LN=['啊啊啊啊——！！','垃圾！！','垃圾！！垃圾！！','還來！！把他還來！！','啊……啊啊——！！'];let n=0;const N=11;
 while(n<N&&!p.dead&&G.world===w){p.st='idle';p.combo=n;p.startSwing(n%3==0);p.cand=[];const D=p.sw.dur;await G.wait(D*.42);
  const hv=n%3==0;if(n==0){m.o.script=null;delete m.hit;m.crit=1;m.hp=1;const pt=m.headP(V()).setY(1.1);const r=m.hit({dmg:9999,stag:3.6,dir:f,p:pt,kind:'blunt',heavy:true,melee:true});bloody(m,.5);G.fx.blood(pt,V(f.x,.4,f.z),30,1.4);G.audio.play('bone',{v:1.3});G.hitstop(.16);p.shake(.7);F.splash(.3)}else F.body(m,hv);
  if(n%2==0){const s=LN[Math.min(LN.length-1,n>>1)];F.roar(s)}else G.audio.play('grunt',{v:.8,f:96,l:.3});F.rT=99;hits++;n++;p.daze=Math.max(p.daze,.25+n*.05);await G.wait(D*.42+(n>7?.16*(n-7):.02))}
 await G.wait(.5);on=0;G.lockIn=0;p.st='idle'}
