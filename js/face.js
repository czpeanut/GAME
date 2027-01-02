// 臉部表情：眨眼、說話嘴型、怒與懼。數值放進骨架多出的第 18 根骨頭，隨骨頭貼圖送進著色器
import * as T from 'three';
const rnd=(a,b)=>a+Math.random()*(b-a),cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const faceBone=()=>{const b=new T.Bone();b.name='face';b.matrixAutoUpdate=b.matrixWorldAutoUpdate=false;b.matrix.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);b.matrixWorld.copy(b.matrix);return b};
export const FACE_GLSL='vec4 faceV=vec4(0.);\n#ifdef USE_SKINNING\nfaceV=getBoneMatrix(17.)[0];\n#endif\n';
const MUTE=/[，。、！？…—「」（）\s,.!?~]/;
export class Face{
 constructor(){this.v=[0,0,0,0];this.nb=rnd(.5,4);this.bt=-1;this.say=null;this.env=0;this.mood=0;this.dbl=0}
 talk(s,t){this.say={s,t,q:0}}
 update(dt,m){const f=this.v;let bl=0,op=0;
  // 眨眼：約 2.4 至 6 秒一次，偶爾連眨
  if(this.bt>=0){this.bt+=dt;const t=this.bt;bl=t<.07?t/.07:t<.11?1:cl(1-(t-.11)/.13);if(t>.25){this.bt=-1;if(!this.dbl&&Math.random()<.18){this.dbl=1;this.nb=.08}else{this.dbl=0;this.nb=rnd(2.4,6)}}}else if((this.nb-=dt)<0)this.bt=0;
  // 嘴型：跟著字走，遇標點閉嘴
  let e=0;if(this.say){const s=this.say;s.q+=dt;const D=s.t||Math.max(1.4,s.s.length*.165),x=s.q/D*s.s.length*1.12,i=Math.floor(x);if(i>=s.s.length||s.q>D)this.say=null;else if(!MUTE.test(s.s[i])){const h=(s.s.charCodeAt(i)*7919%97)/97;e=(.34+.66*h)*Math.sin(Math.PI*cl((x-i)*1.08))}}
  this.env+=(e-this.env)*(1-Math.exp(-26*dt));op=Math.max(this.env,m.open||0);
  const k=1-Math.exp(-(m.fast?16:7)*dt);f[0]=m.dead?Math.max(f[0],.86):Math.max(bl,m.blink||0);f[1]=m.dead?f[1]+(.28-f[1])*k:op;f[2]+=((m.anger||0)-f[2])*k;f[3]+=((m.fear||0)-f[3])*k}
 write(b){const e=b.matrixWorld.elements,f=this.v;e[0]=f[0];e[1]=f[1];e[2]=f[2];e[3]=f[3];e[4]=this.bl||0}}
// 依說話者名字找到場上的人
const WHO=[[/小嵐/,/^xl/],[/阿弘|^哨長/,/^major/],[/周幹事/,/^yg/],[/降兵/,/^pla|^serf/],[/托育營的女孩/,/^kg/],[/托育營的男孩/,/^kb/],[/瘦小的男孩/,/^kp/],[/被綁的人/,/^suit/],[/保育員|兌換所|隊員|鄰居|攔路|巡山|食堂|阿哲|居民|治安隊/,/^cult|^mil/],[/致晴/,/^zhi/],[/雅涵/,/^yahan/],[/念念/,/^niannian/],[/老主席/,/^chair/],[/逃兵/,/^deserter/],[/林警員|^警察/,/^police/],[/特戰/,/^sofL/],[/小宇/,/^kid/],[/少校|班長|通訊兵|哨兵|憲兵|排長|國軍|士兵|弟兄/,/^major|^cop/],[/民兵|中隊長|海巡/,/^mil/],[/混混|角頭|幫主/,/^thug|^gunner|^brute/]];
export function speaker(G,n){const w=WHO.find(a=>a[0].test(n||''));if(!w||!G.player)return null;const C=G.player.ride?.cast;if(C){const q=C.find(a=>w[1].test(a.kind));if(q)return q}const P=G.player.pos,L=[...G.npcs,...G.enemies].filter(a=>a.b&&!a.dead&&!a.lying&&!a.gone&&w[1].test(a.kind||'')&&a.pos.distanceToSquared(P)<900).sort((a,b)=>a.pos.distanceToSquared(P)-b.pos.distanceToSquared(P));return L[/通訊兵|角頭/.test(n)?Math.min(1,L.length-1):0]||null}
