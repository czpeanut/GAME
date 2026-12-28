// 過場插畫與動態分鏡：墨線廢土風格＋戰術雷達與氛圍動畫
import {clamp,smooth} from './util.js';

const n1=(i)=>{const s=Math.sin(i*127.1)*43758.5;return s-Math.floor(s)};
const sky=(g,w,h,a,b,c)=>{const r=g.createLinearGradient(0,0,0,h);r.addColorStop(0,a);r.addColorStop(.62,b);r.addColorStop(1,c||b);g.fillStyle=r;g.fillRect(0,0,w,h)};
const grain=(g,w,h,t,a=.065)=>{
  const n=140,s=Math.floor(t*24)*19.3;
  for(let i=0;i<n;i++){
    const x=n1(i*1.7+s)*w,y=n1(i*3.1+s*1.3)*h,v=n1(i*5.3+s)<.5?0:245;
    g.fillStyle=`rgba(${v},${v?236:0},${v?218:0},${n1(i*7.9+s)*a})`;
    g.fillRect(x,y,Math.max(1.5,w*.004),1.5);
  }
};
const vig=(g,w,h,k=.84)=>{
  const r=g.createRadialGradient(w/2,h/2,Math.max(w,h)*.24,w/2,h/2,Math.max(w,h)*.72);
  r.addColorStop(0,'rgba(0,0,0,0)');
  r.addColorStop(.72,`rgba(5,5,7,${k*.35})`);
  r.addColorStop(1,`rgba(3,3,4,${k})`);
  g.fillStyle=r;g.fillRect(0,0,w,h);
  const q=g.createLinearGradient(0,h*.68,0,h);
  q.addColorStop(0,'rgba(0,0,0,0)');
  q.addColorStop(1,'rgba(0,0,0,.78)');
  g.fillStyle=q;g.fillRect(0,h*.68,w,h*.32);
};
const poly=(g,p,c)=>{g.fillStyle=c;g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.closePath();g.fill()};
const cloud=(g,x,y,r,c,s=1)=>{for(let i=0;i<14;i++){const a=n1(i+s)*6.3,d=n1(i*3+s)*r,q=g.createRadialGradient(x+Math.cos(a)*d*1.7,y+Math.sin(a)*d*.6,0,x+Math.cos(a)*d*1.7,y+Math.sin(a)*d*.6,r*.75);q.addColorStop(0,c);q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(x-r*3,y-r*2,r*6,r*4)}};
const person=(g,x,y,s,c,o={})=>{g.save();g.translate(x,y);g.scale(s*(o.f||1),s);g.fillStyle=c;const r=(x,y,w,h,q)=>{g.beginPath();g.roundRect?g.roundRect(x,y,w,h,q):g.rect(x,y,w,h);g.fill()};g.beginPath();g.ellipse(0,-92,6.4,8,0,0,7);g.fill();if(o.hair){g.beginPath();g.ellipse(-1.4,-94,7.6,8.4,0,0,7);g.fill()}if(o.helm){g.beginPath();g.ellipse(0,-95,8.4,7.4,0,Math.PI,0);g.fill();r(-9,-96,18,2.4,1)}poly(g,[[-4,-85],[4,-85],[12,-79],[10,-48],[-10,-48],[-12,-79]],c);const st=o.st||0;poly(g,[[-9,-50],[0,-50],[-2-st,0],[-9-st,0]],c);poly(g,[[0,-50],[9,-50],[9+st,0],[2+st,0]],c);if(o.arm=='up'){poly(g,[[8,-79],[12,-76],[22,-104],[18,-106]],c)}else poly(g,[[9,-79],[13,-77],[15,-44],[11,-44]],c);poly(g,[[-9,-79],[-13,-77],[-15,-44],[-11,-44]],c);if(o.gun){g.lineWidth=3;g.strokeStyle=c;g.beginPath();g.moveTo(-15,-83);g.lineTo(13,-48);g.stroke()}if(o.crutch){g.lineWidth=2.4;g.strokeStyle=c;g.beginPath();g.moveTo(13,-72);g.lineTo(21,0);g.stroke()}g.restore()};
const isl=[[.5,.02],[.62,.1],[.66,.22],[.62,.4],[.58,.56],[.54,.74],[.49,.92],[.44,.97],[.42,.86],[.35,.72],[.31,.55],[.33,.4],[.38,.24],[.43,.1]];

// ---- 共用筆觸與粒子特效 ----
function rainLayer(g,w,h,t,cnt=180,slant=.22,spd=2.2,al=.22,col='190,206,220'){
  g.save();
  g.strokeStyle=`rgba(${col},${al})`;
  g.lineWidth=Math.max(1,h*.0014);
  g.beginPath();
  for(let i=0;i<cnt;i++){
    const sp=spd*(.7+n1(i+5)*.6);
    const x=((n1(i)*w*1.35-t*h*sp*slant)%(w*1.35)+w*1.35)%(w*1.35)-w*.12;
    const y=(n1(i+99)*h+t*h*sp)%h;
    const l=h*(.028+n1(i+2)*.038);
    g.moveTo(x,y);g.lineTo(x-l*slant,y+l);
  }
  g.stroke();
  g.restore();
}

function emberLayer(g,w,h,t,cnt=85,warm=true){
  g.save();
  for(let i=0;i<cnt;i++){
    const sp=.04+n1(i+1)*.09;
    const drift=(n1(i+3)-.35)*w*.08;
    const x=((n1(i)*w+t*drift+Math.sin(t*1.6+i)*14)%w+w)%w;
    const y=((h-(n1(i+9)*h+t*h*sp))%h+h)%h;
    const a=(.38+.52*Math.sin(t*3.2+i*1.9))*smooth(0,.12,y/h)*smooth(1,.82,y/h);
    const r=Math.max(1.2,h*.0018*(.7+n1(i+20)*1.9));
    if(warm){
      const gr=105+n1(i*2)*125|0;
      g.fillStyle=`rgba(255,${gr},48,${a})`;
    }else{
      g.fillStyle=`rgba(220,214,200,${a*.5})`;
    }
    g.beginPath();g.arc(x,y,r,0,6.283);g.fill();
  }
  g.restore();
}

function smokeWisps(g,w,h,t,cx,cy,cnt=6,col='20,16,14',al=.24){
  g.save();
  for(let i=0;i<cnt;i++){
    const p=(t*.08+i/cnt)%1;
    const x=cx+Math.sin(t*.4+i*1.7)*w*.04-p*w*.06;
    const y=cy-p*h*.28;
    const r=h*(.06+p*.18);
    const gr=g.createRadialGradient(x,y,0,x,y,r);
    gr.addColorStop(0,`rgba(${col},${al*(1-p)*smooth(0,.2,p)})`);
    gr.addColorStop(1,`rgba(${col},0)`);
    g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,6.283);g.fill();
  }
  g.restore();
}

function motes(g,w,h,t,cnt=42,col='255,236,192',al=.35){
  g.save();
  for(let i=0;i<cnt;i++){
    const x=((n1(i*2.1)*w+Math.sin(t*.45+i)*w*.022)%w+w)%w;
    const y=((n1(i*4.3)*h-t*h*(.012+n1(i)*.016))%h+h)%h;
    const r=Math.max(1,h*(.0014+n1(i+7)*.0026));
    g.fillStyle=`rgba(${col},${al*(.45+.55*Math.sin(t*2.1+i))})`;
    g.beginPath();g.arc(x,y,r,0,6.283);g.fill();
  }
  g.restore();
}

function petals(g,w,h,t,cnt=28){
  g.save();
  for(let i=0;i<cnt;i++){
    const p=(n1(i)*1+t*(.032+n1(i+3)*.024))%1;
    const x=((n1(i*3.7)*w+p*w*.18+Math.sin(t*1.2+i)*w*.02)%w+w)%w;
    const y=p*h*1.08-h*.04;
    const r=Math.max(2,h*(.003+n1(i+11)*.003));
    g.save();g.translate(x,y);g.rotate(t*(.8+n1(i+5))+i);
    g.fillStyle=`rgba(${248+n1(i)*7|0},${206+n1(i+2)*26|0},${208+n1(i+4)*22|0},${.42+.28*Math.sin(t*2+i)})`;
    g.beginPath();g.ellipse(0,0,r*1.6,r*.75,0,0,6.283);g.fill();
    g.restore();
  }
  g.restore();
}

function scanlines(g,w,h,a=.08){
  g.save();
  g.fillStyle=`rgba(0,0,0,${a})`;
  const step=Math.max(3,Math.round(h/220));
  for(let y=0;y<h;y+=step)g.fillRect(0,y,w,1);
  g.restore();
}

// ---- 動態圖片渲染（支援 pan、zoom 與各幕專屬疊層） ----
function drawImageBase(g,w,h,t,s,shakeX=0,shakeY=0){
  const m=s.im;
  const pan=s.pan||[-.009,-.005];
  const z0=s.zoom?s.zoom[0]:1.04;
  const z1=s.zoom?s.zoom[1]:1.14;
  const zp=lerpNum(z0,z1,smooth(0,18,t));
  const k=Math.max(w/m.width,h/m.height)*zp;
  const W=m.width*k,H=m.height*k;
  const ox=clamp(pan[0]*w*Math.min(t,18)*.18,-(W-w)*.48,(W-w)*.48);
  const oy=clamp(pan[1]*h*Math.min(t,18)*.18,-(H-h)*.48,(H-h)*.48);
  g.fillStyle='#040405';g.fillRect(0,0,w,h);
  g.drawImage(m,(w-W)/2+ox+shakeX,(h-H)/2+oy+shakeY,W,H);
}
const lerpNum=(a,b,k)=>a+(b-a)*k;

// ---- 各幕專屬戰術與電影疊層 ----
function overlayFx(g,w,h,t,s,beatIdx,beatT){
  const fx=s.fx;
  if(!fx)return;

  if(fx==='plane'){
    // 漂移雲翳、城市微光閃爍、機翼防撞紅白頻閃、偶發閃電
    for(let i=0;i<3;i++){
      const cx=((w*(.15+i*.38)+t*w*(.018+i*.008))%(w*1.4))-w*.2;
      cloud(g,cx,h*(.28+i*.16),h*.19,'rgba(16,18,26,.18)',i*4+2);
    }
    const glow=.10+.05*Math.sin(t*1.9)*Math.sin(t*5.1);
    const cg=g.createLinearGradient(0,h*.68,0,h);
    cg.addColorStop(0,'rgba(220,120,60,0)');cg.addColorStop(1,`rgba(220,115,58,${glow})`);
    g.fillStyle=cg;g.fillRect(0,h*.68,w,h*.32);
    const strobe=Math.pow(Math.max(0,Math.sin(t*4.6)),16);
    if(strobe>.1){
      const sx=w*(.46+t*.004),sy=h*(.42-t*.002);
      const sg=g.createRadialGradient(sx,sy,0,sx,sy,h*.08);
      sg.addColorStop(0,`rgba(255,95,80,${strobe*.65})`);sg.addColorStop(1,'rgba(255,60,50,0)');
      g.fillStyle=sg;g.fillRect(sx-h*.09,sy-h*.09,h*.18,h*.18);
    }
    rainLayer(g,w,h,t,200,.24,2.4,.22);
    const lt=t%9.5;
    if((lt>4.1&&lt<4.24)||(lt>4.32&&lt<4.40)){
      g.fillStyle='rgba(218,232,255,.20)';g.fillRect(0,0,w,h);
    }
  } else if(fx==='ship'){
    // 黑雨、直升機探照燈掃掠、紅色求救信標、海浪水霧
    smokeWisps(g,w,h,t,w*.48,h*.56,6,'18,20,24',.26);
    const ang=Math.sin(t*.72)*.38;
    const hx=w*(.66+Math.sin(t*.16)*.05),hy=h*.18;
    g.save();g.translate(hx,hy);g.rotate(ang);
    const beam=g.createLinearGradient(0,0,0,h*.78);
    beam.addColorStop(0,'rgba(225,240,255,.32)');beam.addColorStop(.5,'rgba(190,218,245,.12)');beam.addColorStop(1,'rgba(190,218,245,0)');
    g.fillStyle=beam;g.beginPath();g.moveTo(-h*.012,0);g.lineTo(h*.012,0);g.lineTo(h*.19,h*.78);g.lineTo(-h*.19,h*.78);g.closePath();g.fill();
    g.restore();
    // 紅色遇難信標脈衝
    const b=.25+.75*Math.pow(Math.max(0,Math.sin(t*2.8)),6);
    const bx=w*.47,by=h*.54;
    const bg=g.createRadialGradient(bx,by,0,bx,by,h*.14);
    bg.addColorStop(0,`rgba(255,58,42,${b*.58})`);bg.addColorStop(1,'rgba(255,30,20,0)');
    g.fillStyle=bg;g.fillRect(bx-h*.15,by-h*.15,h*.3,h*.3);
    // 飛濺海霧
    motes(g,w,h,t,32,'195,214,228',.18);
    rainLayer(g,w,h,t,230,.28,2.6,.24,'175,192,208');
  } else if(fx==='beach'){
    if(beatIdx===0){
      // 分裂冷暖光影與極機密浮水印
      const g1=g.createLinearGradient(0,0,w,0);
      g1.addColorStop(0,'rgba(12,26,38,.28)');g1.addColorStop(.5,'rgba(0,0,0,0)');g1.addColorStop(1,'rgba(140,42,26,.22)');
      g.fillStyle=g1;g.fillRect(0,0,w,h);
      g.save();g.translate(w*.74,h*.28);g.rotate(-.16);
      g.strokeStyle='rgba(220,62,48,.34)';g.lineWidth=2;
      const bw=Math.min(w*.28,280),bh=bw*.28;
      g.strokeRect(-bw/2,-bh/2,bw,bh);
      g.fillStyle='rgba(232,74,58,.42)';
      g.font=`900 ${Math.max(13,Math.round(bh*.32))}px "ST Sans","Noto Sans TC",sans-serif`;
      g.textAlign='center';g.textBaseline='middle';
      g.fillText('極機密 // 授權開火',0,0);
      g.restore();
      scanlines(g,w,h,.05);
    } else {
      // 壓暗天空，紅尾自殺無人機掠下，結尾閃白
      const dk=smooth(0,1.2,beatT)*.46;
      g.fillStyle=`rgba(6,6,9,${dk})`;g.fillRect(0,0,w,h);
      for(let k=0;k<38;k++){
        const p=(n1(k)*2.2+beatT*(.38+n1(k+9)*.22))%1.8;
        if(p>1)continue;
        const x0=w*(n1(k+50)*1.35-.15),x=x0+p*w*.16,y=h*(-.05+p*.88);
        const r=Math.max(1.5,1.5+p*4.5);
        g.strokeStyle=`rgba(232,58,42,${.45+p*.5})`;g.lineWidth=1+p*2.2;
        g.beginPath();g.moveTo(x-w*.022*(1+p),y-h*.04*(1+p));g.lineTo(x,y);g.stroke();
        g.fillStyle='#ff5238';g.beginPath();g.arc(x,y,r,0,6.283);g.fill();
        g.strokeStyle='#09090b';g.lineWidth=2+p*3;
        g.beginPath();g.moveTo(x-8-p*14,y-3);g.lineTo(x+8+p*14,y-3);g.stroke();
      }
      const fl=smooth(2.1,3.3,beatT)*.82;
      if(fl>0){g.fillStyle=`rgba(255,246,232,${fl})`;g.fillRect(0,0,w,h)}
    }
  } else if(fx==='dock'){
    // 迫擊砲衝擊白閃（僅首拍前段）、跳動火光、黑煙與密集餘燼
    if(beatIdx===0&&beatT<0.8){
      const fl=Math.max(0,1-beatT/.55)*.62;
      g.fillStyle=`rgba(255,220,168,${fl})`;g.fillRect(0,0,w,h);
    }
    const flick=.10+.06*Math.sin(t*13)*Math.sin(t*6.3);
    const fg=g.createRadialGradient(w*.5,h*.82,0,w*.5,h*.75,h*.65);
    fg.addColorStop(0,`rgba(255,112,32,${flick})`);fg.addColorStop(1,'rgba(255,70,20,0)');
    g.fillStyle=fg;g.fillRect(0,0,w,h);
    smokeWisps(g,w,h,t,w*.52,h*.62,7,'22,10,8',.22);
    emberLayer(g,w,h,t,110,true);
  } else if(fx==='port'){
    // 金色雲隙光束、水面閃爍、海鷗剪影、微塵
    g.save();g.globalCompositeOperation='screen';
    for(let i=0;i<4;i++){
      const rx=w*(.52+i*.11)+Math.sin(t*.25+i)*w*.02;
      const rg=g.createLinearGradient(rx,0,rx-w*.16,h*.82);
      rg.addColorStop(0,`rgba(255,232,178,${.09+.03*Math.sin(t*.7+i)})`);
      rg.addColorStop(1,'rgba(255,220,150,0)');
      g.fillStyle=rg;g.beginPath();
      g.moveTo(rx-w*.03,0);g.lineTo(rx+w*.045,0);g.lineTo(rx-w*.10,h*.85);g.lineTo(rx-w*.22,h*.85);
      g.closePath();g.fill();
    }
    g.restore();
    // 遠處飛鳥
    g.strokeStyle='rgba(40,34,28,.45)';g.lineWidth=Math.max(1.2,h*.002);
    for(let i=0;i<4;i++){
      const bx=((w*(.25+i*.12)+t*w*(.015+i*.004))%w),by=h*(.26+i*.045)+Math.sin(t*2.2+i)*6;
      const fl=Math.sin(t*6.5+i*1.8)*5;
      g.beginPath();g.moveTo(bx-10,by+fl);g.quadraticCurveTo(bx-4,by-4,bx,by);g.quadraticCurveTo(bx+4,by-4,bx+10,by+fl);g.stroke();
    }
    motes(g,w,h,t,36,'255,238,195',.32);
  } else if(fx==='tunnel'){
    // 掩體燈光閃爍、微塵與無線電示波器波形（第 1 拍）
    const flick=.82+.18*Math.sin(t*8.5)*Math.sin(t*4.1);
    const lg=g.createRadialGradient(w*.5,h*.68,0,w*.5,h*.68,h*.58*flick);
    lg.addColorStop(0,'rgba(255,172,82,.16)');lg.addColorStop(1,'rgba(120,56,12,0)');
    g.fillStyle=lg;g.fillRect(0,0,w,h);
    motes(g,w,h,t,48,'240,208,158',.32);
    if(beatIdx>=1){
      const ow=Math.min(w*.34,340),oh=Math.max(46,h*.07),ox=w/2-ow/2,oy=h*.14;
      g.save();
      g.fillStyle='rgba(8,10,9,.68)';g.fillRect(ox,oy,ow,oh);
      g.strokeStyle='rgba(235,176,84,.65)';g.lineWidth=1.5;g.strokeRect(ox,oy,ow,oh);
      g.strokeStyle='rgba(255,196,92,.95)';g.lineWidth=2;g.beginPath();
      for(let i=0;i<=64;i++){
        const u=i/64,x=ox+u*ow,env=Math.sin(u*Math.PI);
        const y=oy+oh/2+Math.sin(u*26+t*14)*Math.sin(u*7-t*5)*oh*.34*env;
        i?g.lineTo(x,y):g.moveTo(x,y);
      }
      g.stroke();
      g.fillStyle='rgba(255,204,116,.88)';
      g.font=`700 ${Math.max(10,Math.round(oh*.22))}px "ST Sans","Noto Sans TC",sans-serif`;
      g.fillText('● CH-09 全頻廣播訊號',ox+8,oy-6);
      g.restore();
    }
  } else if(fx==='airport'){
    // 明亮日光與戰術車輛閃爍燈號
    const blink=Math.pow(Math.max(0,Math.sin(t*5.4)),10);
    if(blink>.1){
      for(const bx of [.19,.81]){
        const gx=w*bx,gy=h*.74;
        const sg=g.createRadialGradient(gx,gy,0,gx,gy,h*.06);
        sg.addColorStop(0,`rgba(255,180,80,${blink*.45})`);sg.addColorStop(1,'rgba(255,160,60,0)');
        g.fillStyle=sg;g.fillRect(gx-h*.07,gy-h*.07,h*.14,h*.14);
      }
    }
    motes(g,w,h,t,20,'245,244,232',.20);
  } else if(fx==='home'){
    // 晨光斜灑、熱泡麵蒸氣捲曲、春日花瓣
    g.save();g.globalCompositeOperation='screen';
    const rg=g.createLinearGradient(w*.05,0,w*.65,h*.9);
    rg.addColorStop(0,'rgba(255,244,205,.24)');rg.addColorStop(.55,'rgba(255,230,170,.08)');rg.addColorStop(1,'rgba(255,220,140,0)');
    g.fillStyle=rg;g.beginPath();g.moveTo(0,0);g.lineTo(w*.42,0);g.lineTo(w*.82,h);g.lineTo(w*.18,h);g.closePath();g.fill();
    g.restore();
    for(let i=0;i<9;i++){
      const p=(t*.26+i/9)%1;
      const sx=w*.50+Math.sin(p*7+i)*h*.026,sy=h*.84-p*h*.22;
      const sr=h*(.012+p*.034);
      const gr=g.createRadialGradient(sx,sy,0,sx,sy,sr);
      gr.addColorStop(0,`rgba(255,252,242,${.28*(1-p)*smooth(0,.15,p)})`);
      gr.addColorStop(1,'rgba(255,252,242,0)');
      g.fillStyle=gr;g.beginPath();g.arc(sx,sy,sr,0,6.283);g.fill();
    }
    petals(g,w,h,t,30);
    motes(g,w,h,t,30,'255,248,215',.30);
  }
}

// ---- Crysis 風格戰術雷達（開場第 1 幕） ----
function drawRadar(g,w,h,t){
  g.fillStyle='#030b09';g.fillRect(0,0,w,h);
  // 細微座標網格
  const step=Math.max(28,Math.round(Math.min(w,h)/16));
  g.strokeStyle='rgba(64,175,135,.085)';g.lineWidth=1;
  g.beginPath();
  for(let x=(w/2)%step;x<w;x+=step){g.moveTo(x,0);g.lineTo(x,h)}
  for(let y=(h/2)%step;y<h;y+=step){g.moveTo(0,y);g.lineTo(w,y)}
  g.stroke();

  const s=Math.min(h*.76,w*.78),cx=w/2,cy=h*.46,ox=cx-s/2,oy=cy-s/2;
  // 同心距離環與十字準線
  g.strokeStyle='rgba(70,210,155,.20)';g.lineWidth=1;
  for(let k=1;k<=4;k++){
    g.beginPath();g.arc(cx,cy,s*k/7.2,0,6.283);g.stroke();
  }
  g.strokeStyle='rgba(70,210,155,.16)';
  g.beginPath();g.moveTo(cx-s*.58,cy);g.lineTo(cx+s*.58,cy);g.moveTo(cx,cy-s*.58);g.lineTo(cx,cy+s*.58);g.stroke();

  // 掃描磷光束
  const a=t*1.25;
  if(g.createConicGradient){
    const c=g.createConicGradient(a,cx,cy);
    c.addColorStop(0,'rgba(64,235,165,0)');
    c.addColorStop(.82,'rgba(64,235,165,0)');
    c.addColorStop(.98,'rgba(72,245,175,.28)');
    c.addColorStop(1,'rgba(160,255,215,.55)');
    g.fillStyle=c;g.beginPath();g.arc(cx,cy,s*.58,0,6.283);g.fill();
  }
  g.strokeStyle='rgba(155,255,215,.65)';g.lineWidth=1.5;
  g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(a)*s*.58,cy+Math.sin(a)*s*.58);g.stroke();

  // 台灣本島輪廓
  g.fillStyle='rgba(20,64,47,.88)';g.strokeStyle='#6be2ad';g.lineWidth=2.2;
  g.beginPath();
  isl.forEach((p,k)=>k?g.lineTo(ox+p[0]*s,oy+s*.08+p[1]*s*.84):g.moveTo(ox+p[0]*s,oy+s*.08+p[1]*s*.84));
  g.closePath();g.fill();g.stroke();

  // 六大封鎖演習區
  const zones=[[.02,.04,.24,.20,'01'],[.72,.02,.24,.22,'02'],[.78,.39,.20,.26,'03'],[.65,.76,.28,.20,'04'],[.02,.76,.29,.20,'05'],[-.04,.38,.23,.26,'06']];
  g.font=`700 ${Math.max(10,Math.round(s*.026))}px "ST Sans","Noto Sans TC",monospace`;
  zones.forEach((r,k)=>{
    const v=smooth(k*.42,k*.42+.28,t);
    if(v<=0)return;
    const pulse=.75+.25*Math.sin(t*4+k*1.3);
    const zx=ox+r[0]*s,zy=oy+r[1]*s,zw=r[2]*s,zh=r[3]*s;
    g.fillStyle=`rgba(226,52,42,${v*.14*pulse})`;
    g.strokeStyle=`rgba(235,66,54,${v*.92})`;
    g.lineWidth=2;
    g.fillRect(zx,zy,zw,zh);g.strokeRect(zx,zy,zw,zh);
    // 標註斜角與文字
    g.fillStyle=`rgba(255,140,124,${v*.9})`;
    g.fillText('封鎖區 '+r[4],zx+6,zy+Math.max(13,s*.032));
    // 目標脈衝點
    const px=zx+zw*.5,py=zy+zh*.55;
    g.beginPath();g.arc(px,py,2.5+((t*1.2+k*.3)%1)*8,0,6.283);
    g.strokeStyle=`rgba(255,80,68,${v*(1-((t*1.2+k*.3)%1))*.8})`;g.lineWidth=1.2;g.stroke();
    g.fillStyle='#ff5442';g.beginPath();g.arc(px,py,2.5,0,6.283);g.fill();
  });

  // LNG 天然氣船折返航線
  const p0=[ox+s*1.22,oy+s*.30],p1=[ox+s*.92,oy+s*.31],p2=[ox+s*.99,oy+s*.42],p3=[ox+s*1.20,oy+s*.44];
  g.save();g.setLineDash([5,5]);g.strokeStyle='rgba(233,228,216,.48)';g.lineWidth=1.5;
  g.beginPath();g.moveTo(...p0);g.lineTo(...p1);g.quadraticCurveTo(ox+s*.86,oy+s*.36,...p2);g.lineTo(...p3);g.stroke();
  g.restore();
  const u=clamp((t*.16)%1);
  let sx,sy,ang=Math.PI;
  if(u<.45){const q=u/.45;sx=lerpNum(p0[0],p1[0],q);sy=lerpNum(p0[1],p1[1],q);ang=Math.PI}
  else if(u<.65){const q=(u-.45)/.2;sx=lerpNum(p1[0],p2[0],q);sy=lerpNum(p1[1],p2[1],q);ang=lerpNum(Math.PI,0,q)}
  else{const q=(u-.65)/.35;sx=lerpNum(p2[0],p3[0],q);sy=lerpNum(p2[1],p3[1],q);ang=0}
  g.save();g.translate(sx,sy);g.rotate(ang);
  g.fillStyle='#efe9dc';g.beginPath();g.moveTo(10,0);g.lineTo(-8,-5);g.lineTo(-8,5);g.closePath();g.fill();
  g.restore();
  g.fillStyle='rgba(233,228,216,.75)';
  g.font=`700 ${Math.max(10,Math.round(s*.024))}px "ST Sans","Noto Sans TC",monospace`;
  g.fillText('LNG 航線折返',sx-34,sy-12);

  // 偶發雜訊橫條
  if(Math.sin(t*17.3)>.96){
    const gy=n1(Math.floor(t*30))*h;
    g.fillStyle='rgba(120,255,200,.09)';g.fillRect(0,gy,w,Math.max(2,h*.008));
  }
  scanlines(g,w,h,.11);
  grain(g,w,h,t,.055);
  vig(g,w,h,.78);
}

// ---- 章節文字黑卡（片頭結尾 / 結局標題） ----
function drawSlate(g,w,h,t,s){
  const hope=!!s.hope;
  sky(g,w,h,hope?'#181512':'#050506',hope?'#282118':'#0c0b0c',hope?'#120f0d':'#040405');
  emberLayer(g,w,h,t,hope?40:55,!hope);
  if(hope)petals(g,w,h,t,20);
  // 中央展開紅/骨白墨線
  const rw=Math.min(w*.34,360)*smooth(.15,1.2,t);
  g.fillStyle=hope?'rgba(233,228,216,.55)':'rgba(217,72,61,.78)';
  g.fillRect(w/2-rw/2,h*.48,rw,2);
  const title=s.slateTitle||'';
  const sub=s.slateSub||'';
  if(title){
    const a=smooth(.2,1.1,t);
    g.save();g.globalAlpha=a;g.textAlign='center';g.textBaseline='middle';
    g.fillStyle='#efe9dc';
    g.font=`900 ${Math.round(clamp(Math.min(w*.055,h*.085),28,74))}px "ST Serif","Noto Serif TC",serif`;
    g.fillText(title,w/2,h*.41);
    if(sub){
      g.fillStyle=hope?'#e7c58c':'#d9483d';
      g.font=`700 ${Math.round(clamp(Math.min(w*.022,h*.034),16,28))}px "ST Serif","Noto Serif TC",serif`;
      g.fillText(sub,w/2,h*.55);
    }
    g.restore();
  }
  grain(g,w,h,t,.04);
  vig(g,w,h,.72);
}

// 靜態圖過場（保留相容匯出）
export function still(g,w,h,t,s){
  drawImageBase(g,w,h,t,s);
  overlayFx(g,w,h,t,s,0,t);
  vig(g,w,h);
}

// 升級版統一渲染入口
export function renderSlide(g,w,h,t,s,beatIdx=0,fadeAlpha=1,beatT=t){
  g.save();
  // 衝擊震鏡（枋寮第 2 拍、碼頭第 1 拍）
  let sx=0,sy=0;
  if(s.fx==='beach'&&beatIdx>=1&&beatT<2.6){
    const k=smooth(0,2.2,beatT)*h*.009;
    sx=(Math.sin(t*47)+Math.sin(t*29))*.5*k;
    sy=(Math.cos(t*41)+Math.sin(t*31))*.5*k;
  } else if(s.fx==='dock'&&beatIdx===0&&beatT<.65){
    const k=(1-beatT/.65)*h*.014;
    sx=Math.sin(t*68)*k;sy=Math.cos(t*57)*k;
  } else if(s.fx==='ship'){
    // 貨輪微幅搖擺
    sy=Math.sin(t*.7)*h*.004;
  }

  if(s.fx==='radar'){
    drawRadar(g,w,h,t);
  } else if(s.fx==='slate'){
    drawSlate(g,w,h,t,s);
  } else if(s.im){
    drawImageBase(g,w,h,t,s,sx,sy);
    overlayFx(g,w,h,t,s,beatIdx,beatT);
    grain(g,w,h,t,.048);
    vig(g,w,h,.80);
  } else {
    s.draw(g,w,h,t,beatIdx);
    overlayFx(g,w,h,t,s,beatIdx,beatT);
  }

  // 左上角戰術時間戳記打字機效果
  if(s.stamp){
    const shown=s.stamp.slice(0,Math.ceil(clamp(t*22,0,s.stamp.length)));
    const fs=Math.max(12,Math.round(Math.min(w,h)*.022));
    g.save();
    g.font=`700 ${fs}px "ST Sans","Noto Sans TC",monospace`;
    const padX=Math.max(24,w*.038),padY=Math.max(h*.11,64);
    g.fillStyle='rgba(217,72,61,.92)';
    g.fillRect(padX,padY-fs*.72,3,fs*1.05);
    g.fillStyle='rgba(233,228,216,.88)';
    g.textBaseline='middle';
    g.fillText(shown+(Math.sin(t*8)>0&&shown.length<s.stamp.length?'_':''),padX+10,padY-fs*.18);
    g.restore();
  }

  // 右上角分鏡進度圓點
  if(s._total>1){
    const padX=Math.max(24,w*.038),padY=Math.max(h*.105,60),gap=13;
    for(let k=0;k<s._total;k++){
      const x=w-padX-(s._total-1-k)*gap;
      g.beginPath();g.arc(x,padY,k===s._idx?3.6:2.4,0,6.283);
      g.fillStyle=k===s._idx?'rgba(217,72,61,.95)':k<s._idx?'rgba(233,228,216,.65)':'rgba(233,228,216,.24)';
      g.fill();
    }
  }

  // 淡入／淡出黑幕交叉轉場
  if(fadeAlpha<1){
    g.fillStyle=`rgba(4,4,6,${clamp(1-fadeAlpha,0,1)})`;
    g.fillRect(0,0,w,h);
  }
  g.restore();
}

export const SLIDES={intro:[
 {fx:'radar',stamp:'DAY -270 // 台灣海峽封鎖線',snd:'radio',text:[['','封鎖第一個月。'],['新聞主播','中蘇「聯合利劍」演習區今日擴大，天然氣船已在公海掉頭。']],draw(g,w,h,t){drawRadar(g,w,h,t)}},
 {img:'plane',fx:'plane',stamp:'DAY -90 // 松山 → 吉隆坡',pan:[-.012,-.004],zoom:[1.04,1.15],snd:'boom',text:[['','封鎖第七個月。總統專機以「能源外交出訪」名義飛離松山，降落在吉隆坡。'],['北美聯邦國務院公文','簽證申請不予核准。']],draw(g,w,h,t){sky(g,w,h,'#191b24','#6a3b30','#c77a48');cloud(g,w*.3,h*.38,h*.2,'rgba(24,20,26,.35)',3);cloud(g,w*.75,h*.5,h*.22,'rgba(30,22,24,.4)',9);for(let i=0;i<34;i++){const x=i/33*w,q=h*(.06+n1(i)*.17);g.fillStyle='#0c0b0f';g.fillRect(x,h*.86-q,w/30,h)}g.save();g.translate(w*(.24+t*.035),h*(.5-t*.018));g.rotate(-.17);const s=h*.0017;g.scale(s,s);g.fillStyle='#0a0a0d';g.beginPath();g.ellipse(0,0,150,13,0,0,7);g.fill();poly(g,[[-10,0],[-70,62],[-48,62],[38,2]],'#0a0a0d');poly(g,[[-118,-4],[-158,-56],[-138,-56],[-92,-6]],'#0a0a0d');poly(g,[[10,-2],[-28,-40],[-14,-40],[42,-4]],'#15151a');for(let i=0;i<20;i++){g.fillStyle='#ffd9a0';g.fillRect(-90+i*10,-4,4,3)}g.restore();grain(g,w,h,t);vig(g,w,h)}},
 {img:'ship',fx:'ship',stamp:'DAY -14 // 高雄外海・鳳鼻頭暗礁',pan:[.008,-.003],zoom:[1.05,1.14],snd:['boom','horn'],text:[['','封鎖第十個月。美國貨輪「自由號」螺旋槳遭碳纖維網絞死，在黑雨中撞上鳳鼻頭暗礁，攔腰折斷。'],['北美總統','他們未能接應、拒絕談判，我們不會為拒絕自救的政權流血。']],draw(g,w,h,t){sky(g,w,h,'#0a0c10','#262c33','#11161b');cloud(g,w*.4,h*.2,h*.3,'rgba(70,78,88,.22)',5);const S=h*.0021;const hull=(x,r,f)=>{g.save();g.translate(x,h*.68);g.rotate(r);g.scale(S*f,S);poly(g,[[0,0],[0,-70],[165,-78],[196,-84],[172,20],[0,24]],'#0d0f12');for(let i=0;i<7;i++)for(let k=0;k<3-(i%2);k++){g.fillStyle=['#4a2019','#1c3440','#3c3524','#262b30'][(i*3+k)%4];g.fillRect(8+i*20,-84-k*13,18.5,12)}g.restore()};hull(w*.52,.12,1);hull(w*.46,-.17,-1);const hx=w*(.6+t*.03),hy=h*(.24-t*.006);g.fillStyle='#050607';g.beginPath();g.ellipse(hx,hy,h*.035,h*.012,0,0,7);g.fill();g.fillRect(hx-h*.09,hy-h*.004,h*.07,h*.006);g.globalAlpha=.5;g.fillRect(hx-h*.07,hy-h*.018,h*.14,2);g.globalAlpha=1;for(let k=0;k<6;k++){g.fillStyle=`rgb(${10+k*3},${14+k*3},${18+k*4})`;g.beginPath();g.moveTo(0,h);for(let x=0;x<=w;x+=w/40)g.lineTo(x,h*(.7+k*.05)+Math.sin(x/w*22+t*(1+k*.2)+k*2)*h*.012);g.lineTo(w,h);g.fill()}grain(g,w,h,t);vig(g,w,h)}},
 {img:'beach',fx:'beach',stamp:'DAY 00 // 屏東・枋寮海灘',pan:[0,-.006],zoom:[1.04,1.16],snd:'siren',text:[['流亡幕僚長','今晚授權屏東飛彈連開火。見了血，美國人再不情願也得下水。'],['','數小時後，枋寮海灘。']],draw(g,w,h,t,i){if(i==0){sky(g,w,h,'#1d2d36','#7a5a46','#2a6a78');for(let k=0;k<5;k++){const x=w*(.08+k*.21),b=h*.95;g.strokeStyle='#0b1013';g.lineWidth=h*.012;g.beginPath();g.moveTo(x,b);g.quadraticCurveTo(x+h*.03,h*.6,x+h*.06,h*.4);g.stroke();for(let a=0;a<8;a++){g.lineWidth=h*.008;g.beginPath();g.moveTo(x+h*.06,h*.4);g.quadraticCurveTo(x+h*.06+Math.cos(a*.85)*h*.09,h*.34+Math.sin(a*.85)*h*.04,x+h*.06+Math.cos(a*.85)*h*.17,h*.43+Math.sin(a*.85)*h*.05);g.stroke()}}g.fillStyle='#3fa3b4';g.fillRect(0,h*.72,w,h*.13);person(g,w*.52,h*.83,h*.0036,'#0a0c0e');g.fillStyle='#ffd9a0';g.fillRect(w*.52+h*.05,h*.67,h*.022,h*.032)}else{sky(g,w,h,'#07080b','#1f1c22','#0f0d0e');for(let k=0;k<13;k++)person(g,w*(.06+k*.072),h*.92+n1(k)*10,h*.0025,'#020203',{helm:1,gun:k%2})}grain(g,w,h,t);if(!(i==1&&t>2.4))vig(g,w,h)}},
 {fx:'slate',slateTitle:'焦土歸途',slateSub:'DAY 21 // 屏東東港',text:[['','三個星期後。屏東東港。']],draw(g,w,h,t){drawSlate(g,w,h,t,this)}}],
std:[
 {img:'dock',fx:'dock',stamp:'台中港 // 第 34 號碼頭',pan:[0,-.006],zoom:[1.05,1.15],snd:'boom',text:[['李致晴','陳大哥，趴下——！'],['','碼頭守住了。最後一發迫擊砲落下時，致晴推開了正在換彈的佑任。']],draw(g,w,h,t){sky(g,w,h,'#140b0a','#8a2f14','#e07a2c');cloud(g,w*.5,h*.4,h*.4,'rgba(20,10,8,.5)',4);for(let i=0;i<14;i++){g.fillStyle='#090607';const q=h*(.1+n1(i*7)*.2);g.fillRect(i*w/13-8,h*.8-q,w/14,h)}person(g,w*.44,h*.88,h*.004,'#050304',{hair:1,arm:'up',st:5});person(g,w*.58,h*.9,h*.0038,'#050304',{st:9});grain(g,w,h,t);vig(g,w,h)}},
 {img:'port',fx:'port',stamp:'半年後 // 春・台中港',pan:[-.006,-.003],zoom:[1.03,1.12],text:[['','半年後，春。中蘇因國內經濟崩盤與大規模暴亂，駐台部隊混亂撤離。'],['','陳佑任拄著枴杖，站在插回旗幟的台中港碼頭，手裡握著致晴留下的彩虹耳環。'],['陳佑任','致晴，船回來了。']],draw(g,w,h,t){sky(g,w,h,'#8aa6b4','#f0d3a8','#f6e4c4');const s=g.createRadialGradient(w*.68,h*.52,0,w*.68,h*.52,h*.5);s.addColorStop(0,'rgba(255,246,214,.95)');s.addColorStop(1,'rgba(255,240,200,0)');g.fillStyle=s;g.fillRect(0,0,w,h);g.fillStyle='#7f9ba3';g.fillRect(0,h*.6,w,h);poly(g,[[0,h],[0,h*.83],[w*.55,h*.86],[w*.6,h]],'#2b2a2a');person(g,w*.33,h*.87,h*.0043,'#1c1b1c',{crutch:1});grain(g,w,h,t,.04)}},
 {fx:'slate',slateTitle:'焦土上的守望者',slateSub:'全劇終',text:[['','焦土上的守望者'],['','全劇終']],draw(g,w,h,t){drawSlate(g,w,h,t,this)}}],
true:[
 {img:'tunnel',fx:'tunnel',stamp:'DAY 180 // 大肚山坑道',pan:[0,-.004],zoom:[1.03,1.12],text:[['','佑任與致晴雙雙生還，帶著十軍團與特警弟兄退入大肚山與中央山脈的坑道，苦撐半年。'],['廣播','……中蘇部隊全面撤出台灣。重複，中蘇部隊全面撤出台灣。']],draw(g,w,h,t){sky(g,w,h,'#050506','#14110e','#090807');for(let i=0;i<5;i++){g.strokeStyle=`rgba(12,9,7,${.9-i*.14})`;g.lineWidth=h*.035;g.beginPath();g.ellipse(w/2,h*.85,w*(.5-i*.075),h*(.78-i*.12),0,Math.PI,0);g.stroke()}for(let i=0;i<7;i++)person(g,w*(.2+i*.1),h*.9,h*.0031,'#070504',{helm:i%2,hair:i==2,gun:i%3==0});grain(g,w,h,t);vig(g,w,h)}},
 {img:'airport',fx:'airport',stamp:'台中機場 // 特別逮捕行動',pan:[0,-.004],zoom:[1.02,1.13],snd:'horn',text:[['','遠在東南亞的流亡高層包機飛抵台中機場，準備發表「光復演說」。'],['','CM-11 戰車從大肚山開出來，圍住了專機。'],['李致晴','《吉隆坡—廈門第 09 號備忘錄》。這是你們簽的，當著全世界的面念出來。'],['陳佑任','上銬。交給法院。']],draw(g,w,h,t){sky(g,w,h,'#8fa9b5','#dfe0d2','#c6c0ae');g.fillStyle='#8c8a82';g.fillRect(0,h*.68,w,h);poly(g,[[w*.5,h*.68],[w*.52,h*.68],[w*.62,h],[w*.4,h]],'#a5a297');grain(g,w,h,t,.04)}},
 {img:'home',fx:'home',stamp:'春 // 嘉義民雄',pan:[.005,-.003],zoom:[1.03,1.11],text:[['','春暖花開的嘉義民雄。半毀的透天厝補上了新鐵皮。'],['念念','爸爸——！'],['','五個人圍著門口的卡式爐，煮起熱騰騰的花雕雞泡麵。'],['','焦土重生後的第一個春天。']],draw(g,w,h,t){sky(g,w,h,'#9cc3d6','#f3e3c2','#efe0bd');poly(g,[[0,h*.7],[w*.2,h*.62],[w*.45,h*.69],[w,h*.6],[w,h],[0,h]],'#8c9a5a');grain(g,w,h,t,.03)}},
 {fx:'slate',hope:true,slateTitle:'春雷與歸途',slateSub:'真結局・全劇終',text:[['','春雷與歸途'],['','全劇終']],draw(g,w,h,t){drawSlate(g,w,h,t,this)}}]};
