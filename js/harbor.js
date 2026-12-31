// 第二章後段　旗津港區：沉船、林警員父子留守、暴民營地、失去理智
import * as T from 'three';
import {own} from './sr.js';
import {shock,startFury,autoWalk,breakLimb,bloody} from './fury.js';
import {team} from './bridge.js';
import {rand,clamp,damp,pick,angDiff} from './util.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),PI=Math.PI,LIN='林警員',YU='小宇';
const DOOR=[24,-34.6],H=n=>n.headP(V());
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
 // 屋內：林警員趴在兒子身上，用身體擋著
 const scene=(G,S)=>{for(const n of[S.cop,S.kid])if(n){n.dispose?.();G.npcs.splice(G.npcs.indexOf(n),1)}S.cop=S.kid=null;// 翻倒的桌子後面只露出一雙小鞋
  const w=G.world,M=w.mat('wood'),D=(x,y,z,W,H,Z,ry,rx=0)=>{const m=new T.Mesh(new T.BoxGeometry(W,H,Z),M);m.position.set(x,y,z);m.rotation.set(rx,ry,0,'YXZ');m.castShadow=m.receiveShadow=true;const a=new Float32Array(m.geometry.attributes.position.count*3).fill(.62);m.geometry.setAttribute('color',new T.BufferAttribute(a,3));w.add(m)};D(29.75,.40,-34.5,.06,.80,1.7,.10);for(const q of[-.72,.72])for(const y of[.10,.70])D(30.05,y,-34.5+q,.62,.06,.06,.10);
  const k=G.npc('kid',30.45,-35.55,3.29).lie(),c=G.npc('police',28.95,-34.75,2.75).lie();c.bl=.5;G.fx.decal('pool',V(28.9,.014,-34.7),V(0,1,0),1.5);G.fx.decal('blood',V(27.6,.012,-34.4),V(0,1,0),1.0);G.fx.decal('blood',V(26.4,.012,-34.8),V(0,1,0),.7);return{c,k}};
 const LOW=['等一下……','先不要過去……','佑任……你等一下……','等一下，拜託……','他們人很多……你等一下……','你聽我說一下……好不好……'];
 // 營地裡的人
 const camp=(G)=>{const E=[];const A=[[-3,-85,'bat','talk'],[-1.2,-86,'pipe','smoke'],[2.4,-87,'machete','talk'],[1.6,-90,'bat','talk'],[-9,-85.6,'cleaver','smoke'],[-10.8,-88.6,'bat','talk'],[-14.6,-88.6,'machete','loot'],[8.8,-89.4,'pipe','talk'],[11,-92.4,'bat','smoke'],[14.2,-87.2,'machete','loot'],[-6,-95,'pipe','talk'],[5,-96.6,'bat','talk']];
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
  await G.say([[Y,'後面有一間港務辦公室，門鎖還是好的。你們先進去，把門關起來等。'],[Y,'我跟她先去看看有沒有路繞過去。'],[LIN,'……好。敲三下，我就知道是你。'],[Y,'三下。'],[YU,'叔叔，你們要快點回來喔。'],[Y,'嗯。']],{cine:{look:V(c.pos.x,1.4,c.pos.z),fov:44}});
  // 帶他們到門口
  c.lookT=k.lookT=null;S.door.open(0,0,1.05,.7);G.obj('陪他們走到港務辦公室',[22,-34.6]);z.mode='follow';c.goto(29.6,-35.4,2.6);k.goto(29.8,-34.2,2.5);await G.reach(21.6,-34.6,3.6);await G.ev(()=>c.mode=='idle'&&k.mode=='idle');c.lookT=k.lookT=p;await G.say([[LIN,'去吧。這裡有我。'],[YU,'（揮手）']],{cine:{look:V(29.6,1.2,-34.8),fov:40}});
  {const m=S.door.m,x=m.position.clone();let u=0;G.audio.play('door',{p:x});w.tick.push(d=>{if(u<1){u=Math.min(1,u+d/.8);m.position.z=x.z-1.05*u*u*(3-2*u)}});if(S.door.b)S.door.b.on=true;w.rebuild()}
  c.goto(26.2,-35.8,2).then(()=>{c.sit=1;c.lookT=null;c.lookP=V(24,1,-34.6)});k.goto(29.0,-32.7,2).then(()=>{k.sit=1;k.lookT=c});await G.wait(1.1);
  G.spawn('thug',2,-62,{g:'b1',w:'bat',route:[[2,-62],[-7,-58]]});G.spawn('thug',13.4,-57,{w:'machete',g:'b2',yaw:-2}).o.act='smoke';G.frag('A-01',4.8,.14,-51.8).then(()=>G.say([[Q,'……現在他們還發新聞怪我們自己沒有接應？'],[Y,'他們保護了五十個家庭不失去父親。對美國人來說，這是零傷亡的完美撤退。']]));
  G.music('iron');G.obj('靠近營地，找路繞過去',[1.5,-75]);await G.reach(1.5,-74.4,3.4);z.mode='idle';z.goto(p.pos.x+1.1,p.pos.z+.9,2);
  await G.say([[Q,'（小聲）左邊是海，正面都是人……從中間過不去。'],[Y,'右邊。鐵皮跟圍牆中間，好像有一條縫。']],{cine:{look:V(0,1.4,-90),fov:34}});
  // 有幾個人離開營地，往來時的方向走
  const go=[['pistol',0],['bat',1.3],['pipe',2.4],['machete',3.4]].map(([k0,d],i)=>{const e=G.spawn(i?'thug':'gunner',-3.4-d*.5,-81-d,{w:k0,g:'go',yaw:0});const pts=[[-8,-72],[-9.5,-58],[-8,-46],[6,-39.5],[19,-37.4]];let n=0;e.o.script=(m,dt)=>{const q=pts[n];let mx=0,mz=0,sp=0;if(q){const dx=q[0]-m.pos.x,dz=q[1]-m.pos.z,l=Math.hypot(dx,dz);if(l<.8)n++;else{mx=dx/l;mz=dz/l;sp=1.55;m.face(q[0],q[1],dt,6)}}else if(!m.gone){m.gone=true;m.root.visible=false}if(m.pos.distanceTo(p.pos)<5&&!G.cine){m.o.script=null;m.alert();return}m.step(mx,mz,dt,sp);m.anim(dt,{grip:false})};return e});
  await G.wait(.8);await G.say([['暴民','阿德，走啦，去那邊的空房子再翻一次。'],[Q,'（小聲）……他們往我們剛剛來的方向走。'],[Y,'（小聲）門鎖著，他們不會出聲。快點，繞過去再回來接他們。']],{cine:{look:V(-4.8,1.3,-78.5),fov:34}});
  z.mode='follow';G.obj('從東側的小通道繞過營地',[32,-77]);G.ui.hint('貼著東邊的圍牆走，蹲低就不會被營地的人看到');await G.reach(32.0,-77.6,2.4);
  G.say([[Q,'（小聲）好窄……'],[Y,'（小聲）側著身體。不要碰到鐵皮。']]);G.obj('穿過小通道',[29,-86.8]);await G.ev(()=>p.pos.z<-82.4&&p.pos.x<30.4);await G.say([['暴民','欸，你們有沒有聽到，今天晚上有人會來收貨？'],['暴民','管他，先喝啦。']],{});await G.reach(29,-86.6,1.5);z.mode='idle';z.goto(p.pos.x,p.pos.z+1.1,2);
  await G.say([[Q,'（小聲）前面就是橋了。我們先記住路，然後回去接——']]);
  // 槍聲從後面傳來
  S.quiet=1;const g=V(29,1.4,-35);G.music('none',1);for(const e of go)if(!e.dead){e.gone=true;e.root.visible=false}for(const d of[0,.55,.35]){await G.wait(d);G.audio.play('gun',{g:'pistol',p:g})}await G.wait(1.1);G.audio.play('gun',{g:'pistol',p:g});p.punch(1,0,0);await G.wait(.9);
  await G.say([[Q,'……那個方向……'],[Q,'是小宇他們那邊！']],{cine:{look:V(24,1.6,-36),fov:44}});z.mode='follow';scene(G,S);{S.door.m.position.z=-34.6+.42;if(S.door.b)S.door.b.on=true}S.ready=1;
  for(const e of[...G.enemies])if(!e.dead&&!e.aware&&e.group!='m'){e.gone=true;e.root.visible=false}
  // 動手的人正往營地跑回去
  G.obj('回到港務辦公室！',[23,-34.6]);G.ev(()=>p.pos.z>-73).then(()=>{const pts=[[8,-41],[-8,-50],[-9.5,-64],[-4,-80]];[0,1,2].forEach(i=>{const e=G.spawn('thug',20-i*1.4,-38-i*.6,{w:['bat','pipe','machete'][i],g:'go',yaw:PI});let n=0;e.o.script=(m,dt)=>{const q=pts[n];if(!q){m.gone=true;m.root.visible=false;return}const dx=q[0]-m.pos.x,dz=q[1]-m.pos.z,l=Math.hypot(dx,dz);if(l<.9)n++;m.face(q[0],q[1],dt,8);m.step(dx/l,dz/l,dt,4.6);m.anim(dt,{grip:false})}});G.ui.bark('暴民','幹，是警察！他有槍！快走啦！')});G.ev(()=>p.pos.z>-46).then(()=>G.say([[Q,'門……門是開著的……']]));const e9=()=>{for(const e of G.enemies)if(e.group=='go'&&!e.dead){e.gone=true;e.root.visible=false}};await G.reach(22.6,-34.6,2.2);e9()},
 // ---- 2：門後 ----
 async(G,S)=>{const p=G.player,w=G.world;LEV(G,20.4,-33.6);const z=G.ally;S.quiet=1;if(!S.ready){scene(G,S);S.door.m.position.z=-34.6+.42}z.mode='idle';z.goto(20.6,-33.4,2.4).then(()=>z.lookP=V(28,1,-35));G.obj('推開門',[24,-34.6,1.1]);G.audio.setMood('tension',{chapter:1});G.music('none',1);
  await G.use(24,1.1,-34.6,'推開門',{hold:.7,r:2.4});G.obj('');G.audio.play('door',{p:V(24,1,-34.6)});S.door.b.on=false;w.rebuild();{const m=S.door.m,a=m.position.z;let u=0;w.tick.push(d=>{if(u<1){u=Math.min(1,u+d/1.5);m.position.z=a+(1.1-.42)*u}})}
  p.sprint=false;p.light=false;const L=V(29.2,.45,-34.7);p.pitch=-.1;await G.wait(.5);
  G.wait(1.7).then(()=>G.ui.sub(Q,'小宇……？'));G.wait(3.6).then(()=>G.ui.sub(''));
  const quiet=await shock(G,L,()=>{});
  // 強光退去：剩下的只有紅色
  const F=startFury(G,{spl:.2});S.fury=F;p.equip(p.inv.melee[0]);p.daze=1;await G.wait(.7);quiet();F.mute=1;G.audio.play('heart',{});
  z.lookP=null;z.lookT=p;low(G,S,LOW,z);G.obj('');for(const e of G.enemies)if(!e.dead&&e.group!='m'){e.gone=true;e.root.visible=false}p.hp=Math.max(p.hp,70);const go=autoWalk(G,1.6,-73,{r:1.6});G.wait(1.2).then(()=>G.audio.play('pant',{v:.7}));await go},
 // ---- 3：營地 ----
 async(G,S)=>{const p=G.player,w=G.world,D=G.save.diff;LEV(G,p.pos.x+1,p.pos.z+3);const z=G.ally;z.noFight=true;z.fo=[5,1.6];z.mode='follow';S.quiet=1;const F=G.fury||startFury(G,{spl:.25});p.equip(p.inv.melee[0]);if(!S.low)low(G,S,LOW,z);const E=camp(G);
  F.mute=1;G.obj('');autoWalk(G,.6,-82,{r:.6,v0:.95,v1:1});await G.ev(()=>p.pos.z<-79.8||!G.auto);F.mute=0;G.audio.setMood('combat',{chapter:1});G.audio.bgm?.hit('fury');G.ui.bark('暴民','喂！你誰啊——');for(const e of E)if(!e.dead)e.alert(true);await G.wait(.5);F.roar('剛剛是誰去港務辦公室！！是誰！！');S.lowOff=1;G.auto?.stop();G.obj('殺光他們');G.ui.hint('{attack} 攻擊。倒在地上的人也打得到',6);
  const alive=()=>G.enemies.filter(e=>!e.dead&&!e.gone),stand=()=>alive().filter(e=>!e.crit).length;let wv=0;
  const add=n=>{for(let i=0;i<n;i++){const s=i&1?1:-1,e=G.spawn('thug',s*rand(18,21),rand(-97,-82),{g:'m',aware:true,w:pick(['bat','pipe','machete','cleaver'])});E.push(e)}};
  await G.ev(()=>stand()<=6);add(5+D);G.ui.bark('暴民','這個當兵的瘋了！全部過來！');await G.ev(()=>stand()<=4);add(4+D);const br=G.spawn('brute',0,-98,{w:'axe',g:'m',aware:true});E.push(br);
  // 他們開始怕
  G.ev(()=>stand()<=5).then(async()=>{for(const s of['等、等一下！不是我們！','他打都打不倒……','不是我開的槍！是阿德他們！']){if(p.dead)return;G.ui.bark('暴民',s);await G.wait(4.5)}});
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
