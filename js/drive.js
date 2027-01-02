// 第六章尾聲「往北的路」：甩掉追兵後的清晨，六個人在車上說話。
// 道路是週期循環的（每 P 公尺接回原處），車子往 -z 開；一次性的東西（廢車、路標、軍車）依累計里程放置
import * as T from 'three';
import {Van} from './van.js';
import {own} from './sr.js';
import {carMesh} from './props.js';
import {FONT} from './textures.js';
import {rand,clamp,lerp,smooth} from './util.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),PI=Math.PI,P=360,W2=2*PI/P,Z1=132,Z0=-680,LAN='小嵐',YH='雅涵',NN='念念';
const cx=z=>13*Math.sin(z*W2)+4*Math.sin(z*W2*2+1),dx=z=>(13*Math.cos(z*W2)+8*Math.cos(z*W2*2+1))*W2;
const hgt=d=>{const a=Math.abs(d);return a<4.9?0:-.95*smooth(4.9,7.6,a)};
class Belt{
 constructor(){const S=[];for(let z=Z1;z>=Z0;z-=3){const s=dx(z),l=Math.hypot(s,1);S.push({x:cx(z),y:0,z,tx:-s/l,tz:-1/l,g:0,s:Z1-z})}this.P=[{S,L:Z1-Z0,w:4.1}]}
 in(){return true}y(x,z){return hgt(x-cx(z))}ex(x,z){return Math.abs(x-cx(z))-4.5}surf(){return'hard'}nrm(x,z,o=V()){return o.set(0,1,0)}
 keep(p,r){const c=cx(p.z),m=4.5-r,d=p.x-c;if(Math.abs(d)<=m)return 0;p.x=c+Math.sign(d)*m;return 1}
 ray(o,d,max){if(d.y>-.001)return null;const t=-o.y/d.y;return t>0&&t<max?t:null}
 at(x,z){const s=dx(z),l=Math.hypot(s,1);return{s:-z,q:{x:cx(z),y:0,z,tx:-s/l,tz:-1/l,g:0,s:-z},d:x-cx(z)}}
 // 自動駕駛的瞄準點：前方 a 公尺、偏右 o
 aim(z,a,o=0){return[cx(z-a)+o,z-a]}}
const env={sk:'sun',wet:.12,lit:0,grime:.4,sky:{top:'#5f7d96',hor:'#e6c9a0',glow:'#f0a860',gd:[1,0,-.15],moon:0,cloud:.5},fog:['#c9bba2',.0072],amb:['#cfd0cc','#7d7058',1.7],moon:['#ffd9a4',4.4,[.86,.34,-.10]],ex:.84,vm:.70,al:.42,fxa:.6,env:.34,vmc:0xffe6c4,tint:[1.04,1,.95],sat:1.0,snd:{space:.9},
 far:{seed:71,smooth:1,vis:420,br:.75,lit:0,ruin:0,haze:.95,ground:0,gcol:[.34,.35,.24],make(o){const{B}=o;B.hill(.35,2.7,560,96,[.34,.38,.38],17,120);B.hill(.15,1.7,500,52,[.30,.34,.30],27,90);for(const[a,R,h]of[[-.10,430,210],[.05,470,250],[.19,440,180],[-.26,480,190]])o.smoke(o.cx+Math.sin(a)*R,o.cz-Math.cos(a)*R,50,h,.55,[.10,.09,.085],0)}}};
// 路邊綠底路標
const board=(rows,w=5.6,h=2.5)=>{const g=new T.Group(),c=document.createElement('canvas');c.width=Math.round(w*128);c.height=Math.round(h*128);const q=c.getContext('2d'),W=c.width,H=c.height;q.fillStyle='#0d5a3a';q.fillRect(0,0,W,H);q.strokeStyle='#eef2ea';q.lineWidth=H*.03;q.strokeRect(H*.05,H*.05,W-H*.1,H-H*.1);q.fillStyle='#f4f6ee';q.textBaseline='middle';q.font=`700 ${H*.25}px ${FONT}`;rows.forEach(([a,b],i)=>{const y=H*(rows.length>1?.30+i*.38:.5);q.textAlign='left';q.fillText(a,W*.10,y);q.textAlign='right';q.fillText(b,W*.90,y)});q.fillStyle='rgba(80,52,30,.30)';for(let i=0;i<60;i++)q.fillRect(Math.random()*W,Math.random()*H,2+Math.random()*3,8+Math.random()*60);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;const m=new T.Mesh(new T.BoxGeometry(w,h,.08),[0,0,0,0,0,0].map((_,i)=>i==4?new T.MeshStandardMaterial({map:t,roughness:.6}):new T.MeshStandardMaterial({color:0x8a8d8a,roughness:.7})));m.position.y=5.6;m.castShadow=true;g.add(m);const pm=new T.MeshStandardMaterial({color:0x9a9d9c,roughness:.6,metalness:.4});const pl=new T.Mesh(new T.CylinderGeometry(.13,.15,7.0,12),pm);pl.position.set(w/2+.5,3.5,-.1);pl.castShadow=true;g.add(pl);for(const y of[4.9,6.3]){const b=new T.Mesh(new T.BoxGeometry(w+.6,.1,.1),pm);b.position.set(.25,y,-.1);g.add(b)}return g};
export function makeDrive({kit,gun,props,Y,Q,water}){
 return{name:'第六章尾聲　往北的路',side:1,at:4,next:13,bounds:[-30,Z0,30,Z1+4],env,
 kit:kit(['axe'],[gun('t112',{cur:30},5),gun('revolver',{cur:6},1)],{ammo:{'556':110,'38':12},heal:3,molo:1,bang:2,nv:true}),
 cp:[[1.9+cx(0),0,0]],
 build(w,G){const Pr=props(w),S={},LO=!!G.q.low,hf=w.hf=new Belt(),B=(x,y,z,W,H,D,m,c,o={})=>w.box(x,y,z,W,H,D,m,{solid:false,c,...o});S.hf=hf;
  // 每個週期重複一次
  const rep=(z,f)=>{for(const k of[1,0,-1]){const q=z+k*P;if(q<Z1&&q>Z0)f(q)}},ry=z=>Math.atan2(dx(z),1);
  // 路堤與田地
  {const mt=w.mat('grass'),us=1/(mt.userData.metres||2),X=[-130,-60,-26,-12,-8.4,-7.4,-6.4,-5.4,-4.8,0,4.8,5.4,6.4,7.4,8.4,12,26,60,130],p=[],n=[],u=[],c=[],I=[];let j=0;for(let z=Z1;z>=Z0;z-=6,j++){const x0=cx(z);X.forEach((d,i)=>{const h=hgt(d)-(Math.abs(d)<4.85?.12:0);p.push(x0+d,h,z);const s=Math.abs(d)>4.9&&Math.abs(d)<8?Math.sign(d)*.38:0,l=Math.hypot(s,1);n.push(s/l,1/l,0);u.push((x0+d)*us,z*us);const f=.5+.5*Math.sin(z*.31+d)*Math.sin(z*.07+d*.3),k=Math.abs(d)>8;c.push(...(k?[.34+f*.05,.30+f*.05,.20]:[.36+f*.16,.43+f*.13,.24+f*.06]));if(j&&i){const o=j*X.length+i;I.push(o-X.length-1,o-X.length,o-1,o-X.length,o,o-1)}})}
   const g=new T.BufferGeometry();for(const[k,a,s]of[['position',p,3],['normal',n,3],['uv',u,2],['color',c,3]])g.setAttribute(k,new T.Float32BufferAttribute(a,s));g.setIndex(I.reverse());const m=new T.Mesh(g,mt);m.receiveShadow=true;m.name='static';w.group.add(m)}
  const wa=w.tick.length;water(w,-150,Z0-60,150,Z1+60,-.86,0x6c7c80);w.tick.length=wa;
  // 路面、分隔線、邊線、修補
  {const st=(mat,a,b,y,c,z0=Z1,z1=Z0,us=.4)=>{const q=w.B(mat);let o0=-1;for(let z=z0;z>=z1-.01;z-=3){const Z=Math.max(z,z1),x=cx(Z),o=q.p.length/3;for(const d of[a,b]){q.p.push(x+d,y,Z);q.n.push(0,1,0);q.u.push(d*us,Z*us);const k=.94+.06*Math.sin(Z*.5+d);q.c.push(c[0]*k,c[1]*k,c[2]*k)}if(o0>=0)q.i.push(o0,o0+1,o,o0+1,o+1,o);o0=o}};
   st('asphalt',-4.7,4.7,.03,[.92,.92,.94]);for(const e of[-1,1])st('mark',e*4.05-.06,e*4.05+.06,.046,[.84,.83,.78]);for(let z=Z1-2;z>Z0+6;z-=10){st('mark',-.07,.07,.046,[.78,.56,.10],z,z-4)}own(w,8801,r=>{for(let i=0;i<14;i++){const a=-3.6+r()*4,z=-r()*P,l=3+r()*9,v=.9+r()*1.6;rep(z,q=>st('patch',a,a+v,.040,r.c||(r.c=[.33,.33,.34]),q,q-l))}})}
  // 田埂、秧苗、旱田
  for(let z=-4;z>-P;z-=30)rep(z,q=>{for(const e of[-1,1])B(cx(q)+e*69,-.95,q,122,.30,.55,'grass',[.40,.44,.26])});
  for(const d of[-40,-74,38,70])for(let z=0;z>-P;z-=12)rep(z-6,q=>B(cx(q)+d,-.95,q,.6,.28,12.3,'grass',[.40,.44,.26],{ry:ry(q)}));
  const DRY=[[1,0],[1,3],[1,4],[-1,2],[-1,6],[1,8],[-1,9],[1,11],[-1,10]];for(const[e,k]of DRY)for(let i=0;i<3;i++)rep(-4-k*30-5-i*10,q=>B(cx(q)+e*(e<0?24.5:23.5),-.94,q,e<0?30:28,.16,9.9,'dirt',[.52,.42,.28],{ry:ry(q)}));
  own(w,8811,r=>{const n=LO?500:2300;for(let i=0;i<n;i++){const e=r()<.5?-1:1,z=-r()*P,k=Math.floor((-z-4)/30);if(DRY.some(a=>a[0]==e&&a[1]==k))continue;const row=Math.round(r()*26)*.62,d=e*(9.6+row),s=.30+r()*.12,a=r()*6;rep(z,q=>w.prop('grass',cx(q)+d,-.90,q,a,s,{c:[.75,1.0,.45]}))}
   for(let i=0;i<(LO?160:620);i++){const e=r()<.5?-1:1,z=-r()*P,d=e*(5.0+r()*2.4),a=r()*6,s=.5+r()*.8,k=r()<.5?'weeds':'grass';rep(z,q=>w.prop(k,cx(q)+d,hgt(d)-.02,q,a,s))}});
  // 電桿與電線
  for(let z=-18;z>=-P;z-=36)rep(z,q=>{w.raise(-.35,()=>Pr.pole(cx(q)-6.3,q,9));const a=q,b=q-36;if(b>Z0)for(const[h,o]of[[8.2,-.8],[8.2,.8],[7.3,0],[5.0,.1]])Pr.cable([cx(a)-6.3+o,h,a],[cx(b)-6.3+o,h,b],1.0,h<6?.022:.012,6)});
  // 檳榔樹、芒果樹、農舍、溫室、水利小屋、候車亭
  own(w,8821,r=>{for(let z=-70;z>-122;z-=5.2){const h=7+r()*2.4,o=r()*.6;rep(z,q=>w.raise(-.5,()=>Pr.tree(cx(q)+8.2+o,q,h)))}for(let z=-236;z>-282;z-=6){const h=6.4+r()*2.6;rep(z,q=>w.raise(-.5,()=>Pr.tree(cx(q)-9.4,q,h)))}
   for(let i=0;i<16;i++){const e=r()<.5?-1:1,z=-r()*P,d=e*(46+r()*50),h=6+r()*3;rep(z,q=>w.raise(-.9,()=>Pr.tree(cx(q)+d,q,h)))}});
  const pad=(a,b,c,d,z)=>B((a+c)/2,-1.1,(b+d)/2,c-a+1.4,1.1,d-b+1.4,'concrete',[.62,.61,.57]);
  const HS=(z,e,n,seed)=>rep(z,q=>{const x=cx(q-n*2.5),a=e<0?x-22:x+11,b=a+11;pad(a-(e>0?2.6:0),q-n*5,b+(e<0?2.6:0),q);own(w,seed,()=>{for(let i=0;i<n;i++)Pr.house(a,q-(i+1)*5,b,q-i*5-.03,2+(i*7+seed)%2,e<0?'e':'w',{life:1,cap:[i==n-1?1:0,i==0?1:0]})})});
  HS(-34,-1,3,8831);HS(-168,1,4,8832);HS(-196,-1,2,8833);HS(-318,1,2,8834);
  for(const[z,e,L]of[[-126,-1,26],[-296,1,24],[-300,-1,20]])rep(z,q=>{for(let k=0;k<2;k++){const x=cx(q-L/2)+e*(17+k*8.6),c=[.80,.84,.82];for(let i=0;i<=L/2;i++){const Z=q-i*2;let pv=null;for(let a=0;a<=8;a++){const t=a/8*PI,pt=[x+Math.cos(t)*3.6,-.9+Math.sin(t)*3.0,Z];if(pv)w.bar(pv,pt,.03,'metal',{c:[.7,.72,.7]});pv=pt}}w.geo(new T.CylinderGeometry(3.64,3.64,L,18,1,true,0,PI).rotateX(-PI/2).scale(1,.833,1),'plaster',{x,y:-.9,z:q-L/2,c,ry:0})}});
  rep(-148,q=>{const x=cx(q)-9.6;pad(x-1.6,q-1.8,x+1.6,q+1.8);B(x,0,q,2.4,2.3,2.8,'plaster',[.72,.74,.70]);B(x,2.3,q,2.9,.14,3.3,'concrete',[.55,.55,.52]);B(x+1.21,.1,q,.05,1.8,.8,'metal',[.30,.42,.36])});
  rep(-226,q=>{const x=cx(q)+6.3;for(const a of[-1.3,1.3])for(const b of[-.5,.5])w.cyl(x+b,-.4,q+a,.05,2.9,'metal',{solid:false,c:[.62,.64,.62]});B(x,2.45,q,1.7,.08,3.4,'iron',[.36,.50,.46]);B(x+.2,.15,q,.4,.07,2.4,'wood',[.6,.5,.38]);w.cyl(x-.9,-.2,q+2.1,.035,2.7,'metal',{solid:false,c:[.7,.7,.7]});w.text(x-.86,2.25,q+2.1,.7,.7,ry(q),'站牌',{bg:'#e8e4d6',fg:'#1d4f9a'})});
  // 里程牌、反光導標
  for(let z=-9;z>-P;z-=18)rep(z,q=>{for(const e of[-1,1]){B(cx(q)+e*4.95,-.05,q,.07,.72,.07,'plaster',[.86,.86,.82]);B(cx(q)+e*4.95,.52,q+.038,.055,.08,.01,'winr',[1,.45,.12])}});
  S.D=[];return S},
 restore:[()=>{}],
 stages:[async(G,S)=>{const p=G.player,w=G.world;G.sight=0;G.fdv=1;G.fadeT=1;p.hol=1;p.light=false;p.hp=100;
  const v=S.van=new Van(G,cx(0)+1.9,0,Math.atan2(dx(0),1),{c:'#a9b3ac',pas:'zhi2',rear:[{k:'yahan',x:-.14,hy:-.25,pose:{uaL:[-.62,-.55,.10],faL:[-1.05,0,0]}},{k:'niannian',x:.34,z:1.20,hy:.1,hx:.1},{k:'xl',x:.88,hy:-.5,hx:.18,fear:.5,pose:{spine:[.20,0,0],uaL:[-.72,-.42,.06],faL:[-1.25,0,0],uaR:[-.72,.42,-.06],faR:[-1.25,0,0]}}]});
  v.max=12.2;v.noexit='現在不能停';v.mount();v.lock=0;v.v=9;const C=n=>v.cast.find(c=>c.kind==n),X=C('xl'),YA=C('yahan'),N=C('niannian');
  // 里程、循環、一次性物件、跟著車走的遠景
  let tot=0,pz=v.pos.z;const D=S.D,put=(g,ah,off,yaw=0)=>{const a=v.pos.z-ah;g.position.set(cx(a)+off,0,a);g.rotation.y+=Math.atan2(dx(a),1)+yaw;G.scene.add(g);D.push(g);return g};
  const end=()=>{for(const g of D)G.scene.remove(g);D.length=0};S.off9=end;const car=(t,c,ah,off,yaw=0,o={})=>{const g=carMesh(t,c),q=new T.Group();if(o.flip){g.rotation.z=PI;g.position.y=1.9}if(o.burn)g.traverse(m=>{if(m.isMesh){m.material=m.material.clone();m.material.color.multiplyScalar(.10);m.material.metalness=.1;m.material.roughness=.95}});q.add(g);return put(q,ah,off,yaw)};
  w.tick.push(()=>{if(G.world!==w)return;tot+=Math.max(0,pz-v.pos.z);if(v.pos.z<-P){v.pos.z+=P;for(const g of D)g.position.z+=P;v.place()}pz=v.pos.z;if(G.far){G.far.position.z=v.pos.z;G.far.position.x=v.pos.x*.6}for(let i=D.length-1;i>=0;i--)if(D[i].position.z>v.pos.z+90){G.scene.remove(D[i]);D.splice(i,1)}});
  const gone=()=>G.world!==w,cut=(k,cr=10)=>{v.cutTo(k);v.auto=k?1:0;v.cr=cr},sy=(L,o)=>G.say(L,{cine:{hold:1,mood:'emotion',...o}});
  const at=(px,py,pz2,tx,ty,tz,fov)=>({p:[px,py,pz2],y:Math.atan2(-(tx-px),-(tz-pz2)),t:Math.atan2(ty-py,Math.hypot(tx-px,tz-pz2)),fov});
  const ALL=at(.33,.06,-.16,.36,-.24,1.24,62),XC=at(.44,-.02,.40,.88,-.09,1.20,40),XC2=at(.52,-.06,.52,.88,-.09,1.20,34),NC=at(.38,-.16,.40,.34,-.34,1.20,40),YC=at(.26,-.02,.38,-.14,-.08,1.20,40),WIN=at(.60,-.04,.62,1.05,-.10,1.20,36);
  car('sedan','#6b6f72',170,-5.2,.25,{burn:1});car('hatch','#8c3b2a',186,4.2,-.5);
  G.music('calm');G.cine=null;await G.fade(0,1.6);G.obj('沿著省道往北開');G.ui.hint(document.body.classList.contains('tc')?'左搖桿開車，右側拖曳轉頭看車內':'{W}{S} 油門與煞車　{A}{D} 方向盤　滑鼠可以轉頭看車內　{V} 車外視角');
  await G.wait(3.5);await G.say([['','天亮了。後照鏡裡沒有車燈，也沒有人影。',5],[YH,'後面沒有人了。'],[Y,'我再開一段。']]);if(gone())return;
  await G.say([[NN,'爸爸，木頭人結束了嗎？'],[Y,'結束了。妳贏了。']]);
  car('van','#4b553c',230,-3.9,2.4,{flip:1,burn:1});car('truck','#5b5a50',246,4.6,.3);
  await G.wait(2.2);await G.say([[Q,'小嵐，妳的手好冰。']]);if(gone())return;
  cut(ALL);X.hy=-.15;YA.hy=-.5;await sy([[LAN,'……我剛剛一直在等你們問我。'],[Q,'問什麼？']]);if(gone())return;cut(XC);X.hy=.25;X.hx=.12;
  await sy([[LAN,'問我為什麼在那邊待那麼久。'],[LAN,'剛到的時候，他們給我一碗粥。熱的。我已經三天沒有吃東西了。'],[LAN,'我坐在那裡想，到了。打仗的地方在外面，這裡沒有。']]);if(gone())return;cut(null);
  await G.say([[LAN,'不用再想明天還會不會活著。每天起床，都知道今天要做什麼。'],[LAN,'我真的以為，我已經逃出來了。']]);put(board([['員林','6'],['彰化','22']]),235,6.8);await G.wait(2.4);if(gone())return;
  cut(XC2);X.hy=.05;X.hx=.24;await sy([[LAN,'可是我其實一直不知道，這樣到底對不對。'],[LAN,'我沒有問。那邊沒有人會問這個。']]);if(gone())return;cut(null);v.pl=-.5;
  await G.say([[Q,'……妳說他睡地上。'],['','車子開過一段積水，沒有人說話。',4.5]]);if(gone())return;
  cut(XC2);X.hx=.32;X.hy=-.3;X.fear=.75;await sy([[LAN,'第一個禮拜是真的。'],[LAN,'後來他說，這樣會被記，兩個人都會變成負的。'],[LAN,'我說我不要。他說他也不想，可是規定就是這樣。'],[LAN,'後來他就不問了。']],{mood:'tension'});if(gone())return;
  cut(WIN);X.hy=-.7;X.hx=.10;await sy([[LAN,'每次結束，他都會跟我說對不起。隔天幫我多領一份飯。'],[LAN,'我還跟他說謝謝。']],{mood:'tension'});if(gone())return;cut(null);v.pl=-.9;
  await G.say([['','致晴伸手到後座，握住她。過了很久，都沒有放開。',5.5]]);await G.wait(1.5);car('sedan','#8f9498',240,4.5,.1);car('sedan','#39596b',247,4.4,-.1);car('hatch','#d9d8d2',254,4.6,.2);car('van','#7b8a84',262,4.3,0);if(gone())return;
  cut(ALL);X.hy=.1;X.hx=.05;X.fear=.4;YA.hy=-.6;await sy([[LAN,'剪頭髮，我想說，會再長。'],[LAN,'交手機，反正也沒有訊號。登記，反正只是一張紙。']]);if(gone())return;cut(XC);X.hy=.25;
  await sy([[LAN,'每一件單獨拿出來，好像都不是不能忍受。'],[LAN,'我也一直以為那是正確的。是必要的。']]);if(gone())return;cut(null);v.pl=.5;await G.wait(.8);
  await G.say([[Y,'溫水煮青蛙。'],[Y,'每一步都只逼妳退一點點。等到妳發現的時候，已經反抗不了他們了。'],[Y,'而且那個時候，妳還會自己幫他們找藉口。'],[Y,'說服自己，這些都是不得已的。']]);if(gone())return;
  cut(XC2);X.hy=.3;X.hx=.0;await sy([[LAN,'…………'],[LAN,'對。那些理由，都是我自己想出來的。'],[LAN,'他們根本不用教我。']]);if(gone())return;cut(null);v.pl=-.7;await G.say([[Q,'不是妳的錯。'],[Q,'妳現在在車上。']]);v.pl=0;await G.wait(2.5);put(board([['彰化','9'],['台中','24']]),240,6.8);if(gone())return;
  cut(NC);N.hy=-.1;N.hx=.0;await sy([[NN,'可是……'],[NN,'我覺得，那邊的老師跟同學都不是壞人。'],[NN,'老師會幫我綁頭髮。那邊跟以前一樣，可以洗澡，也可以吃飽。']]);if(gone())return;
  cut(ALL);YA.hy=-.75;YA.hx=.2;N.hy=.4;X.hy=.55;await sy([['','沒有人回答她。雅涵把她額頭上的頭髮撥開，撥了很久。',5.5]]);if(gone())return;cut(YC);YA.hy=-.55;YA.hx=.12;
  await sy([[YH,'是的。'],[YH,'這就是最可怕的。']]);if(gone())return;await G.wait(2.6);cut(null);YA.hy=.1;G.music('none');
  // 接近台中
  let fl=1.5;const T9=()=>{w.tick.push(dt=>{if(G.world!==w||(fl-=dt)>0)return;fl=rand(1.1,3.4);const d=V(v.pos.x+rand(-60,70),rand(4,30),v.pos.z-230);G.fx.flash(d,0xffb070,rand(500,1100),.22,240);const k=rand(1);G.wait(.5).then(()=>G.world===w&&G.audio.play('boom',{p:d,v:1.3+k}))})};
  await G.wait(3.5);car('truck','#4b553c',230,-4.2,.5,{burn:1});car('van','#4b553c',244,4.6,-.4,{burn:1});car('sedan','#23262a',252,-3.6,1.2,{burn:1});T9();await G.wait(2.2);if(gone())return;
  await G.say([[Q,'那是……雷聲？'],[Y,'不是。']]);G.audio.play('radio',{l:3});await G.say([['收音機','……烏日以北，全線交戰。重複，全線交戰……'],['收音機','……還在市區的民眾，往海線移動……中部安全區仍然……（雜訊）']]);put(board([['台中市','4']],4.4,1.7),210,6.4);if(gone())return;
  await G.say([[YH,'不能再繞了嗎？'],[Y,'東邊的山路斷了，西邊是他們上岸的地方。'],[Y,'要到中部安全區，只剩從市區穿過去。'],['','避了一路。最後還是得走進去。',5],[Y,'念念，等一下我們再玩一次木頭人。'],[NN,'……好。這次我會更安靜。']]);if(gone())return;G.obj('');v.max=5;await G.fade(1,1.8);end();v.dismount();S.van=null;v.dispose();await G.card('第六章　完','古坑山區','每一步，都只退一點點')}]}}
