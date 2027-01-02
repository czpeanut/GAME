// 作者提供的四首配樂：序幕熱戰 battle、失去理智 fury、平常 calm、潛行 iron；石化廠 pursuit。
// 每次只留兩首在記憶體；循環時頭尾交疊；沒有指定曲目的戰鬥仍用 music.js 的動態配樂
import {getBin,clamp} from './util.js';
const DEF={calm:{v:.80,len:172},fury:{v:1.05,len:171,at:.9,hit:39.6},battle:{v:1,len:174,at:.6,hit:46},iron:{v:.92,len:171},pursuit:{v:1,len:166.5,at:19.6,hit:64.5}};
export class Bgm{
 constructor(S){this.S=S;const c=this.c=S.ctx;this.G=S.G;this.buf={};this.out=c.createGain();this.out.gain.value=0;this.dk=c.createGain();/* 把安靜段落補起來：對白與槍聲之下也聽得到 */const cp=this.cp=c.createDynamicsCompressor();cp.threshold.value=-36;cp.ratio.value=2.6;cp.knee.value=10;cp.attack.value=.04;cp.release.value=.5;cp.connect(this.out);this.out.connect(this.dk);this.dk.connect(S.master);this.gate=c.createGain();const o=S.score.out;o.disconnect();o.connect(this.gate);this.gate.connect(S.master);this.cur=null;this.want=undefined;this.hold=0;this.vol(S.mvol)}
 vol(v){this.out.gain.setTargetAtTime(v*1.4,this.c.currentTime,.1)}
 duck(k){this.dk.gain.setTargetAtTime(1-clamp(k)*.28,this.c.currentTime,.3)}
 async get(k){if(this.buf[k])return this.buf[k];const p=this.buf[k]=(async()=>{const B=await getBin(`mu_${k}.json`),low=this.G?.q?.low;let c=this.c;if(low&&window.OfflineAudioContext)try{c=new OfflineAudioContext(2,1,24000)}catch(e){}return c.decodeAudioData(B)})();p.catch(e=>{console.warn('配樂',k,e.message);delete this.buf[k]});return p}
 keep(...L){for(const k in this.buf)if(!L.includes(k)&&k!=this.cur?.k)delete this.buf[k]}
 stop(f=1.6){const q=this.cur;this.cur=null;if(!q)return;this.kill(q,f)}
 kill(q,f){const t=this.c.currentTime;q.g.gain.cancelScheduledValues(t);q.g.gain.setTargetAtTime(0,t,f/3);clearTimeout(q.tm);setTimeout(()=>{try{q.s.stop()}catch(e){}q.g.disconnect()},f*1000+900)}
 start(k,b,at,f){const c=this.c,D=DEF[k],s=c.createBufferSource(),g=c.createGain(),t=c.currentTime;s.buffer=b;s.connect(g);g.connect(this.cp);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(D.v,t+f);s.start(t,at);const q=this.cur={k,s,g,t0:t-at};const L=Math.min(D.len,b.duration-1.5)-at;q.tm=setTimeout(()=>{if(this.cur===q){this.cur=null;this.kill(q,5);this.start(k,b,D.at||0,2.5)}},Math.max(1,L-3)*1000)}
 // at 可指定從哪一段開始（秒）
 async play(k,o={}){this.want=k;const f=o.fade??2.2;this.gate.gain.setTargetAtTime(k?0:1,this.c.currentTime,k?.7:.5);if(!k||k=='none'){if(k=='none')this.gate.gain.setTargetAtTime(0,this.c.currentTime,.4);this.stop(f);return}if(this.cur?.k==k&&o.at==null)return;const b=await this.get(k).catch(()=>null);if(this.want!=k)return;if(!b){this.gate.gain.setTargetAtTime(1,this.c.currentTime,.5);return}this.stop(o.at!=null?.5:f);this.keep(k,o.next);this.start(k,b,o.at??DEF[k].at??0,f)}
 // 失控段從哀傷的前奏切進主段
 hit(k,o={}){if(this.cur?.k==k||o.force)this.play(k,{at:DEF[k].hit,fade:o.fade??.25})}
 update(paused){const G=this.G=this.S.G;if(!G)return;const now=this.c.currentTime,m=this.S._mood;if(G.combat>.3)this.hold=now+6;
  let k;if(G.menuOn||!G.playing||m=='menu'||m=='intro'||G.slideOn)k=null;else if(G.fury)k='fury';else if(G.bgm?.lock)k=G.bgm.k;else if(now<this.hold)k=null;else k=G.bgm?.k||'calm';
  if(k!==this.want||k&&k!='none'&&!this.cur&&!this.buf[k])this.play(k)}
}
