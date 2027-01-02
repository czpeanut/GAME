// 預先烘焙的間接光：天空遮蔽＋太陽反彈＋燈具反彈，存成立體探針格，所有材質（含人物）共用
import * as T from 'three';
const CX=1.5,CY=1.3,NY=7;
const mk=()=>{const t=new T.Data3DTexture(new Uint8Array([128,128,128,255]),1,1,1);t.format=T.RGBAFormat;t.minFilter=t.magFilter=T.LinearFilter;t.wrapS=t.wrapT=t.wrapR=T.ClampToEdgeWrapping;t.unpackAlignment=1;t.needsUpdate=true;t._keep=true;t.clone=()=>t;return t};
const vec=(...a)=>{const v=new T.Vector4(...a);v.clone=()=>v;return v};
export const GI={A:mk(),B:mk(),o:vec(0,0,0,0),s:vec(1,1,1,1)};// o: 原點, w: 開關；s: 1/(格數*格距), w: 天空亮度
const U={giA:{value:GI.A},giB:{value:GI.B},giO:{value:GI.o},giS:{value:GI.s}};
for(const k of['standard','physical'])Object.assign(T.ShaderLib[k].uniforms,U);
const C=T.ShaderChunk;
C.lights_pars_begin=`#ifdef STANDARD
uniform sampler3D giA,giB;uniform vec4 giO,giS;float giV=1.,giL=1.;
vec3 giAt(vec3 wp,vec3 n,vec3 base,float sk){vec3 q=(wp+n*.45-giO.xyz)*giS.xyz;vec4 a=texture(giA,q),b=texture(giB,q);vec3 up=a.rgb*a.rgb*6.,dn=b.rgb*b.rgb*6.;vec2 h=vec2(a.a,b.a)*2.-1.;vec3 e=mix(dn,up,smoothstep(-1.,1.,n.y))*max(.12,1.+dot(h,n.xz));
 float k=sk/giS.w;giL=dot(e,vec3(.3,.59,.11));giV=clamp(giL/(giS.w*.62),0.,1.);e/=max(1.,giL/max(1.3,giS.w*1.6));return e*k+base*(giO.w-1.);}
#endif
`+C.lights_pars_begin;
C.lights_fragment_begin=C.lights_fragment_begin.replace('#if ( NUM_HEMI_LIGHTS > 0 )',`#if defined(STANDARD)&&( NUM_HEMI_LIGHTS > 0 )
 if(giO.w>.5){vec3 gwp=cameraPosition+(-vViewPosition)*mat3(viewMatrix),gwn=normalize(geometryNormal*mat3(viewMatrix));irradiance+=giAt(gwp,gwn,getHemisphereLightIrradiance(hemisphereLights[0],geometryNormal),dot(hemisphereLights[0].skyColor,vec3(.3,.59,.11)));}else{
 #endif
 #if ( NUM_HEMI_LIGHTS > 0 )`).replace(/(getHemisphereLightIrradiance\( hemisphereLights\[ i \][\s\S]*?#endif)/,`$1
 #if defined(STANDARD)&&( NUM_HEMI_LIGHTS > 0 )
 }
 #endif
`);
C.lights_fragment_maps=C.lights_fragment_maps+`
#if defined(STANDARD)&&defined(USE_ENVMAP)&&defined(RE_IndirectSpecular)
 iblIrradiance*=giV;radiance*=mix(.16,1.,giV);
#endif
`;
export async function loadGI(n,bounds,amb,low,fl=.07){GI.o.w=0;try{const r=await fetch('data/gi/'+n+(low?'l':'')+'.png');if(!r.ok)return;const b=await createImageBitmap(await r.blob(),{premultiplyAlpha:'none',colorSpaceConversion:'none'}),c=document.createElement('canvas');c.width=b.width;c.height=b.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(b,0,0);const d=g.getImageData(0,0,c.width,c.height).data,nx=c.width/NY,nz=c.height/3,W=c.width;
  const A=new Uint8Array(nx*NY*nz*4),B=new Uint8Array(A.length);for(let z=0;z<nz;z++)for(let y=0;y<NY;y++)for(let x=0;x<nx;x++){const i=(x+nx*(y+NY*z))*4,p=(z*W+y*nx+x)*4,q=p+nz*W*4,h=q+nz*W*4;A[i]=d[p];A[i+1]=d[p+1];A[i+2]=d[p+2];A[i+3]=d[h];B[i]=d[q];B[i+1]=d[q+1];B[i+2]=d[q+2];B[i+3]=d[h+1]}
  for(const[t,v]of[[GI.A,A],[GI.B,B]]){t.dispose();t.image={data:v,width:nx,height:NY,depth:nz};t.needsUpdate=true}
  const k=new T.Color(amb[0]);GI.s.set(1/(nx*CX),1/(NY*CY),1/(nz*CX),Math.max(.05,(k.r*.3+k.g*.59+k.b*.11)*amb[2]));GI.o.set(bounds[0]-CX/2,.35-CY/2,bounds[1]-CX/2,1+fl)}catch(e){console.warn('GI',e.message)}}
