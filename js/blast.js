// 爆炸煙火：每一團都是會翻滾、會冷卻的火煙（著色器裡算密度、溫度、受光），不是單純的圓點
import * as T from 'three';
import {rand,clamp,lerp} from './util.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),TAU=6.2832;
let _n;function noise(){if(_n)return _n;const N=128,d=new Uint8Array(N*N*4),H=(x,y,s)=>{const q=Math.sin(x*127.1+y*311.7+s*74.7)*43758.5453;return q-Math.floor(q)};
 const vn=(x,y,p,s)=>{const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const g=(a,b)=>H(((a%p)+p)%p,((b%p)+p)%p,s);return(g(i,j)*(1-u)+g(i+1,j)*u)*(1-v)+(g(i,j+1)*(1-u)+g(i+1,j+1)*u)*v},f=(x,y,s)=>{let a=0,w=.5,t=0;for(let o=0,p=4;o<5;o++,p*=2){a+=w*vn(x*p,y*p,p,s+o);t+=w;w*=.52}return a/t};
 const h=new Float32Array(N*N);for(let y=0;y<N;y++)for(let x=0;x<N;x++)h[y*N+x]=f(x/N,y/N,1);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const k=(y*N+x)*4,g=(a,b)=>h[((b+N)%N)*N+(a+N)%N];d[k]=clamp((h[y*N+x]-.2)/.6)*255;d[k+1]=clamp(.5+(g(x+1,y)-g(x-1,y))*4)*255;d[k+2]=clamp(.5+(g(x,y+1)-g(x,y-1))*4)*255;d[k+3]=clamp((f(x/N,y/N,31)-.2)/.6)*255}
 _n=new T.DataTexture(d,N,N);_n.wrapS=_n.wrapT=T.RepeatWrapping;_n.magFilter=T.LinearFilter;_n.minFilter=T.LinearMipmapLinearFilter;_n.generateMipmaps=true;_n.needsUpdate=true;_n._keep=true;return _n}
const VSH=`attribute vec4 ip,ia,ic;attribute vec3 io;varying vec2 u;varying vec4 A,C;varying float wy,oz,wz;varying vec2 LD;
 void main(){u=position.xy*2.;A=ia;C=ic;vec4 m=viewMatrix*vec4(ip.xyz,1.);float c=cos(ia.w),s=sin(ia.w);vec2 q=position.xy*2.*ip.w;m.xy+=q;wz=-m.z;wy=(cameraPosition+transpose(mat3(viewMatrix))*m.xyz).y;LD=vec2(c,s);vec4 o=projectionMatrix*viewMatrix*vec4(io,1.);oz=o.z/o.w*.5+.5;gl_Position=projectionMatrix*m;}`;
const DEN=`float r=length(u);if(r>1.)discard;vec2 w=mat2(LD.x,-LD.y,LD.y,LD.x)*u;vec4 n=texture2D(nz,w*.21+A.z),n2=texture2D(nz,w*.47+A.z*1.7+vec2(0.,-A.x*.08));float f=n.r*.68+n2.r*.32;float d=1.-r+(f-.52)*.95;float k=smoothstep(.12,.46,d)*A.y*smoothstep(C.w-.05,C.w+.55,wy)*smoothstep(.4,3.2,wz);`;
export class Blast{
 constructor(G,group){this.G=G;this.N=G.q.low?110:G.q.ao?300:210;const N=this.N,g=this.g=new T.InstancedBufferGeometry(),q=new T.PlaneGeometry(1,1);g.index=q.index;g.setAttribute('position',q.attributes.position);const mk=(n,s)=>{const a=new T.InstancedBufferAttribute(new Float32Array(N*s),s).setUsage(T.DynamicDrawUsage);g.setAttribute(n,a);return a};this.ip=mk('ip',4);this.ia=mk('ia',4);this.ic=mk('ic',4);this.io=mk('io',3);g.instanceCount=0;
  const U=this.U={nz:{value:noise()},sun:{value:V(.3,.8,.4)},sc:{value:V(.3,.3,.3)},am:{value:V(.1,.1,.1)}};
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:U,vertexShader:VSH,fragmentShader:`uniform sampler2D nz;uniform vec3 sun,sc,am;varying vec2 u;varying vec4 A,C;varying float wy,oz,wz;varying vec2 LD;void main(){${DEN}if(k<.004)discard;
   // 球面加上翻騰的凹凸：受天光、月光，也讓縫隙透出裡面的火
   vec2 gr=(n.gb-.5)*1.5+(n2.gb-.5)*.8;gr=vec2(LD.x*gr.x-LD.y*gr.y,LD.y*gr.x+LD.x*gr.y);vec3 N=normalize(vec3(u*.85-gr,sqrt(max(0.,1.-r*r))+.35));float l=max(dot(N,sun),0.),up=N.y*.5+.5;float cav=smoothstep(.25,.75,f);
   vec3 s=C.rgb*(am*(.45+.9*up)+sc*l)*(.35+.9*cav);
   float t=A.x*1.55-r*.50-(cav-.35)*1.05*(1.25-min(A.x,1.));t=clamp(t,0.,1.6);
   vec3 e=vec3(1.,.13,.015)*smoothstep(.02,.35,t)*1.1+vec3(1.,.42,.06)*smoothstep(.30,.80,t)*2.3+vec3(1.,.78,.36)*smoothstep(.80,1.45,t)*3.4;
   s*=1.-smoothstep(.05,.5,t)*.8;gl_FragColor=vec4((s+e)*k,k);}`});
  this.m=new T.Mesh(g,m);this.m.frustumCulled=false;this.m.renderOrder=5;group.add(this.m);
  // 濃煙蓋住的地方擦掉後面物體的墨線（畫在墨線圖上，自己比對景深，前景的線保留）
  const dm=new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,blending:T.CustomBlending,blendSrc:T.ZeroFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:{...U,z:{value:null},res:{value:new T.Vector2(1,1)}},vertexShader:VSH,fragmentShader:`uniform sampler2D nz;uniform highp sampler2D z;uniform vec2 res;varying vec2 u;varying vec4 A,C;varying float wy,oz,wz;varying vec2 LD;void main(){${DEN}if(k<.02||gl_FragCoord.z>texture2D(z,gl_FragCoord.xy/res).r)discard;gl_FragColor=vec4(0.,0.,0.,min(1.,k*1.35));}`});this.es=new T.Scene();this.d=new T.Mesh(g,dm);this.d.frustumCulled=false;this.es.add(this.d);
  // 震波穹頂
  this.domes=[0,1,2].map(()=>{const o=new T.Mesh(new T.SphereGeometry(1,36,14,0,TAU,0,Math.PI*.5),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{k:{value:0}},vertexShader:'varying vec3 N,E;varying float y;void main(){y=position.y;vec4 p=modelViewMatrix*vec4(position,1.);N=normalMatrix*normal;E=-p.xyz;gl_Position=projectionMatrix*p;}',fragmentShader:'uniform float k;varying vec3 N,E;varying float y;void main(){float e=1.-abs(dot(normalize(N),normalize(E)));gl_FragColor=vec4(vec3(1.,.93,.82)*pow(e,3.5)*k*(1.-y*.55),1.);}'}));o.visible=false;o.frustumCulled=false;o.renderOrder=6;group.add(o);return{o,t:9,R:1,l:1}});
  this.P=[];this.E=[];this.J=[]}
 add(o){if(this.P.length>=this.N){let i=0,b=-1;for(let j=0;j<this.P.length;j++){const q=this.P[j],k=q.t/q.l;if(k>b){b=k;i=j}}this.P.splice(i,1)}o.t=-(o.dl||0);o.seed=Math.random()*9;o.rot=rand(TAU);o.rv=rand(-.5,.5);this.P.push(o);return o}
 // s：規模。1＝手榴彈、2＝砲彈、5 以上＝航空炸彈
 burst(p,s=1,o={}){const G=this.G,low=G.q.low,gy=G.world.ground(p.x,p.z,p.y+2),y0=gy>-50?gy:p.y-.6,R=1.45*s,q=low?.55:1,sq=Math.sqrt(s),mega=s>=4,O=p.clone(),SM=o.water?[.42,.46,.48]:[.085,.075,.066],DT=o.water?[.46,.50,.52]:o.dust||[.30,.255,.20];
  // 核心閃光
  for(let i=0;i<2;i++)this.add({p:p.clone().add(V(0,R*.25*i,0)),v:V(),dr:0,by:0,s:R*.55,gr:R*5.5,l:.16+.05*sq,h0:2.2,hl:9,a:1,c:SM,gy:y0,o:O});
  // 火球：先猛衝再被空氣拖住，由亮轉暗成濃煙往上捲
  for(let i=0,n=Math.round((5+4.5*Math.min(s,5))*q);i<n;i++){const a=rand(TAU),e=Math.pow(Math.random(),.7),d=V(Math.cos(a)*(1-e*.55),.15+e,Math.sin(a)*(1-e*.55));this.add({p:p.clone().addScaledVector(d,R*.22),v:d.multiplyScalar(rand(4.5,10.5)*Math.pow(s,.82)),dr:3.1/Math.pow(s,.18),by:rand(.7,1.7)*sq,s:R*rand(.34,.60),gr:R*rand(.32,.55),l:rand(1.7,3.3)*Math.pow(s,.38),h0:rand(1.05,1.55),hl:rand(.30,.72)*Math.pow(s,.27),a:.96,c:SM,gy:y0,o:O})}
  // 貼地塵環
  for(let i=0,n=Math.round((5+4*Math.min(s,5))*q);i<n;i++){const a=(i+rand(.7))/n*TAU,v=rand(6,10)*Math.pow(s,.72);this.add({p:p.clone().setY(y0+R*.12).add(V(Math.cos(a)*R*.3,0,Math.sin(a)*R*.3)),v:V(Math.cos(a)*v,rand(.2,1),Math.sin(a)*v),dr:2.5/Math.pow(s,.22),by:.15,s:R*rand(.26,.42),gr:R*rand(.28,.42),l:rand(1.3,2.6)*Math.pow(s,.34),h0:mega?.55:.25,hl:.22,a:.62,c:DT,gy:y0,o:O})}
  // 土柱：被炸上天的沙土
  for(let i=0,n=Math.round((3+3*Math.min(s,5))*q);i<n;i++){const u=i/n,a=rand(TAU),w=rand(.8,2.6)*sq;this.add({p:p.clone().setY(y0+R*.2),v:V(Math.cos(a)*w,(7+15*u)*Math.pow(s,.52),Math.sin(a)*w),dr:.95,by:-6.5,s:R*rand(.20,.36),gr:R*rand(.16,.30),l:rand(1.5,2.6)*Math.pow(s,.26),h0:.5*(1-u),hl:.3,a:.85,c:DT.map(v=>v*.62),gy:y0,o:O})}
  // 拖著煙尾的碎塊
  if(s>=1.2)for(let i=0,n=Math.round(Math.min(9,2.4*s)*q);i<n;i++){const a=rand(TAU),v=rand(7,17)*Math.pow(s,.42);this.J.push({p:p.clone().add(V(0,.4,0)),v:V(Math.cos(a)*v,rand(6,17)*Math.pow(s,.36),Math.sin(a)*v),t:0,e:0,l:rand(.9,2.2)*Math.pow(s,.2),s:.12*sq,hot:Math.random()<.6,o:O,gy:y0})}
  if(mega){this.E.push({p:p.clone(),t:0,l:1.5,s,n:0,R,y0,O,SM});const D=this.domes.reduce((a,b)=>a.t>b.t?a:b);D.t=0;D.R=R*6.5;D.l=.55;D.o.position.set(p.x,y0,p.z);D.o.visible=true}}
 update(dt){const G=this.G,cam=G.cam.position,P=this.P;
  // 大爆炸後續往上湧的蕈狀煙柱
  for(let i=this.E.length-1;i>=0;i--){const e=this.E[i];e.t+=dt;e.n+=dt*(G.q.low?7:15);while(e.n>1){e.n--;const u=clamp(e.t/e.l),a=rand(TAU),w=rand(.15,.5)*e.R;this.add({p:e.p.clone().add(V(Math.cos(a)*w,e.R*.2,Math.sin(a)*w)),v:V(rand(-1,1),lerp(19,9,u)*Math.pow(e.s/5,.5),rand(-1,1)),dr:.55,by:1.4,s:e.R*rand(.26,.40),gr:e.R*rand(.20,.34),l:rand(4.2,7),h0:lerp(1.05,.30,u),hl:rand(.25,.55),a:.92,c:e.SM,gy:e.y0,o:e.O})}if(e.t>e.l)this.E.splice(i,1)}
  for(let i=this.J.length-1;i>=0;i--){const j=this.J[i];j.t+=dt;j.v.y-=11*dt;j.p.addScaledVector(j.v,dt);j.e-=dt;if(j.e<0&&P.length<this.N*.93){j.e=.026;this.add({p:j.p.clone(),v:j.v.clone().multiplyScalar(.12),dr:2,by:.4,s:j.s*1.7,gr:j.s*4,l:rand(.45,.95),h0:j.hot?1.1*(1-j.t/j.l):0,hl:.22,a:.7,c:[.10,.09,.08],gy:-99,o:j.o})}if(j.hot)G.fx.part({p:j.p.clone(),v:V(),g:0,l:.07,s:j.s*1.3,c:[7,3,.9],a:1,ty:0});if(j.t>j.l||j.p.y<j.gy)this.J.splice(i,1)}
  for(const D of this.domes)if(D.o.visible){D.t+=dt;const u=D.t/D.l;D.o.scale.setScalar(D.R*(.12+.88*(1-Math.pow(1-clamp(u),2.2))));D.o.material.uniforms.k.value=Math.pow(1-clamp(u),1.6)*1.1;if(u>=1)D.o.visible=false}
  for(let i=P.length-1;i>=0;i--){const q=P[i];q.t+=dt;if(q.t<0)continue;if(q.t>=q.l){P.splice(i,1);continue}const f=Math.exp(-q.dr*dt);q.v.multiplyScalar(f);q.v.y+=q.by*dt;q.p.addScaledVector(q.v,dt);const lo=q.gy+q.s*.12;if(q.p.y<lo&&q.gy>-50){q.p.y=lo;if(q.v.y<0)q.v.y*=-.1}q.s+=q.gr*dt*(1-.6*q.t/q.l);q.rot+=q.rv*dt;q.d=q.p.distanceToSquared(cam)}
  P.sort((a,b)=>b.d-a.d);let n=0;const{ip,ia,ic,io}=this;for(const q of P){if(q.t<0)continue;const k=q.t/q.l,h=q.h0*Math.exp(-q.t/q.hl*1.25),c=q.c,o=q.o;ip.setXYZW(n,q.p.x,q.p.y,q.p.z,q.s);ia.setXYZW(n,h,q.a*Math.min(1,q.t*28)*(1-Math.pow(k,1.7)),q.seed,q.rot);ic.setXYZW(n,c[0],c[1],c[2],q.gy);io.setXYZ(n,o.x,o.y,o.z);n++}this.g.instanceCount=n;this.m.visible=n>0;for(const a of[ip,ia,ic,io])a.needsUpdate=true;
  if(n){const L=G.lights,M=L.moon,U=this.U,k=M.intensity;U.sun.value.copy(G.md||V(0,1,0)).transformDirection(G.cam.matrixWorldInverse);U.sc.value.set(M.color.r,M.color.g,M.color.b).multiplyScalar(k*.75);U.am.value.set(L.hemi.color.r,L.hemi.color.g,L.hemi.color.b).multiplyScalar(.12+L.hemi.intensity*.62)}}
 erase(r,cam,rt,z){if(!this.g.instanceCount)return;const U=this.d.material.uniforms;U.z.value=z;U.res.value.set(rt.width,rt.height);const a=r.autoClear;r.autoClear=false;r.setRenderTarget(rt);r.render(this.es,cam);r.autoClear=a}
 clear(){this.P.length=this.E.length=this.J.length=0;this.g.instanceCount=0;for(const D of this.domes)D.o.visible=false}}
