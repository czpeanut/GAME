// 序幕 枋寮海岸：地形、海浪、船團、輕量化部隊、照明彈、砲擊。北為 -z，海在 +z
import * as T from 'three';
import {makeChar,look} from './models.js';
import {initMotion,animate,gunAim,gunCarry} from './motion.js';
import {rand,clamp,damp,lerp,rng} from './util.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),PI=Math.PI;
export const slope=z=>z<50?0:-(z-50)*.105;   // 50 公尺以外的沙灘往海裡斜
const SEA=-.62;

// ---------- 小工具：頂點色方塊與船殼 ----------
class Mesher{constructor(){this.p=[];this.c=[];this.g=[];this.gc=[]}
 quad(a,b,c,d,col,glow){const P=glow?this.g:this.p,C=glow?this.gc:this.c;for(const v of[a,b,c,a,c,d]){P.push(...v);C.push(...col)}return this}
 box(x,y,z,w,h,d,col,o={}){const cs=Math.cos(o.ry||0),sn=Math.sin(o.ry||0),q=(i,j,k)=>{const X=i*w/2*(j>0?(o.tx??1):1),Z=k*d/2*(j>0?(o.tz??1):1)+(j>0?(o.sh||0):0);return[x+X*cs+Z*sn,y+(j>0?h:0),z-X*sn+Z*cs]};const A=q(-1,-1,1),B=q(1,-1,1),C=q(1,1,1),D=q(-1,1,1),E=q(1,-1,-1),F=q(-1,-1,-1),G=q(-1,1,-1),H=q(1,1,-1),k=o.glow,dk=col.map(v=>v*.82);return this.quad(A,B,C,D,col,k).quad(E,F,G,H,col,k).quad(B,E,H,C,dk,k).quad(F,A,D,G,dk,k).quad(D,C,H,G,col.map(v=>v*1.12),k)}
 // 船殼：船首朝 -z；flat=平頭登陸艇
 hull(L,W,H,dr,col,bot,o={}){const n=14,S=[];for(let i=0;i<=n;i++){const u=i/n,z=-L/2+L*u,b=o.flat?W/2*(u<.08?.93:1):W/2*Math.min(1,Math.pow(clamp(u/(o.bow||.28)),.62))*(u>.9?1-(u-.9)*1.2:1),sh=H*(1+(o.sheer??.35)*Math.pow(Math.max(0,1-u/.4),2)),rk=(o.flat?.05:.16)*L*Math.max(0,1-u/.2);S.push([[-b,sh,z],[-b*.93,.35,z+rk*.45],[-b*.55,-dr,z+rk],[b*.55,-dr,z+rk],[b*.93,.35,z+rk*.45],[b,sh,z]])}
  for(let i=0;i<n;i++)for(let k=0;k<5;k++)this.quad(S[i][k],S[i][k+1],S[i+1][k+1],S[i+1][k],k==0||k==4?col:bot);
  for(let i=0;i<n;i++)if(o.deck!==0)this.quad(S[i][0].map((v,q)=>q==1?v-.25:v),S[i+1][0].map((v,q)=>q==1?v-.25:v),S[i+1][5].map((v,q)=>q==1?v-.25:v),S[i][5].map((v,q)=>q==1?v-.25:v),(o.dc||[.16,.15,.14]));
  for(const e of[0,n]){const s=S[e];this.quad(s[0],s[1],s[4],s[5],col);this.quad(s[1],s[2],s[3],s[4],bot)}return this}
 build(){const g=new T.Group(),mk=(p,c,m)=>{const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setAttribute('color',new T.Float32BufferAttribute(c,3));q.computeVertexNormals();const o=new T.Mesh(q,m);g.add(o);return o};if(this.p.length)mk(this.p,this.c,SM());if(this.g.length)mk(this.g,this.gc,GM());return g}}
let _s,_g;const SM=()=>_s||(_s=Object.assign(new T.MeshStandardMaterial({vertexColors:true,roughness:.78,metalness:.15,side:T.DoubleSide,fog:false,color:0xb8bcc4}),{_shared:true})),GM=()=>_g||(_g=Object.assign(new T.MeshBasicMaterial({vertexColors:true}),{_shared:true}));

const WARM=[2.6,1.75,.8],COOL=[1.3,1.8,2.2],REDL=[3.2,.25,.15];
const SHIPS={
 // 徵用漁船
 fish(m,v){const c=[[.46,.50,.52],[.14,.26,.40],[.42,.16,.12],[.16,.32,.26]][v%4];m.hull(24,6.4,2.5,1.4,c,[.22,.07,.05],{sheer:.75});m.box(0,2.2,4.5,4.2,2.6,6.5,[.56,.55,.50]);m.box(0,4.8,3.4,3.6,2.1,3.6,[.60,.59,.54]);for(const x of[-1.1,0,1.1])m.box(x,5.6,1.56,.8,.8,.05,WARM,{glow:1});m.box(0,6.9,4.4,.16,5.4,.16,[.2,.2,.2]);m.box(0,9.4,4.4,3.2,.1,.1,[.2,.2,.2]);for(let i=0;i<5;i++)m.box((i%2?1:-1)*1.3,2.2,-7+i*1.6,1.6,1.1,1.3,[.25,.20,.14]);for(const s of[-1,1])for(let i=0;i<7;i++)m.box(s*3.15,2.05,-6+i*2.4,.25,.7,.7,[.05,.05,.05]);m.box(0,12.2,4.4,.35,.3,.35,REDL,{glow:1})},
 // 平頭登陸艇（跳板放下）
 lcm(m){m.hull(15,4.8,1.9,.6,[.19,.23,.20],[.10,.10,.09],{flat:1,sheer:0,deck:0});m.box(0,.25,0,4.3,.1,14,[.10,.11,.10]);m.box(0,1.6,5.9,3.4,1.9,2.4,[.20,.24,.21]);m.box(0,2.9,4.66,2.2,.5,.05,[.05,.07,.08]);m.box(0,3.5,6,.1,2.2,.1,[.15,.15,.15]);m.quad([-2,.35,-7.3],[2,.35,-7.3],[1.9,-.75,-10.6],[-1.9,-.75,-10.6],[.14,.16,.14])},
 // 大型滾裝船
 roro(m,v){const c=v%2?[.40,.40,.38]:[.13,.20,.29];m.hull(104,19,13,3,c,[.26,.08,.06],{sheer:.12,bow:.2});m.box(0,12.7,4,18.4,6.5,84,c.map(x=>x*.92));m.box(0,19.2,-30,18.4,5.2,13,[.52,.52,.48]);m.box(0,24.4,-30,19.6,2.8,8,[.56,.56,.52]);for(let i=0;i<9;i++)m.box(-8+i*2,25.2,-34.06,1.4,1.1,.05,i%4==1?WARM:[.12,.16,.18],{glow:i%4==1});for(let r=0;r<2;r++)for(let i=0;i<9;i++)m.box(-8+i*2,20.4+r*2.2,-36.56,.8,.8,.05,(i*7+r*3+v)%5<2?WARM:[.1,.12,.13],{glow:(i*7+r*3+v)%5<2});for(const s of[-1,1])for(let i=0;i<22;i++)m.box(s*9.26,15,-32+i*3.5,.05,1.6,1.9,[.05,.06,.07]);m.box(0,19.2,30,7,8.5,9,c);m.box(0,27.7,30,7.2,1.2,9.2,[.42,.12,.09]);m.box(0,27.2,-29,.5,9,.5,[.4,.4,.4]);m.box(0,33,-29,7,.35,.35,[.4,.4,.4]);m.box(0,36.2,-29,.6,.5,.6,REDL,{glow:1});
  // 船首大門與跳板
  m.box(0,.8,-46.6,9.4,7.6,.5,[.03,.03,.035]);m.box(-5.4,.6,-47.6,1.2,8.6,3,c);m.box(5.4,.6,-47.6,1.2,8.6,3,c);for(const s of[-1,1])m.box(s*3.6,7.4,-46.9,.8,.3,.1,WARM,{glow:1});m.quad([-3.9,1.1,-46.8],[3.9,1.1,-46.8],[3.6,-1.2,-60],[-3.6,-1.2,-60],[.17,.17,.16])},
 // 無人機母艦：斜面匿蹤外型
 spec(m){m.hull(86,15,8,3,[.17,.19,.215],[.08,.06,.06],{sheer:.1,bow:.45});m.box(0,7.8,-4,12,9,20,[.20,.22,.25],{tx:.62,tz:.72});m.box(0,16.8,-4,4,6,5,[.18,.20,.225],{tx:.4,tz:.4});m.box(0,7.8,24,13,2.2,32,[.10,.11,.12]);for(let i=0;i<6;i++)for(const s of[-1,1])m.box(s*3,10,12+i*4.4,4.4,.12,2.6,[1.6,.16,.1],{glow:1});m.box(0,13.4,-13.2,5,.35,.1,REDL,{glow:1})}};

// ---------- 低面數士兵：由真人模型擺好姿勢再簡化 ----------
function decimate(g,cell){const P=g.attributes.position,U=g.attributes.uv,C=g.attributes.color,I=g.index,n=P.count,map=new Map(),rep=new Int32Array(n),np=[],nu=[],nc=[],cn=[],cs=C?C.itemSize:0;for(let i=0;i<n;i++){const k=Math.round(P.getX(i)/cell)+','+Math.round(P.getY(i)/cell)+','+Math.round(P.getZ(i)/cell)+','+(U?Math.floor(U.getX(i)*8)+','+Math.floor(U.getY(i)*8):'');let r=map.get(k);if(r===undefined){r=cn.length;map.set(k,r);np.push(0,0,0);nu.push(U?U.getX(i):0,U?U.getY(i):0);for(let q=0;q<cs;q++)nc.push(C.array[i*cs+q]*(C.normalized?1/255:1));cn.push(0)}np[r*3]+=P.getX(i);np[r*3+1]+=P.getY(i);np[r*3+2]+=P.getZ(i);cn[r]++;rep[i]=r}for(let r=0;r<cn.length;r++)for(let q=0;q<3;q++)np[r*3+q]/=cn[r];const ix=[],N=I?I.count:n,at=i=>rep[I?I.getX(i):i],seen=new Set();for(let i=0;i<N;i+=3){const a=at(i),b=at(i+1),c=at(i+2);if(a==b||b==c||a==c)continue;const k=[a,b,c].sort((x,y)=>x-y).join();if(seen.has(k))continue;seen.add(k);ix.push(a,b,c)}const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(np,3));if(U)o.setAttribute('uv',new T.Float32BufferAttribute(nu,2));if(C)o.setAttribute('color',new T.Float32BufferAttribute(nc,cs));o.setIndex(ix);o.computeVertexNormals();return o}
function bake(kind,mode,cell){const ch=makeChar(look(kind)),B=ch.B,m=ch.mesh,dum={root:ch.root,b:B,bones:ch.bones,pos:V(),vel:V(),yaw:0,sc:ch.sc||1,G:{time:0,world:{ground:()=>0}},kind};initMotion(dum);
 const snap=()=>{ch.root.updateMatrixWorld(true);m.skeleton.update();const s=m.geometry,g=new T.BufferGeometry(),P=s.attributes.position,q=new Float32Array(P.count*3),v=V();for(let i=0;i<P.count;i++){m.getVertexPosition(i,v);v.applyMatrix4(m.matrixWorld).toArray(q,i*3)}g.setAttribute('position',new T.BufferAttribute(q,3));for(const k of['uv','color'])if(s.attributes[k])g.setAttribute(k,s.attributes[k]);g.setIndex(s.index);const gp=V(),gq=new T.Quaternion();B.haR.getWorldPosition(gp);B.haR.getWorldQuaternion(gq);return{geo:decimate(g,cell),gp,gq}};
 const go=(n,dt)=>{for(let k=0;k<n;k++){dum.G.time+=dt;const S={};if(mode=='run')gunCarry(S,'qbz');else gunAim(S,'qbz');S.st='gun';if(mode!='run'){S.still=true;S.plant=true}if(mode=='crouch')S.crouch=1;animate(dum,dt,S)}};
 const mat=m.material,out=[];
 if(mode=='run'){dum.vel.set(0,0,3.4);go(40,.04);// 量一個步伐週期，平均取六格
  const h=[],q=V();for(let i=0;i<60;i++){go(1,.025);ch.root.updateMatrixWorld(true);B.ftL.getWorldPosition(q);h.push(q.z)}let a=-1,b=-1;for(let i=1;i<59;i++)if(h[i]>h[i-1]&&h[i]>=h[i+1]){if(a<0)a=i;else if(i-a>8){b=i;break}}const per=(b>a&&a>=0?(b-a):28)*.025;for(let i=0;i<6;i++){go(4,per/24);out.push(snap())}}
 else{go(26,.04);out.push(snap())}
 if(ch.geo)ch.geo.dispose?.();return{mat,f:out}}

export function beach(w,P,G,S){
 const low=!!G.q.low,grp=new T.Group();w.add(grp);const B={on:true,grp,war:0,flare:0};
 // ---------- 地形 ----------
 w.plat(-52,-1.62,52,24,0,'dirt');w.plat(-7,-1.62,7,17,0,'asphalt');w.plat(-52,24,52,50.02,0,'sand',{c:[.60,.57,.52]});
 for(const s of[-1,1])w.box(s*112,-.1,24,120,.1,52,'sand',{solid:false,c:[.60,.57,.52]});
 {const L=30;for(let i=-4;i<=4;i++)w.geo(new T.BoxGeometry(38.3,.1,L*1.0055,1,1,1),'sand',{x:i*38.2,y:-.05-L/2*.105,z:50+L/2,rx:Math.atan(.105),c:[.28,.27,.25],uvs:12})}
 w.box(0,.004,45.5,344,.01,9,'sand',{solid:false,c:[.38,.36,.32]});
 // 沙包線（矮一點，看得到海面）、交通壕弧形補強
 for(const[x0,x1]of[[-45,-35],[-31,-21],[-17,-7.5],[-3.6,3.6],[7.5,17],[21,31],[35,45]]){P.sandbags(x0,22.3,x1,22.3,.82);P.sandbags(x0,22.3,x0-.5,20.9,.66);P.sandbags(x1,22.3,x1+.5,20.9,.66)}
 // 海堤與警示牌
 for(const s of[-1,1]){w.box(s*30,0,11.5,44,2.3,3.2,'concrete',{c:[.62,.62,.60]});w.box(s*30,2.3,12.7,44,.45,.9,'concrete',{c:[.55,.55,.53]});for(let i=0;i<9;i++)w.box(s*(10.5+i*4.9),0,13.2,.5,2.2,.5,'concrete',{c:[.5,.5,.48],solid:false})}
 w.text(-16,1.45,13.15,3.8,1.05,0,'海域危險・禁止進入',{bg:'#a8261e',fg:'#f4f1e6'});w.text(16,1.45,13.15,3.8,1.05,0,'軍事管制・嚴禁戲水',{bg:'#a8261e',fg:'#f4f1e6'});
 // 機槍碉堡
 for(const x of[-19,19]){w.box(x,0,15.8,5.6,1.15,4.4,'concrete',{c:[.52,.52,.49]});w.box(x,1.95,15.8,6.2,.7,5,'concrete',{c:[.47,.48,.45]});for(const e of[-2.3,2.3])w.box(x+e,1.15,15.8,1,.8,4.2,'concrete',{c:[.5,.5,.47]});w.box(x,2.65,15.4,4.6,.35,3.4,'dirt',{c:[.55,.58,.42],solid:false});P.sandbags(x-3.3,18.6,x+3.3,18.6,.5)}
 // 軌條砦：三根斜交鋼軌
 {const rail=new T.BoxGeometry(.13,2.2,.13);for(let i=-7;i<=7;i++){const x=i*6.3+(i%2)*1.7,z=35+(i*i*7%5)*.9,a=i*1.3;for(let k=0;k<3;k++)w.geo(rail,'iron',{x,y:.55,z,rx:.95,ry:a+k*2.094,c:[.42,.30,.24]})}}
 // 蛇腹鐵絲網
 {const pts=[];for(let i=0;i<=150;i++){const a=i*.62;pts.push(V(i*.066,Math.sin(a)*.42+.44,Math.cos(a)*.42))}const g=new T.TubeGeometry(new T.CatmullRomCurve3(pts),low?220:360,.011,3),m=new T.MeshStandardMaterial({color:0x3c3f42,roughness:.5,metalness:.7}),xs=[-46,-35.5,-25,-14.5,6.2,16.7,27.2,37.7],o=new T.InstancedMesh(g,m,xs.length),d=new T.Object3D();xs.forEach((x,i)=>{d.position.set(x,0,28.5+(i%3)*.5);d.updateMatrix();o.setMatrixAt(i,d.matrix)});o.frustumCulled=false;grp.add(o)}
 for(let i=-10;i<=10;i++)if(Math.abs(i)>1)P.tetra(i*4.7,43.6+(i%2)*2,1.1,i*.7);
 // 彈坑
 {const rim=new T.TorusGeometry(1,.52,6,18).rotateX(PI/2).scale(1,.15,1),pit=new T.CircleGeometry(.80,18).rotateX(-PI/2);for(const[x,z,s]of[[-9,31,1.6],[5.5,27.2,1.2],[13,33,2.1],[-20,29.5,1.4],[24,31,1.7],[-3,39,1.9],[31,38,1.5],[-31,36,2]]){w.geo(rim,'sand',{x,y:.01,z,sx:s,sy:s,sz:s,c:[.44,.41,.36]});w.geo(pit,'sand',{x,y:.055,z,sx:s,sy:1,sz:s,c:[.20,.18,.16]})}}
 // 陣地雜物
 P.car(-11,13.2,.35,'#59623f',{type:'pickup'});P.car(12.5,14.6,-.5,'#59623f',{type:'pickup'});P.crate(-4.6,16.4,.8);P.crate(-5.4,16.9,.6,0,.5);P.crate(5,15.6,.8);w.prop('ammobox',-3.2,0,16.5,.4);w.prop('ammobox',2.4,0,20.9,1.2);w.prop('ammobox',-1.8,0,21.1,.3);for(const[x,z]of[[-42,15.6],[-36,17],[-28,16],[28,16.4],[37,15.8],[44,17]])P.tree(x,z,6.5+w.rnd()*2);
 w.lamp(-9,2.6,17.4,0xffb56a,9,11,{f:1});w.lamp(9,2.6,17.4,0xffb56a,9,11,{f:1});
 // 背後防風林：擋住市區，序幕結束後移除
 const live=G.stage===0,scr=new T.Group(),wr=rng(77);if(live){w.add(scr);const tm=new T.MeshStandardMaterial({color:0x2e251d,roughness:.95}),fm=new T.MeshStandardMaterial({color:0x18241a,roughness:.95,flatShading:true}),A=[];for(let x=-52;x<=52;x+=2.9)for(const z of[1,4.2,7.4])A.push([x+(wr()-.5)*1.9,z+(wr()-.5)*1.6,7.5+wr()*4.5]);const cone=new T.ConeGeometry(1,1,7,3),p=cone.attributes.position;for(let i=0;i<p.count;i++){const k=1+.32*Math.sin(i*5.7);p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k)}cone.computeVertexNormals();const a=new T.InstancedMesh(new T.CylinderGeometry(.09,.17,1,6),tm,A.length),b=new T.InstancedMesh(cone,fm,A.length*3),d=new T.Object3D();A.forEach(([x,z,h],i)=>{d.rotation.set(0,i,0);d.position.set(x,h*.4,z);d.scale.set(1,h*.8,1);d.updateMatrix();a.setMatrixAt(i,d.matrix);for(let k=0;k<3;k++){const r=1.55-k*.38;d.position.set(x+Math.sin(i*3+k)*.25,h*(.36+k*.23),z+Math.cos(i*5+k)*.25);d.scale.set(r,h*.42,r);d.rotation.set(Math.sin(i+k)*.09,i*2+k,Math.cos(i*2+k)*.09);d.updateMatrix();b.setMatrixAt(i*3+k,d.matrix)}});a.frustumCulled=b.frustumCulled=false;scr.add(a,b);const bk=new T.Mesh(new T.PlaneGeometry(110,9),new T.MeshBasicMaterial({color:0x090d0d}));bk.position.set(0,4.5,-.4);scr.add(bk)}
 if(!live){grp.visible=false;return{on:false,end(){}}}
 B.wall=w.col(0,0,9,16,4,.5,{});B.surf=w.col(0,0,50.4,104,.95,.4,{see:true});   // 序幕期間不能退到市區，也不能下海
 {const m=new Mesher();for(let i=0;i<5;i++){const x=-6.4+i*3.2;m.box(x,0,9,3,.34,.9,[.50,.50,.47]);m.box(x,.34,9,3,.75,.42,[.52,.52,.49],{tz:.6});m.box(x,.62,9.26,2.6,.16,.02,[.62,.16,.10])}scr.add(m.build())}
 // ---------- 海 ----------
 const fires=Array.from({length:6},()=>new T.Vector4(0,0,0,0));
 const sm=new T.ShaderMaterial({uniforms:{t:{value:0},fl:{value:0},fr:{value:fires},fd:{value:.0052}},vertexShader:`uniform float t;varying vec3 W;void main(){vec4 p=modelMatrix*vec4(position,1.);float k=smoothstep(54.,90.,p.z);p.y+=k*(sin(p.z*.16-t*1.05+sin(p.x*.05))*.30+sin(p.x*.11+p.z*.07+t*.8)*.18);W=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
  fragmentShader:`uniform float t,fl,fd;uniform vec4 fr[6];varying vec3 W;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){vec2 p=W.xz;float d=distance(W,cameraPosition);float a=n(p*vec2(.35,.9)+vec2(t*.3,-t*1.1)),b=n(p*vec2(1.1,2.6)+vec2(-t*.5,-t*1.6));float rp=a*.6+b*.4;vec3 N=normalize(vec3((a-.5)*.7,1.,(b-.5)*.9+.12*cos(p.y*.16-t*1.05)));vec3 v=normalize(cameraPosition-W);float F=pow(1.-max(dot(v,N),0.),4.);
  vec3 c=mix(vec3(.010,.018,.022),vec3(.050,.062,.080),F)*(.75+.6*rp);c+=fl*mix(vec3(.05,.05,.04),vec3(.42,.38,.28),F*smoothstep(.45,.85,rp));
  for(int i=0;i<6;i++){vec3 L=vec3(fr[i].x,3.,fr[i].y)-W;vec2 dv=normalize(p-cameraPosition.xz),q=fr[i].xy-cameraPosition.xz;float ac=abs(q.x*dv.y-q.y*dv.x),al=dot(q,dv);float s=exp(-ac*ac/(8.+al*.35))*step(0.,al)*smoothstep(.35,.8,rp);c+=fr[i].z*vec3(1.4,.55,.16)*(s*.55+4./(20.+dot(L,L)));}
  // 近岸碎浪
  float sh=0.;for(int k=0;k<3;k++){float ph=fract(t*.085+float(k)/3.+n(vec2(p.x*.03,float(k)))*.25),z=mix(74.,54.6,ph)+sin(p.x*.09+float(k)*2.)*1.1+(n(vec2(p.x*.35,t*.25+float(k)))-.5)*1.6;float w=mix(.35,1.5,ph);sh=max(sh,smoothstep(w,.0,abs(p.y-z))*smoothstep(0.,.25,ph)*smoothstep(1.,.86,ph));sh=max(sh,smoothstep(3.4,0.,p.y-z)*step(z,p.y)*.55*smoothstep(.45,.75,n(p*vec2(1.7,1.2)+t*.2))*smoothstep(.1,.5,ph)*smoothstep(1.,.86,ph));}
  float cap=smoothstep(.80,.93,n(p*vec2(.10,.42)+vec2(0.,-t*.35))*.6+rp*.5)*smoothstep(75.,110.,p.y)*.5;c+=(sh*.85+cap*.5)*vec3(.17,.19,.20)*(.8+fl*4.)*(.6+.6*b);
  float f=1.-exp(-pow(d*fd,1.5));gl_FragColor=vec4(mix(c,vec3(.010,.013,.017)+fl*vec3(.02,.018,.014),f),1.);}`});
 {const g=new T.PlaneGeometry(900,1,low?60:150,1),q=[];const rows=low?26:60,cols=low?60:120,ps=[],ix=[];for(let j=0;j<=rows;j++){const z=53+Math.pow(j/rows,2.4)*520;for(let i=0;i<=cols;i++)ps.push((i/cols-.5)*2*(110+(z-53)*1.3),SEA,z)}for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const a=j*(cols+1)+i,b=a+cols+1;ix.push(a,b,a+1,a+1,b,b+1)}const s=new T.BufferGeometry();s.setAttribute('position',new T.Float32BufferAttribute(ps,3));s.setIndex(ix);g.dispose();const o=new T.Mesh(s,sm);o.frustumCulled=false;grp.add(o)}
 // ---------- 船 ----------
 const ships=[],fireAt=(s,k=1)=>{const f=fires.find(q=>q.z<=0);if(f){f.set(s.x,s.z,k,0);s.f=f}};
 const mk=(kind,x,z,tz,o={})=>{const m=new Mesher();SHIPS[kind](m,o.v||0);const g=m.build();g.position.set(x,SEA,z);g.visible=false;grp.add(g);const s={g,kind,x,z,tz,sp:o.sp||7,sink:o.sink||0,on:false,hit:0,seed:rand(9),L:{fish:24,lcm:15,roro:104,spec:86}[kind],ry:o.ry||0};ships.push(s);return s};
 // 船身中心的停泊位置＝船首靠上沙灘
 B.fish=[[-39,150,69,0],[-24,168,82,1],[-11,140,68,1],[13,150,70,0],[27,165,84,1],[42,146,69,0]].map(([x,z,t,k],i)=>mk('fish',x,z,t,{v:i,sink:k,sp:9.5}));
 B.lcm=[[-31,130,62.5],[-5.5,136,62],[8,128,62.5],[33,134,62.5]].map(([x,z,t],i)=>mk('lcm',x,z,t,{sp:9}));
 B.lcm2=[[-43,140,62.5],[-17,144,62.3],[20,140,62.3],[45,146,62.5]].map(([x,z,t],i)=>mk('lcm',x,z,t,{sp:9.5}));
 B.roro=[mk('roro',-28,250,121,{v:0,sp:16}),mk('roro',30,268,123,{v:1,sp:16}),mk('roro',-92,290,190,{v:0,sp:12,sink:1,ry:.25})];
 B.spec=[mk('spec',-31,330,150,{sp:21,ry:-.16}),mk('spec',33,350,156,{sp:21,ry:.14})];
 for(const s of B.spec){const lz=new T.Mesh(new T.CylinderGeometry(.03,.12,112,6,1,true).rotateX(PI/2).translate(0,0,-56),new T.MeshBasicMaterial({color:new T.Color(5,.35,.2),transparent:true,opacity:.5,blending:T.AdditiveBlending,depthWrite:false,fog:false}));lz.position.set(0,16,-14);lz.visible=false;s.g.add(lz);s.laser=lz}
 // 遠方船團剪影
 {const N=low?16:30,m=new Mesher();m.hull(60,11,7,2,[1,1,1],[1,1,1]);m.box(0,7,12,9,9,16,[1,1,1]);m.box(0,16,12,1,9,1,[1,1,1]);const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(m.p,3));const o=new T.InstancedMesh(q,new T.MeshBasicMaterial({color:0x080b0f,side:T.DoubleSide,fog:false}),N),d=new T.Object3D(),L=[];for(let i=0;i<N;i++){const x=lerp(-330,330,(i+.5)/N)+rand(-9,9),z=rand(270,420),s=rand(.8,1.7);d.position.set(x,SEA,z);d.rotation.y=rand(-1.4,1.4);d.scale.setScalar(s);d.updateMatrix();o.setMatrixAt(i,d.matrix);L.push(x,17*s,z-4,x+rand(-9,9),9*s,z-4)}o.frustumCulled=false;grp.add(o);B.fleet=o;const pg=new T.BufferGeometry();pg.setAttribute('position',new T.Float32BufferAttribute(L,3));const pt=new T.Points(pg,new T.PointsMaterial({color:new T.Color(2.4,1.6,.8),size:1.5,sizeAttenuation:true,fog:false}));pt.frustumCulled=false;grp.add(pt);B.fleetL=pt;B.fleetP=L;o.visible=pt.visible=false}
 B.launch=L=>{for(const s of L){s.on=true;s.g.visible=true}};
 // 探照燈
 B.beams=[0,1,2].map(i=>{const m=new T.Mesh(new T.CylinderGeometry(.4,9,170,14,1,true).rotateX(PI/2).translate(0,0,-85),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,vertexShader:'varying vec2 u;varying vec3 N,E;void main(){u=uv;vec4 p=modelViewMatrix*vec4(position,1.);N=normalMatrix*normal;E=-p.xyz;gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec2 u;varying vec3 N,E;void main(){float e=pow(abs(dot(normalize(N),normalize(E))),2.2);gl_FragColor=vec4(vec3(.55,.62,.66)*e*pow(u.y,1.4)*.20,0.);}'}));m.frustumCulled=false;m.visible=false;grp.add(m);return m});
 // ---------- 部隊 ----------
 let crowd=()=>{},arT=3,gfT=1;B.arm=()=>{if(B.armed)return;B.armed=true;b0.m=ln.moon.intensity;b0.h=ln.hemi.intensity;
 const cell=low?.075:.05,run=bake('pla','run',cell),aim=bake('pla','aim',cell),kne=bake('pla','crouch',cell),roc=bake('major','crouch',cell);
 const NP=low?26:54,NR=low?12:26,ND=low?18:46,F=[...run.f,aim.f[0],kne.f[0]],IM=F.map((f,i)=>new T.InstancedMesh(f.geo,run.mat,NP+(i==6?ND:0))),IR=new T.InstancedMesh(roc.f[0].geo,roc.mat,NR);
 const gg=(()=>{const m=new Mesher();m.box(0,-.01,-.14,.05,.075,.42,[.09,.095,.10]);m.box(0,.015,-.5,.022,.022,.36,[.06,.06,.065]);m.box(0,-.17,-.12,.035,.17,.075,[.07,.07,.075]);m.box(0,-.05,.2,.045,.12,.24,[.09,.095,.10]);const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(m.p,3));q.setAttribute('color',new T.Float32BufferAttribute(m.c,3));q.computeVertexNormals();return q})(),IG=new T.InstancedMesh(gg,SM(),NP+NR);
 const bl=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-PI/2),new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec2 u;void main(){u=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;void main(){gl_FragColor=vec4(0.,0.,0.,.55*smoothstep(.5,.1,length(u)));}'}),NP+NR+ND);
 for(const o of[...IM,IR,IG,bl]){o.frustumCulled=false;o.instanceMatrix.setUsage(T.DynamicDrawUsage);grp.add(o)}B.tris=F.map(f=>f.geo.index.count/3);
 const pla=Array.from({length:NP},()=>({st:'off',t:rand(3)})),rocs=Array.from({length:NR},(_,i)=>{const s=i%2?1:-1,k=i>>1;return{x:s*(9+k*(low?6:2.75))+rand(-.5,.5),z:21.1+rand(-.35,.3),st:'on',t:0,ft:rand(2),y:0}}).filter(r=>Math.abs(r.x)<46),dead=[];
 const M=new T.Matrix4(),Yq=new T.Quaternion(),UP=V(0,1,0),A1=V(),cnt=[];
 const spawnPt=()=>{const L=ships.filter(s=>s.on&&!s.hit&&s.z<=s.tz+.5&&s.kind!='spec');if(!L.length)return null;const s=L[Math.random()*L.length|0],e=s.kind=='roro'?61:s.kind=='lcm'?10.5:12;return[s.x+rand(-1.6,1.6),Math.min(64,s.z-e)+rand(-.6,.6)]};
 const kill=(c,dx=0)=>{if(c.st=='fall')return;c.st='fall';c.t=0;c.sd=rand(-.5,.5)+dx;c.back=Math.random()<.6?-1:1};
 B.ray=(o,d,max)=>{let h=null;const A=d.x*d.x+d.z*d.z;for(const c of pla){if(c.st!='run'&&c.st!='aim')continue;const dx=o.x-c.x,dz=o.z-c.z,b=dx*d.x+dz*d.z,q=b*b-A*(dx*dx+dz*dz-.1);if(q<0)continue;const t=(-b-Math.sqrt(q))/A,y=o.y+d.y*t-c.y,H=c.kn?1.25:1.78;if(t>0&&t<max&&y>0&&y<H){max=t;h={c,t,head:y>H-.3}}}return h};
 B.shot=(h,d)=>{kill(h.c,d.x);h.c.pk=1};B.blast=(p,r)=>{for(const c of pla)if((c.st=='run'||c.st=='aim')&&Math.hypot(c.x-p.x,c.z-p.z)<r)kill(c,c.x-p.x)};
 B.alive=()=>pla.filter(c=>c.st=='run'||c.st=='aim').length;B.max=0;
 let spT=0;
 const put=(k,x,y,z,yaw,rx=0,ry2=0)=>{D.position.set(x,y,z);D.rotation.set(0,yaw,0);D.rotation.order='YXZ';D.rotation.x=rx;D.rotation.z=ry2;D.scale.setScalar(1);D.updateMatrix();IM[k].setMatrixAt(cnt[k]++,D.matrix)};let gn=0,bn=0;
 const gun=(f,x,y,z,yaw)=>{Yq.setFromAxisAngle(UP,yaw);A1.copy(f.gp).applyQuaternion(Yq);A1.x+=x;A1.y+=y;A1.z+=z;D.position.copy(A1);D.quaternion.copy(Yq);D.rotation.x=0;D.quaternion.setFromAxisAngle(UP,yaw+PI);D.updateMatrix();IG.setMatrixAt(gn++,D.matrix)},blob=(x,y,z,s)=>{M.makeScale(s,1,s);M.setPosition(x,y+.03,z);bl.setMatrixAt(bn++,M)};
 crowd=(dt,t)=>{cnt.length=0;for(let i=0;i<IM.length;i++)cnt.push(0);gn=bn=0;const Pp=G.player.pos;
  spT-=dt;if(B.war&&spT<0&&B.alive()<B.max){spT=rand(.12,.5);const c=pla.find(q=>q.st=='off'),s=c&&spawnPt();if(s){const cen=Math.abs(s[0])<13;Object.assign(c,{st:'run',out:0,x:s[0],z:s[1],gx:s[0]+rand(-9,9),gz:cen?rand(39,45):rand(29,42),sp:rand(2.7,3.7),ph:rand(6),t:0,ft:rand(.5,2),kn:Math.random()<.6,hop:0,yaw:PI,pk:0,life:rand(9,34)})}}
  for(const c of pla){if(c.st=='off')continue;c.t+=dt;c.y=slope(c.z);
   if(c.st=='run'){const dx=c.gx-c.x,dz=c.gz-c.z,d=Math.hypot(dx,dz)||1,k=c.z>56?.55:1;c.yaw=Math.atan2(dx,dz);c.x+=dx/d*c.sp*k*dt;c.z+=dz/d*c.sp*k*dt;if(c.z>54.5&&Math.random()<dt*3)G.fx.part({p:V(c.x,SEA+.1,c.z),v:V(rand(-.6,.6),rand(.8,1.8),rand(-.6,.6)),g:6,l:.5,s:rand(.08,.2),c:[.3,.33,.34],a:.4,ty:1});if(d<.5&&c.out)c.st='off';else if(d<.5){c.st='aim';c.t=0;c.hd=rand(4,10)}
    const fi=((t*c.sp/2.55+c.ph)%1)*6|0;put(fi,c.x,c.y,c.z,c.yaw);gun(F[fi],c.x,c.y,c.z,c.yaw);blob(c.x,c.y,c.z,.9)}
   else if(c.st=='aim'){c.yaw=Math.atan2(-c.x*.35,-1);const k=c.kn?7:6;put(k,c.x,c.y,c.z,c.yaw);gun(F[k],c.x,c.y,c.z,c.yaw);blob(c.x,c.y,c.z,1);c.ft-=dt;if(B.war&&c.ft<0){c.b=(c.b??3)-1;c.ft=c.b>0?.12:rand(1.2,3.4);if(c.b<=0)c.b=2+rand(3)|0;const p0=V(c.x,c.y+(c.kn?.95:1.4),c.z-.7),p1=V(c.x*.55+rand(-14,14),rand(.7,3.2),20);if(Math.hypot(p1.x-Pp.x,p1.z-Pp.z)<1.6)p1.y+=2.4;G.fx.tracer(p0,p1,[4,1.5,.45]);if(Math.random()<.4)G.fx.muzzle(p0,V(0,0,-1),.6)}if(c.t>c.hd&&c.gz>34&&Math.abs(c.x)>13){c.st='run';c.gz-=rand(4,8);c.gx=c.x+rand(-4,4)}}
   else if(c.st=='fall'){const u=clamp(c.t/.5),e=u*u;put(6,c.x,c.y+.13*e,c.z,c.yaw,c.back*PI/2*e*.98,c.sd*e*.4);blob(c.x,c.y,c.z,1.2);if(c.t>.55){dead.push({x:c.x,y:c.y+.13,z:c.z,yaw:c.yaw,rx:c.back*PI/2*.98,rz:c.sd*.4});if(dead.length>ND)dead.shift();c.st='off'}continue}
   if(B.war&&(c.life-=dt)<0)kill(c)}
  for(const q of dead){put(6,q.x,q.y,q.z,q.yaw,q.rx,q.rz);blob(q.x,q.y-.13,q.z,1.5)}
  let rn=0;for(const c of rocs){if(c.st=='dead'){D.position.set(c.x,.14,c.z-.9);D.rotation.order='YXZ';D.rotation.set(-PI/2*.97,c.t,0);D.updateMatrix();IR.setMatrixAt(rn++,D.matrix);continue}D.position.set(c.x,0,c.z);D.rotation.set(0,0,0);D.scale.setScalar(1);D.updateMatrix();IR.setMatrixAt(rn++,D.matrix);gun(roc.f[0],c.x,0,c.z,0);blob(c.x,0,c.z,1);c.ft-=dt;if(B.war&&c.ft<0){c.b=(c.b??3)-1;c.ft=c.b>0?.13:rand(.9,2.6);if(c.b<=0)c.b=2+rand(3)|0;const p0=V(c.x,1.0,c.z+.8),L=pla.filter(q=>q.st=='run'||q.st=='aim'),q=L.length&&L[Math.random()*L.length|0];const p1=q?V(q.x+rand(-1,1),q.y+rand(.3,1.8),q.z):V(c.x+rand(-12,12),rand(.4,3),rand(46,70));G.fx.tracer(p0,p1,[4,2.4,.9]);if(Math.random()<.4)G.fx.muzzle(p0,V(0,0,1),.6)}}
  IM.forEach((o,i)=>{o.count=cnt[i];o.instanceMatrix.needsUpdate=true});IR.count=rn;IR.instanceMatrix.needsUpdate=true;IG.count=gn;IG.instanceMatrix.needsUpdate=true;bl.count=bn;bl.instanceMatrix.needsUpdate=true};
 B.litter=n=>{for(let i=0;i<Math.min(n,ND);i++){const z=rand(27,53);dead.push({x:rand(-42,42),y:slope(z)+.13,z,yaw:rand(6),rx:(Math.random()<.5?1:-1)*PI/2*.98,rz:rand(-.2,.2)})}};
 B.retreat=()=>{for(const c of pla)if(c.st=='run'||c.st=='aim')Object.assign(c,{st:'run',out:1,gx:c.x+rand(-6,6),gz:rand(66,72),sp:rand(3.6,4.6),life:99})};
 B.fallen=()=>{for(const r of rocs){r.st='dead';r.t=rand(-1,1)}for(const c of pla){if(c.st!='off')dead.push({x:c.x,y:slope(c.z)+.13,z:c.z,yaw:c.yaw,rx:-PI/2*.98,rz:0});c.st='off'}while(dead.length>ND)dead.shift()};
 crowd(0,0)};
 const D=new T.Object3D();
 // ---------- 照明彈 ----------
 const ln=G.lights,b0={},stars=[0,1,2].map(()=>{const m=new T.Mesh(new T.SphereGeometry(.42,10,8),new T.MeshBasicMaterial({color:new T.Color(9,8,6),fog:false}));const h=new T.Mesh(new T.PlaneGeometry(90,90),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{k:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);p.xy+=position.xy;gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec2 u;uniform float k;void main(){float d=length(u);float e=exp(-d*d*9.)*.20+exp(-d*d*90.)*.9;gl_FragColor=vec4(vec3(1.,.93,.76)*e*k*smoothstep(1.,.7,d),0.);}'}));h.frustumCulled=false;h.scale.setScalar(1);m.add(h);m.visible=false;grp.add(m);return{m,h,t:99}});
 B.star=(x,z)=>{const s=stars.reduce((a,b)=>a.t>b.t?a:b);s.t=0;s.x=x;s.z=z;s.m.visible=true;G.audio.play('rocket',{p:V(0,2,10),v:.35})};
 // ---------- 砲擊 ----------
 B.impact=(x,z,k=1)=>{const p=V(x,z>54?SEA:slope(z),z);if(z>54){G.fx.flash(p.clone().add(V(0,2,0)),0xcfe0e8,60*k,.25);for(let i=0;i<(low?12:26)*k;i++){const a=rand(6.28),r=rand(1.4);G.fx.part({p:p.clone().add(V(Math.cos(a)*r*.5,0,Math.sin(a)*r*.5)),v:V(Math.cos(a)*r,rand(5,15)*Math.sqrt(k),Math.sin(a)*r),g:9,l:rand(1,1.9),s:rand(.5,1.3)*k,gr:1.1,c:[.34,.38,.40],a:.5,ty:1,dr:.4})}G.audio.play('boom',{p,v:.45})}else{G.fx.boom(p.clone().add(V(0,.4,0)),1.1*k);G.fx.dust(p,V(0,2.4,0),low?8:18,[.30,.27,.22],1.1);G.audio.play('boom',{p,v:.75});B.blast?.(p,4*k)}const d=Math.hypot(x-G.player.pos.x,z-G.player.pos.z);G.player.shake?.(clamp(1.4-d/34)*.55)};
 B.art=0;
 // ---------- 無人機蜂群 ----------
 {const N=low?50:110,m=new Mesher();m.box(0,0,0,.34,.12,.5,[.07,.075,.08]);for(const s of[-1,1])for(const q of[-1,1]){m.box(s*.32,.04,q*.32,.62,.03,.05,[.06,.06,.065],{ry:-s*q*PI/4});m.box(s*.52,.08,q*.52,.5,.01,.05,[.16,.17,.18],{ry:s+q})}const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(m.p,3));q.setAttribute('color',new T.Float32BufferAttribute(m.c,3));q.computeVertexNormals();const o=new T.InstancedMesh(q,SM(),N),e=new T.InstancedMesh(new T.SphereGeometry(.075,6,5),new T.MeshBasicMaterial({color:new T.Color(8,.6,.3),fog:false}),N);o.frustumCulled=e.frustumCulled=false;o.visible=e.visible=false;grp.add(o,e);const L=Array.from({length:N},(_,i)=>({s:i%2,d:rand(2.6),a:rand(6.28),r:rand(2,11),h:rand(-3,4),w:rand(.6,1.5)}));B.sw={o,e,L,t:-1}}
 B.swarm=()=>{B.sw.t=0;B.sw.o.visible=B.sw.e.visible=true};
 // ---------- 每幀 ----------
 const tk=(dt,t)=>{if(!B.on||!B.armed)return;sm.uniforms.t.value=t;
  let fl=0;for(const s of stars){if(s.t>30){s.m.visible=false;continue}s.t+=dt;const u=s.t,y=u<1.6?lerp(6,58,1-Math.pow(1-u/1.6,2)):58-(u-1.6)*1.5,k=u<1.6?0:clamp((u-1.6)*3)*clamp((30-u)/6)*(.86+.14*Math.sin(t*31+s.x));s.m.position.set(s.x+Math.sin(u*.5)*3,y,s.z);s.m.scale.setScalar(u<1.6?.35:1+k*.5);s.h.material.uniforms.k.value=u<1.6?.12:k;fl+=k*.62;if(Math.random()<dt*7)G.fx.part({p:s.m.position.clone(),v:V(.4,.7,0),g:0,l:3.4,s:.6,gr:.6,c:[.3,.28,.24],a:.22,ty:1})}
  B.flare=damp(B.flare,Math.min(1,fl),6,dt);sm.uniforms.fl.value=B.flare;ln.moon.intensity=b0.m*(1+B.flare*1.15);ln.hemi.intensity=b0.h*(1+B.flare*.35);
  for(const s of ships){if(!s.on)continue;const g=s.g;if(s.hit){s.ht+=dt;const u=clamp(s.ht/14),q=s.kind=='roro'?.10:.34;g.position.y=SEA-u*(s.kind=='roro'?3.4:1.9);g.rotation.z=u*q*(s.seed>4?1:-1);g.rotation.x=-u*.10;if(s.f)s.f.z=(s.kind=='roro'?1.6:.9)*(.8+.2*Math.sin(t*11+s.seed));const y=s.kind=='roro'?15:3.2;if(Math.random()<dt*(low?6:15))G.fx.part({p:V(s.x+rand(-2,2),y,s.z+rand(-.22,.22)*s.L),v:V(.5,rand(2,4.5),0),g:-.8,l:rand(.6,1.1),s:rand(1,2.3)*(s.kind=='roro'?2:1),gr:1.1,c:[rand(3,6),rand(1,1.8),.3],a:.6,ty:1});if(Math.random()<dt*(low?2:5))G.fx.part({p:V(s.x,y+2,s.z),v:V(1.3,rand(3,5),0),g:-.3,l:rand(4,7),s:rand(2,3.6)*(s.kind=='roro'?1.8:1),gr:1.7,c:[.045,.042,.04],a:.42,ty:1})}
   else{if(s.back){s.bv=Math.min(17,(s.bv||0)+dt*3);s.z+=s.bv*dt;if(s.z>330){s.on=false;s.g.visible=false}}else if(s.z>s.tz){const v=s.sp*clamp((s.z-s.tz)/12+.12);s.z-=v*dt;if(s.sink&&s.z<s.tz+rand(16,26)){s.hit=1;s.ht=0;const p=V(s.x,3,s.z);G.fx.boom(p,s.kind=='roro'?3.2:2);G.audio.play('boom',{p,v:.9});fireAt(s)}if(Math.random()<dt*6&&s.z<200)G.fx.part({p:V(s.x+rand(-3,3),SEA+.4,s.z-s.L/2),v:V(rand(-2,2),rand(1,2.4),0),g:4,l:.8,s:rand(.4,1),gr:.8,c:[.3,.33,.35],a:.35,ty:1})}g.position.set(s.x,SEA+(s.z>s.tz+.6?Math.sin(t*1.1+s.seed)*.22:.12),s.z);g.rotation.set(Math.sin(t*.9+s.seed)*.014,s.ry,Math.sin(t*.7+s.seed)*.02)}
   if(s.laser?.visible){const p=G.player.pos,a=Math.atan2(-(p.x-s.x),-(p.z-s.z))-s.ry;s.laser.rotation.set(-.105+Math.sin(t*.9+s.seed)*.03,a+Math.sin(t*1.3+s.seed*3)*.20,0,'YXZ')}}
  B.beams.forEach((m,i)=>{const s=[B.roro[0],B.roro[1],B.fish[3]][i];m.visible=s.on&&!s.hit&&s.z<210;if(m.visible){m.position.set(s.x,s.kind=='roro'?24:8,s.z-(s.kind=='roro'?34:0));m.rotation.set(-.09+Math.sin(t*.5+i)*.05,Math.sin(t*.33+i*2.1)*.42-s.x*.006,0,'YXZ')}});
  if(B.fleetL.visible&&B.war){gfT-=dt;if(gfT<0){gfT=rand(.25,1.4);const i=(Math.random()*B.fleetP.length/6|0)*6,p=V(B.fleetP[i],12,B.fleetP[i+2]-8);for(let k=0;k<4;k++)G.fx.part({p:p.clone(),v:V(rand(-4,4),rand(0,4),-6),g:0,l:rand(.1,.3),s:rand(3,8),c:[7,4.4,1.8],a:.9,ty:1})}}
  if(B.art){arT-=dt;if(arT<0){arT=rand(.7,2.4)/B.art;let x=rand(-46,46),z=Math.random()<.55?rand(55,86):rand(26,48);const p=G.player.pos;if(Math.hypot(x-p.x,z-p.z)<9)z+=26;B.impact(x,z,rand(.7,1.2))}}
  crowd(dt,t);
  const q=B.sw;if(q.t>=0){q.t+=dt;const p=G.player.pos;for(let i=0;i<q.L.length;i++){const l=q.L[i],s=B.spec[l.s],u=clamp((q.t-l.d)/4.6),e=u*u*(3-2*u),a=l.a+t*l.w*2,r=l.r*(1.5-e);D.position.set(lerp(s.x,p.x,e)+Math.cos(a)*r,lerp(9,5.4,e)+Math.sin(u*PI)*19+l.h*(1-e*.4)+Math.sin(a*1.7),lerp(s.z+20,p.z+4,e)+Math.sin(a)*r);D.rotation.set(.25,Math.atan2(-(p.x-s.x),-(p.z-s.z)),Math.sin(a)*.4);D.scale.setScalar(u>0?.82:0);D.updateMatrix();q.o.setMatrixAt(i,D.matrix);D.position.y-=.1;D.updateMatrix();q.e.setMatrixAt(i,D.matrix)}q.o.instanceMatrix.needsUpdate=q.e.instanceMatrix.needsUpdate=true}};
 w.tick.push(tk);G.crowd=B;
 B.reveal=()=>{B.fleet.visible=B.fleetL.visible=true};
 // 序幕結束：燈光復原、釋放資源
 B.end=()=>{if(!B.on)return;B.on=false;if(B.armed){ln.moon.intensity=b0.m;ln.hemi.intensity=b0.h}grp.visible=scr.visible=false;w.group.remove(grp);w.group.remove(scr);for(const o of[grp,scr])o.traverse(q=>{q.geometry?.dispose?.();if(q.isInstancedMesh)q.dispose()});B.wall.on=false;B.surf.on=false;w.rebuild();if(G.crowd===B)G.crowd=null};
 return B}
