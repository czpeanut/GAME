// 船艦幾何：序幕船團與終章港口共用
import * as T from 'three';
import {clamp,lerp} from './util.js';
// ---------- 小工具：頂點色方塊與船殼 ----------
export class Mesher{constructor(){this.p=[];this.c=[];this.g=[];this.gc=[];this.sp=[];this.sc=[];this.si=[]}
 // 平滑曲面：grid[i][j]=[x,y,z]，col(i,j) 回傳顏色
 loft(G,col){const q=this.sp.length/3,m=G[0].length;G.forEach((r,i)=>r.forEach((p,j)=>{this.sp.push(...p);this.sc.push(...col(i,j))}));for(let i=0;i<G.length-1;i++)for(let j=0;j<m-1;j++){const a=q+i*m+j,b=a+1,c=a+m,d=c+1;this.si.push(a,b,c,b,d,c)}return this}
 // 平面輪廓拉高：plan=[[x,z]..]
 prism(plan,y0,y1,col,o={}){const n=plan.length,t=o.in||0,cx=o.cx||0,cz=o.cz||0,up=plan.map(([x,z])=>[x-Math.sign(x-cx)*t,z-Math.sign(z-cz)*t*(o.zk??1)]);for(let i=0;i<n;i++){const a=plan[i],b=plan[(i+1)%n],c=up[(i+1)%n],d=up[i];this.quad([a[0],y0,a[1]],[b[0],y0,b[1]],[c[0],y1,c[1]],[d[0],y1,d[1]],col)}for(let i=1;i<n-1;i++)this.quad([up[0][0],y1,up[0][1]],[up[i][0],y1,up[i][1]],[up[i+1][0],y1,up[i+1][1]],[up[0][0],y1,up[0][1]],o.top||col.map(v=>v*.7));return this}
 quad(a,b,c,d,col,glow){const P=glow?this.g:this.p,C=glow?this.gc:this.c;for(const v of[a,b,c,a,c,d]){P.push(...v);C.push(...col)}return this}
 box(x,y,z,w,h,d,col,o={}){const cs=Math.cos(o.ry||0),sn=Math.sin(o.ry||0),q=(i,j,k)=>{const X=i*w/2*(j>0?(o.tx??1):1),Z=k*d/2*(j>0?(o.tz??1):1)+(j>0?(o.sh||0):0);return[x+X*cs+Z*sn,y+(j>0?h:0),z-X*sn+Z*cs]};const A=q(-1,-1,1),B=q(1,-1,1),C=q(1,1,1),D=q(-1,1,1),E=q(1,-1,-1),F=q(-1,-1,-1),G=q(-1,1,-1),H=q(1,1,-1),k=o.glow,dk=col.map(v=>v*.82);return this.quad(A,B,C,D,col,k).quad(E,F,G,H,col,k).quad(B,E,H,C,dk,k).quad(F,A,D,G,dk,k).quad(D,C,H,G,col.map(v=>v*1.12),k)}
 // 船殼：船首朝 -z；flat=平頭登陸艇
 hull(L,W,H,dr,col,bot,o={}){const n=14,S=[];for(let i=0;i<=n;i++){const u=i/n,z=-L/2+L*u,b=o.flat?W/2*(u<.08?.93:1):W/2*Math.min(1,Math.pow(clamp(u/(o.bow||.28)),.62))*(u>.9?1-(u-.9)*1.2:1),sh=H*(1+(o.sheer??.35)*Math.pow(Math.max(0,1-u/.4),2)),rk=(o.flat?.05:.16)*L*Math.max(0,1-u/.2);S.push([[-b,sh,z],[-b*.93,.35,z+rk*.45],[-b*.55,-dr,z+rk],[b*.55,-dr,z+rk],[b*.93,.35,z+rk*.45],[b,sh,z]])}
  for(let i=0;i<n;i++)for(let k=0;k<5;k++)this.quad(S[i][k],S[i][k+1],S[i+1][k+1],S[i+1][k],k==0||k==4?col:bot);
  for(let i=0;i<n;i++)if(o.deck!==0)this.quad(S[i][0].map((v,q)=>q==1?v-.25:v),S[i+1][0].map((v,q)=>q==1?v-.25:v),S[i+1][5].map((v,q)=>q==1?v-.25:v),S[i][5].map((v,q)=>q==1?v-.25:v),(o.dc||[.16,.15,.14]));
  for(const e of[0,n]){const s=S[e];this.quad(s[0],s[1],s[4],s[5],col);this.quad(s[1],s[2],s[3],s[4],bot)}return this}
 build(){const g=new T.Group(),mk=(p,c,m)=>{const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setAttribute('color',new T.Float32BufferAttribute(c,3));q.computeVertexNormals();const o=new T.Mesh(q,m);g.add(o);return o};if(this.p.length)mk(this.p,this.c,SM());if(this.sp.length){const o=mk(this.sp,this.sc,SM());o.geometry.setIndex(this.si);o.geometry.computeVertexNormals()}if(this.g.length)mk(this.g,this.gc,GM());return g}}
let _s,_g;export const SM=()=>_s||(_s=Object.assign(new T.MeshStandardMaterial({vertexColors:true,roughness:.78,metalness:.15,side:T.DoubleSide,fog:false,color:0xb8bcc4}),{_shared:true})),GM=()=>_g||(_g=Object.assign(new T.MeshBasicMaterial({vertexColors:true}),{_shared:true}));

export const WARM=[2.6,1.75,.8],COOL=[1.3,1.8,2.2],REDL=[3.2,.25,.15];

// ---------- 客貨滾裝船：全長 132、寬 22；船首朝 -z，水線在 y=0；open=艏門掀起並放下跳板 ----------
export function ropax(m,v=0,open=true){const L=132,H=L/2,W=11,DK=10.4;
 const HC=[[.085,.13,.21],[.50,.50,.47],[.30,.07,.06]][v%3],BAND=[[.55,.55,.51],[.10,.20,.34],[.55,.55,.51]][v%3],BOT=[.23,.065,.05],WH=[.60,.60,.565],WD=[.50,.50,.47];
 const D0=4.6;                                    // 艏門半寬
 // 船殼：由龍骨到主甲板七層，越高船首越往前伸、越寬（外飄）
 const lv=[[-3.2,.52,.80],[-1.2,.86,.90],[.35,.93,.955],[2.6,.965,.97],[5.4,.985,.985],[8.2,1,1],[DK,1,1]],N=26;
 const prof=(j,u)=>{const[y,bk,sk]=lv[j],rake=(1-(y+3.2)/(DK+3.2))*9,ent=open?30-j*2:34-j*2.6;   // 進水段長度：上層短而飽滿
  const z0=-H+(open?7+rake*.35:rake),s=clamp((u*L)/ent),b0=open?D0+.35+Math.max(0,j-3)*.12:0,t=Math.pow(Math.sin(s*Math.PI/2),j<3?1.15:.92);let b=b0+(W*bk-b0)*t;
  const e=clamp((u-.86)/.14);b*=1-e*e*(j<3?.30:.05);const zz=z0+(H-z0-(j<3?(3-j)*1.5:0))*u;return[b,y,zz]};
 const us=[];for(let i=0;i<=N;i++)us.push(i<14?.30*Math.pow(i/14,1.25):.30+.70*(i-14)/(N-14));
 for(const s of[-1,1])m.loft(us.map(u=>lv.map((q,j)=>{const p=prof(j,u);return[p[0]*s,p[1],p[2]]})),(i,j)=>j<2?BOT:HC);
 {// 船底、艉板、甲板
  const bl=us.map(u=>prof(0,u));for(let i=0;i<N;i++){const a=bl[i],b=bl[i+1];m.quad([-a[0],a[1],a[2]],[a[0],a[1],a[2]],[b[0],b[1],b[2]],[-b[0],b[1],b[2]],BOT);const c=prof(6,us[i]),d=prof(6,us[i+1]);m.quad([-c[0],DK-.5,c[2]],[c[0],DK-.5,c[2]],[d[0],DK-.5,d[2]],[-d[0],DK-.5,d[2]],[.10,.13,.12])}
  const T=lv.map((q,j)=>prof(j,1));for(let j=0;j<6;j++)m.quad([-T[j][0],T[j][1],T[j][2]],[T[j][0],T[j][1],T[j][2]],[T[j+1][0],T[j+1][1],T[j+1][2]],[-T[j+1][0],T[j+1][1],T[j+1][2]],j<2?BOT:HC);m.box(0,1,H+.02,13,6.6,.1,HC.map(c=>c*.7))}
 // 船側飾帶與護舷
 for(const s of[-1,1])for(let i=0;i<N;i++){const P=(u,y)=>{const a=prof(5,u),b=prof(6,u),t=(y-8.2)/(DK-8.2);return[(lerp(a[0],b[0],t)+.12)*s,y,lerp(a[2],b[2],t)-.05]};m.quad(P(us[i],8.5),P(us[i+1],8.5),P(us[i+1],9.5),P(us[i],9.5),BAND);const c=prof(3,us[i]),d=prof(3,us[i+1]);m.quad([(c[0]+.22)*s,2.4,c[2]],[(d[0]+.22)*s,2.4,d[2]],[(d[0]+.22)*s,2.8,d[2]],[(c[0]+.22)*s,2.8,c[2]],HC.map(q=>q*.55))}
 if(open){const zf=-H+7,Z=j=>prof(j,0)[2],zi=zf+17;
  // 艏門：車艙開口（門框、內牆、頂燈、裡面的車）
  const IN=[.055,.058,.06];m.quad([-D0,.9,zf+4],[D0,.9,zf+4],[D0,.9,zi],[-D0,.9,zi],[.09,.09,.09]);m.quad([-D0,7.6,zf+1.5],[D0,7.6,zf+1.5],[D0,7.6,zi],[-D0,7.6,zi],IN);for(const s of[-1,1])m.quad([s*D0,.9,zf+4],[s*D0,.9,zi],[s*D0,7.6,zi],[s*D0,7.6,zf+1.5],IN);m.quad([-D0,.9,zi],[D0,.9,zi],[D0,7.6,zi],[-D0,7.6,zi],[.035,.036,.04]);
  for(let k=0;k<4;k++)m.box(0,7.35,zf+4+k*3.4,5.6,.12,.35,[2.2,1.7,1.0],{glow:1});
  for(const[x,z]of[[-2.1,zf+9.5],[2.1,zf+12.5]]){m.box(x,1.5,z,2.7,1.5,6,[.15,.17,.12],{tz:.9});m.box(x,3,z+.8,1.9,1,2.4,[.13,.15,.11],{tx:.8,tz:.8});for(const s of[-1,1])m.box(x+s*.95,2.1,z-3.02,.34,.26,.05,[3.4,3,2.2],{glow:1})}
  // 門楣到甲板的船首面、兩側門柱
  m.quad([-prof(5,0)[0],7.6,zf+1.6],[prof(5,0)[0],7.6,zf+1.6],[prof(6,0)[0],DK,zf],[-prof(6,0)[0],DK,zf],HC);for(const s of[-1,1])m.box(s*(D0+.18),.6,zf+2.4,.5,7.2,1.6,HC.map(c=>c*.75));
  for(let k=0;k<9;k++)m.box(-4+k,7.62,zf+1.45,.5,.34,.08,k%2?[.52,.42,.06]:[.05,.05,.05]);
  // 掀起的艏門罩：船首尖端繞門楣鉸鏈往上翻
  {const A=1.02,hy=DK+.2,hz=zf+1.4,rot=(x,y,z)=>{const Y=y-DK,Q=z-hz;return[x,hy+Y*Math.cos(A)-Q*Math.sin(A),hz+Q*Math.cos(A)+Y*Math.sin(A)]};const ns=9,G=[];for(let i=0;i<=ns;i++){const a=-Math.PI/2+Math.PI*i/ns,r=[];for(let j=0;j<=4;j++){const f=j/4,y=DK-7.6*f,w=(D0+.9)*(1-.10*f),d=(10.2-5.2*f);r.push(rot(Math.sin(a)*w,y,hz-Math.pow(Math.cos(a),1.25)*d))}G.push(r)}m.loft(G,(i,j)=>j==0?HC.map((c,k)=>c*.5+BAND[k]*.5):HC);
   // 罩子上緣封板與液壓桿
   for(let i=0;i<ns;i++){const a=G[i][0],b=G[i+1][0],c=rot(0,DK,hz);m.quad(a,b,c,c,HC.map(q=>q*.6))}for(const s of[-1,1]){const p=rot(s*4.4,DK-3,hz-1.6);m.quad([s*5,DK,zf+3],[s*5.35,DK,zf+3],[p[0]+.3,p[1],p[2]],[p[0],p[1],p[2]],[.42,.42,.40])}}
  // 跳板：兩節，邊緣有黃黑警示
  const R=[[.9,zf+4.2],[.35,zf-3],[-1.5,zf-19]],w=[4.3,4.2,3.9];for(let k=0;k<2;k++){const[a,za]=R[k],[b,zb]=R[k+1],p=w[k],q=w[k+1];m.quad([-p,a,za],[p,a,za],[q,b,zb],[-q,b,zb],[.16,.165,.16]);m.quad([-p,a-.45,za],[p,a-.45,za],[q,b-.3,zb],[-q,b-.3,zb],[.07,.07,.07]);for(const s of[-1,1]){m.quad([s*p,a+.35,za],[s*p,a-.45,za],[s*q,b-.3,zb],[s*q,b+.3,zb],[.40,.32,.06]);const n=k?9:4;for(let i=0;i<n;i++){const t=(i+.5)/n;m.box(0,lerp(a,b,t)+.02,lerp(za,zb,t),lerp(p,q,t)*1.7,.05,.14,[.25,.25,.23])}}}
  for(const s of[-1,1])m.quad([s*5,7.4,zf+1.4],[s*5.12,7.4,zf+1.4],[s*4.25,.2,zf-4],[s*4.1,.2,zf-4],[.2,.2,.2])}
 // 首樓欄杆、錨機、錨
 for(const s of[-1,1]){for(let i=0;i<13;i++){const a=prof(6,us[i]),b=prof(6,us[i+1]);m.quad([a[0]*s,DK,a[2]],[b[0]*s,DK,b[2]],[b[0]*s,DK+1.05,b[2]],[a[0]*s,DK+1.05,a[2]],HC)}m.box(s*4,DK-.4,-H+17,1.6,1.4,2.2,[.17,.24,.20]);m.box(s*(prof(4,.06)[0]+.1),5.4,prof(4,.06)[2],.35,1.7,1.1,[.06,.06,.065])}
 // ---------- 上層建築：四層客艙，正面圓弧並逐層內縮 ----------
 const F=-H+25,B=H-9,plan=(w,f,b)=>[[-w,b],[-w,f+4.5],[-w*.80,f+1.5],[-w*.42,f+.25],[w*.42,f+.25],[w*.80,f+1.5],[w,f+4.5],[w,b]];
 const win=(a,b,y,h,n,k,out=.07)=>{const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),nx=dz/l*out*k,nz=-dx/l*out*k;for(let i=0;i<n;i++){const t0=(i+.24)/n,t1=(i+.76)/n,r=Math.abs(Math.sin(i*12.9+y*7.7+v*3.1+a[0]))%1,lit=r>.60,c=lit?(r>.9?[1.9,1.9,1.6]:[1.9,1.25,.55]):[.045,.06,.07];m.quad([a[0]+dx*t0+nx,y,a[1]+dz*t0+nz],[a[0]+dx*t1+nx,y,a[1]+dz*t1+nz],[a[0]+dx*t1+nx,y+h,a[1]+dz*t1+nz],[a[0]+dx*t0+nx,y+h,a[1]+dz*t0+nz],c,lit)}};
 const decks=[[DK,13.4,W,F,B],[13.4,16.3,W,F+.7,B],[16.3,19.2,W-1.5,F+1.5,B-7],[19.2,22,W-1.5,F+2.6,B-15]];
 decks.forEach(([y0,y1,w,f,b],i)=>{const p=plan(w,f,b);m.prism(p,y0,y1,i%2?WD:WH,{});const q=plan(w+.3,f-.35,b+.3);m.prism(q,y1-.22,y1+.02,WH.map(c=>c*1.08),{top:[.16,.19,.18]});for(let k=2;k<5;k++)win(p[k],p[k+1],y0+1.15,1.05,k==3?6:2,1);win(p[1],p[2],y0+1.15,1.05,2,1);win(p[5],p[6],y0+1.15,1.05,2,1);const n=i==2?16:Math.round((b-f)/3.1);if(i!=2){win(p[6],p[7],y0+1.15,.95,n,1);win(p[0],p[1],y0+1.15,.95,n,1)}});
 // 救生艇甲板：兩舷內凹，掛橘色救生艇
 for(const s of[-1,1])for(let k=0;k<6;k++){const z=F+20+k*11.2;m.box(s*(W-.55),17.1,z,2.1,1.0,7.2,[.62,.20,.045],{tx:1,tz:1});m.box(s*(W-.55),18.1,z,1.9,.85,6.6,[.66,.24,.06],{tx:.6,tz:.8});m.box(s*(W-.55),16.6,z,1.3,.5,6,[.52,.51,.47]);for(const e of[-1,1])m.box(s*(W-.6),16.3,z+e*2.7,.28,3.3,.28,WH)}
 // 駕駛台：全寬翼台、連續前窗
 {const f=F+2.2,p=plan(W-1,f,f+10);m.prism(p,22,25.6,WH,{});m.box(0,22,f+5.4,W*2+2.6,2.1,3,WH);m.box(0,24.1,f+5.4,W*2+2.6,1.2,2.9,[.05,.065,.075]);m.box(0,25.3,f+5.4,W*2+3,.35,3.4,WH);for(let k=1;k<6;k++){const a=p[k],b=p[k+1],n=k==3?7:2;const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),nx=dz/l*.09,nz=-dx/l*.09;for(let i=0;i<n;i++){const t0=(i+.07)/n,t1=(i+.93)/n,c=k==3&&i%3==1?[.75,1.0,.85]:[.05,.075,.085];m.quad([a[0]+dx*t0+nx,23.5,a[1]+dz*t0+nz],[a[0]+dx*t1+nx,23.5,a[1]+dz*t1+nz],[a[0]+dx*t1+nx,24.95,a[1]+dz*t1+nz],[a[0]+dx*t0+nx,24.95,a[1]+dz*t0+nz],c,c[0]>.5)}}m.prism(plan(W-.6,f-.4,f+10.4),25.6,25.95,WH,{top:[.24,.25,.24]});
  // 雷達桅
  m.box(0,25.9,f+7,1.5,6.5,1.5,WH,{tx:.45,tz:.45});m.box(0,30,f+7,6.4,.22,.3,WH);m.box(0,31.2,f+6.2,3.6,.35,.4,[.5,.5,.47]);m.box(0,28.4,f+5.7,2.6,.3,.4,[.5,.5,.47]);m.box(0,32.4,f+7,.18,4.4,.18,WH);m.box(0,36.7,f+7,.45,.4,.45,REDL,{glow:1});for(const s of[-1,1]){m.box(s*4.6,25.95,f+8,2,1.7,2,[.62,.62,.60],{tx:.7,tz:.7});m.box(s*(W+1.1),25.7,f+5.4,.4,.4,.4,s<0?[3,.2,.15]:[.2,2.4,.5],{glow:1})}}
 // 煙囪與艉部甲板
 {const z=B-24;for(const s of[-1,1]){m.box(s*4.4,21.9,z,3.6,8.2,7,HC,{tx:.88,tz:.80,sh:1.1});m.box(s*4.4,26,z+.75,3.62,1.7,6.7,BAND,{tx:.97,tz:.95,sh:.2});m.box(s*4.4,30,z+1.1,1.6,1.6,2.6,[.05,.05,.05])}m.box(0,21.9,z-9,9,2.2,8,WD);m.box(0,19.2,B-10,14,2.4,6,WD)}
 for(const s of[-1,1])for(let i=0;i<18;i++){const z=F+8+i*4.7;if(z<B-16)m.box(s*(W-1.3),22,z,.1,1.05,.1,WH)}
 for(const s of[-1,1])m.quad([s*(W-1.3),22.95,F+8],[s*(W-1.3),23.07,F+8],[s*(W-1.3),23.07,B-16],[s*(W-1.3),22.95,B-16],WH);
 return m}
