// 盾牌：riot 鎮暴盾（透明聚碳酸酯）、bps 重型防彈盾（黑色、上方有觀察窗）。原點在盾面中央，正面朝 -z
import * as T from 'three';
const C={};
const txt=(W,H,f)=>{const c=document.createElement('canvas');c.width=W;c.height=H;f(c.getContext('2d'),W,H);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;t._keep=true;return t};
const std=(c,r=.6,m=0,o={})=>{const q=new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,...o});q._shared=true;return q};
const FT='"ST Sans","Noto Sans TC",sans-serif';
// 圓弧片：寬 w、高 h、彎曲半徑 R
const arc=(w,h,R,nx=14,ny=1,y0=-h/2)=>{const g=new T.PlaneGeometry(w,h,nx,ny),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i)/R;p.setXYZ(i,Math.sin(a)*R,p.getY(i)+y0+h/2,R-Math.cos(a)*R)}g.rotateY(Math.PI);for(let i=0;i<p.count;i++)p.setZ(i,-p.getZ(i));g.computeVertexNormals();g._sharedGeo=true;return g};
export function shieldMesh(k,fp){const g=new T.Group(),add=(q,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const e=new T.Mesh(q,m);e.position.set(x,y,z);e.rotation.set(rx,ry,rz);e.castShadow=!m.transparent;g.add(e);return e},K=C[k]=C[k]||{};
 K.dk=K.dk||std(0x14171a,.55,.1);K.gr=K.gr||std(0x2a2e31,.8);
 if(k=='riot'){const W=.56,H=.94,R=.62;K.pc=K.pc||std(0xb9d2da,.16,0,{transparent:true,opacity:.20,side:T.DoubleSide,depthWrite:false,envMapIntensity:1.8});
  K.lb=K.lb||new T.MeshStandardMaterial({map:txt(512,150,(c,w,h)=>{c.fillStyle='#1b2f55';c.fillRect(0,0,w,h);c.fillStyle='#eef2f4';c.textAlign='center';c.textBaseline='middle';c.font=`900 ${h*.62}px ${FT}`;c.fillText('警 察',w*.34,h*.54);c.font=`800 ${h*.36}px sans-serif`;c.fillText('POLICE',w*.76,h*.55);for(let i=0;i<60;i++){c.fillStyle=`rgba(210,214,214,${Math.random()*.35})`;c.fillRect(Math.random()*w,Math.random()*h,Math.random()*46,1.5)}}),roughness:.6,side:T.DoubleSide});K.lb._shared=true;
  // 刮痕
  K.sc=K.sc||new T.MeshStandardMaterial({map:txt(512,860,(c,w,h)=>{c.clearRect(0,0,w,h);for(let i=0;i<70;i++){c.strokeStyle=`rgba(240,246,248,${.10+Math.random()*.35})`;c.lineWidth=.8+Math.random()*1.8;c.beginPath();const x=Math.random()*w,y=Math.random()*h,a=Math.random()*6.3,l=20+Math.random()*130;c.moveTo(x,y);c.quadraticCurveTo(x+Math.cos(a)*l*.5+6,y+Math.sin(a)*l*.5,x+Math.cos(a)*l,y+Math.sin(a)*l);c.stroke()}}),transparent:true,opacity:.7,side:T.DoubleSide,depthWrite:false,roughness:.9});K.sc._shared=true;
  K.g=K.g||{a:arc(W,H,R),l:arc(W*.80,.155,R),s:arc(W,H,R)};const p=add(K.g.a,K.pc);p.renderOrder=3;add(K.g.s,K.sc,0,0,-.002).renderOrder=4;add(K.g.l,K.lb,0,.03,-.004);
  // 黑色包邊
  const e=(x)=>{const a=x/R;return[Math.sin(a)*R,-(0)+(R-Math.cos(a)*R)]};const edge=(pts)=>{for(let i=1;i<pts.length;i++){const a=new T.Vector3(...pts[i-1]),b=new T.Vector3(...pts[i]),m=a.clone().add(b).multiplyScalar(.5),L=a.distanceTo(b),q=add(new T.CylinderGeometry(.0075,.0075,L+.008,6),K.dk,m.x,m.y,m.z);q.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.sub(a).normalize())}};
  const N=8,top=[],bot=[];for(let i=0;i<=N;i++){const[x,z]=e(-W/2+W*i/N);top.push([x,H/2,z]);bot.push([x,-H/2,z])}edge(top);edge(bot);edge([top[0],bot[0]]);edge([top[N],bot[N]]);
  add(new T.BoxGeometry(.18,.07,.016),K.gr,0,-.05,.045);add(new T.CylinderGeometry(.013,.013,.15,10),K.dk,.0,-.05,.105,0,0,Math.PI/2);for(const s of[-1,1])add(new T.BoxGeometry(.014,.02,.06),K.dk,s*.075,-.05,.078)}
 else{const W=.60,H=1.02,R=1.5;K.bk=K.bk||std(0x16191b,.72,.05,{side:T.DoubleSide});K.gl=K.gl||std(0x5f7f86,.08,.1,{transparent:true,opacity:.34,side:T.DoubleSide,depthWrite:false,envMapIntensity:2});
  K.lb=K.lb||new T.MeshStandardMaterial({map:txt(512,190,(c,w,h)=>{c.fillStyle='#16191b';c.fillRect(0,0,w,h);c.fillStyle='#e6e8e6';c.textAlign='center';c.textBaseline='middle';c.font=`900 ${h*.52}px ${FT}`;c.fillText('海　巡',w/2,h*.40);c.font=`700 ${h*.20}px sans-serif`;c.fillText('COAST GUARD',w/2,h*.80);for(let i=0;i<50;i++){c.fillStyle=`rgba(40,42,42,${Math.random()*.6})`;c.fillRect(Math.random()*w,Math.random()*h,Math.random()*40,2)}}),roughness:.8,side:T.DoubleSide});K.lb._shared=true;
  // 盾體分四塊，中間留觀察窗
  const wy=.27,wh=.13,ww=.34;K.g=K.g||{b:arc(W,wy-wh/2+H/2,R,10,1,-H/2),t:arc(W,H/2-wy-wh/2,R,10,1,wy+wh/2),s:new T.BoxGeometry((W-ww)/2,wh,.012),w:arc(ww,wh,R,4,1,wy-wh/2),l:arc(.40,.15,R)};
  for(const q of[K.g.b,K.g.t]){add(q,K.bk);add(q,K.bk,0,0,.016)}for(const s of[-1,1])add(K.g.s,K.bk,s*(ww/2+(W-ww)/4),wy,.022);add(K.g.w,K.gl,0,0,.004).renderOrder=3;for(const s of[-1,1]){add(new T.BoxGeometry(ww+.04,.018,.03),K.dk,0,wy+s*(wh/2+.006),.006);add(new T.BoxGeometry(.018,wh,.03),K.dk,s*(ww/2+.008),wy,.008);add(new T.BoxGeometry(.022,H,.03),K.gr,s*W/2,0,.030)}for(const s of[-1,1])add(new T.BoxGeometry(W,.022,.03),K.gr,0,s*H/2,.018);
  add(K.g.l,K.lb,0,-.02,-.004);for(const s of[-1,1])for(const y of[-.42,-.20,.08,.43]){const b=add(new T.CylinderGeometry(.008,.008,.01,8),K.gr,s*.24,y,.010);b.rotation.x=Math.PI/2}
  add(new T.BoxGeometry(.22,.10,.02),K.gr,0,-.05,.04);add(new T.CylinderGeometry(.015,.015,.16,10),K.dk,0,-.05,.11,0,0,Math.PI/2);for(const s of[-1,1])add(new T.BoxGeometry(.016,.024,.07),K.dk,s*.08,-.05,.08)}
 return g}
