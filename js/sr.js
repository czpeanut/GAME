// 街頭與居家道具（NVIDIA SimReady Assets，CC BY 4.0；已減面、重新攤平貼圖並轉檔）
import {rng} from './util.js';
const PI=Math.PI,fr=v=>v-Math.floor(v);
export const hash=(x,z,k=0)=>fr(Math.sin(x*127.1+z*311.7+k*74.7)*43758.5453);
// 佈置道具時改用自己的亂數，不動到關卡原本的隨機配置
export const own=(w,seed,f)=>{const r=w.rnd;w.rnd=rng(seed);try{return f(w.rnd)}finally{w.rnd=r}};
const wall=(w,n,x,y,z,ry,s=1)=>w.prop(n,x,y,z,ry,s);
export function extras(w,P){const LO=w.G&&w.G.q&&w.G.q.low;
 const sc=P.scooter;P.scooter=(x,z,ry=0,c,down)=>{const h=hash(x,z);w.mute=1;const c1=sc(x,z,ry,c,down)||c||'#22262a';w.mute=0;if(h>.12||down||LO){P.moto(x,z,ry,c1,down);return}
  if(h<.05&&!down)w.prop('vespa',x,0,z,ry+PI/2,1.12,{c:[[1.05,1.03,.98],[.55,.85,.8],[1.05,.45,.38],[.95,.85,.55]][h*1e3%4|0]});else w.prop(h<.09?'bike1':'bike2',x,.01,z,ry+PI/2,1.05)};
 const br=P.barrel;P.barrel=(x,z,c,y=0,o)=>{const b=br(x,z,c,y,o);return b};
 const rb=P.rubble;P.rubble=(x,z,R=1.4,h=.5,m)=>{rb(x,z,R,h,m);const k=hash(x,z,3);if(R<1.3||k<.35)return;for(let i=0;i<2+(k>.7?1:0);i++){const a=k*20+i*2.2,d=R+.35,f=hash(x+i,z,5)<.3;w.prop('cone',x+Math.cos(a)*d,f?.17:0,z+Math.sin(a)*d,a*3,3,f?{rz:1.45}:{})}};
}
// 散落物替換：同一個位置固定換成同一樣
export function swap(p,x,z,out){const h=hash(x,z,1);
 if(p=='carton'){if(out)return h<.16?'bluebin':h<.30?'woodbox':h<.42?'botcrate':h<.52?'crater':h<.60?'crateb':p;return h<.2?'bucket':h<.34?'bluebin':h<.46?'woodbox':p}
 if(p=='pcrate')return h<.45?'botcrate':h<.7?'crateb':p;
 if(p=='stool')return h<.5?'wstool':p;return p}
export const SZ={bluebin:1.3,woodbox:1.4,bucket:2.1};
// 第五章老家：一樓客廳兼廚房、二樓嬰兒房
export function home(w){own(w,511,r=>{const F='floor',cr=[.98,.95,.86],gr=[.56,.72,.62],B=(x,y,z,W,H,D,m,c,o)=>w.box(x,y,z,W,H,D,m,{solid:false,c,...o});
 // 室內粉刷：下半截淺綠油漆、上半米白，壓條
 const band=(x,z,W,D,y0,y1)=>{const g=y0+1.12;B(x,y0,z,W,1.12,D,'paint',gr);B(x,g+.05,z,W,y1-g-.05,D,'paint',cr);const X=W<.1?W+.018:W,Z=D<.1?D+.018:D;B(x,g,z,X,.05,Z,'wood',[.55,.42,.32]);B(x,y0,z,X,.09,Z,'wood',[.45,.34,.27])};
 for(const[a,b]of[[.02,3.0],[3.14,6]]){band(-15.893,-19.5,.012,8.76,a,b);band(-11.5,-23.893,8.76,.012,a,b);band(-11.5,-15.107,8.76,.012,a,b)}
 band(-7.107,-21.4,.012,4.98,.02,6);band(-7.107,-15.75,.012,1.28,.02,6);B(-7.107,2.56,-17.6,.012,3.44,2.42,'paint',cr);
 for(const s of[-1,1])band(-12.5,-21.7+s*.067,7,.012,.02,2.9);
 for(const e of[-1.24,1.24])B(-7.12,.02,-17.6+e,.05,2.56,.09,'wood',[.5,.38,.3]);B(-7.12,2.52,-17.6,.05,.09,2.56,'wood',[.5,.38,.3]);
 // 靠西牆的流理台、瓦斯爐、大同電鍋款電鍋、熱水瓶、便當盒
 const kx=-15.56;w.box(kx,.02,-18.5,.6,.78,2.9,'sqtile',{c:[.86,.90,.86],see:true});B(kx+.02,.80,-18.5,.66,.05,2.96,'tank',[.80,.82,.82]);for(let i=0;i<4;i++){B(kx+.31,.12,-19.58+i*.72,.03,.62,.66,'wood',[.82,.70,.55]);B(kx+.33,.62,-19.36+i*.72,.02,.03,.16,'metal',[.8,.8,.8])}
 w.prop('stove',kx,.85,-19.1,0,1);w.prop('cooker',kx,.85,-18.15,.5,1);w.prop('thermos',kx-.02,.85,-17.65,1.1,1);w.prop('tiffin',kx-.05,.85,-17.3,2,.8);
 B(kx-.12,2.0,-18.5,.36,.68,2.6,'wood',[.86,.74,.58]);for(let i=0;i<3;i++)B(kx+.07,2.03,-19.35+i*.86,.02,.62,.80,'wood',[.98,.86,.68]);
 {const g=[.62,.78,.70];B(-15.52,.06,-16.3,.62,1.06,.66,'carp',g);B(-15.52,1.14,-16.3,.62,.50,.66,'carp',g);B(-15.5,.02,-16.3,.56,.05,.6,'rubber',[.05,.05,.05]);for(const[y,h]of[[.08,1.02],[1.16,.46]])B(-15.195,y,-16.3,.035,h,.64,'carp',[.68,.84,.76]);for(const[y,h]of[[.82,.2],[1.22,.16]])B(-15.155,y,-16.56,.03,h,.025,'chrome',[.8,.8,.8]);B(-15.172,1.5,-16.2,.01,.05,.16,'chrome',[.8,.8,.8])}w.col(-15.5,.02,-16.3,.72,1.7,.75);
 // 牆上：日曆、山水畫、掃把、木椅
 w.prop('calendar',-9.0,1.42,-15.125,PI/2,1.25);w.prop('paint',-11.4,1.72,-15.13,PI/2,.86);
 w.prop('wstool',-12.35,.02,-17.1,.4,1);w.prop('wstool',-10.7,.02,-17.25,2,1);w.prop('boombox',-11.95,.77,-16.15,PI/2+.2,1);w.prop('tvcab',-9.75,.02,-15.42,PI/2,1);w.col(-9.75,.02,-15.42,1,.75,.55,{see:true});w.prop('dfan',-9.5,.79,-15.45,PI/2+.3,1);
 w.prop('slipL',-7.75,.03,-16.05,.5,1);w.prop('slipR',-7.95,.03,-15.92,.9,1);w.prop('bucket',-7.5,.02,-15.5,1,2.1);w.prop('cfan',-14.2,2.62,-18.4,.6,.95);w.prop('cfan',-12.6,5.48,-19.6,.9,1);
 w.prop('fireext',-7.42,.02,-19.3,PI,.8,{c:[1.1,.09,.06]});w.prop('botcrate',-13.35,.02,-15.5,.1,1);w.prop('botcrate',-13.35,.30,-15.5,-.05,1);
 w.lamp(-14.4,2.75,-18.3,0xffe0b4,9,7,{cone:0});
 // 二樓：三輪車、木箱玩具、窗
 w.prop('trike',-13.6,3.14,-18.7,2.3,1);w.prop('woodbox',-15.45,3.14,-20.9,1.57,1.4);w.prop('wstool',-13.5,3.14,-23.3,1,.9);w.prop('bluebin',-15.5,3.14,-17.5,1,1);B(-14.2,3.142,-21.3,2.2,.015,1.6,'fabric',[.72,.42,.40]);B(-14.2,3.15,-21.3,1.9,.012,1.3,'fabric',[.88,.76,.60]);
})}
// 第五章衛生所門口：棄置的病床、屏風、輪椅，路口的施工護欄
export function clinic(w){own(w,77,r=>{w.prop('hbed',-7.2,0,-90.6,.5,1,{c:[.72,.74,.74]});w.col(-7.2,0,-90.6,1.5,.75,2,{see:true,surf:'metal'});w.prop('hbed',7.4,0,-90.8,2.7,1,{c:[.72,.74,.74]});w.col(7.4,0,-90.8,1.5,.75,2,{see:true,surf:'metal'});w.prop('hscreen',-9.7,0,-91.2,.9,1);w.prop('wheelch',5.0,0,-90.2,.8,1);w.prop('wheelch',-4.9,0,-91.8,2.4,1);w.prop('bucket',4.1,0,-92.4,0,2.1);
 for(const p of[[9.2,-36.4,.2],[10.9,-36.2,-.1],[-24,-80,1.5]]){w.prop('barrier',p[0],0,p[1],p[2],1);w.col(p[0],0,p[1],1.6,1,.9,{see:true})}
 for(const p of[[-2.2,-40],[2.6,-41.4],[8.3,-38.2],[-9.6,-84.2],[-12.2,-67]])w.prop('cone',p[0],0,p[1],p[0],3);w.prop('cone',3.6,.17,-41,1,3,{rz:1.45});
 w.prop('gen2',-13.8,0,-58.2,.7,1);w.prop('botcrate',-10.9,0,-54.6,.6,1);w.prop('botcrate',-10.9,.28,-54.6,.75,1);w.prop('crateb',-11.4,0,-54.0,.2,1);w.prop('pallet',19,0,-82.6,.3,1);w.prop('bluedrum',19.2,0,-85.4,0,2.3);w.prop('bluedrum',18.6,0,-84.9,1,2.3);w.prop('bike1',-7.6,.01,-47,.6,1);w.prop('bike2',9.9,.01,-57,2.6,1)})}
export function shrineLions(w,at,ry){for(const s of[-1,1]){const p=at(s*1.55,1.75);w.prop('lion',p[0],.42,p[1],ry-PI/2,1.5);w.box(p[0],0,p[1],.46,.42,.5,'concrete',{ry,solid:false,c:[.92,.9,.86]})}}
// 馬路穿過室內時，把室內那一段的標線、補丁、人孔蓋拿掉（亂數照常消耗，其他配置不變）
export function roadGap(w,P,a,z0,z1){const K={mark:P.mark,box:w.box,cyl:w.cyl,geo:w.geo},skip=z=>z>z0&&z<z1;P.mark=(x0,b0,x1,b1,...r)=>{const lo=Math.min(b0,b1),hi=Math.max(b0,b1);if(hi<=z0||lo>=z1)return K.mark(x0,b0,x1,b1,...r);if(hi>z1)K.mark(x0,z1,x1,hi,...r);if(lo<z0)K.mark(x0,lo,x1,z0,...r)};
 w.box=function(x,y,z,...r){if(skip(z)){w.rnd();return}return K.box.call(w,x,y,z,...r)};w.cyl=function(x,y,z,...r){if(skip(z)){w.mute=1;try{return K.cyl.call(w,x,y,z,...r)}finally{w.mute=0}}return K.cyl.call(w,x,y,z,...r)};w.geo=function(g,m,o={}){if(skip(o.z||0)){w.rnd();return}return K.geo.call(w,g,m,o)};
 try{P.road(...a)}finally{P.mark=K.mark;delete w.box;delete w.cyl;delete w.geo}}
