// 實錄取樣為主、WebAudio 合成為底層與後備
import {clamp,rand,lerp,pick,getBin} from './util.js';
import {CrysisScore} from './music.js';
import {Bgm} from './bgm.js';
export class Sound{
 constructor(){this.on=false;this.loops={};this.vol=.8;this.mvol=.75;this.combat=0;this._mood='menu';this._moodOpt={}}
 start(){if(this.ctx){this.ctx.resume?.();return}const A=window.AudioContext||window.webkitAudioContext;if(!A)return;try{this.ctx=new A()}catch(e){return}const c=this.ctx;this.master=c.createGain();this.master.gain.value=this.vol;const cp=c.createDynamicsCompressor();cp.threshold.value=-11;cp.ratio.value=7;cp.attack.value=.004;cp.release.value=.16;this.duck=c.createBiquadFilter();this.duck.type='lowpass';this.duck.frequency.value=20000;this.bus=c.createGain();this.bus.connect(this.duck);this.duck.connect(cp);cp.connect(this.master);this.master.connect(c.destination);
  const n=c.sampleRate*2;this.nb=c.createBuffer(1,n,c.sampleRate);const d=this.nb.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;this.bb=c.createBuffer(1,n,c.sampleRate);const e=this.bb.getChannelData(0);let l=0;for(let i=0;i<n;i++){l=(l+.02*d[i])/1.02;e[i]=l*3.5}
  this.rev=c.createConvolver();this.rg=c.createGain();this.rg.gain.value=.5;this.rev.connect(this.rg);this.rg.connect(this.bus);this.space(1.6);this.on=true;this.score=new CrysisScore(this);this.bgm=new Bgm(this);if(this.pend){this.ambience(this.pend)}this.load()}
 // 錄音：一次抓整包，需要時才解碼
 async load(){if(this.S)return;try{const B=await getBin('sound.json'),n=new DataView(B).getUint32(0,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(B,4,n)));const S={};let q=Object.keys(H).sort((a,b)=>(b[0]=='a')-(a[0]=='a'));const one=async k=>{const[o,l]=H[k];try{S[k]=await this.ctx.decodeAudioData(B.slice(4+n+o,4+n+o+l))}catch(e){}};this.S=S;const ps=[];for(let i=0;i<4;i++)ps.push((async()=>{while(q.length)await one(q.pop())})());await Promise.all(ps);if(this.pend)this.ambience(this.pend)}catch(e){console.warn('音效',e.message)}}
 // 放一段錄音；n 為名稱或名稱陣列（隨機挑、不連續重複）
 smp(n,o={}){const S=this.S;if(!S)return null;if(Array.isArray(n)){let a=n.filter(k=>S[k]);if(!a.length)return null;if(a.length>1)a=a.filter(k=>k!==this.lastS);n=pick(a);this.lastS=n}const b=S[n];if(!b)return null;const c=this.ctx,s=c.createBufferSource(),g=o.g||this.out(o);s.buffer=b;s.playbackRate.value=(o.rate||1)*(1+rand(-1,1)*(o.jit??.05));let e=g;if(o.lp){const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=o.lp;f.connect(g);e=f}s.connect(e);s.start(c.currentTime+(o.d||0),o.at||0,o.len);return s}
 rec(k,o){const p=o.p,d=o.d||0,v=o.v,A=(b,n)=>Array.from({length:n},(_,i)=>b+i),m=(n,q)=>!!this.smp(n,{p,d,...q});
  switch(k){
  case'swing':return m(A('swing',4),{v:(v||.5)*.9,rate:clamp(1.12-(o.w||1)*.2,.6,1.15),jit:.09});
  case'flesh':{const r=m(A('hit',5),{v:(v||1)*1.15,wet:.14,rate:.92});if(r)m(o.cut?A('gore',3):A('wet',3),{v:(v||1)*(o.cut?.7:.5),wet:.14,d:d+.008});return false}
  case'bone':m(A('bone',3),{v:(v||1)*1.1,wet:.22});m(A('hit',5),{v:.9,rate:.75});return false;
  case'clank':return m(A('metal',3),{v:(v||.7)*.8,wet:.3});
  case'bat':return m(A('wood',3),{v:.6,rate:1.2,wet:.25});
  case'block':m(A('blade',3),{v:.75,wet:.2,rate:.9});return m(A('wood',3),{v:.8,wet:.2,rate:1.1});
  case'parry':return m(A('blade',3),{v:1,wet:.45});
  case'gun':{const n=o.g=='mg'||!o.g?'qbz':o.g;if(o.g=='cannon')return false;const L=p&&this.G?Math.hypot(p.x-this.G.cam.position.x,p.z-this.G.cam.position.z):0,dl=Math.min(.22,L/340),V={t65:1.5,qbz:1.35,mp5:1.05,pistol:1.2,shotgun:1.6}[n]||1.3;
   if(!p){if(!m(['g_'+n,'g_'+n+1,'g_'+n+2],{v:V,wet:.3,jit:.03}))return false;const g=this.out({v:1}),t=this.ctx.currentTime;this.tone(g,t,.3*V,1.15*V,'sine',78,25,.002);this.noise(g,t,.018,1.1,'highpass',2600,1200,.7,0,.0004);return true}
   const ok=L<16?m(['g_'+n,'g_'+n+1],{v:V*1.2,wet:.5,r:26,d:dl,jit:.04}):m('f_'+n,{v:V*1.5,wet:.6,r:34,d:dl,jit:.05});if(ok&&L<30){const g=this.out({v:.8,p,r:20});this.tone(g,this.ctx.currentTime+dl,.24,1,'sine',84,30,.002)}return ok}
  case'sup':{const L=p&&this.G?Math.hypot(p.x-this.G.cam.position.x,p.z-this.G.cam.position.z):0;m(['g_mp5','g_mp51'],{v:.42*(L>18?.6:1),wet:.35,r:14,lp:1500,rate:1.12,jit:.05});m('cock0',{v:.20,rate:1.9,wet:.1,r:8});const g=this.out({v:.7,p,r:12});this.noise(g,this.ctx.currentTime,.05,.7,'bandpass',900,300,.8,0,.0006);return true}
  case'boom':{const ok=m('boom0',{v:2.6,wet:.6,r:40,rate:.85});if(ok)m('boomfar0',{v:1.2,r:60,rate:.9,d:d+.05});return false}
  case'magout':return m('magout0',{v:.9});
  case'magin':return m('magin0',{v:1});
  case'bolt':return m('cock0',{v:.85,rate:1.12});
  case'step':{const s=o.s||'hard',vv=(v||.3);const n=s=='hard'?A('st_stone',6):s=='dirt'?A('st_sand',6):s=='wood'?A('st_wood',3):A('st_stone',6);const r=m(n,{v:vv*1.7,wet:.12,jit:.08,rate:s=='metal'?.8:1});if(r&&s=='metal')m(A('metal',3),{v:vv*.22,rate:.7,wet:.3});if(r&&this.wetK>.3&&s!='wood')m(A('wet',3),{v:vv*.5*this.wetK,rate:1.5,jit:.15});return r}
  case'impact':return m(o.s=='metal'?A('metal',3):A('wood',3),{v:o.s=='metal'?.4:.55,rate:o.s=='metal'?1.5:1.25,wet:.25});
  case'glass':return m('glass0',{v:.9,wet:.25});
  case'hurt':m(A('pain',5),{v:.85,rate:.96});return m(A('hit',5),{v:.7,rate:.8});
  case'grunt':if(o.q)return false;return m(A('pain_b',3).concat(A('pain',5)),{v:(v||.75)*.95,wet:.22,r:9,rate:clamp((o.f||130)/130,.8,1.35),len:o.l?o.l+.25:undefined});
  // 哀嚎：重擊時整聲喊出來；呻吟：倒地後斷斷續續、壓低音高
  case'howl':return m(Math.random()<.62?A('die',8):A('pain',5),{v:(v||1)*1.05,wet:.3,r:11,rate:clamp((o.f||130)/130,.85,1.25)*1.04,jit:.09});
  case'moan':return m(A('pain_b',3).concat(A('pain',5)),{v:(v||.6)*.8,wet:.22,r:7,rate:.74,jit:.1});
  case'die':return m(A('die',8),{v:1,wet:.3,r:10,jit:.08});
  case'fall':m(A('wet',3),{v:.6,rate:.6,wet:.2});return m(A('hit',5),{v:.8,rate:.6,wet:.2});
  case'heart':return m('heart0',{v:1,jit:0});
  case'door':return m('door0',{v:1.1,wet:.45})&&(m('doorc1',{v:.8,wet:.4,d:d+.75}),true);
  case'break':return m(A('wood',3),{v:1.1,wet:.25});
  case'siren':return m('siren0',{v:.5,wet:.6,len:Math.min(13.5,(o.l||7)+1)});
  case'radio':return m('a_radio',{v:.3,r:8,len:o.l||1.4});
  case'cloth':case'rustle':return false}
  return false}
 // 錄音循環
 rloop(id,n,v,o={}){if(!this.S||!this.S[n])return false;let L=this.loops[id];if(v<=0){if(L)L.g.gain.setTargetAtTime(0,this.ctx.currentTime,.5);return false}if(L&&o.lp)L.f.frequency.setTargetAtTime(o.lp,this.ctx.currentTime,.3);const c=this.ctx;if(!L){const g=c.createGain(),s=c.createBufferSource(),f=c.createBiquadFilter();g.gain.value=0;s.buffer=this.S[n];s.loop=true;s.playbackRate.value=o.rate||1;f.type='lowpass';f.frequency.value=o.lp||20000;s.connect(f);f.connect(g);g.connect(this.bus);s.start(0,Math.random()*2);L=this.loops[id]={s,g,f}}L.g.gain.setTargetAtTime(v,c.currentTime,.8);return true}
 space(t){if(!this.ctx)return;const c=this.ctx,n=c.sampleRate*t|0,b=c.createBuffer(2,n,c.sampleRate);for(let k=0;k<2;k++){const d=b.getChannelData(k);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2.8)}this.rev.buffer=b}
 setVol(v){this.vol=v;if(this.master)this.master.gain.value=v}
 // 輸出節點：依位置做聲像與遠近
 out(o={}){const c=this.ctx,g=c.createGain();let v=o.v??1;if(o.p&&this.G){const L=this.G.cam.position,dx=o.p.x-L.x,dz=o.p.z-L.z,dy=(o.p.y||0)-L.y,d=Math.hypot(dx,dy,dz),yaw=this.G.player.yaw,s=(dx*Math.cos(yaw)-dz*Math.sin(yaw))/(d+.5);const R=o.r||6;v*=R/(R+Math.max(0,d-1.5));const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=clamp(18000*Math.exp(-d/28),500,18000);const pn=c.createStereoPanner?c.createStereoPanner():null;g.connect(f);if(pn){pn.pan.value=clamp(s*.85,-1,1);f.connect(pn);pn.connect(this.bus)}else f.connect(this.bus);const w=c.createGain();w.gain.value=(o.wet??.25)*(1+d*.04);g.connect(w);w.connect(this.rev)}else{g.connect(this.bus);if(o.wet){const w=c.createGain();w.gain.value=o.wet;g.connect(w);w.connect(this.rev)}}g.gain.value=v;return g}
 noise(dst,t,dur,v,type,f0,f1,q=1,brown,atk=.001){const c=this.ctx,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=brown?this.bb:this.nb;s.loop=true;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);if(f1)f.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(v,t+atk);g.gain.exponentialRampToValueAtTime(.0004,t+dur);s.connect(f);f.connect(g);g.connect(dst);s.start(t,Math.random()*1.5);s.stop(t+dur+.02)}
 tone(dst,t,dur,v,type,f0,f1,atk=.002){const c=this.ctx,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);if(f1)o.frequency.exponentialRampToValueAtTime(Math.max(12,f1),t+dur);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+atk);g.gain.exponentialRampToValueAtTime(.0004,t+dur);o.connect(g);g.connect(dst);o.start(t);o.stop(t+dur+.02)}
 play(k,o={}){if(!this.on)return;const t=this.ctx.currentTime+(o.d||0),N=(...a)=>this.noise(...a),T=(...a)=>this.tone(...a),r=()=>rand(.9,1.1);let g;if(this.S&&this.rec(k,o))return;
  switch(k){
  case'swing':g=this.out({v:o.v||.5,p:o.p});N(g,t,.24*(o.w||1),.9,'bandpass',350*r(),1500/(o.w||1),1.4,0,.07);break;
  case'flesh':g=this.out({v:o.v||1,p:o.p,wet:.15});N(g,t,.1,1.3,'lowpass',2600*r(),200);T(g,t,.15,1,'sine',170*r(),48);N(g,t+.012,.17,.55,'bandpass',900*r(),280,2);if(o.cut)N(g,t,.11,.7,'highpass',4200,1800);break;
  case'bone':g=this.out({v:o.v||1,p:o.p,wet:.25});T(g,t,.17,1.2,'sine',145*r(),40);N(g,t,.045,1.5,'bandpass',2300*r(),900,1.5);N(g,t+.02,.04,.9,'bandpass',1500*r(),700,3);N(g,t,.14,.9,'lowpass',1200,150);break;
  case'clank':g=this.out({v:o.v||.7,p:o.p,wet:.35});for(const f of[523,1187,1931,2890])T(g,t,.22*r(),.22,'triangle',f*r()*1.3,f*1.28);N(g,t,.05,.9,'highpass',2500,1500);break;
  case'bat':g=this.out({v:.5,p:o.p,wet:.3});for(const f of[1620,2710,4100])T(g,t,.28,.2,'sine',f*r(),f*.995);break;
  case'block':g=this.out({v:1,wet:.2});N(g,t,.07,1.2,'bandpass',1300*r(),500,1.2);T(g,t,.14,.9,'square',190*r(),60);for(const f of[830,1740])T(g,t,.2,.16,'triangle',f*r(),f);break;
  case'parry':g=this.out({v:1,wet:.5});for(const f of[1318,2093,3136,4700])T(g,t,.5,.22,'sine',f,f*.99);N(g,t,.04,1,'highpass',3000);break;
  case'gun':{// 分層：爆音、槍身、低頻衝擊、機件、空間尾音、遠處回音
   const K={t65:[1.15,1500,150,40,.17,1.5],mp5:[.62,2300,175,62,.1,.7],qbz:[1,1800,160,44,.14,1.25],pistol:[.82,2100,190,58,.13,.95],shotgun:[1.6,900,120,30,.27,2],mg:[1.05,1500,150,44,.13,1.2],cannon:[2.1,620,95,24,.42,2.4]}[o.g]||[1,1700,150,42,.16,1.3];
   const own=!o.p,dist=o.p&&this.G?Math.hypot(o.p.x-this.G.cam.position.x,o.p.z-this.G.cam.position.z):0,t1=t+Math.min(.22,dist/340),V0=K[0];g=this.out({v:(own?1.5:1.35)*V0,p:o.p,wet:own?.5:.75,r:26});const h=this.drive(g,own?3.2:2);
   N(h,t1,.022,2.6,'highpass',1800,900,.7,0,.0004);N(h,t1,.05*(1+V0*.4),2.1,'bandpass',K[1]*2.1,K[1]*.6,.8,0,.0006);N(h,t1+.003,K[4],1.9,'lowpass',K[1]*2.6,190,1.1);T(h,t1,K[4]*1.5,2.3,'sine',K[2]*1.7,K[3],.001);T(h,t1+.004,K[4]*.8,.9,'triangle',K[2]*2.6,K[3]*1.8,.001);
   if(own){T(g,t1,.34*V0,1.5,'sine',74,24,.002);N(g,t1+.035,.05,.5,'bandpass',3100,1500,3);N(g,t1+.075,.04,.42,'bandpass',2100,900,3)}
   N(g,t1+.03,K[5],.62,'lowpass',1500,90,.8,1,.02);N(g,t1+.05,K[5]*.7,.16,'bandpass',900,300,.7,0,.03);for(const[d,v]of[[.13,.3],[.27,.19],[.46,.11]])N(g,t1+d,.16+d*.5,v*V0,'lowpass',1500-d*1900,160,1,0,.012);break}
  case'thump':g=this.out({v:o.v||1,p:o.p,wet:.12});T(g,t,.13,1.5,'sine',130*r(),36);N(g,t,.07,1.2,'lowpass',1100,140);N(g,t+.015,.09,.5,'bandpass',620*r(),240,2);break;
  case'rustle':g=this.out({v:o.v||.3});N(g,t,.11,.6,'bandpass',rand(900,1500),2300,.9,0,.04);N(g,t+.02,.05,.35,'bandpass',rand(2600,3800),0,4);break;
  case'pant':g=this.out({v:o.v||.3});N(g,t,.24,.7,'bandpass',1250*r(),800,1.4,0,.09);N(g,t+.34,.26,.5,'bandpass',820*r(),540,1.3,0,.09);break;
  case'boom':g=this.out({v:2,p:o.p,wet:.9,r:40});N(g,t,1.7,2.4,'lowpass',1800,40,1,1);T(g,t,1.2,2,'sine',88,20);N(g,t,.12,2,'lowpass',7000,900);for(let i=0;i<9;i++)N(g,t+.2+i*rand(.06,.16),.06,.3,'bandpass',rand(700,3000),0,3);break;
  case'dry':g=this.out({v:.5});N(g,t,.025,1,'bandpass',3200,0,4);break;
  case'click':g=this.out({v:o.v||.45,p:o.p});N(g,t,.03,1,'bandpass',(o.f||2300)*r(),0,3);T(g,t,.03,.3,'square',(o.f||2300)*.2);break;
  case'magout':g=this.out({v:.55});N(g,t,.05,1,'bandpass',1900,0,3);N(g,t+.06,.14,.45,'bandpass',900,1900,2,0,.05);break;
  case'magin':g=this.out({v:.7});N(g,t,.1,.4,'bandpass',1500,700,2,0,.05);N(g,t+.11,.05,1.3,'bandpass',1400,0,2);T(g,t+.11,.07,.6,'square',150,70);break;
  case'bolt':g=this.out({v:.7});N(g,t,.06,.8,'bandpass',2600,1300,2);N(g,t+.17,.06,1.2,'bandpass',1700,0,2);T(g,t+.17,.05,.4,'square',230,120);break;
  case'case':g=this.out({v:.13,p:o.p});for(const q of[0,.11,.17])T(g,t+.35+q,.08,.5,'sine',rand(4200,5600));break;
  case'step':{const s=o.s||'hard',v=(o.v||.3);g=this.out({v,p:o.p,wet:.12});if(s=='hard'){N(g,t,.06,.8,'lowpass',1100*r(),200);T(g,t,.05,.5,'sine',110*r(),55);N(g,t+.03,.05,.2,'highpass',3200)}else if(s=='dirt'){N(g,t,.1,.7,'bandpass',620*r(),320,.8,0,.012);N(g,t+.03,.09,.3,'highpass',2500)}else if(s=='wood'){T(g,t,.09,.9,'sine',150*r(),75);N(g,t,.05,.6,'lowpass',900,300)}else{T(g,t,.12,.4,'triangle',310*r(),240);N(g,t,.05,.7,'bandpass',1400*r(),600,2)}break}
  case'impact':g=this.out({v:.6,p:o.p,wet:.3});if(o.s=='metal'){for(const f of[900,2200,3700])T(g,t,.16,.25,'triangle',f*r());}N(g,t,.09,1.1,'bandpass',o.s=='metal'?3200:1500,500);break;
  case'glass':g=this.out({v:.8,p:o.p,wet:.3});for(let i=0;i<14;i++)T(g,t+rand(.35),rand(.05,.16),.2,'sine',rand(2600,8000));N(g,t,.12,1,'highpass',3500);break;
  case'whiz':g=this.out({v:.8});N(g,t,.13,1,'bandpass',4200,1200,5);break;
  case'hurt':g=this.out({v:.8});this.voice(g,t,.24,118,95,.9);N(g,t,.08,.9,'lowpass',500,100);break;
  case'grunt':g=this.out({v:o.v||.75,p:o.p,wet:.25,r:9});this.voice(g,t,o.l||.3,(o.f||rand(105,165)),(o.f||130)*(o.up?1.5:.7),1,o.q);break;
  case'shout':g=this.out({v:.95,p:o.p,wet:.4,r:13});{const f=rand(130,190);this.voice(g,t,.22,f,f*1.35,1);this.voice(g,t+.24,.4,f*1.4,f*.9,1,1)}break;
  case'howl':g=this.out({v:o.v||.95,p:o.p,wet:.35,r:11});{const f=rand(150,200);this.voice(g,t,.75,f*1.45,f*.8,1,1)}break;
  case'moan':g=this.out({v:o.v||.5,p:o.p,wet:.25,r:7});{const f=rand(85,120);this.voice(g,t,.8,f*1.15,f*.8,1)}break;
  case'die':g=this.out({v:.85,p:o.p,wet:.35,r:9});this.voice(g,t,.65,rand(140,190),70,1,1);break;
  case'fall':g=this.out({v:.8,p:o.p,wet:.2});N(g,t,.18,1.3,'lowpass',500,90);T(g,t,.15,.9,'sine',80,38);N(g,t+.09,.15,.5,'lowpass',900,200);break;
  case'heart':g=this.out({v:.7});T(g,t,.13,1.2,'sine',62,40);T(g,t+.19,.14,.9,'sine',55,36);break;
  case'breath':g=this.out({v:o.v||.35});N(g,t,.85,.5,'bandpass',o.m?750:1100,o.m?420:800,o.m?2.2:.9,0,.3);N(g,t+1.15,1.05,.45,'bandpass',o.m?420:760,o.m?620:480,o.m?2:.9,0,.35);break;
  case'pick':g=this.out({v:.5});N(g,t,.09,.7,'bandpass',900,2000,1.5,0,.03);N(g,t+.1,.04,.8,'bandpass',2100,0,3);break;
  case'paper':g=this.out({v:.5});for(let i=0;i<5;i++)N(g,t+i*.05,.07,.45,'highpass',rand(2500,5200),0,1);break;
  case'cloth':g=this.out({v:.4});N(g,t,.32,.8,'bandpass',800,1500,1,0,.1);N(g,t+.4,.3,.7,'bandpass',1000,600,1,0,.1);break;
  case'hiss9':g=this.out({v:o.v||.5,p:o.p,wet:.3,r:9});N(g,t,.75,.7,'highpass',2600,5200,.8,.05,.2);break;
  case'steam9':g=this.out({v:o.v||.8,p:o.p,wet:.35,r:10});N(g,t,1.2,1.1,'bandpass',3400,2100,.7,.02,.5);break;
  case'whoosh9':g=this.out({v:o.v||.9,p:o.p,wet:.35,r:12});N(g,t,1.25,1.3,'lowpass',900,420,.7,.03,.5);N(g,t,.35,.6,'bandpass',1700,500,.8,.01,.1);break;
  case'creak9':g=this.out({v:.8,p:o.p,wet:.5,r:10});T(g,t,.6,.25,'sawtooth',150,95);T(g,t+.25,.45,.2,'sawtooth',210,120);N(g,t,.7,.4,'bandpass',900,500,5);break;
  case'crank':g=this.out({v:.35});T(g,t,.13,.35,'sawtooth',180,300);N(g,t,.12,.4,'bandpass',1500,2400,3);break;
  case'spark':g=this.out({v:.9,p:o.p,wet:.4});for(let i=0;i<12;i++)N(g,t+rand(.5),.03,1.1,'highpass',rand(1800,6000));T(g,t,.5,.5,'sawtooth',100,60);break;
  case'alarm':g=this.out({v:.4,p:o.p,wet:.6,r:30});for(let i=0;i<4;i++){T(g,t+i*.5,.25,.6,'square',740,740,.02);T(g,t+i*.5+.25,.24,.6,'square',560,560,.02)}break;
  case'siren':g=this.out({v:.28,wet:.8});{const c=this.ctx,s=c.createOscillator(),e=c.createGain();s.type='sawtooth';const D=o.l||7;s.frequency.setValueAtTime(140,t);for(let i=0;i<D/3.5;i++){s.frequency.linearRampToValueAtTime(460,t+i*3.5+1.7);s.frequency.linearRampToValueAtTime(170,t+i*3.5+3.5)}const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=900;e.gain.setValueAtTime(.0001,t);e.gain.linearRampToValueAtTime(.7,t+1);e.gain.linearRampToValueAtTime(.0001,t+D);s.connect(f);f.connect(e);e.connect(g);s.start(t);s.stop(t+D)}break;
  case'horn':g=this.out({v:.9,wet:1});for(const f of[87,110,131])T(g,t,3.4,.4,'sawtooth',f,f*.985,.35);break;
  case'radio':g=this.out({v:.28,p:o.p,r:8});N(g,t,o.l||1.4,.5,'bandpass',1900,1300,3,0,.05);for(let i=0;i<8;i++)T(g,t+rand(o.l||1.4),.05,.18,'square',rand(600,1900));break;
  case'door':g=this.out({v:1,p:o.p,wet:.5});T(g,t,.7,.5,'sawtooth',90,54,.1);N(g,t,.7,.7,'bandpass',500,1300,5,0,.2);N(g,t+.72,.2,1.6,'lowpass',500,80);break;
  case'break':g=this.out({v:1,p:o.p,wet:.3});for(let i=0;i<5;i++)N(g,t+rand(.14),.07,1.1,'bandpass',rand(500,1700),0,2);T(g,t,.14,.8,'sine',120,50);break;
  case'stinger':g=this.out({v:.6,wet:.9});for(const f of[55,58.3,82.4])T(g,t,2.6,.5,'sawtooth',f,f*.97,.02);N(g,t,1.2,.6,'lowpass',900,60,1,1);break;
  case'ui':g=this.out({v:.3});T(g,t,.05,.5,'square',o.f||880);break;
  case'beep':g=this.out({v:.25,p:o.p});T(g,t,.09,.6,'sine',o.f||1900);break;
  case'mortar':g=this.out({v:.9,p:o.p,r:60,wet:.9});T(g,t,.35,1.3,'sine',92,34);N(g,t,.22,1,'lowpass',900,120,1,1);break;
  // 滑翔炸彈：由高往低的長嘯，越近越大聲
  case'whistle':{const l=o.l||2.5;g=this.out({v:.8,p:o.p,r:34,wet:.5});N(g,t,l,.9,'bandpass',2600,620,7,0,l*.86);T(g,t,l,.13,'sine',2300,520,l*.86);N(g,t+l*.45,l*.55,1.3,'bandpass',900,260,1.4,1,l*.45);break}
  case'bigboom':this.S&&this.rec('boom',{p:o.p});g=this.out({v:1.7*(o.v||1),wet:.8});T(g,t,2.4,1.7,'sine',62,14);T(g,t,.5,1.5,'sine',130,28);N(g,t,.05,2,'highpass',1800,900);N(g,t,.5,2,'lowpass',4200,160);N(g,t+.03,2.9,1.9,'lowpass',620,45,1,1);for(let i=0;i<16;i++)N(g,t+.5+i*rand(.05,.13),.07,.16,'bandpass',rand(500,2600),0,3);break;
  case'rocket':g=this.out({v:1.6,wet:.7});N(g,t,.9,2,'bandpass',900,2600,.8);N(g,t,.25,2,'lowpass',3000,200);T(g,t,.4,1.4,'sine',110,30);break;
  }}
 drive(dst,k){const w=this.ctx.createWaveShaper(),q=this._dv||(this._dv={});if(!q[k]){const c=new Float32Array(1024);for(let i=0;i<1024;i++){const x=i/512-1;c[i]=Math.tanh(x*k)}q[k]=c}w.curve=q[k];const g=this.ctx.createGain();g.gain.value=.62;g.connect(w);w.connect(dst);return g}
 // 近距離巨響：短暫耳悶與耳鳴，並同步壓低配樂
 deaf(k){if(!this.on||k<=0)return;const t=this.ctx.currentTime,f=this.duck.frequency;f.cancelScheduledValues(t);f.setValueAtTime(20000,t);f.setValueAtTime(20000,t+.05);f.exponentialRampToValueAtTime(Math.max(500,9000*(1-k)),t+.13);f.exponentialRampToValueAtTime(20000,t+.5+k*2.6);this.score?.duckMusic(Math.max(this._dlgDuck||0,Math.min(1,k*.9)));clearTimeout(this._deafT);this._deafT=setTimeout(()=>{this.score?.duckMusic(this._dlgDuck||0)},(.5+k*2.6)*1000);if(k>.25){const g=this.ctx.createGain();g.gain.value=.05*k;g.connect(this.master);this.tone(g,t+.06,.8+k*2,1,'sine',5900,5850,.05)}}
 // 人聲：鋸齒波經兩個共振峰
 voice(dst,t,dur,f0,f1,v,open){const c=this.ctx,o=c.createOscillator(),g=c.createGain(),a=c.createBiquadFilter(),b=c.createBiquadFilter(),s=c.createWaveShaper();o.type='sawtooth';o.frequency.setValueAtTime(f0,t);o.frequency.linearRampToValueAtTime(f1,t+dur);const l=c.createOscillator(),lg=c.createGain();l.frequency.value=rand(24,38);lg.gain.value=f0*.12;l.connect(lg);lg.connect(o.frequency);a.type=b.type='bandpass';a.Q.value=5;b.Q.value=7;a.frequency.setValueAtTime(open?760:480,t);a.frequency.linearRampToValueAtTime(open?560:380,t+dur);b.frequency.value=open?1250:950;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.025);g.gain.exponentialRampToValueAtTime(.001,t+dur);if(!this.cv){this.cv=new Float32Array(256);for(let i=0;i<256;i++){const x=i/128-1;this.cv[i]=Math.tanh(x*3)}}s.curve=this.cv;o.connect(a);o.connect(b);a.connect(s);b.connect(s);s.connect(g);g.connect(dst);o.start(t);l.start(t);o.stop(t+dur);l.stop(t+dur);this.noise(dst,t,dur,v*.22,'bandpass',900,600,1.4,0,.03)}
 loop(id,v,o={}){if(!this.on)return;let L=this.loops[id];if(!L){if(v<=0)return;const c=this.ctx,g=c.createGain();g.gain.value=0;g.connect(this.bus);const s=c.createBufferSource(),f=c.createBiquadFilter();s.loop=true;s.buffer=o.b?this.bb:this.nb;f.type=o.t||'lowpass';f.frequency.value=o.f||800;f.Q.value=o.q||.7;if(o.osc){const q=c.createOscillator();q.type=o.osc;q.frequency.value=o.f;q.connect(g);q.start();L={s:q,g}}else{s.connect(f);f.connect(g);s.start();L={s,g,f}}if(o.lfo&&f){const q=c.createOscillator(),e=c.createGain();q.frequency.value=o.lfo;e.gain.value=(o.f||800)*.5;q.connect(e);e.connect(f.frequency);q.start();L.q=q}this.loops[id]=L}L.g.gain.setTargetAtTime(v,this.ctx.currentTime,.3);if(o.f2&&L.f)L.f.frequency.setTargetAtTime(o.f2,this.ctx.currentTime,.1)}
 stopLoops(){for(const k in this.loops){const L=this.loops[k];try{L.s.stop();L.q?.stop()}catch(e){}delete this.loops[k]}}
 ambience(a){this.pend=a;if(!this.on)return;this.stopLoops();this.space(a.space||1.6);this.wetK=a.rain?Math.min(1,a.rain):0;if(a.rain&&!this.rloop('rain','a_rain',a.rain*.5*(a.in?.45:1),{lp:a.in?1400:16000})){this.loop('rain',a.rain*.16,{f:5200,t:'lowpass'});this.loop('rain2',a.rain*.1,{f:500,b:1})}if(a.wind&&!this.rloop('wind','a_wind',a.wind*.55,{rate:.9}))this.loop('wind',a.wind*.35,{f:420,t:'bandpass',q:1.5,lfo:.13});if(a.sea&&!this.rloop('sea','a_sea',a.sea*.7))this.loop('sea',a.sea*.4,{f:380,b:1,lfo:.11});if(a.night)this.rloop('night','a_night',a.night*.16);if(a.fire)this.rloop('fire','a_fire',a.fire*.3);if(a.drip)this.rloop('drip','a_drip',a.drip*.45);if(a.dark)this.rloop('dark','a_dark',a.dark*.3,{lp:2400});if(a.crowd)this.rloop('crowd','a_crowd',a.crowd*.2,{lp:1500,rate:.85});if(a.hum)this.loop('hum',a.hum*.07,{f:60,osc:'sawtooth'});this.loop('room',.05,{f:140,b:1})}
 // 動態配樂控制介面（Crysis 3 風格混合管弦＋電子引擎）
 setMusicVol(v){this.mvol=v;this.score?.setVol(v);this.bgm?.vol(v)}
 setMood(mood,opt={}){this._mood=mood;this._moodOpt=opt;this.score?.setMood(mood,opt)}
 setIntensity(combat,tension=0,boss=false){this.combat=combat;this.score?.setIntensity(combat,tension,boss)}
 cue(name){this.score?.cue(name)}
 duckMusic(k){this._dlgDuck=k;this.score?.duckMusic(k);this.bgm?.duck(k)}
 update(){if(!this.on)return;this.score?.update(this.G?.paused);this.bgm?.update()}
}
