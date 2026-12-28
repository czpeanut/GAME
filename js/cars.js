// 台灣街頭車輛：依 2006／2016／2025 銷量榜的車種比例配置。只取車型比例與年代特徵，不含廠徽、車名與商標
import * as T from 'three';
import {crease,merge} from './props.js';
const PI=Math.PI,cl=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,ss=t=>(t=cl(t,0,1),t*t*(3-2*t));
// 單調三次插值：控制點之間平順、不會過衝
const cu=P=>{const n=P.length,d=[],m=[];for(let i=0;i<n-1;i++)d.push((P[i+1][1]-P[i][1])/(P[i+1][0]-P[i][0]));m[0]=d[0];m[n-1]=d[n-2];for(let i=1;i<n-1;i++)m[i]=d[i-1]*d[i]<=0?0:2/(1/d[i-1]+1/d[i]);return z=>{if(z<=P[0][0])return P[0][1];if(z>=P[n-1][0])return P[n-1][1];let i=0;while(z>P[i+1][0])i++;const h=P[i+1][0]-P[i][0],t=(z-P[i][0])/h,a=t*t,b=a*t;return(2*b-3*a+1)*P[i][1]+(b-2*a+t)*h*m[i]+(3*a-2*b)*P[i+1][1]+(b-a)*h*m[i+1]}};
const box=(x,y,z,w,h,d,rx=0,ry=0)=>{const g=new T.BoxGeometry(w,h,d);if(rx)g.rotateX(rx);if(ry)g.rotateY(ry);return g.translate(x,y,z)};
const cyl=(x,y,z,r,l,ax='x',n=12)=>{const g=new T.CylinderGeometry(r,r,l,n);if(ax=='x')g.rotateZ(PI/2);if(ax=='z')g.rotateX(PI/2);return g.translate(x,y,z)};
// 由函式取樣的曲面；dir 為大致朝外方向，自動決定正反面
const sheet=(f,n,m,dir)=>{const p=[],u=[],I=[];for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const q=f(i/n,j/m);p.push(...q);u.push(i/n,j/m)}for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+1,c=a+n+1,d=c+1;I.push(a,b,d,a,d,c)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(I);g.computeVertexNormals();const N=g.attributes.normal.array;let s=0;for(let i=0;i<N.length;i+=3)s+=N[i]*dir[0]+N[i+1]*dir[1]+N[i+2]*dir[2];if(s<0){for(let i=0;i<I.length;i+=3){const t=I[i];I[i]=I[i+1];I[i+1]=t}g.setIndex(I);g.computeVertexNormals()}return g};
// ---------- 車款 ----------  z 負為車頭；H 上緣、bot 下緣、W 半寬；cab 為座艙
export const CARS={
 // 2025：跨界休旅（黑色輪拱、六角水箱罩）
 cross:{F:-2.23,B:2.23,ax:[-1.32,1.32],r:.345,mid:.66,tk:.10,tb:.05,bf:.20,br:.16,rd:.09,
  H:[[-2.23,.66],[-2.20,.80],[-2.11,.89],[-1.9,.95],[-1.5,1.005],[-1.0,1.045],[-.5,1.05],[1.2,1.09],[1.95,1.12],[2.10,1.10],[2.17,.92],[2.23,.62]],bot:[[-2.23,0.35],[-2.16,0.275],[-1.9,0.24],[1.8,0.25],[2.1,0.3],[2.23,0.37]],W:[[-2.23,.70],[-2.05,.82],[-1.7,.895],[0,.9125],[1.5,.905],[2.0,.86],[2.23,.76]],
  cab:{H:[[-1.10,1.0],[-.75,1.27],[-.42,1.48],[-.12,1.58],[.25,1.612],[.9,1.60],[1.4,1.56],[1.72,1.50],[1.95,1.24],[2.08,1.06]],W:[[-1.1,.78],[-.4,.835],[1.2,.835],[2.08,.76]],tc:.17,ws:[-1.02,-.24],rw:[1.75,1.97]},
  belt:[[-.9,1.075],[.6,1.11],[1.3,1.16],[1.8,1.27]],gz:[-.80,1.72],pan:[[-.72,.12],[.18,.92],[1.04,1.60]],door:[-.78,.15,1.02],
  lamp:[[.38,.80],[.80,.86],[.82,.93],[.46,.865]],gr:{p:[[-.36,.50],[.36,.50],[.46,.80],[-.46,.80]],t:'mesh'},low:[[-.60,.38],[.60,.38],[.52,.47],[-.52,.47]],fog:[.64,.52],tail:[[.34,.92],[.80,.91],[.79,1.02],[.40,1.01]],tbar:.985,clad:1,rail:1,rim:[10,.03],h:1.62,cz:.35,cl:2.9,pf:.55,pr:.70},
 // 2016／2025：中型休旅（方正、肩線高）
 suv:{F:-2.30,B:2.30,ax:[-1.36,1.33],r:.36,mid:.70,tk:.09,tb:.04,bf:.17,br:.12,rd:.08,
  H:[[-2.30,.72],[-2.27,.90],[-2.18,1.0],[-1.9,1.045],[-1.4,1.085],[-.9,1.11],[1.2,1.13],[2.05,1.15],[2.17,1.12],[2.24,.95],[2.30,.64]],bot:[[-2.3,0.37],[-2.22,0.295],[-1.95,0.26],[1.85,0.27],[2.15,0.32],[2.3,0.39]],W:[[-2.30,.76],[-2.12,.87],[-1.8,.915],[0,.925],[1.6,.92],[2.1,.88],[2.30,.80]],
  cab:{H:[[-1.05,1.06],[-.72,1.34],[-.44,1.54],[-.18,1.645],[.2,1.68],[1.0,1.675],[1.6,1.64],[1.86,1.58],[2.06,1.28],[2.16,1.10]],W:[[-1.05,.80],[-.4,.85],[1.4,.85],[2.16,.79]],tc:.14,ws:[-.97,-.28],rw:[1.89,2.07]},
  belt:[[-.9,1.135],[1.0,1.165],[1.9,1.215]],gz:[-.78,1.86],pan:[[-.70,.16],[.22,1.0],[1.12,1.76]],door:[-.78,.19,1.10],
  lamp:[[.46,.87],[.84,.89],[.86,1.0],[.50,.985]],gr:{p:[[-.42,.62],[.42,.62],[.44,.96],[-.44,.96]],t:'bars'},low:[[-.62,.39],[.62,.39],[.58,.51],[-.58,.51]],fog:[.72,.54],tail:[[.52,.92],[.84,.92],[.84,1.10],[.56,1.10]],tbar:0,clad:1,rail:1,rim:[5,.075],h:1.69,cz:.4,cl:3.0,pf:.56,pr:.80},
 // 2016：四門轎車（長軸距、斜背車頂）
 sed16:{F:-2.31,B:2.31,ax:[-1.38,1.32],r:.318,mid:.58,tk:.09,tb:.06,bf:.22,br:.16,rd:.085,
  H:[[-2.31,.56],[-2.28,.68],[-2.18,.765],[-1.9,.835],[-1.5,.90],[-1.05,.95],[-.6,.965],[.8,.985],[1.4,1.02],[1.75,1.05],[2.12,1.075],[2.22,1.05],[2.27,.88],[2.31,.58]],bot:[[-2.31,0.29],[-2.22,0.215],[-1.9,0.18],[1.9,0.21],[2.18,0.24],[2.31,0.31]],W:[[-2.31,.68],[-2.12,.79],[-1.75,.87],[0,.8875],[1.5,.88],[2.05,.84],[2.31,.73]],
  cab:{H:[[-1.18,.90],[-.8,1.13],[-.4,1.335],[-.1,1.43],[.2,1.465],[.6,1.46],[.95,1.415],[1.3,1.30],[1.65,1.145],[1.88,1.03]],W:[[-1.18,.74],[-.4,.80],[.7,.80],[1.88,.70]],tc:.21,ws:[-1.09,-.20],rw:[.98,1.78]},
  belt:[[-.9,.985],[.5,1.01],[1.4,1.065]],gz:[-.80,1.40],pan:[[-.74,.20],[.26,.98],[1.03,1.34]],door:[-.84,.23,1.05],
  lamp:[[.40,.655],[.80,.72],[.83,.80],[.46,.725]],gr:{p:[[-.42,.60],[.42,.60],[.40,.69],[-.40,.69]],t:'slim'},low:[[-.62,.26],[.62,.26],[.50,.46],[-.50,.46]],fog:[.72,.40],tail:[[.44,.82],[.775,.83],[.775,.95],[.46,.92]],tbar:.905,rim:[5,.055],h:1.47,cz:.25,cl:2.5,pf:.49,pr:.72},
 // 2016：掀背
 hat16:{F:-2.13,B:2.13,ax:[-1.27,1.33],r:.315,mid:.60,tk:.09,tb:.05,bf:.22,br:.16,rd:.085,
  H:[[-2.13,.58],[-2.10,.71],[-2.0,.80],[-1.7,.885],[-1.35,.95],[-1.0,.985],[.8,1.03],[1.6,1.06],[1.95,1.07],[2.03,1.03],[2.08,.86],[2.13,.58]],bot:[[-2.13,0.29],[-2.05,0.215],[-1.75,0.18],[1.75,0.21],[2.02,0.24],[2.13,0.31]],W:[[-2.13,.68],[-1.95,.79],[-1.6,.86],[0,.87],[1.4,.865],[1.9,.83],[2.13,.74]],
  cab:{H:[[-1.18,.93],[-.8,1.18],[-.42,1.38],[-.1,1.47],[.25,1.505],[.8,1.49],[1.3,1.44],[1.6,1.385],[1.84,1.18],[1.98,1.03]],W:[[-1.18,.74],[-.4,.79],[1.0,.79],[1.98,.72]],tc:.19,ws:[-1.10,-.22],rw:[1.62,1.88]},
  belt:[[-.9,1.02],[.5,1.055],[1.6,1.15]],gz:[-.84,1.60],pan:[[-.78,.12],[.18,.88],[1.0,1.50]],door:[-.86,.15,.98],
  lamp:[[.40,.68],[.78,.77],[.82,.88],[.50,.785]],gr:{p:[[-.32,.60],[.32,.60],[.42,.73],[-.42,.73]],t:'mesh'},low:[[-.60,.27],[.60,.27],[.46,.47],[-.46,.47]],fog:[.70,.40],tail:[[.52,.82],[.80,.83],[.80,1.02],[.58,1.0]],tbar:0,rim:[5,.06],h:1.51,cz:.3,cl:2.7,pf:.50,pr:.62},
 // 2016／2006：七人休旅（長車頂、低身）
 mpv:{F:-2.30,B:2.30,ax:[-1.36,1.39],r:.312,mid:.60,tk:.09,tb:.05,bf:.20,br:.12,rd:.08,
  H:[[-2.30,.58],[-2.27,.70],[-2.17,.79],[-1.9,.86],[-1.5,.93],[-1.15,.98],[.8,1.02],[1.9,1.04],[2.18,1.03],[2.25,.86],[2.30,.58]],bot:[[-2.3,0.29],[-2.21,0.215],[-1.9,0.18],[1.9,0.21],[2.18,0.24],[2.3,0.31]],W:[[-2.30,.68],[-2.1,.79],[-1.7,.855],[0,.86],[1.7,.855],[2.1,.82],[2.30,.75]],
  cab:{H:[[-1.38,.93],[-.95,1.20],[-.55,1.43],[-.22,1.545],[.2,1.59],[1.1,1.585],[1.7,1.54],[1.95,1.47],[2.10,1.20],[2.19,1.03]],W:[[-1.38,.74],[-.5,.79],[1.5,.785],[2.19,.73]],tc:.15,ws:[-1.29,-.34],rw:[1.97,2.12]},
  belt:[[-1.1,1.01],[.5,1.04],[1.95,1.085]],gz:[-1.0,1.93],pan:[[-.72,.12],[.18,1.02],[1.10,1.82]],q3:[-.95,-.77],door:[-.92,.15,1.07],
  lamp:[[.44,.66],[.78,.73],[.80,.84],[.48,.77]],gr:{p:[[-.36,.63],[.36,.63],[.38,.74],[-.38,.74]],t:'bars'},low:[[-.56,.28],[.56,.28],[.50,.44],[-.50,.44]],fog:[.68,.38],tail:[[.58,.78],[.765,.78],[.755,.99],[.64,.99]],tbar:0,rim:[7,.045],h:1.6,cz:.3,cl:3.3,pf:.50,pr:.68},
 // 2006：四門轎車（圓潤、車頂高、車側防擦條）
 sed06:{F:-2.265,B:2.265,ax:[-1.36,1.24],r:.305,mid:.56,tk:.08,tb:.06,bf:.24,br:.17,rd:.10,
  H:[[-2.265,.56],[-2.23,.67],[-2.12,.745],[-1.85,.81],[-1.5,.865],[-1.1,.915],[-.8,.935],[.8,.955],[1.35,.985],[1.75,1.015],[2.06,1.03],[2.17,.99],[2.23,.82],[2.265,.56]],bot:[[-2.265,0.3],[-2.17,0.225],[-1.85,0.19],[1.85,0.22],[2.13,0.25],[2.265,0.32]],W:[[-2.265,.66],[-2.08,.76],[-1.7,.835],[0,.8525],[1.4,.845],[1.95,.80],[2.265,.69]],
  cab:{H:[[-1.20,.88],[-.86,1.11],[-.48,1.33],[-.18,1.44],[.12,1.485],[.55,1.48],[.88,1.425],[1.20,1.28],[1.48,1.12],[1.68,1.0]],W:[[-1.2,.70],[-.4,.765],[.6,.765],[1.68,.68]],tc:.19,ws:[-1.12,-.27],rw:[.90,1.60]},
  belt:[[-.9,.965],[1.3,1.005]],gz:[-.86,1.24],pan:[[-.80,.12],[.18,.88],[.93,1.19]],door:[-.88,.15,.96],mold:1,
  lamp:[[.40,.60],[.76,.64],[.79,.77],[.48,.72]],gr:{p:[[-.32,.58],[.32,.58],[.36,.69],[-.36,.69]],t:'bars'},low:[[-.42,.29],[.42,.29],[.46,.41],[-.46,.41]],fog:[.66,.36],tail:[[.46,.74],[.77,.74],[.78,.92],[.54,.88]],tbar:0,tround:1,rim:[5,.07],h:1.49,cz:.15,cl:2.4,pf:.47,pr:.80},
 // 2006：小掀背（方頂、短懸）
 hat06:{F:-1.86,B:1.86,ax:[-1.13,1.26],r:.30,mid:.60,tk:.08,tb:.04,bf:.24,br:.15,rd:.09,
  H:[[-1.86,.58],[-1.83,.72],[-1.73,.82],[-1.45,.90],[-1.1,.96],[-.8,.985],[.8,1.0],[1.5,1.02],[1.68,1.01],[1.77,.94],[1.82,.80],[1.86,.58]],bot:[[-1.86,0.3],[-1.77,0.225],[-1.5,0.19],[1.5,0.22],[1.74,0.25],[1.86,0.32]],W:[[-1.86,.66],[-1.68,.77],[-1.35,.84],[0,.845],[1.3,.84],[1.7,.79],[1.86,.71]],
  cab:{H:[[-1.02,.93],[-.72,1.18],[-.42,1.40],[-.16,1.485],[.15,1.51],[.8,1.50],[1.3,1.46],[1.5,1.40],[1.62,1.18],[1.70,1.0]],W:[[-1.02,.73],[-.4,.78],[1.0,.78],[1.70,.72]],tc:.14,ws:[-.95,-.26],rw:[1.50,1.65]},
  belt:[[-.8,1.03],[1.4,1.075]],gz:[-.72,1.40],pan:[[-.67,.18],[.24,.92],[1.02,1.32]],door:[-.76,.21,.96],
  lamp:[[.42,.66],[.76,.72],[.79,.86],[.52,.82]],gr:{p:[[-.32,.62],[.32,.62],[.36,.70],[-.36,.70]],t:'mesh'},low:[[-.56,.28],[.56,.28],[.46,.46],[-.46,.46]],fog:[.66,.38],tail:[[.58,.80],[.77,.80],[.77,1.0],[.64,.99]],tbar:0,rim:[6,.05],h:1.51,cz:.25,cl:2.3,pf:.52,pr:.62},
 // 2025／2006：廂型商用車（單廂、滑門、直立尾門）
 van:{F:-2.24,B:2.24,ax:[-1.40,1.42],r:.31,mid:.72,tk:.06,tb:.115,sh:1.90,bf:.13,br:.05,rd:.085,one:1,
  H:[[-2.24,.72],[-2.215,.92],[-2.15,1.02],[-1.98,1.085],[-1.80,1.14],[-1.50,1.42],[-1.22,1.68],[-1.05,1.80],[-.8,1.86],[-.3,1.885],[1.4,1.88],[2.0,1.86],[2.12,1.80],[2.17,1.55],[2.21,1.1],[2.24,.62]],bot:[[-2.24,0.36],[-2.17,0.285],[-1.9,0.25],[1.9,0.27],[2.15,0.31],[2.24,0.38]],W:[[-2.24,.73],[-2.05,.80],[-1.75,.835],[0,.845],[1.9,.845],[2.24,.81]],ws:[-1.77,-1.10],
  belt:[[-1.6,1.18],[-1.1,1.14],[2.1,1.14]],gz:[-1.52,2.02],gt:1.70,pan:[[-1.44,-.62],[-.46,.50],[.66,1.94]],door:[-1.50,-.54,.58],rail2:1,
  lamp:[[.44,.80],[.76,.80],[.77,1.0],[.40,.98]],gr:{p:[[-.36,.74],[.36,.74],[.36,.98],[-.36,.98]],t:'flat'},low:[[-.42,.54],[.42,.54],[.42,.64],[-.42,.64]],fog:[.68,.50],tail:[[.72,.90],[.80,.90],[.79,1.24],[.72,1.24]],tbar:0,rwin:[.66,1.16,1.66],rim:[6,.05],h:1.9,cz:.25,cl:3.9,pf:.52,pr:.70,bump:[.30,.66]},
 // 藍色小貨車：短鼻、大斜擋風玻璃、黑色大保桿、欄板貨斗、護架（依實車照比例）
 truck:{F:-2.12,B:-.43,ax:[-1.38],r:.30,mid:.78,tk:.05,tb:.13,sh:1.86,bf:.16,br:.0,rd:.075,one:1,
  H:[[-2.12,.74],[-2.105,.90],[-2.05,.99],[-1.90,1.055],[-1.70,1.12],[-1.40,1.45],[-1.14,1.70],[-1.0,1.795],[-.82,1.835],[-.55,1.835],[-.46,1.81],[-.43,1.76]],bot:[[-2.12,.50],[-2.0,.42],[-.43,.40]],W:[[-2.12,.68],[-1.95,.765],[-1.65,.80],[-.6,.805],[-.43,.79]],ws:[-1.68,-1.03],
  belt:[[-1.5,1.18],[-.4,1.13]],gz:[-1.44,-.58],gt:1.66,pan:[[-1.34,-.64]],door:[-1.62,-.52],
  lamp:[[.36,.70],[.72,.72],[.73,.93],[.40,.90]],gr:{p:[[-.32,.71],[.32,.71],[.34,.87],[-.34,.87]],t:'bars'},tail:0,rim:[0,0],h:1.86,cz:-1.15,cl:1.5,L:4.40,pf:.47,pr:.52}};
const PW={};
export function buildCar(t){const d=CARS[t],body=[],glass=[],dark=[],chrome=[],red=[],lamp=[],org=[],LO=0;
 const W=Math.max(...d.W.map(q=>q[1])),fh=cu(d.H),fb=cu(d.bot),fw=cu(d.W),sh=d.sh||Math.max(...d.H.map(q=>q[1]));
 const sec=y=>y<d.mid?1-d.tk*Math.pow((d.mid-y)/(d.mid-.2),2):1-d.tb*Math.pow((y-d.mid)/(sh-d.mid),d.one?1.7:2);
 const wz=(x,z)=>z+Math.pow(x/W,2)*(d.bf*ss((d.ax[0]+.35-z)/(d.ax[0]+.35-d.F))-(d.br?d.br*ss((z-(d.ax[1]-.1))/(d.B-d.ax[1]+.1)):0));
 const R=d.r+.055,arch=(z,b)=>{for(const c of d.ax){const e=Math.abs(z-c);if(e<R)return Math.max(b,d.r+Math.sqrt(R*R-e*e))}return b};
 // 車身／座艙共用的放樣
 const mk=(S,n1,capF,capB)=>{const zs=[];for(let i=0;i<=n1;i++)zs.push(mix(S.F,S.B,i/n1));for(const q of S.P)zs.push(q[0]);if(S.arch)for(const c of d.ax)for(let k=0;k<=9;k++){const e=-Math.cos(k/9*PI)*R;if(k==0)zs.push(c-R-.001);zs.push(c+e*.9999);if(k==9)zs.push(c+R+.001)}
  zs.sort((a,b)=>a-b);const Z=zs.filter((z,i)=>z>=S.F-1e-6&&z<=S.B+1e-6&&(i==0||z-zs[i-1]>4e-4)),rows=[],NS=S.ns||8;
  for(const z of Z){const h=S.h(z),b=Math.min(S.b(z),h-.02),r=Math.min(S.rd,(h-b)*.45),L=[];for(let j=0;j<=NS;j++){const y=mix(b,h-r,j/NS);L.push([S.X(y,z),y])}const x0=L[NS][0];for(let k=1;k<=3;k++){const a=k/3*PI/2;L.push([x0-r*(1-Math.cos(a)),h-r+Math.sin(a)*r])}const xc=x0-r;for(let k=1;k<=3;k++){const u=1-k/3;L.push([xc*u,h+S.cr*(1-u*u)])}rows.push(L)}
  const n=rows[0].length,p=[],uv=[],I=[],full=2*n-1;rows.forEach((L,i)=>{const z=Z[i];for(let k=0;k<full;k++){const q=k<n?L[k]:L[full-1-k],s=k<n?-1:1;p.push(s*q[0],q[1],wz(q[0],z));uv.push(z,q[1]+(k<n?0:.3))}});for(let i=0;i<rows.length-1;i++)for(let k=0;k<full-1;k++){const a=i*full+k,b=a+1,c=a+full,e=c+1;I.push(a,b,e,a,e,c)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(I);g.computeVertexNormals();{const N=g.attributes.normal;let s=0;for(let i=0;i<rows.length;i++)s+=N.getY(i*full+n-1);if(s<0){for(let i=0;i<I.length;i+=3){const q=I[i];I[i]=I[i+1];I[i+1]=q}g.setIndex(I)}}
  const o=[g.toNonIndexed()];for(const[e,z,dir]of[[capF,Z[0],-1],[capB,Z[Z.length-1],1]])if(e){const L=dir<0?rows[0]:rows[rows.length-1];o.push(sheet((u,v)=>{const f=v*(n-4),k=Math.min(n-4,Math.floor(f)),q=L[k],r=L[Math.min(n-4,k+1)],t=f-k,x=mix(q[0],r[0],t)*(u*2-1);return[x,mix(q[1],r[1],t)+(v>.999?S.cr*(1-Math.pow(u*2-1,2)):0),wz(x,z)]},6,n-4,[0,0,dir]).toNonIndexed())}
  return crease(merge(o.map(g=>{g.computeVertexNormals();return g})),36)};
 const BS={F:d.F,B:d.B,P:d.H,arch:1,h:fh,b:z=>arch(z,fb(z)),X:(y,z)=>fw(z)*sec(y),rd:d.rd,cr:d.one?.03:.025,ns:d.one?9:6};
 body.push(mk(BS,d.one?22:18,1,1));
 let CS=BS;if(d.cab){const c=d.cab,ch=cu(c.H),cw=cu(c.W),y0=c.H[0][1]-.06,y1=Math.max(...c.H.map(q=>q[1]));CS={F:c.H[0][0],B:c.H[c.H.length-1][0],P:c.H,h:ch,b:()=>y0,X:(y,z)=>cw(z)*(1-c.tc*Math.pow(cl((y-y0)/(y1-y0),0,1),1.35)),rd:.075,cr:.035,ns:4};body.push(mk(CS,16,0,0))}
 // 投影工具：側面、車頂面、車頭／車尾面
 const side=(f,n,m,off,L,S=BS)=>{for(const s of[-1,1])L.push(sheet((u,v)=>{const[z,y]=f(u,v),x=S.X(y,z)+off;return[s*x,y,wz(x,z)]},n,m,[s,0,0]))};
 const top=(z0,z1,k,off,L,S=CS,u0=-1,u1=1)=>L.push(sheet((u,v)=>{const z=mix(z0,z1,v),h=S.h(z),r=S.rd,xc=(S.X(h-r,z)-r)*k,q=mix(u0,u1,u),x=xc*q,e=.004,dy=(S.h(z+e)-S.h(z-e))/(2*e),l=Math.hypot(1,dy);return[x,h+S.cr*(1-Math.pow(q*k,2))+off/l,wz(x,z)-dy*off/l]},8,4,[0,1,(z0+z1)/2<0?-.6:.6]));
 const inside=(x,y,zz)=>{x=Math.abs(x);let z=zz;for(let i=0;i<3;i++)z=zz-(wz(x,z)-z);if(z<d.F||z>d.B)return 0;const h=fh(z),r=d.rd;if(y<fb(z)||y>h+.02)return 0;if(y<h-r)return x<BS.X(y,z);const x0=BS.X(h-r,z);return x<x0-r||x<x0-r+Math.sqrt(Math.max(0,r*r-Math.pow(y-h+r,2)))};
 const hit=(x,y,s)=>{let z=s<0?d.F-.02:d.B+.02,i=0;while(!inside(x,y,z)&&i++<19)z-=s*.02;let a=z+s*.02,b=z;for(let k=0;k<7;k++){const m=(a+b)/2;inside(x,y,m)?b=m:a=m}return b};
 const face=(P,L,off=.006,s=-1,n=5,m=2)=>L.push(sheet((u,v)=>{const x=mix(mix(P[0][0],P[1][0],u),mix(P[3][0],P[2][0],u),v),y=mix(mix(P[0][1],P[1][1],u),mix(P[3][1],P[2][1],u),v);let X=x,z=hit(X,y,s);for(let i=0;i<9&&!inside(X,y,z);i++){X*=.975;z=hit(X,y,s)}return[X*(1+off*.5),y,z+s*off]},n,m,[0,0,s]));
 const mir=(P,L,off,s,n,m)=>{face(P,L,off,s,n,m);face(P.map(q=>[-q[0],q[1]]),L,off,s,n,m)},grow=(P,g)=>{const cx=P.reduce((a,q)=>a+q[0],0)/4,cy=P.reduce((a,q)=>a+q[1],0)/4;return P.map(q=>[q[0]+Math.sign(q[0]-cx)*g,q[1]+Math.sign(q[1]-cy)*g])};
 // 玻璃
 const bl=cu(d.belt),gu=z=>Math.min(CS.h(z)-CS.rd-.012,d.gt||9),ws=d.ws||d.cab.ws;const gl=(a,b,i,off,L,n)=>side((u,v)=>{const z=mix(a,b,u),lo=bl(z)+i,hi=Math.max(lo+.003,gu(z)-i);return[z,mix(lo,hi,v)]},n,2,off,L,CS);
 gl(d.gz[0],d.gz[1],0,.003,dark,14);for(const[a,b]of d.pan)gl(a,b,.018,.008,glass,7);if(d.q3)gl(d.q3[0],d.q3[1],.018,.008,glass,3);
 top(ws[0],ws[1],1.0,.011,dark);top(ws[0]+.03,ws[1]-.03,.955,.016,glass);
 if(d.cab){const r=d.cab.rw;top(r[0],r[1],1.0,.004,dark);top(r[0]+.03,r[1]-.025,.95,.009,glass)}
 if(d.rwin){const[x,a,b]=d.rwin;face([[-x,a],[x,a],[x*.94,b],[-x*.94,b]],dark,.005,1,8,4);face([[-x+.03,a+.03],[x-.03,a+.03],[x*.94-.03,b-.03],[-x*.94+.03,b-.03]],glass,.010,1,8,4)}
 // 晴雨窗：台灣車常加裝
 for(const[a,b]of d.pan.slice(0,2))side((u,v)=>{const z=mix(a-.02,b+.02,u);return[z,gu(z)-.004-v*.05]},10,1,.018,dark,CS);
 // 門縫、把手、防擦條、下護板
 for(const z of d.door)side((u,v)=>[z+u*.009-(d.one||z<0&&z==d.door[0]?0:ss((.62-v)*1.6)*.0),mix(d.one?.44:.31,bl(z)-(d.one?.03:.02),v)],1,8,.0025,dark);side((u,v)=>[mix(d.door[0],d.door[d.door.length-1],u),(d.one?.44:.31)+v*.009],8,1,.0025,dark);
 for(let i=1;i<d.door.length;i++){const z=d.door[i]-(d.one&&i>1&&t=='van'?-.0:.13),y=bl(z)-.115;side((u,v)=>[z-.075+u*.15,y-.03+v*.06],2,2,.002,dark);for(const s of[-1,1])(d.one?dark:chrome).push(box(s*(BS.X(y,z)+.014),y+.004,wz(W,z),.022,.026,.14))}
 if(d.mold)side((u,v)=>{const y=.53+v*.045;return[mix(d.ax[0]+R+.03,d.ax[1]-R-.03,u),y]},14,2,.012,body);
 if(d.clad){side((u,v)=>[mix(d.ax[0]+R-.01,d.ax[1]-R+.01,u),mix(fb(0)-.01,fb(0)+.155,v)],12,2,.012,dark);for(const c of d.ax)side((u,v)=>{const a=mix(-.14,PI+.14,u),q=R-.004+v*.058;return[c-Math.cos(a)*q,Math.max(fb(c),d.r+Math.sin(a)*q)]},18,1,.013,dark);
  face([[-.74,.37],[.74,.37],[.72,.47],[-.72,.47]],dark,.008,-1,14,2);face([[-.76,.41],[.76,.41],[.74,.58],[-.74,.58]],dark,.008,1,14,2);face([[-.40,.41],[.40,.41],[.36,.46],[-.36,.46]],chrome,.014,1,6,1)}else if(!d.one)face([[-.56,.35],[.56,.35],[.50,.42],[-.50,.42]],dark,.006,1,8,2);
 // 輪拱飾邊陰影
 if(!d.clad)for(const c of d.ax)side((u,v)=>{const a=mix(.0,PI,u),q=R-.003+v*.010;return[c-Math.cos(a)*q,d.r+Math.sin(a)*q]},16,1,.003,dark);
 // 大燈、水箱罩、進氣口、霧燈
 const l=d.lamp;mir(grow(l,.014),dark,.004);mir(l,lamp,.010,-1,6,2);{const m=(a,b,k)=>[mix(a[0],b[0],k),mix(a[1],b[1],k)];if(/06|truck|mpv/.test(t))mir([m(l[0],l[1],.84),l[1],l[2],m(l[3],l[2],.84)],org,.0135,-1,4,3);else mir([m(l[0],l[3],.0),m(l[1],l[2],.0),m(l[1],l[2],.16),m(l[0],l[3],.16)],chrome,.014,-1,8,1);
  for(const k of[.30,.62]){const c=m(m(l[0],l[3],.5),m(l[1],l[2],.5),k),r=Math.min(.05,(l[3][1]-l[0][1])*.36);for(const s of[-1,1]){const g=new T.TorusGeometry(r,.005,3,12);g.translate(s*c[0],c[1],hit(c[0],c[1],-1)-.013);chrome.push(g,new T.SphereGeometry(r*.55,6,4).scale(1,1,.35).translate(s*c[0],c[1],hit(c[0],c[1],-1)-.010))}}}
 const g=d.gr,G=g.p;if(G){face(G,g.t=='flat'?dark:dark,.007,-1,10,4);const at=(u,v)=>[mix(mix(G[0][0],G[1][0],u),mix(G[3][0],G[2][0],u),v),mix(G[0][1],G[3][1],v)],bar=(v,h,L,o)=>face([at(.02,v),at(.98,v),at(.98,v+h),at(.02,v+h)],L,o,-1,10,1);
  if(g.t=='bars'){for(let k=0;k<4;k++)bar(.10+k*.24,.075,chrome,.013)}else if(g.t=='slim'){bar(.86,.14,chrome,.014);bar(.40,.10,chrome,.012)}else if(g.t=='mesh'){for(let k=0;k<5;k++)bar(.10+k*.19,.022,chrome,.013);for(let k=1;k<10;k++){const a=at(k/10-.006,.04),b=at(k/10+.006,.04),c=at(k/10+.006,.94),e=at(k/10-.006,.94);face([a,b,c,e],dark,.013,-1,1,3)}bar(.95,.05,chrome,.015)}
  if(t=='truck')for(let k=1;k<9;k++)face([at(k/9-.005,.05),at(k/9+.005,.05),at(k/9+.005,.95),at(k/9-.005,.95)],chrome,.012,-1,1,2)}
 if(d.low){face(d.low,dark,.007,-1,12,3);for(let k=1;k<4;k++){const y=mix(d.low[0][1],d.low[3][1],k/4);face([[-.44,y],[.44,y],[.44,y+.008],[-.44,y+.008]],chrome,.010,-1,8,1)}}
 if(d.fog)for(const s of[-1,1]){const[x,y]=d.fog,z=hit(x,y,-1);dark.push(cyl(s*x,y,z+.012,.062,.05,'z',14));lamp.push(cyl(s*x,y,z+.008,.040,.054,'z',12))}
 // 尾燈
 if(d.tail){const q=d.tail,m=(a,b,k)=>[mix(a[0],b[0],k),mix(a[1],b[1],k)];mir(grow(q,.010),dark,.004,1,6,3);mir(q,red,.010,1,6,2);
  if(d.tround)for(const s of[-1,1])for(const[k,L]of[[.34,lamp],[.72,red]]){const c=m(m(q[0],q[3],.5),m(q[1],q[2],.5),k);L.push(cyl(s*c[0],c[1],hit(c[0],c[1],1)+.006,.045,.03,'z',14))}else{const a=m(q[0],q[3],.08),b=m(q[1],q[2],.08),c=m(q[1],q[2],.30),e=m(q[0],q[3],.30);if(t=='van'||t=='mpv')mir([m(q[0],q[3],.34),m(q[1],q[2],.34),m(q[1],q[2],.56),m(q[0],q[3],.56)],org,.014,1,4,2);mir([a,b,c,e],lamp,.014,1,6,1)}
  if(d.tbar)face([[-d.tail[0][0],d.tbar-.018],[d.tail[0][0],d.tbar-.018],[d.tail[0][0],d.tbar+.018],[-d.tail[0][0],d.tbar+.018]],chrome,.010,1,8,1);
  for(const s of[-1,1]){const y=fb(d.B)+.10;red.push(box(s*W*.72,y,hit(W*.72,y,1)+.006,.16,.03,.014))}
  // 後保桿接縫
  {const y=d.tail[0][1]-(d.one?.24:.13);face([[-W*.86,y],[W*.86,y],[W*.86,y+.008],[-W*.86,y+.008]],dark,.003,1,10,1);const Y=d.lamp[0][1]-.05;face([[-W*.80,Y-.04],[-Math.abs(G[0][0])-.05,Y-.05],[-Math.abs(G[0][0])-.05,Y-.043],[-W*.80,Y-.033]],dark,.003,-1,8,1);face([[Math.abs(G[0][0])+.05,Y-.05],[W*.80,Y-.04],[W*.80,Y-.033],[Math.abs(G[0][0])+.05,Y-.043]],dark,.003,-1,8,1)}}
 // 引擎蓋縫、雨刷
 if(!d.one){for(const s of[-1,1])body.length&&dark.push(sheet((u,v)=>{const z=mix(ws[0]-.02,d.F+.16,v),x=s*(mix(.74,.60,v)+u*.008)*W/.88,S=BS,xc=S.X(S.h(z)-S.rd,z)-S.rd;return[x,S.h(z)+S.cr*(1-Math.pow(Math.min(1,Math.abs(x)/xc),2))+.0035,wz(x,z)]},1,10,[0,1,-.2]))}
 {const y=z=>CS.h(z)+CS.cr*.8+.018,z0=ws[0]+.05,z1=ws[0]+.16;for(const e of[-.36,.16]){const a=new T.Vector3(e,y(z0),z0-.012),b=new T.Vector3(e+.46,y(z1),z1-.012),v=b.clone().sub(a),q=new T.CylinderGeometry(.008,.008,v.length(),5);q.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()));dark.push(q.translate((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2))}}
 // 後照鏡
 {const z=d.pan[0][0]+(d.one?.10:.10),y=bl(z)+(d.one?.10:.055),x=CS.X(y,z),big=d.one;for(const s of[-1,1]){const m=new T.SphereGeometry(1,12,8);m.scale(big?.085:.10,big?.125:.068,big?.05:.055);const p=m.attributes.position;for(let i=0;i<p.count;i++){if(p.getZ(i)>.02)p.setZ(i,.02)}m.computeVertexNormals();m.translate(s*(x+.135),y+.02,z-.03);(big||d.mold===2?dark:body).push(m);dark.push(box(s*(x+.05),y-.02,z-.01,.12,.035,.05));glass.push(box(s*(x+.135),y+.02,z-.006,big?.13:.155,big?.20:.10,.004))}}
 // 車頂：鯊魚鰭／天線、行李架、第三煞車燈
 if(d.cab){const z=d.cab.rw[0]-.22;const f=new T.ConeGeometry(.045,.09,4);f.scale(.35,1,1.6);f.rotateX(.5);if(/16|cross|suv/.test(t))body.push(f.translate(0,CS.h(z)+CS.cr+.03,z));else dark.push(cyl(0,CS.h(-.2)+CS.cr+.10,-.24,.004,.26,'y',4));
  if(t!='sed16'&&t!='sed06'){const e=d.cab.rw[0];body.push(sheet((u,v)=>{const x=(u*2-1)*CS.X(CS.h(e)-.08,e)*.9;return[x,CS.h(e)+CS.cr*(1-Math.pow(u*2-1,2))+.006-v*.018,wz(x,e)-.04+v*.14]},8,3,[0,1,0]),sheet((u,v)=>{const x=(u*2-1)*CS.X(CS.h(e)-.08,e)*.9;return[x,CS.h(e)+CS.cr*(1-Math.pow(u*2-1,2))-.012-v*.03,wz(x,e)+.10-v*.12]},8,1,[0,-1,.5]));red.push(box(0,CS.h(e)+CS.cr-.022,e+.10,.22,.014,.012))}
  if(d.rail)for(const s of[-1,1]){const a=-.05,b=d.cab.rw[0]-.12,n=9,pt=z=>[s*(CS.X(CS.h(z)-CS.rd,z)-.055),CS.h(z)+.035,z];for(let i=0;i<n;i++){const p=pt(mix(a,b,i/n)),q=pt(mix(a,b,(i+1)/n));chrome.push(box((p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2,.026,.022,(b-a)/n+.012,Math.atan2(p[1]-q[1],q[2]-p[2])))}for(const z of[a,b])dark.push(box(pt(z)[0],pt(z)[1]-.018,z,.032,.04,.09))}}
 if(t=='van'){side((u,v)=>[mix(.62,2.02,u),.985+v*.022],10,1,.003,dark);face([[-.012,.56],[.012,.56],[.012,1.12],[-.012,1.12]],dark,-.02,1,1,3);dark.push(box(0,.86,hit(0,.86,1)+.018,.20,.035,.03));for(const y of[.0])face([[-.80,.36+y],[.80,.36+y],[.79,.42],[-.79,.42]],dark,.007,1,12,1);
  side((u,v)=>[mix(-1.02,.98,u),.33+v*.055],10,1,.010,dark);for(const s of[-1,1])org.push(box(s*(BS.X(.86,-1.78)+.004),.86,wz(W,-1.78),.012,.035,.09))}
 // 底盤、輪拱內襯
 const B1=t=='truck'?2.05:d.B-.35;dark.push(box(0,.40,(d.F+.35+B1)/2,W*1.24,.30,B1-d.F-.35));for(const c of d.ax)for(const s of[-1,1])dark.push(sheet((u,v)=>{const a=u*PI;return[s*mix(W-.05,W-.34,v),d.r+Math.sin(a)*(R-.002),c-Math.cos(a)*(R-.002)]},12,1,[0,-1,0]),sheet((u,v)=>{const a=u*PI;return[s*(W-.30),mix(.24,d.r+Math.sin(a)*(R-.002),v),c-Math.cos(a)*(R-.002)]},12,1,[s,0,0]));
 // 車輪
 const axs=t=='truck'?[...d.ax,1.26]:d.ax,r=d.r,ri=r-.105+(d.clad?-.0:.0);{const w=.10,ty=new T.LatheGeometry([[ri,-w*.92],[r-.035,-w*1.04],[r-.008,-w*.80],[r,-w*.4],[r,w*.4],[r-.008,w*.80],[r-.035,w*1.04],[ri,w*.92]].map(p=>new T.Vector2(...p)),18);ty.rotateZ(PI/2);for(const s of[-1,1])axs.forEach((z,ai)=>{const x=s*(W-(t=='truck'?.115:.125)),f=x+s*.088,k=ai*.4+s*.3;dark.push(ty.clone().translate(x,r,z),cyl(x,r,z,ri,.12,'x',20));const lip=new T.TorusGeometry(ri-.006,.010,3,18);lip.rotateY(PI/2);chrome.push(lip.translate(f,r,z));
   if(!d.rim[0]){// 鋼圈＋通風孔
    chrome.push(cyl(f-s*.03,r,z,ri-.004,.02,'x',22));chrome.push(cyl(f-s*.012,r,z,ri*.62,.03,'x',18));for(let q=0;q<10;q++){const a=q/10*PI*2;dark.push(cyl(f-s*.018,r+Math.sin(a)*ri*.79,z+Math.cos(a)*ri*.79,.017,.012,'x',8))}for(let q=0;q<5;q++){const a=q/5*PI*2;dark.push(cyl(f+s*.004,r+Math.sin(a)*ri*.36,z+Math.cos(a)*ri*.36,.012,.012,'x',6))}dark.push(cyl(f+s*.004,r,z,.03,.02,'x',10))}
   else{const[n,sw]=d.rim;for(let q=0;q<n;q++){const h=ri-.03,g=new T.BoxGeometry(.022,h,sw);const p=g.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)>0)p.setZ(i,p.getZ(i)*.72);g.translate(-s*.012,.024+h/2,0);g.rotateX(q/n*PI*2+k);chrome.push(g.translate(f,r,z))}chrome.push(cyl(f,r,z,.050,.03,'x',14));dark.push(cyl(f+s*.012,r,z,.024,.014,'x',10));chrome.push(cyl(f-s*.05,r,z,ri*.62,.008,'x',18))}})}
 // ---------- 小貨車 ----------
 if(t=='truck'){
  // 黑色大保桿（獨立殼件，包到前輪拱）
  const bp={F:-2.215,B:d.ax[0]-R+.03,P:[],h:cu([[-2.215,.53],[-2.19,.60],[-2.10,.655],[-1.72,.655]]),b:cu([[-2.215,.36],[-2.15,.27],[-1.72,.25]]),X:(y,z)=>cu([[-2.215,.66],[-2.10,.77],[-1.95,.825],[-1.7,.832]])(z)*(1-.07*Math.pow((y-.5)/.25,2)),rd:.05,cr:.0,ns:5};dark.push(mk(bp,12,1,0));
  const bz=(x,y)=>-2.224+d.bf*Math.pow(x/W,2)*.98;for(let k=0;k<4;k++)chrome.push(box(0,.375+k*.028,-2.222,.62,.006,.008));for(const s of[-1,1]){dark.push(cyl(s*.55,.44,bz(.55)+.0,.062,.05,'z',14));lamp.push(cyl(s*.55,.44,bz(.55)-.006,.044,.05,'z',14))}
  for(const s of[-1,1])org.push(box(s*(BS.X(.86,-1.74)+.002),.86,wz(W,-1.74),.014,.045,.09));
  // 車門下側壓線與銀灰飾紋
  side((u,v)=>[mix(-1.46,-.66,u),.80+u*.11+v*(.012+.045*Math.sin(u*PI))],10,1,.003,chrome);
  // 後窗
  {const z=-.43;glass.push(sheet((u,v)=>[(u*2-1)*mix(.56,.53,v),mix(1.24,1.60,v),z+.010],2,2,[0,0,1]));dark.push(sheet((u,v)=>[(u*2-1)*mix(.60,.565,v),mix(1.205,1.635,v),z+.005],2,2,[0,0,1]));for(let k=-5;k<=5;k++)body.push(box(k*.115,1.10,z+.008,.055,.17,.016))}
  // 貨斗
  const b0=-.36,b1=2.18,bm=(b0+b1)/2,bl2=b1-b0,w=1.66,y0=.70,h=.33;body.push(box(0,y0-.03,bm,w-.02,.07,bl2));dark.push(box(0,y0+.012,bm,w-.08,.012,bl2-.05));for(const s of[-1,1]){const x=s*(w/2-.015);body.push(box(x,y0+h/2,bm,.030,h,bl2));dark.push(box(x-s*.0165,y0+h/2,bm,.004,h-.02,bl2-.05));body.push(box(x,y0+h,bm,.044,.026,bl2));for(let k=1;k<5;k++)dark.push(box(x+s*.0155,y0+h*k/5,bm,.002,.005,bl2-.04));
   for(let k=0;k<6;k++){const z=b0+.10+k*(bl2-.2)/5;body.push(box(x+s*.021,y0+h/2,z,.016,h-.01,.030),box(x+s*.024,y0-.012,z,.030,.045,.085));dark.push(cyl(x+s*.026,y0-.030,z,.012,.10,'z',6))}
   for(const z of[b0+.03,b1-.03])chrome.push(box(x+s*.032,y0+h-.055,z,.014,.13,.016),box(x+s*.026,y0+h+.012,z,.045,.016,.018));body.push(box(s*(w/2-.10),y0-.10,bm+.02,.05,.09,bl2-.1))}
  for(const[z,o]of[[b1-.015,1],[b0+.015,-1]]){body.push(box(0,y0+h/2,z,w,h,.030),box(0,y0+h,z,w,.026,.044));dark.push(box(0,y0+h/2,z-o*.0165,w-.05,h-.02,.004));if(o>0){for(let k=1;k<5;k++)dark.push(box(0,y0+h*k/5,z+.0155,w-.03,.005,.002));for(let k=0;k<5;k++){const x=-.68+k*.34;body.push(box(x,y0+h/2,z+.021,.030,h-.01,.016),box(x,y0-.012,z+.024,.085,.045,.03))}}}
  // 車頭護架：外側兩支立柱高出車頂
  for(const x of[-.76,.76])body.push(box(x,1.28,-.335,.045,1.20,.045));for(const x of[-.26,.26])body.push(box(x,1.42,-.335,.036,.82,.036));body.push(box(0,1.83,-.335,1.56,.045,.045));
  // 尾梁、尾燈、排氣管、擋泥板、電瓶箱
  body.push(box(0,.565,2.13,1.60,.17,.06));for(const s of[-1,1]){red.push(box(s*.63,.575,2.168,.17,.10,.03));org.push(box(s*.735,.575,2.168,.055,.10,.03));lamp.push(box(s*.51,.575,2.166,.06,.05,.02));dark.push(box(s*.68,.43,1.65,.24,.36,.012,-.10),box(s*.68,.60,.84,.24,.16,.012,.5),box(s*.68,.685,1.26,.26,.012,.76))}
  dark.push(box(0,.47,1.0,.70,.10,2.3),cyl(-.42,.37,1.95,.035,.55,'z',10),cyl(0,.30,1.26,.045,1.2,'x',10));chrome.push(box(-.66,.50,.18,.20,.22,.30),cyl(-.42,.37,2.225,.030,.03,'z',10));dark.push(box(-.66,.615,.18,.22,.02,.32),box(.62,.50,.30,.26,.24,.52))}
 const o={body:merge(body),glass:merge(glass),dark:merge(dark),chrome:merge(chrome),red:merge(red),lamp:merge(lamp)};if(org.length)o.org=merge(org);
 const L=d.L||d.B-d.F;o.C={L,W:W*2,h:d.h,cz:d.cz,cl:d.cl,pf:[t=='truck'?-2.236:hit(0,d.pf,-1)-.022,d.pf],pr:[t=='truck'?2.19:hit(0,d.pr,1)+.022,d.pr]};return o}
// ---------- 依年份與銷量配置 ----------
// 去年（2025）前五大、十年前（2016）前十大為全年掛牌數；二十年前（2006）只有單月榜與名次，轎車占比為推估
const Y25={cross:60.3,suv:19.6,van:32.9},Y16={sed16:52.9,hat16:37.9,suv:41.7,mpv:23.0},Y06={sed06:80,hat06:12,mpv:8};
export const CMIX=(()=>{const o={};for(const[y,k]of[[Y25,.35],[Y16,.40],[Y06,.25]]){const s=Object.values(y).reduce((a,b)=>a+b);for(const t in y)o[t]=(o[t]||0)+y[t]/s*k}return o})();
export const pickCar=h=>{for(const t in CMIX){h-=CMIX[t];if(h<0)return t}return'sed16'};
// 台灣路上以白、銀、灰、黑為主
const COL=[['#f1f1ee',.28],['#c3c6c8',.21],['#7b8084',.18],['#1b1c1f',.17],['#24406b',.06],['#7a1c1c',.04],['#a99d86',.03],['#3b4a52',.03]];
export const pickCol=h=>{for(const[c,p]of COL){h-=p;if(h<0)return c}return'#f1f1ee'};
