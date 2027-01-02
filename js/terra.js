// 山區地形：沿路線與平台產生高度場。離路越遠，依「山勢方向」往上或往下；給 World 當地面、導航、視線與彈道用
import * as T from 'three';
import {clamp,lerp,smooth,rng} from './util.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export class Terra{
 constructor({x0,z0,x1,z1,paths,flats=[],up=[-.76,-.65],sl=.88,bi=.10,seed=7,am=1}){Object.assign(this,{x0,z0,x1,z1});const nx=this.nx=Math.round(x1-x0)+1,nz=this.nz=Math.round(z1-z0)+1;
  // 路線取樣
  this.P=paths.map(p=>{const c=new T.CatmullRomCurve3(p.pts.map(q=>V(q[0],q[1],q[2])),false,'centripetal'),L=c.getLength(),n=Math.ceil(L/1.5),S=c.getSpacedPoints(n).map((q,i,A)=>({x:q.x,y:q.y,z:q.z}));S.forEach((q,i)=>{const a=S[Math.max(0,i-1)],b=S[Math.min(n,i+1)],l=Math.hypot(b.x-a.x,b.z-a.z)||1;q.tx=(b.x-a.x)/l;q.tz=(b.z-a.z)/l;q.g=(b.y-a.y)/l;q.s=i/n*L});return{...p,S,L}});
  const r=rng(seed),G=64,N=new Float32Array(G*G).map(()=>r()*2-1),no=(x,z)=>{const i=Math.floor(x),j=Math.floor(z);let u=x-i,v=z-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const q=(a,b)=>N[((b%G+G)%G)*G+(a%G+G)%G];return(q(i,j)*(1-u)+q(i+1,j)*u)*(1-v)+(q(i,j+1)*(1-u)+q(i+1,j+1)*u)*v},fb=(x,z)=>no(x*.045,z*.045)*.6+no(x*.11+9,z*.11)*.28+no(x*.27,z*.27+4)*.12;this.fb=fb;
  const Y=this.Y=new Float32Array(nx*nz),E=this.E=new Float32Array(nx*nz),K=this.K=new Float32Array(nx*nz).fill(99);
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=x0+i,z=z0+j;let sw=0,sy=0,ex=1e9,rd=99;const add=(y,t,dx,dz,a=1)=>{const e=t>0?t:0,l=Math.hypot(dx,dz)||1,d=e?(dx*up[0]+dz*up[1])/l:0,q=62*(1-Math.exp(-e/62)),h=y+q*(d*sl+bi)+fb(x,z)*am*Math.min(7,e*.42),w=1/Math.pow(e+.7,4.2);sw+=w;sy+=w*h;if(t<ex)ex=t};
    for(const p of this.P){let bd=1e9,b=null;const S=p.S,m=S.length;for(let k=0;k<m;k+=3){const q=S[k],d=(q.x-x)*(q.x-x)+(q.z-z)*(q.z-z);if(d<bd){bd=d;b=k}}let bx=0,by=0,bz=0;const k0=Math.max(0,b-3),k1=Math.min(m-1,b+3);bd=1e9;for(let k=k0;k<k1;k++){const a=S[k],c=S[k+1],ux=c.x-a.x,uz=c.z-a.z,u=clamp(((x-a.x)*ux+(z-a.z)*uz)/(ux*ux+uz*uz||1)),px=a.x+ux*u,pz=a.z+uz*u,d=Math.hypot(x-px,z-pz);if(d<bd){bd=d;bx=px;bz=pz;by=a.y+(c.y-a.y)*u}}
     add(by,bd-p.a,x-bx,z-bz);if(p.w)rd=Math.min(rd,bd-p.w)}
    for(const f of flats){const cx=clamp(x,f.x0,f.x1),cz=clamp(z,f.z0,f.z1),d=Math.hypot(x-cx,z-cz),q=d?d:-Math.min(x-f.x0,f.x1-x,z-f.z0,f.z1-z);add(f.y,q,x-cx,z-cz)}
    const k=j*nx+i;Y[k]=sy/sw;E[k]=ex;K[k]=rd}}
 _b(A,x,z){const X=clamp(x-this.x0,0,this.nx-1.001),Z=clamp(z-this.z0,0,this.nz-1.001),i=X|0,j=Z|0,u=X-i,v=Z-j,k=j*this.nx+i,n=this.nx;return(A[k]*(1-u)+A[k+1]*u)*(1-v)+(A[k+n]*(1-u)+A[k+n+1]*u)*v}
 in(x,z){return x>=this.x0&&z>=this.z0&&x<=this.x1&&z<=this.z1}
 y(x,z){return this._b(this.Y,x,z)}
 ex(x,z){return this._b(this.E,x,z)}
 surf(x,z){return this._b(this.K,x,z)<.1?'hard':'dirt'}
 nrm(x,z,o=V()){return o.set(this.y(x-.6,z)-this.y(x+.6,z),1.2,this.y(x,z-.6)-this.y(x,z+.6)).normalize()}
 // 不能走出可行走範圍：沿邊界滑動
 keep(p,r){let hit=0;for(let n=0;n<3;n++){const e=this.ex(p.x,p.z)+r;if(e<=0)break;let gx=this.ex(p.x+.5,p.z)-this.ex(p.x-.5,p.z),gz=this.ex(p.x,p.z+.5)-this.ex(p.x,p.z-.5);const l=Math.hypot(gx,gz);if(l<.01)break;const q=Math.min(e,1.5);p.x-=gx/l*q;p.z-=gz/l*q;hit=1}return hit}
 ray(o,d,max){let t=.3,lt=0;const lim=Math.min(max,170);for(let n=0;n<220&&t<lim;n++){const x=o.x+d.x*t,z=o.z+d.z*t;if(!this.in(x,z))return null;const h=o.y+d.y*t-this.y(x,z);if(h<0){let a=lt,b=t;for(let i=0;i<5;i++){const m=(a+b)/2;o.y+d.y*m-this.y(o.x+d.x*m,o.z+d.z*m)<0?b=m:a=m}return b}lt=t;t+=Math.max(.45,h*.55)}return null}
 // 最近的路線位置：i 第幾條；回傳里程、方向、側向距離
 at(x,z,i=0){const S=this.P[i].S;let bd=1e9,b=S[0];for(const q of S){const d=(q.x-x)*(q.x-x)+(q.z-z)*(q.z-z);if(d<bd){bd=d;b=q}}return{s:b.s,q:b,d:(x-b.x)*b.tz*-1+(z-b.z)*b.tx}}
 mesh(w){const{nx,nz,x0,z0,Y,E,K}=this,C=40,mt=w.mat('grass'),sc=1/(mt.userData.metres||2),N=V(),out=[];
  const cut=(x,z)=>{for(const[a,b,c,d]of this.cut||[])if(x>a&&x<c&&z>b&&z<d)return .30;return 0},lo=(k,x,z)=>Math.max(K[k]<-.35?.34*smooth(-.35,-1.2,K[k]):0,cut(x,z));
  for(let cz=0;cz<nz-1;cz+=C)for(let cx=0;cx<nx-1;cx+=C){const a=Math.min(C,nx-1-cx),b=Math.min(C,nz-1-cz),p=[],n=[],u=[],c=[],I=[];for(let j=0;j<=b;j++)for(let i=0;i<=a;i++){const k=(cz+j)*nx+cx+i,x=x0+cx+i,z=z0+cz+j;p.push(x,Y[k]-lo(k,x,z),z);this.nrm(x,z,N);n.push(N.x,N.y,N.z);u.push(x*sc,z*sc);const s=smooth(.92,.66,N.y),e=E[k],f=this.fb(x*3.1+40,z*3.1)*.5+.5,path=smooth(1.1,-.2,e)*(K[k]>.0?1:.9);let q=[lerp(.30,.44,f),lerp(.42,.55,f),lerp(.25,.33,f)];const soil=[.50,.40,.29],tr=[.56,.50,.38];q=q.map((v,m)=>lerp(lerp(v,soil[m]*(.8+f*.4),s*.85),tr[m]*(.82+f*.3),path*.62));c.push(...q)}
   for(let j=0;j<b;j++)for(let i=0;i<a;i++){const q=j*(a+1)+i;I.push(q,q+a+1,q+1,q+1,q+a+1,q+a+2)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(I);const m=new T.Mesh(g,mt);m.castShadow=m.receiveShadow=true;m.name='static';w.group.add(m);out.push(m)}return out}
 // 路面帶狀網格；邊緣收在地表下
 ribbon(w,i,mat='concrete',{w:hw,c=[.82,.80,.74],lift=.03,from=0,to=1e9,line}={}){const P=this.P[i],S=P.S,b=w.B(mat),us=1/((w.mat(mat).userData.metres)||2),W=hw??P.w,X=[-W-.12,-W,-W*.33,W*.33,W,W+.12],H=[-.22,lift,lift+.02,lift+.02,lift,-.22];let q0=-1;for(const q of S){if(q.s<from||q.s>to){q0=-1;continue}const nx=-q.tz,nz=q.tx,o=b.p.length/3;X.forEach((d,m)=>{b.p.push(q.x+nx*d,q.y+H[m],q.z+nz*d);b.n.push(-q.tx*q.g,1,-q.tz*q.g);b.u.push(d*us,q.s*us);const k=.9+.14*Math.sin(q.s*.7)*Math.sin(q.s*.23+m);b.c.push(c[0]*k,c[1]*k,c[2]*k)});if(q0>=0)for(let m=0;m<5;m++)b.i.push(q0+m,q0+m+1,o+m,q0+m+1,o+m+1,o+m);q0=o}
  if(line)for(const e of[-1,1]){const L=w.B('mark');let p0=-1;for(const q of S){if(q.s<from||q.s>to){p0=-1;continue}const nx=-q.tz,nz=q.tx,o=L.p.length/3;for(const d of[e*(W-.24)-.05,e*(W-.24)+.05]){L.p.push(q.x+nx*d,q.y+lift+.026,q.z+nz*d);L.n.push(0,1,0);L.u.push(d>0==e>0?.2:.8,q.s*.2);L.c.push(...line)}if(p0>=0)L.i.push(p0,p0+1,o,p0+1,o+1,o);p0=o}}}
}
