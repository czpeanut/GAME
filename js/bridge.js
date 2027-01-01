// 第二章　雙園大橋：下車步行過橋，遇到帶著兒子的林警員，潛入檢查哨放火，一起過高屏溪
import * as T from 'three';
import {own} from './sr.js';
import {river} from './river.js';
import {juma} from './ch1.js';
import {rand,clamp,damp,pick} from './util.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),PI=Math.PI,H=n=>n.headP(V());
// 國產房車改的巡邏車：白底、藍條、警示燈
export function policeCar(w,P,x,z,ry,o={}){P.car(x,z,ry,'#dfe2e0',{type:'sedan'});const S=Math.sin(ry),K=Math.cos(ry),at=(a,b)=>[x+a*K+b*S,z-a*S+b*K],B=(a,y,b,W,H,D,m,c)=>{const q=at(a,b);w.box(q[0],y,q[1],W,H,D,m,{ry,solid:false,c})};
 B(0,1.44,.15,1.16,.05,.30,'tank',[.12,.12,.13]);B(-.33,1.49,.15,.46,.11,.24,'paint',[.62,.05,.04]);B(.33,1.49,.15,.46,.11,.24,'paint',[.05,.12,.55]);B(0,1.49,.15,.18,.11,.24,'paint',[.8,.8,.78]);
 for(const e of[-1,1]){const q=at(e*.895,.1);w.text(q[0],.70,q[1],3.0,.24,ry+e*PI/2,'警 察　POLICE',{bg:'#17408f',fg:'#f2f4f2'})}
 if(o.lamp){const q=at(-.33,.15),l=w.lamp(q[0],1.75,q[1],0xff3020,10,9,{br:0,bulb:0});const r=at(.33,.15),m=w.lamp(r[0],1.75,r[1],0x3060ff,12,9,{br:0,bulb:0});w.tick.push((d,t)=>{const k=(t*1.3)%1;l.on=k<.28;m.on=k>.5&&k<.78});}}
export function makeBridge({water,NIGHT,kit,gun,props,Y,Q}){
 const LIN='林警員',YU='小宇';
 return{name:'第二章　雙園大橋',side:1,at:0,next:9,bounds:[-14,-268,14,20],
 env:{...NIGHT,lit:0,wet:.18,junk:{},fog:['#141a1f',.0085],moon:['#b9cce0',2.1,[.5,.75,.3]],weather:{k:'ash',o:.3,c:0x8d857a},snd:{wind:.9,sea:.0,night:.3,space:2},
  far:{seed:37,vis:420,lit:.02,ruin:.16,sea:(dx,dz,X,Z)=>Z<40&&Z>-262,town:{R:760,R2:330,step:22,den:.42,apt:.06,shed:.22,tree:.32,palm:.35,ad:40,fl:r=>2+(r()*4|0)},make(o){const{B}=o;for(let i=0;i<7;i++)B.stack(-60+i*34,-560-i%3*40,92+i%2*16,{smoke:.5});for(let i=0;i<4;i++)B.line([o.cx+150,o.cz+300-i*220],[o.cx+190,o.cz+90-i*220],4,46);o.smoke(-90,-520,40,150,.8);o.smoke(70,-640,46,170,.8);B.hill(.1,1.6,1000,110,[.10,.13,.14],3);B.flare(110,-600,80)}}},
 kit:kit(['bat'],[gun('t65',{cur:14},3)],{ammo:{'556':24},heal:3,lamp:true,cur:'t65'}),
 cp:[[2.5,4,0],[-2,-99,0],[1.5,-196,0]],
 build(w,G){const P=props(w),S={},LO=!!G.q.low;
  w.plat(-9.4,-268,9.4,20,0,'asphalt');w.plat(9.4,-214,11.6,-116,0,'metal');
  const C=[.70,.69,.65],Bx=(x,y,z,W,H,D,m,c,o={})=>w.box(x,y,z,W,H,D,m,{solid:false,c,...o});
  Bx(0,-1.7,-124,18.6,1.5,288,'concrete',[.52,.52,.50]);
  // 護欄：混凝土矮牆＋上方鋼管；右側兩個檢修口
  const gaps=[[-121,-118.6],[-208.4,-206]];
  for(const e of[-1,1]){let z0=20;const seg=(a,b)=>{const L=a-b,m=(a+b)/2;w.box(e*9.2,0,m,.34,1.12,L,'concrete',{c:C,see:false});for(const y of[1.24,1.40])Bx(e*9.2,y,m,.07,.07,L,'metal',[.62,.66,.66]);for(let z=a-1;z>b;z-=3)Bx(e*9.2,1.12,z,.09,.32,.09,'metal',[.56,.6,.6]);w.col(e*9.2,.9,m,.3,.42,L,{see:true})};if(e<0)seg(20,-268);else{seg(20,gaps[0][1]);seg(gaps[0][0],gaps[1][1]);seg(gaps[1][0],-268)}}
  // 檢修走道
  Bx(11.6,.5,-165,.05,.05,98,'metal',[.6,.55,.42]);Bx(11.6,1.05,-165,.06,.06,98,'metal',[.6,.55,.42]);for(let z=-116.4;z>-214;z-=2.4)Bx(11.6,0,z,.05,1.05,.05,'metal',[.55,.5,.4]);w.col(11.7,0,-165,.2,1.5,98,{see:true});for(const z of[-116,-214])w.box(10.5,0,z,2.2,1.05,.08,'metal',{c:[.6,.55,.42],see:true});w.text(9.0,1.35,-117.6,.9,.5,-PI/2,'檢修走道 閒人勿入',{bg:'#d8b93a',fg:'#1b1b18'});
  for(let z=-124;z>-206;z-=13){Bx(10.5,-.35,z,2.3,.35,.3,'metal',[.36,.36,.34])}
  // 標線、伸縮縫、路燈、橋墩
  for(const d of[-.2,.08])Bx(d+.06,.012,-124,.12,.006,288,'paint',[.70,.47,.08]);for(const e of[-1,1]){Bx(e*6.1,.012,-124,.1,.006,288,'paint',[.74,.73,.68]);for(let z=16;z>-266;z-=9)Bx(e*3.1,.012,z,.1,.006,3.8,'paint',[.74,.73,.68]);for(let z=0,i=0;z>-262;z-=32,i++){w.cyl(e*8.9,0,z-(e>0?16:0),.09,8.4,'tank',{c:[.6,.62,.62]});w.bar([e*8.9,8.3,z-(e>0?16:0)],[e*7.0,8.7,z-(e>0?16:0)],.05,'tank',{c:[.6,.62,.62]});Bx(e*6.8,8.6,z-(e>0?16:0),.7,.12,.28,'tank',[.5,.52,.52])}}
  for(let z=-8;z>-262;z-=36){Bx(0,.008,z,18.4,.012,.22,'metal',[.24,.24,.24]);for(const e of[-1,1])w.cyl(e*5,-9,z,1.1,7.4,'concrete',{solid:false,c:[.44,.44,.42]});Bx(0,-3,z,15,1.3,2.4,'concrete',[.46,.46,.44])}
  for(const[z,I]of[[-38,15],[-74,11]])w.lamp(7,8.4,z,0xffc890,30*I/12,20,{f:1,br:0});
  river(w,{z0:-264,z1:62,y:-7.4,sd:1.7,piers:{x:[5,-5],z0:-8,dz:36,n:8,r:1.1}});Bx(0,-7.6,-296,300,7.45,60,'dirt',[.42,.44,.36]);
  w.text(-9.0,1.7,14,.9,2.6,PI/2,'雙園大橋',{bg:'#cfcabb',fg:'#2a2a26'});
  // 橋頭的雜物牆（從另一側看）
  heap(w,P,15.5,1);
  // 棄車
  own(w,9101,r=>{const cs=['#7d8287','#d8d8d4','#2b333d','#7a3a2e','#3c4a58','#b9b6a8','#23272c','#59636b'];const car=(x,z,a,t,b)=>P.car(x,z,a,cs[r()*8|0],{type:t||['sedan','van','pickup','sedan'][r()*4|0],burn:b});
   for(const[x,z,a,t,b]of[[-6.8,8,.05],[-3.6,6.4,-.08,'van'],[5.6,1,.12],[-6.6,-4,.02,'pickup'],[-2.9,-7,.4],[6.9,-13,-.04],[-6.5,-21,.1,0,1],[2.0,-20,-.5,'van'],[-3.2,-31,.05],[-6.9,-47,.06,'van'],[-2.4,-55,.9],[4.4,-62,.12,'pickup'],[-6.4,-70,-.05,0,1],[6.7,-80,.04],[-1.6,-82,-.3],[-6.6,-91,.1],[3.6,-93.6,1.35,'van'],[6.6,-108,.1],[-5.8,-116,.2,0,1],[1.6,-127,-.25],[-6.6,-138,.05,'van'],[5.7,-141,.1],[-2.8,-149,1.2],[6.4,-228,.05],[-6.6,-236,.08,'pickup'],[-2.2,-246,-.2]])car(x,z,a,t,b);
   for(const[x,z,k]of[[1.2,-2,'boxes'],[-.6,-26,'bags'],[-4.6,-60,'crates'],[1,-72,'bags'],[-.9,-104,'boxes'],[3.4,-117,'tyres'],[-4.2,-128,'bags']])P.junk(k,x,z,r()*6,r()*99|0);
   for(let i=0;i<(LO?14:40);i++){const z=10-r()*250;w.prop(r()<.6?'carton':'trashcan',(r()-.5)*15,0,z,r()*6,.7+r()*.5)}});
  // 警車：斜停在橋邊
  policeCar(w,P,6.3,-42.5,.38,{lamp:1});P.junk('boxes',8.2,-45.4,.4,5);Bx(5.0,.0,-45.6,1.5,.10,.7,'fabric',[.32,.36,.30]);
  // ---- 檢查哨 ----
  juma(w,-5.4,-157,6,.05);juma(w,3.6,-156.4,6.4,-.06);for(const x of[-8.4,.4,8.3])P.jersey(x,-157.6,0);P.sandbags(-4.2,-161,-.8,-161);P.sandbags(2.6,-161.4,6,-161.4);
  w.text(0,2.55,-158.6,7.2,1.0,0,'過橋費：藥品　汽油　首飾',{bg:'#c9c2ae',fg:'#8e1f1a'});for(const x of[-3.8,3.8])w.box(x,0,-158.7,.12,3.6,.12,'wood',{c:[.6,.5,.4]});
  const tent=(x,z,W,D,c)=>{for(const a of[-1,1])for(const b of[-1,1])w.box(x+a*W/2,0,z+b*D/2,.07,2.3,.07,'metal',{c:[.5,.5,.5]});w.box(x,2.3,z,W+.5,.07,D+.5,'fabric',{c,solid:false})};
  tent(-5.6,-171,5.4,5,[.12,.24,.42]);tent(4.6,-176,5,5.4,[.36,.13,.10]);tent(-5.4,-187,5.4,6,[.22,.28,.18]);
  P.table(-5.6,-171,1.6,.8,.74);P.crate(-7.6,-173,.8);P.junk('chairs',-3.4,-172.6,.4,2);P.junk('crates',5.6,-177.4,1,4);P.junk('chairs',3.2,-175,2.1,6);Bx(-6.6,0,-187.6,1.9,.16,.8,'fabric',[.30,.30,.34]);Bx(-4.4,0,-188,1.9,.16,.8,'fabric',[.42,.24,.18]);P.junk('fridge',8.0,-172,-PI/2,3);
  w.fire(-1.2,.72,-168.6,1);P.barrel(-1.2,-168.6,'#332');w.fire(1.6,.72,-182,1);P.barrel(1.6,-182,'#332');w.lamp(-5.6,2.15,-171,0xffd9a0,14,10,{});w.lamp(4.6,2.15,-176,0xffcf94,12,10,{f:1});
  // 取暖用的油桶與輪胎堆：放火點
  for(const[x,z,c]of[[7.6,-194.6,'#7d2a22'],[8.2,-195.6,'#3d5a6b'],[7.0,-195.8,'#7a5a22'],[7.9,-196.8,'#7d2a22']])P.barrel(x,z,c);P.junk('tyres',6.2,-194.2,0,1);P.junk('gas',6.0,-196.6,.3,2);Bx(7.2,.006,-195.6,3.6,.004,4,'metal',[.05,.045,.04]);S.fuel=[7.4,-195.4];
  // 國軍殘部的卡車
  {const x=-5.6,z=-212,ry=.12;P.car(x,z,ry,'#4d5640',{type:'pickup'});tent(-5.4,-221,5,6,[.28,.32,.20]);for(const[a,b,s]of[[-6.6,-219.4,.7],[-5.7,-219.2,.7],[-6.2,-220.6,.8],[-4.2,-222.4,.7],[-4.9,-222.8,.6]]){P.crate(a,b,s)}w.text(-6.2,.52,-220.17,.62,.34,0,'TNT',{bg:'#59603f',fg:'#e8d9a0'});P.table(-3.4,-219.4,1.3,.7,.74);w.lamp(-5.4,2.1,-221,0xdfe8ff,13,10,{})}
  for(const[e,a,b]of[[-1,20,-268],[1,20,-115.9],[1,-214.1,-268]])w.col(e*9.9,0,(a+b)/2,.6,3,a-b,{see:true});w.col(12.2,0,-165,.6,3,100,{see:true});w.col(0,0,19.6,20,3,.5,{see:true});
  S.P=P;return S},
 restore:[],
 stages:[
 async(G,S)=>{const p=G.player,w=G.world,L=ally(G,.8,6);
  await G.card('第二章','雙園大橋','穿著同一種制服的人');
  G.say([[Q,'整座橋都是車……他們是走路過去的？'],[Y,'走得過去的，就不會把車丟在這裡。'],[Q,'……你不要講這種話。']]);
  const c=S.cop=G.npc('police',7.7,-45.6,0,'pistol'),k=S.kid=G.npc('kid',8.0,-46.9,.2);c.gunMode='aim';c.lookT=p;k.sit=true;k.noFight=true;c.noFight=true;k.pose=T0=>{T0.uaL=[-.9,-.3,.2];T0.faL=[-1.6,0,0];T0.uaR=[-.9,.3,-.2];T0.faR=[-1.6,0,0]};
  G.obj('步行過橋',[0,-38]);await G.ev(()=>p.pos.z<-29.5&&!document.getElementById('sub').textContent||p.pos.z<-35);G.ui.sub();
  const z=G.ally;z.mode='idle';z.goto(Math.max(-1,p.pos.x-1.5),p.pos.z+1.6,3);const C={look:V(7.6,1.45,-45.6),fov:40};G.audio.play('click',{p:c.pos,v:1});
  await G.say([['警察','站住！不要再過來！'],['警察','手上的東西放下。慢慢放。'],[Y,'你先把槍放低。我是國軍，八軍團的。'],['警察','攻進我們分局的那些人，也穿你這種衣服。']],{cine:C});
  await G.say([[Q,'等一下、等一下！我們只是要過橋！我不是軍人，我是來支援城鎮防衛的！'],[YU,'爸爸……他們看起來跟我們一樣累。'],['警察','……你們要過橋去哪裡？'],[Y,'高雄，再往北。我老婆跟女兒在那邊。'],[Q,'我朋友也是往那個方向被帶走的。']],{cine:{look:V(7.9,1.15,-46.4),fov:36}});
  c.gunMode='carry';k.sit=false;k.pose=null;k.lookT=p;
  await G.say([['警察','……槍口朝下。我也朝下。'],['警察','我姓林，東港分局的。這我兒子，小宇。我們也要過橋。']],{cine:C});
  c.goto(3.6,-39.6,1.7);k.goto(2.5,-40.3,1.9);await G.wait(1.6);G.obj('和林警員說話',[3.6,-39.6]);await G.ev(()=>Math.hypot(p.pos.x-3.6,p.pos.z+39.6)<4.2);c.lookT=p;k.lookT=p;z.goto(p.pos.x-1.4,p.pos.z+.6,2.2);
  const A={look:V(3.6,1.5,-39.6),fov:46,mood:'tension'};
  await G.say([[Y,'我搭軍車去海邊之前，部隊在市區休整過一天。那時候便利商店還開著，路口還有人在指揮交通。'],[Y,'才幾天。到底發生什麼事，會變成這樣？'],[LIN,'本來都還控制得住。領配給有人排隊，晚上有人巡邏，我們局裡沒有一個人請假。'],[LIN,'然後海岸那邊連續好幾聲大爆炸，整條街的玻璃都在震。沒多久，共軍就大批進來了。']],{cine:A});
  await G.say([[LIN,'我們跟駐軍在市區跟他們打。死傷一大半，之後就沒有人在指揮了。'],[LIN,'他們也沒有停下來管。廣播車繞一圈，宣布佔領，沿海留幾個據點，人就往北走了。'],[LIN,'剩下的警察連站崗都排不滿。東西一缺，那些沒去當兵的年輕人就開始聚在一起。搶店、攔車、綁人。']],{cine:A});
  z.lookT=c;await G.say([[Q,'……難怪。我們南下支援，一進市區就突然被攔下來砸車。'],[Q,'整台遊覽車的戰貓，全部被拉下去……'],[LIN,'那是你們運氣好，沒有遇到共軍的部隊。遇到的話，那台車上不會有人活著。'],[Q,'……運氣好。']],{cine:{look:H(z),fov:48,mood:'tension'}});
  await G.say([[LIN,'後來我們沒有力氣管外面了，只能把老人、女人、小孩收進分局。一開始他們沒有槍，嚇一嚇就散了。'],[LIN,'是駐軍的殘兵。沒人帶、沒東西吃，就跟他們混在一起。有了槍，一個晚上我們就倒了八個。'],[LIN,'分局破的時候，我把小宇塞進警車，撞開後門出來的。'],[LIN,'裡面的人……我一個都沒有帶走。']],{cine:{look:V(3.6,1.5,-39.6),fov:38,mood:'emotion'}});
  await G.say([[Y,'你帶了一個出來。'],[YU,'爸爸的車沒油了。我們用走的走了好久。'],[LIN,'……一起過橋吧。前面有他們的檢查哨，我一個人帶著他，過不去。']],{cine:{look:V(4.4,1.1,-40.4),fov:42,mood:'emotion'}});
  team(G,S);G.stage0=1;G.obj('和林警員父子一起往前走',[-2,-98]);
  G.ev(()=>p.pos.z<-58).then(()=>G.say([[YU,'姊姊，妳是啦啦隊嗎？'],[Q,'……以前是。跳得還不錯喔。'],[YU,'我爸爸以前也會去看棒球。'],[LIN,'小宇，小聲一點。']]));
  G.ev(()=>p.pos.z<-80).then(()=>G.say([[Y,'你的子彈還有多少？'],[LIN,'十一發。你呢？'],[Y,'不夠。'],[LIN,'那就跟我一樣。']]));
  G.item('heal',4.6,-33.4);await G.reach(-1.5,-98,4.6)},
 async(G,S)=>{const p=G.player,w=G.world;G.music('iron');if(!S.cop)meet(G,S,-2.4,-101,1);const c=S.cop,k=S.kid,z=G.ally;
  for(const n of[c,k,z])n.mode='idle';c.goto(1.2,-104.4,2.4);k.goto(4.4,-96.4,2.2);z.goto(3.2,-97.4,2.4);
  const D=[G.spawn('deserter',-2.4,-163.4,{w:'t65',g:'cp',yaw:0,r:14}),G.spawn('deserter',5.2,-166,{w:'t65',g:'cp',route:[[5.2,-166],[-6,-165],[0,-172]],r:14}),G.spawn('deserter',-3.4,-179.6,{w:'t65',g:'cp',yaw:1.2,r:14})];D[0].o.act=null;D[2].o.act='smoke';
  const M=[[-6.4,-169.4,'bat','talk'],[-4.6,-172.8,'machete','talk'],[-1.8,-170.4,'pipe',null],[4.0,-177.6,'bat','loot'],[5.6,-174.4,'machete','talk'],[.6,-183.4,'pipe','talk'],[2.8,-182.6,'bat','smoke'],[-5.2,-185.4,'machete','loot']].map(([x,q,k2,a])=>{const e=G.spawn('thug',x,q,{w:k2,g:'cp',yaw:rand(6)});e.o.act=a;e.o.brave=1;return e});
  S.D=D;S.M=M;let lit=0,blown=0;G.ev(()=>[...D,...M].some(e=>e.aware&&!e.dead)).then(()=>{if(lit)return;blown=1;G.ui.flash('被發現了');G.ui.bark(LIN,'被看到了！我掩護你！');c.noFight=false;c.mode='combat';c.goto(0,-150,4).then(()=>{c.mode='combat'})});
  await G.wait(.6);await G.say([[LIN,'蹲下。前面就是他們的檢查哨。'],[LIN,'三個拿步槍的是逃兵。其他拿棍棒的，八、九個。'],[Y,'正面硬闖過不去。']],{cine:{look:V(0,1.6,-160),fov:30}});
  await G.say([[LIN,'看右邊護欄外面，那條檢修走道，一直通到他們背後。後面有一堆取暖用的油桶。'],[LIN,'你摸過去點火。火一起來他們都會回頭，我先打有槍的。'],[Y,'你一個人打三個？'],[LIN,'我在分局射擊考第一名。……以前覺得那個沒什麼用。'],[LIN,'小宇，跟姊姊躲好，耳朵摀起來。'],[YU,'嗯。']],{cine:{look:V(10.4,.8,-124),fov:46}});
  k.sit=true;k.pose=T0=>{T0.uaL=[-2.1,-.3,.55];T0.faL=[-2.0,0,0];T0.uaR=[-2.1,.3,-.55];T0.faR=[-2.0,0,0];T0.head=[.25,0,0]};z.sit=true;z.lookT=k;
  if(!blown){G.obj('從右側檢修走道繞到檢查哨後方',[10.5,-120],'護欄擋得住視線：蹲低，不要開手電筒');G.ui.hint('{crouch} 蹲低，沿護欄外側走。別開手電筒');await G.ev(()=>blown||Math.hypot(p.pos.x-10.5,p.pos.z+121)<3.4)}
  if(!blown){c.goto(1.2,-146,2.2);G.obj('在油桶堆放火',[...S.fuel,.6]);let fired=0;G.opt(S.fuel[0],.8,S.fuel[1],'點燃油桶',()=>fired=1,{hold:1.6,r:2.3,snd:'click'});await G.ev(()=>blown||fired);
   if(fired){lit=1;const f=V(S.fuel[0],0,S.fuel[1]);G.audio.play('crank',{v:.4});G.burn(f,1.2,60);G.obj('快離開油桶！',[10.5,-207]);await G.wait(2.1);for(const e of[...D,...M])if(!e.dead&&!e.gone){e.lookP=f.clone();e.set&&e.set('alert')}G.ui.bark('暴民','失火了！油桶那邊！');await G.wait(1.5);G.fx.boom(f.clone().setY(.8),2.6);G.burn(f,3.2,70);{const d=Math.hypot(p.pos.x-f.x,p.pos.z-f.z);if(d<5)p.damage(26,f,{gun:1});p.shake(.8*clamp(1-d/40));G.audio.deaf(clamp(.7-d/26))}for(const e of M.slice(5))if(!e.dead&&Math.hypot(e.pos.x-f.x,e.pos.z-f.z)<7)e.hit({dmg:30,stag:4,dir:V(-1,0,0),p:e.chest(V()),kind:'boom'});
    G.obj('趁亂解決持槍的逃兵',null,'','林警員會從正面開槍');await G.wait(.7);G.ui.bark(LIN,'警察！放下武器！');
    // 林警員一槍一個，先打有槍的
    (async()=>{for(const e of D){await G.wait(rand(.9,1.35));if(p.dead||e.dead||e.gone)continue;c.goto(clamp(e.pos.x*.5,-3,3),Math.max(-153,e.pos.z+14),3.6);await G.wait(.75);if(e.dead||e.gone)continue;c.mode='idle';c.gunMode='aim';c.lookT=e;await G.wait(.4);const m=c.chest(V()).add(V(0,.25,0)),t=e.headP(V());G.audio.play('gun',{g:'pistol',p:c.pos});G.fx.muzzle(m,t.clone().sub(m).normalize(),.7);G.fx.tracer(m,t);G.fx.blood(t,t.clone().sub(m).normalize(),14,1.1);e.hit({dmg:999,stag:2.4,dir:t.clone().sub(m).setY(0).normalize(),p:t,kind:'bullet',head:true,by:'ally'})}})()}}
  if(blown)G.obj('解決持槍的逃兵',null,'','林警員在正面掩護');
  await G.ev(()=>D.every(e=>e.dead||e.gone||e.crit));
  // 沒槍的人投降
  c.mode='idle';c.noFight=true;c.gunMode='aim';const live=M.filter(e=>!e.dead&&!e.gone&&!e.crit);G.audio.play('gun',{g:'pistol',p:c.pos});c.goto(-.4,-160.5,4).then(()=>{c.gunMode='aim';c.lookT=live[0]||p});G.ui.bark(LIN,'全部趴下！手放在頭上！');
  live.forEach((e,i)=>{e.tok=false;if(e.wm){e.b.haR.remove(e.wm);G.drop(e);e.wm=null}e.aware=false;e.rd=null;e.up=null;const h0=e.hp;let t=-rand(.1,.7),warned=0;const gx=e.pos.x,gz=e.pos.z;e.root.position.copy(e.pos);e.o.script=(m,dt)=>{t+=dt;const u=clamp(t/.7);m.vel.set(0,0,0);m.face(c.pos.x,c.pos.z,dt,4);m.anim(dt,{crouch:u,plant:true,grip:false,pose:T0=>{const j=Math.sin(G.time*2+i)*.04;T0.spine=[.18*u,0,0];T0.neck=[.2*u,0,0];T0.head=[.28*u,j,0];T0.uaL=[-2.3*u,-.35,.6*u];T0.faL=[-2.1*u,0,0];T0.uaR=[-2.3*u,.35,-.6*u];T0.faR=[-2.1*u,0,0]}});if(m.hp<h0&&!warned&&!G.fury){warned=1;G.ui.bark(LIN,'夠了！他們已經投降了！')}}});
  await G.wait(2.2);k.pose=null;k.sit=false;z.sit=false;z.lookT=null;k.goto(-.2,-155.2,3.4);z.goto(1.2,-154.6,3.6);G.obj('回到林警員身邊',[0,-163]);await G.ev(()=>Math.hypot(p.pos.x,p.pos.z+162)<6.5);
  const n=live.filter(e=>!e.dead).length;await G.say([[LIN,'用束帶綁在護欄上。……就剩這幾條了。'],...(n?[[Y,'你不殺他們？'],[LIN,'我還穿著這身衣服。'],[Y,'他們剛剛會殺了你兒子。'],[LIN,'我知道。'],[LIN,'所以才更不能在他面前做這種事。']]:[[LIN,'……一個都沒留下來。'],[Y,'他們手上都有刀。'],[LIN,'我知道。小宇，不要看。']])],{cine:{look:H(c),fov:42,mood:'tension'}});
  team(G,S);await G.reach(0,-196,5,'通過檢查哨',{opt:'後面有一台國軍的車'})},
 async(G,S)=>{const p=G.player;if(!S.cop)meet(G,S,.2,-199,2);const c=S.cop,k=S.kid;let a=0,b=0;const v=G.item('armor3',-3.4,-219.4,{y:.78}),t=G.item('tnt',-5.2,-217.9,{n:4,y:.02});v.o.cb=()=>a=1;t.o.cb=()=>b=1;G.item('ammo',-3.9,-219.2,{y:.78,cal:'556',n:20});G.item('heal',-2.9,-219.5,{y:.78});
  G.obj('搜索國軍留下的車',[-4.6,-219]);G.ev(()=>p.pos.z<-206).then(()=>G.say([[LIN,'你們的車。人呢？'],[Y,'……鞋子都還在車上。應該是換了衣服走的。']]));
  await G.ev(()=>a&&b);await G.wait(.6);c.mode=k.mode='idle';c.goto(p.pos.x+1.8,p.pos.z+1.2,2.4);k.goto(p.pos.x+2.6,p.pos.z+1.6,2.4);await G.wait(1.3);c.lookT=k.lookT=p;
  await G.say([[Y,'整箱的炸藥。沒有人來得及用。'],[Y,'防彈背心你穿。你帶著小孩。'],[LIN,'你走前面，你穿。我這件夠了。'],[LIN,'省道不能再走了。共軍的車隊都走那條。']],{cine:{look:H(c),fov:46}});
  await G.say([[Y,'那就沿著市區往上。先到港區，再往北。'],[LIN,'順便看看還有沒有成建制的部隊，或是還守著的分局。'],[LIN,'你這樣一個人亂找，找不到你老婆的。要有名冊，要有收容所，要有人在管。'],[Y,'……小宇也需要一個安全的地方。'],[LIN,'對。'],[Q,'那就一起走。四個人比兩個人好。']],{cine:{look:H(c),fov:46}});
  team(G,S);G.obj('走下雙園大橋',[0,-256]);G.ev(()=>p.pos.z<-232).then(()=>G.say([[YU,'叔叔，你女兒幾歲？'],[Y,'六歲。'],[YU,'那她比我小。'],[YU,'我可以當她哥哥。'],[Y,'……好。']]));await G.reach(0,-255,4.5,null);await G.ev(()=>!document.getElementById('sub').textContent);await G.say([[Q,'前面的天空……怎麼是紅的？現在又不是傍晚。'],[LIN,'林園。那一整片都是石化廠。'],[Y,'被炸了。管線還在燒。'],[LIN,'往港區只有這條路。……先往前走，看能不能穿過去。']],{cine:{look:V(0,7,-330),fov:44,mood:'tension'}});await G.wait(.4)}]}}
// 拿家具、招牌、鐵門堆起來的路障。z：中心、f：正面朝向；右邊留一個人能側身過去的縫
export function heap(w,P,z,f=1,x0=-9,x1=7.2,cx=0,surf='wood'){const B=(x,y,q,W,H,D,m,c,ry=0,rz=0)=>w.box(cx+x,y,z+q*f,W,H,D,m,{solid:false,ry,rz,c});
 const r=(()=>{let s=7;return()=>(s=(s*16807)%2147483647)/2147483647})();const W=x1-x0;
 for(let x=x0+.6;x<x1;x+=1.25){const k=r();B(x,0,(r()-.5)*.9,1.1+r()*.5,.7+r()*.5,.9+r()*.5,k<.35?'wood':k<.6?'metal':k<.8?'fabric':'plaster',[.35+r()*.4,.32+r()*.3,.28+r()*.3],(r()-.5)*.7);const y=.75+r()*.35;B(x+(r()-.5)*.5,y,(r()-.5)*.7,.9+r()*.6,.55+r()*.5,.7+r()*.5,r()<.5?'wood':'metal',[.3+r()*.45,.3+r()*.35,.28+r()*.35],(r()-.5)*1.1,(r()-.5)*.35);if(r()<.72)B(x+(r()-.5)*.6,y+.75,(r()-.5)*.5,.6+r()*.7,.35+r()*.4,.5+r()*.4,'wood',[.45+r()*.3,.34+r()*.2,.24+r()*.2],(r()-.5)*1.4,(r()-.5)*.6)}
 // 鐵捲門片、招牌、床板斜靠在外側
 for(let i=0;i<5;i++){const x=x0+1.2+i*(W-2)/4.6;w.box(cx+x,.05,z+(.95+r()*.2)*f,1.5+r()*.9,1.9+r()*.5,.07,i%2?'iron':'wood',{solid:false,ry:(r()-.5)*.35,rx:-.22*f,c:[.4+r()*.3,.38+r()*.25,.36+r()*.2]})}
 for(const[k,x,q]of[['fridge',x0+2.2,1.7],['tyres',x0+5.2,1.6],['drum',x0+8.0,1.7],['chairs',x0+10.4,1.6],['tyres',x0+13.4,1.6],['cart',x0+15.2,1.8]])if(x<x1)P.junk(k,cx+x,z+q*f,f>0?0:PI,Math.abs(x*7|0));
 w.text(cx+(x0+x1)/2,1.5,z+1.3*f,3.6,.8,f>0?0:PI,'此路不通',{bg:'#d9d2bd',fg:'#a01c18'});
 w.col(cx+(x0+x1)/2,0,z,W,2.6,2.4,{see:false,surf})}
function ally(G,x,z){if(!G.ally)G.ally=G.npc('zhi',x,z,PI);G.ally.mode='follow';return G.ally}
export function team(G,S){const c=S.cop,k=S.kid;c.mode='follow';c.fo=[1.2,-1.5];c.lookT=null;c.gunMode=null;c.noFight=false;k.mode='follow';k.fo=[2.6,-1.3];k.lookT=null;k.noFight=true;k.pose=null;k.sit=false;if(G.ally){G.ally.mode='follow';G.ally.lookT=null;G.ally.sit=false}}
export function meet(G,S,x,z,n){ally(G,x+2.6,z+2);S.cop=G.npc('police',x,z+1.6,PI,'pistol');S.kid=G.npc('kid',x-.8,z+2.8,PI);team(G,S)}
