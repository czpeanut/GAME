// 高屏溪這類寬河床：濁水分股繞過沙洲，水面紋路順著河道流、遇到橋墩與淺灘起白沫；沙洲長芒草、擱著漂流木
import * as T from 'three';
import {texSet,canvasTex} from './textures.js';
import {clamp,lerp} from './util.js';
const ss=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)},fr=v=>v-Math.floor(v),h1=(x,y)=>{let a=fr(x*123.34),b=fr(y*456.21);const d=a*(a+45.32)+b*(b+45.32);return fr((a+d)*(b+d))},
 vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,f=u*u*(3-2*u),g=v*v*(3-2*v);return lerp(lerp(h1(i,j),h1(i+1,j),f),lerp(h1(i,j+1),h1(i+1,j+1),f),g)},fb=(x,y)=>vn(x,y)*.52+vn(x*2.07+5.2,y*2.07+1.3)*.27+vn(x*4.3+9.1,y*4.3+3.7)*.14+vn(x*9.1,y*9.1)*.07;
const GL=`float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}`;
// o：z0,z1 兩岸（河沿 -x 方向流）、y 水面、piers:{x:[...],z0,dz,n,r}、sd 種子
export function river(w,o){const{z0,z1,y}=o,LO=!!w.G.q.low,XM=o.xm||420,nx=LO?96:176,nz=LO?64:132,X=[],Z=[];for(let i=0;i<=nx;i++){const t=i/nx*2-1;X.push(Math.sign(t)*XM*(Math.abs(t)*.22+Math.pow(Math.abs(t),2.3)*.78))}for(let j=0;j<=nz;j++)Z.push(lerp(z0,z1,j/nz));const sd=o.sd||0;
 // 河床高度：沿水流拉長的沙洲、兩岸堤坡
 const bed=(x,z)=>{const wx=x+(fb(x*.013+sd,z*.013)-.5)*46,wz=z+(fb(x*.011+31+sd,z*.02+7)-.5)*34,n=fb(wx*.0105+3+sd,wz*.036+11),f=vn(x*.21,z*.33)*.6+vn(x*.7,z*.9)*.25,b=ss(.485,.60,n),d=Math.min(z1-z,z-z0)+(n-.5)*22;return{h:y-1.25+b*1.75+ss(.60,.74,n)*.85+(f-.42)*.34*(.35+b)+ss(30,3,d)*(-y+.95),n,b}};
 const N=(nx+1)*(nz+1),H=new Float32Array(N),P=new Float32Array(N*3),C=new Float32Array(N*3),W=new Float32Array(N*3),F=new Float32Array(N*3),I=[],IW=[],at=(i,j)=>j*(nx+1)+i,gr=[];
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const k=at(i,j),x=X[i],z=Z[j],q=bed(x,z);H[k]=q.h;P.set([x,q.h,z],k*3);W.set([x,y,z],k*3);const a=q.h-y,wet=ss(.32,.02,a),g=ss(.42,1.05,a+(fb(x*.05+2,z*.07)-.5)*1.5),s=.82+fb(x*.09,z*.12+4)*.42,c=[lerp(.60,.33,g)*s,lerp(.53,.33,g)*s,lerp(.415,.205,g)*s];for(let e=0;e<3;e++)C[k*3+e]=lerp(c[e],[.27,.235,.185][e],wet);if(g>.35&&a<4.5)gr.push([k,g])}
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const k=at(i,j),i0=Math.max(0,i-1),i1=Math.min(nx,i+1),j0=Math.max(0,j-1),j1=Math.min(nz,j+1),gx=(H[at(i1,j)]-H[at(i0,j)])/(X[i1]-X[i0]),gz=(H[at(i,j1)]-H[at(i,j0)])/(Z[j1]-Z[j0]),d=y-H[k],l=Math.hypot(gx,gz)+1e-5,ux=gx/l,uz=gz/l,m=ss(.01,.10,l)*ss(1.3,.2,d);let fx=-1,fz=0;const q=Math.max(0,fx*ux+fz*uz);fx-=ux*q*m;fz-=uz*q*m+ux*uz*m*.5;const L=Math.hypot(fx,fz)||1,v=clamp(d/1.0,.12,1)*(.75+.5*ss(1.1,.3,d));F.set([fx/L*v,fz/L*v,d],k*3)}
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=at(i,j),b=a+1,c=a+nx+1,d=c+1,t=[a,c,b,b,c,d];I.push(...t);if(Math.min(H[a],H[b],H[c],H[d])<y+.05)IW.push(...t)}
 const geo=(p,ix)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g};
 // ---- 河床 ----
 const tx=texSet('sand',LO?256:512),bm=new T.MeshStandardMaterial({map:tx.map,normalMap:LO?null:tx.normalMap,roughness:1,vertexColors:true});bm.normalScale?.set(.7,.7);const bg=geo(P,I),uv=new Float32Array(N*2);for(let k=0;k<N;k++){uv[k*2]=P[k*3]/5.3;uv[k*2+1]=P[k*3+2]/5.3}bg.setAttribute('uv',new T.BufferAttribute(uv,2));bg.setAttribute('color',new T.BufferAttribute(C,3));
 bm.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=position;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW;'+GL).replace('#include <map_fragment>',`vec2 u1=vMapUv,u2=mat2(.82,.57,-.57,.82)*vMapUv*.43+3.7;float mk=smoothstep(.35,.65,vn(vW.xz*.11)*.7+vn(vW.xz*.37)*.3);vec3 tc=mix(texture2D(map,u1).rgb,texture2D(map,u2).rgb,mk);float lum=dot(tc,vec3(.33));diffuseColor.rgb*=mix(vec3(lum),tc,.55)*1.35;
  // 水退下去留下的一圈圈水痕、龜裂的泥面
  float hh=vW.y-(${y.toFixed(2)});float rg=sin(hh*62.+vn(vW.xz*.5)*5.);diffuseColor.rgb*=1.-.16*smoothstep(.55,1.,rg)*smoothstep(.9,.1,hh);diffuseColor.rgb*=.86+.28*vn(vW.xz*vec2(.5,1.7));`).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>\nroughnessFactor=mix(.34,1.,smoothstep(.02,.26,vW.y-(${y.toFixed(2)})));`)};bm.customProgramCacheKey=()=>'riverbed'+y;
 const B=new T.Mesh(bg,bm);B.receiveShadow=true;w.add(B);
 // ---- 水面 ----
 const U={tm:{value:0},pr:{value:new T.Vector4(o.piers?.z0??0,o.piers?.dz??1e4,o.piers?.r??1,o.piers?1:0)},px:{value:new T.Vector2(...(o.piers?.x||[0,0]))},pn:{value:o.piers?.n||0}},wm=new T.MeshStandardMaterial({color:0xffffff,roughness:.2,metalness:0,transparent:true,envMapIntensity:.45});const wg=geo(W,IW);wg.setAttribute('flow',new T.BufferAttribute(F,3));
 wm.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 flow;varying vec3 vF;varying vec3 vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvF=flow;vW=position;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vF;varying vec3 vW;uniform float tm,pn;uniform vec4 pr;uniform vec2 px;${GL}
float hw(vec2 p){return vn(p*vec2(.42,1.15))*.55+vn(p*vec2(1.25,2.9)+7.3)*.30${LO?'':'+vn(p*vec2(3.4,6.8)+2.1)*.15'};}
float st(vec2 p){return vn(p*vec2(.16,1.5))*.6+vn(p*vec2(.62,4.2)+4.)*.4;}
vec2 wake(vec2 q,float x0,float r){float s=x0-q.x,c=1.1+max(s,0.)*.20,d=abs(q.y);float a=smoothstep(.62,0.,abs(d-c))*step(0.,s)*exp(-s*.060);float k=smoothstep(1.25+s*.03,.2,d)*step(.4,s)*exp(-s*.11);float R=length(q-vec2(x0,0.));float b=smoothstep(r+.95,r+.15,R)*smoothstep(-.6,.9,q.x-x0);return vec2(max(a*.75,b),k);}`)
  .replace('#include <map_fragment>',`vec2 fl=vF.xy;float sp=length(fl),dp=max(vF.z,0.);vec2 P=vW.xz;
float c0=fract(tm*.30),c1=fract(tm*.30+.5),w0=1.-abs(c0*2.-1.),adv=8.6;vec2 A=P-fl*adv*(c0-.5),D=P-fl*adv*(c1-.5)+vec2(13.7,5.1);
vec2 wk=vec2(0.);if(pr.w>.5){float zc=clamp(floor((pr.x-P.y)/pr.y+.5),0.,pn-1.);vec2 q=vec2(P.x,P.y-(pr.x-zc*pr.y));wk=max(wake(q,px.x,pr.z),wake(q,px.y,pr.z));}
float e=.11,hA=hw(A),hD=hw(D);vec2 gA=vec2(hw(A+vec2(e,0.))-hA,hw(A+vec2(0.,e))-hA)/e,gD=vec2(hw(D+vec2(e,0.))-hD,hw(D+vec2(0.,e))-hD)/e;vec2 gr=mix(gD,gA,w0);float far=exp(-length(vViewPosition)*.012),rf=smoothstep(.75,.25,dp)*smoothstep(.05,.2,dp);
gr*=(.16+.30*sp+.30*rf+.55*wk.y+.35*wk.x)*(.25+.75*far);
float s0=mix(st(D),st(A),w0);
// 濁水：深處灰褐，近岸泥黃，順流的深淺水紋
vec3 mud=mix(vec3(.250,.172,.092),vec3(.118,.082,.046),smoothstep(.05,1.1,dp));mud*=.72+.62*s0;
float fo=smoothstep(.62,.80,s0*.75+hA*w0*.25+hD*(1.-w0)*.25+rf*.20*sp);fo*=.16*sp+.8*rf;
float ed=smoothstep(.17,.02,dp)*smoothstep(.30,.62,mix(hD,hA,w0)+.18*sin(tm*1.3+P.x*.4+P.y*.7));
fo=clamp(fo+ed*.65+wk.x*smoothstep(.28,.6,s0+.12)+wk.y*smoothstep(.46,.70,mix(hD,hA,w0)+.06)*.8,0.,1.)*(.3+.7*far);
diffuseColor.rgb=mix(mud,vec3(.50,.43,.32),fo*.62);diffuseColor.a=smoothstep(.0,.10,dp)*mix(.86,1.,smoothstep(.1,.5,dp));`)
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(.20,.85,fo)+.10*(1.-far);')
  .replace('#include <normal_fragment_maps>','normal=normalize((viewMatrix*vec4(-gr.x,1.,-gr.y,0.)).xyz);')};wm.customProgramCacheKey=()=>'river'+LO;
 const M=new T.Mesh(wg,wm);M.receiveShadow=true;M.renderOrder=1;w.add(M);
 // ---- 芒草 ----
 let r=(()=>{let s=77+sd*13|0;return()=>(s=(s*16807)%2147483647)/2147483647})();for(let i=0;i<5;i++)r();
 {const tex=canvasTex(512,512,g=>{g.clearRect(0,0,512,512);g.scale(2,2);g.lineCap='round';for(let i=0;i<120;i++){const x=128+(r()-.5)*110,b=(r()-.5)*130,h=120+r()*110,c=52+r()*46;g.strokeStyle=`rgb(${c+26|0},${c+20|0},${c*.62|0})`;g.lineWidth=.9+r()*1.5;g.beginPath();g.moveTo(x,256);g.quadraticCurveTo(x+b*.2,256-h*.75,x+b,256-h+Math.abs(b)*.35);g.stroke()}for(let i=0;i<9;i++){const x=128+(r()-.5)*100,b=(r()-.5)*90,h=195+r()*46,X1=x+b,Y1=256-h;g.strokeStyle='#8d845e';g.lineWidth=1.6;g.beginPath();g.moveTo(x,256);g.quadraticCurveTo(x+b*.25,256-h*.7,X1,Y1+22);g.stroke();for(let k=0;k<26;k++){const t=k/26;g.strokeStyle=`rgba(${142+r()*34|0},${128+r()*30|0},${104+r()*28|0},.95)`;g.lineWidth=1.5*(1-t*.5);g.beginPath();const px=X1+b*.10*(1-t),py=Y1+34*t;g.moveTo(px,py);g.lineTo(px+(r()-.5)*9+b*.05,py-5-r()*8);g.stroke()}}});
  const q=[],n=[],u=[],ix=[];for(let a=0;a<3;a++){const t=a*Math.PI/3,c=Math.cos(t)*.62,s=Math.sin(t)*.62,b=q.length/3;q.push(-c,0,-s,c,0,s,c,1,s,-c,1,-s);for(let i=0;i<4;i++)n.push(0,1,0);u.push(0,0,1,0,1,1,0,1);ix.push(b,b+1,b+2,b,b+2,b+3)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(q,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);
  const m=new T.MeshStandardMaterial({map:tex,alphaTest:.3,side:T.DoubleSide,roughness:1});m.onBeforeCompile=s=>{s.uniforms.tm=U.tm;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float tm;').replace('#include <begin_vertex>','#include <begin_vertex>\nvec3 ip=instanceMatrix[3].xyz;float sw=sin(tm*1.5+ip.x*.21+ip.z*.13)*.6+sin(tm*2.7+ip.x*.6)*.25;transformed.x+=(-.10+sw*.10)*uv.y*uv.y;transformed.z+=sw*.05*uv.y*uv.y;');s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);')};m.customProgramCacheKey=()=>'reed';
  const near=gr.filter(([k])=>Math.abs(P[k*3])<170),NG=LO?600:3000,im=new T.InstancedMesh(g,m,NG),mx=new T.Matrix4(),Q=new T.Quaternion(),Y=new T.Vector3(0,1,0),col=new T.Color();let c=0;for(let t=0;t<NG*8&&c<NG&&near.length;t++){const[k,a]=near[r()*near.length|0];if(r()>a*(Math.abs(P[k*3])<70?1:.5))continue;const x=P[k*3]+(r()-.5)*4,z=P[k*3+2]+(r()-.5)*3.2,h=bed(x,z).h;if(h<y+.28||h>-1.2&&Math.abs(x)<13||h>-.6&&z<z1&&Math.abs(x)<16)continue;const e=1.0+r()*1.3;mx.compose(new T.Vector3(x,h-.06,z),Q.setFromAxisAngle(Y,r()*6.3),new T.Vector3(e*1.35,e,e*1.35));im.setMatrixAt(c,mx);const v=.62+r()*.42;im.setColorAt(c,col.setRGB(v*1.02,v,v*.84));c++}im.count=c;im.frustumCulled=false;im.receiveShadow=true;w.add(im)}
 // ---- 漂流木、石塊、洪水帶下來的雜物 ----
 const nD=LO?26:70;let c2=0;for(let t=0;t<nD*30&&c2<nD;t++){const x=(r()-.5)*190,z=lerp(z0+14,z1-14,r()),q=bed(x,z),a=q.h-y;if(a<.03||a>.75)continue;c2++;const an=(r()-.5)*1.5+(r()<.3?1.2:0),L=1.4+r()*4.6,R=.06+r()*.15,dx=Math.cos(an)*L/2,dz=Math.sin(an)*L/2,g=.36+r()*.26,cc=[g*1.05,g*.95,g*.82],y0=bed(x-dx,z-dz).h+R*.7,y1=bed(x+dx,z+dz).h+R*(.7+r()*2.5);w.bar([x-dx,y0,z-dz],[x+dx,y1,z+dz],R,'wood',{c:cc});if(r()<.55)for(let i=0;i<2+r()*3;i++){const u=r(),bx=lerp(x-dx,x+dx,u),bz=lerp(z-dz,z+dz,u),by=lerp(y0,y1,u);w.bar([bx,by,bz],[bx+(r()-.5)*1.3,by+.2+r()*.7,bz+(r()-.5)*1.3],R*.35,'wood',{c:cc})}}
 for(let i=0,k=0;i<900&&k<(LO?40:120);i++){const x=(r()-.5)*150,z=lerp(z0+8,z1-8,r()),h=bed(x,z).h,a=h-y;if(a<-.18||a>.5)continue;k++;const s=.18+r()*r()*.85,g=.34+r()*.2;w.box(x,h-s*.35,z,s*(1+r()),s*.75,s*(.8+r()*.6),'concrete',{solid:false,ry:r()*6,rx:(r()-.5)*.6,rz:(r()-.5)*.6,c:[g,g*.97,g*.9]})}
 w.tick.push(dt=>{U.tm.value+=dt;});return{bed,U}}
