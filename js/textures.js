// 程序化材質：每個像素由雜訊組合出顏色、高度(轉法線)與粗糙度，不需要外部圖檔
import * as T from 'three';
import {rng,clamp,lerp,smooth} from './util.js';
const N=512,F=[];
function base(period,seed){const r=rng(seed),g=new Float32Array(period*period).map(()=>r()),o=new Float32Array(N*N);
  for(let y=0;y<N;y++){const fy=y/N*period,y0=fy|0,ty=fy-y0,sy=ty*ty*(3-2*ty),a=y0%period*period,b=(y0+1)%period*period;
    for(let x=0;x<N;x++){const fx=x/N*period,x0=fx|0,tx=fx-x0,sx=tx*tx*(3-2*tx),x1=(x0+1)%period;
      o[y*N+x]=lerp(lerp(g[a+x0],g[a+x1],sx),lerp(g[b+x0],g[b+x1],sx),sy)}}return o}
let ready=false;
function init(){if(ready)return;ready=true;for(let s=0;s<3;s++){const L=[4,8,16,32,64,128].map((p,i)=>base(p,s*97+i*13+5)),o=new Float32Array(N*N);
  for(let i=0;i<N*N;i++)o[i]=L[0][i]*.42+L[1][i]*.25+L[2][i]*.15+L[3][i]*.09+L[4][i]*.055+L[5][i]*.035;F.push({f:o,L})}}
const fb=(k,x,y)=>F[k].f[(y&511)*N+(x&511)], nz=(k,l,x,y)=>F[k].L[l][(y&511)*N+(x&511)];
const mix=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
const S=(c,k)=>[c[0]*k,c[1]*k,c[2]*k];
// 每個 fn(x,y) 回傳 [r,g,b,height,rough]，x,y 為 0..511
const D={
 concrete:{m:3,n:2.2,f(x,y){const a=fb(0,x,y),b=fb(1,x*2,y*2),st=smooth(.52,.68,fb(2,x,y>>1)),crack=smooth(.012,0,Math.abs(fb(1,x,y)-.5))*smooth(.5,.6,a);
   let c=mix([.42,.41,.39],[.62,.6,.56],a);c=mix(c,[.24,.22,.19],st*.65);const pit=nz(0,5,x,y)>.86?.6:1;c=S(c,(1-crack*.6)*(.85+b*.3)*(.7+pit*.3));return[...c,a*.5+b*.3-crack*.5-(1-pit)*.4,.92-st*.15]}},
 plaster:{m:3,n:2,f(x,y){const a=fb(0,x,y),peel=smooth(.73,.76,fb(1,x*2,y*2)),st=smooth(.48,.8,fb(2,x*2,y>>1));
   let c=mix([.62,.63,.55],[.72,.71,.62],a);c=mix(c,[.38,.35,.28],st*.5);c=mix(c,mix([.46,.44,.4],[.55,.52,.47],nz(0,3,x,y)),peel);return[...c,(1-peel)*.6+a*.2+nz(0,5,x,y)*.06,.9]}},
 tile:{m:1.6,n:2.5,f(x,y){const s=32,h=16,row=y/h|0,ox=(x+(row&1)*16)&511,tx=ox%s,ty=y%h,g=tx<2||ty<2;const id=nz(0,5,(ox/s|0)*37,row*53),st=smooth(.46,.85,fb(2,x*2,y>>1)),miss=fb(1,(x-tx)*2,(y-ty)*2)>.79;
   let c=g||miss?[.36,.34,.31]:S([.78,.77,.72],.8+id*.25);c=mix(c,[.34,.29,.21],st*.6);return[...c,g||miss?0:.8+id*.2,g||miss?.95:lerp(.38,.8,st)]}},
 floor:{m:2.4,n:1.4,f(x,y){const s=128,tx=x%s,ty=y%s,g=tx<3||ty<3;const id=nz(0,4,(x/s|0)*61,(y/s|0)*43),d=fb(1,x,y),dirt=smooth(.42,.66,d),sp=nz(1,5,x,y);
   let c=g?[.18,.16,.14]:S([.55,.52,.46],.75+id*.35+sp*.1);c=mix(c,[.2,.17,.13],dirt*.75);return[...c,g?0:.7-dirt*.1+sp*.05,g?.95:lerp(.32,.92,dirt)]}},
 asphalt:{m:4,n:2.6,f(x,y){const a=fb(0,x,y),g=nz(1,5,x,y),g2=nz(2,5,(x*2)&511,(y*2)&511),crack=smooth(.01,0,Math.abs(fb(1,x,y)-.49))*smooth(.42,.55,fb(2,x,y)),pud=smooth(.56,.64,fb(2,x+99,y+31));
   let c=S([.2,.2,.205],.65+a*.5+g*.35);c=S(c,1-crack*.7);c=mix(c,[.06,.06,.065],pud*.8);return[...c,(g*.35+g2*.3)*(1-pud)+a*.3-crack*.8,lerp(.9,.08,pud)]}},
 dirt:{m:4,n:3,f(x,y){const a=fb(0,x,y),g=nz(1,4,x,y),g2=nz(2,5,x,y),w=smooth(.58,.68,fb(1,x,y));let c=mix([.27,.22,.16],[.42,.35,.26],a);c=S(c,.7+g*.35+g2*.2);c=mix(c,[.1,.085,.06],w*.7);return[...c,a*.6+g*.35+g2*.2,lerp(.97,.35,w)]}},
 sand:{m:4,n:2.2,f(x,y){const a=fb(0,x,y),rip=.5+.5*Math.sin((y+fb(1,x,y)*160)/512*Math.PI*2*14),g=nz(2,5,x,y);let c=mix([.33,.31,.28],[.47,.44,.39],a);c=S(c,.78+rip*.16+g*.16);return[...c,rip*.45+a*.4+g*.15,.95]}},
 grass:{m:3,n:3,f(x,y){const a=fb(0,x,y),g=nz(1,5,x*2,y),g2=nz(2,5,x,(y*2)&511);let c=mix([.2,.19,.1],[.32,.34,.15],a);c=S(c,.55+g*.5+g2*.25);return[...c,g*.6+g2*.4,.98]}},
 iron:{m:2,n:3.2,f(x,y){const w=.5+.5*Math.sin(x/512*Math.PI*2*16),r=smooth(.52,.72,fb(0,x*2,y)),s=smooth(.4,.7,nz(1,4,x,y>>4));let c=S([.7,.72,.72],.65+w*.35);c=mix(c,mix([.3,.13,.06],[.46,.24,.11],nz(2,4,x,y)),clamp(r+s*.25));return[...c,w*1.4+r*.12*nz(2,5,x,y),lerp(.45,.95,r)]}},
 metal:{m:2,n:1.2,f(x,y){const a=fb(0,x,y),r=smooth(.55,.68,fb(1,x,y)),sc=nz(2,5,x,y>>3)>.9?1:0;let c=S([.7,.7,.7],.75+a*.35+sc*.15);c=mix(c,[.3,.15,.08],r*.85);return[...c,.5-r*.25+nz(0,5,x,y)*.08*(1+r*3),lerp(.42,.95,r)]}},
 paint:{m:2,n:.7,f(x,y){const a=fb(0,x,y),r=smooth(.66,.7,fb(1,x*2,y*2)),d=smooth(.4,.8,fb(2,x,y)),sc=nz(2,5,x,y>>4)>.93?1:0;let c=S([.82,.82,.82],.85+a*.2+sc*.1);c=mix(c,[.42,.38,.32],d*.4);c=mix(c,[.3,.16,.09],r*.8);return[...c,.5-r*.3,lerp(.34,.85,Math.max(r,d*.7))]}},
 brush:{m:1,n:.5,f(x,y){const l=nz(1,5,x>>3,y),a=fb(0,x,y),r=smooth(.66,.8,fb(2,x*2,y*2));let c=S([.85,.86,.88],.78+l*.2+a*.15);c=mix(c,[.42,.32,.24],r*.55);return[...c,l*.4,lerp(.34,.8,r*.8+a*.2)]}},
 wood:{m:1.6,n:2,f(x,y){const pl=128,p=x/pl|0,tx=x%pl,g=tx<3,gr=fb(0,x*3+p*71,(y>>3)+p*131),k=.5+.5*Math.sin(gr*60);let c=mix([.24,.15,.09],[.42,.28,.17],gr*.6+k*.35);c=S(c,(.8+nz(0,3,p*77,9)*.4)*(g?.25:1)*(.85+nz(1,5,x,y>>4)*.3));return[...c,g?0:.6+k*.2,.8]}},
 brick:{m:1.6,n:3,f(x,y){const h=32,w=64,row=y/h|0,ox=(x+(row&1)*32)&511,tx=ox%w,ty=y%h,g=tx<4||ty<4,id=nz(0,5,(ox/w|0)*47,row*29);let c=g?[.4,.38,.35]:mix([.4,.17,.11],[.55,.27,.18],id);const n=fb(1,x,y);c=S(c,.6+n*.7);return[...c,g?0:.7+n*.3,.93]}},
 cont:{m:2.4,n:3.4,f(x,y){const p=(x%64)/64,w=p<.4?1:p<.5?1-(p-.4)*10:p<.9?0:(p-.9)*10,r=smooth(.6,.7,fb(0,x*2,y*2)),d=smooth(.35,.8,nz(1,4,x,y>>4));let c=S([.8,.8,.8],.7+w*.2+fb(2,x,y)*.2);c=mix(c,[.28,.13,.07],clamp(r+d*.2));return[...c,w*1.6,lerp(.5,.95,r)]}},
 fabric:{m:1,n:1.5,f(x,y){const w=.5+.25*Math.sin(x*.785)+.25*Math.sin(y*.785),a=fb(0,x,y);const c=S([.8,.8,.8],.65+w*.2+a*.3);return[...c,w*.5+a*.8,.97]}},
};
const cache={};
export function texSet(name,size){init();const k=name+size;if(cache[k])return cache[k];
  const d=D[name],st=N/size,n=size*size,col=new Uint8ClampedArray(n*4),nor=new Uint8Array(n*4),rg=new Uint8Array(n*4),h=new Float32Array(n);
  for(let y=0,i=0;y<size;y++)for(let x=0;x<size;x++,i++){const v=d.f(x*st,y*st),j=i*4;col[j]=v[0]*255;col[j+1]=v[1]*255;col[j+2]=v[2]*255;col[j+3]=255;h[i]=v[3];rg[j]=255;rg[j+1]=clamp(v[4])*255;rg[j+2]=0;rg[j+3]=255}
  const m=size-1,s=d.n*size/512;for(let y=0,i=0;y<size;y++)for(let x=0;x<size;x++,i++){const dx=(h[y*size+(x+1&m)]-h[y*size+(x-1&m)])*s,dy=(h[(y+1&m)*size+x]-h[(y-1&m)*size+x])*s,l=1/Math.hypot(dx,dy,1),j=i*4;
    nor[j]=(-dx*l*.5+.5)*255;nor[j+1]=(-dy*l*.5+.5)*255;nor[j+2]=(l*.5+.5)*255;nor[j+3]=255}
  const mk=(a,srgb)=>{const t=new T.DataTexture(a,size,size,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;if(srgb)t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;return t};
  return cache[k]={map:mk(new Uint8Array(col.buffer),true),normalMap:mk(nor),roughnessMap:mk(rg),metres:d.m}}
export function canvasTex(w,h,draw,rep){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;return t}
export const FONT='"ST Sans","Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';
export function radial(stops,size=64){return canvasTex(size,size,(g,w)=>{const r=g.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);stops.forEach(s=>r.addColorStop(s[0],s[1]));g.fillStyle=r;g.fillRect(0,0,w,w)})}
// 人物圖集：左半為布料，右半四張臉
export function charAtlas(){init();return canvasTex(1024,512,(g,W,H)=>{const id=g.createImageData(512,512);for(let y=0,i=0;y<512;y++)for(let x=0;x<512;x++,i+=4){const a=fb(0,x,y),w=((x>>1)+(y>>1))&1?.96:1,f=Math.sin((x+fb(1,x,y)*220)/512*Math.PI*10)*.06;const v=clamp(.72+a*.42+f-.08)*w*255;id.data[i]=id.data[i+1]=id.data[i+2]=v;id.data[i+3]=255}g.putImageData(id,0,0);
  for(let k=0;k<4;k++){const X=512+(k%2)*256,Y=(k>>1)*256;g.save();g.beginPath();g.rect(X,Y,256,256);g.clip();g.translate(X,Y);g.fillStyle='#f2ece6';g.fillRect(0,0,256,256);
    const female=k==1,old=k==3;// 臉中心在 x=128；y=128 約為鼻
    const sh=(x,y,rx,ry,c)=>{g.save();g.translate(x,y);g.scale(1,ry/rx);const r=g.createRadialGradient(0,0,0,0,0,rx);r.addColorStop(0,c);r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(-rx,-rx,rx*2,rx*2);g.restore()};
    for(const s of[-1,1]){sh(128+s*21,108,20,13,'rgba(70,35,25,.6)');sh(128+s*30,142,20,24,female?'rgba(200,90,80,.28)':'rgba(120,60,45,.28)');
      g.fillStyle='#ded8d0';g.beginPath();g.ellipse(128+s*20,110,9.5,female?5.6:3.9,0,0,7);g.fill();g.fillStyle='#1a100b';g.beginPath();g.arc(128+s*20,110,female?5.2:3.9,0,7);g.fill();g.strokeStyle='#1d120d';g.lineWidth=female?2.6:2;g.beginPath();g.ellipse(128+s*20,110,10.5,5.4,0,Math.PI*1.03,Math.PI*1.97);g.stroke();
      g.lineWidth=female?2:5.5;g.strokeStyle=old?'#8b857d':'#1c130e';g.beginPath();g.moveTo(128+s*8,99);g.quadraticCurveTo(128+s*20,female?92:95,128+s*33,99);g.stroke()}
    sh(128,136,13,8,'rgba(80,40,30,.45)');sh(121,137,4,3,'rgba(30,10,8,.8)');sh(135,137,4,3,'rgba(30,10,8,.8)');
    g.strokeStyle=female?'#9c4a45':'#7a4238';g.lineWidth=female?5:3.6;g.beginPath();g.moveTo(113,157);g.quadraticCurveTo(128,160,143,157);g.stroke();sh(128,166,14,5,'rgba(80,40,30,.4)');
    if(!female){for(let i=0;i<(k==2?1700:700);i++){const a=Math.random()*7,r=Math.sqrt(Math.random())*40;g.fillStyle=old?'rgba(210,205,198,.5)':'rgba(25,18,14,.42)';g.fillRect(128+Math.cos(a)*r*1.1,165+Math.sin(a)*r*.65,1.5,2)}}
    if(old){g.strokeStyle='rgba(90,55,40,.5)';g.lineWidth=1.5;for(let i=0;i<3;i++){g.beginPath();g.moveTo(96,74+i*7);g.quadraticCurveTo(128,70+i*7,160,74+i*7);g.stroke()}}
    for(let i=0;i<14;i++)sh(Math.random()*256,Math.random()*256,10+Math.random()*24,9,'rgba(60,45,30,.18)');g.restore()}})}
