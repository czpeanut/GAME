export const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x;
export const lerp=(a,b,t)=>a+(b-a)*t;
export const damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
export const smooth=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
export const TAU=Math.PI*2;
export const angDiff=(a,b)=>{let d=(b-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return d};
export const rand=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
export const pick=a=>a[Math.random()*a.length|0];
export function rng(seed){let s=seed>>>0||1;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// 緩動曲線：揮擊用
export const easeIn=t=>t*t*t, easeOut=t=>1-Math.pow(1-t,3), easeIO=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;

// 二進位素材以 base64 放在 json 裡（公開連結也能載入）
export const unb64=s=>{if(Uint8Array.fromBase64)return Uint8Array.fromBase64(s).buffer;const t=atob(s),n=t.length,a=new Uint8Array(n);for(let i=0;i<n;i++)a[i]=t.charCodeAt(i);return a.buffer};
// 網路不穩時多試幾次；真的沒有這個檔（404）就直接放棄
export const fetchR=async(u,n=3)=>{for(let i=0;;i++){try{const q=await fetch(u);if(q.ok||q.status==404||i>=n)return q}catch(e){if(i>=n)throw e}await new Promise(r=>setTimeout(r,350*(i+1)*(i+1)))}};
export const getBin=async p=>{const q=await fetchR(new URL('../data/'+p,import.meta.url));if(!q.ok)throw new Error('讀取失敗 '+p);return unb64((await q.json()).b)};
