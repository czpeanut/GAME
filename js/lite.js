// 「流暢」畫質：光照只算漫射，不算鏡面反射與環境反射；其餘簡化由各模組看 G.q.lite 決定
import * as T from 'three';
export function setLite(on){if(!on)return;const C=T.ShaderChunk,A='const in vec3 geometryPosition,const in vec3 geometryNormal,const in vec3 geometryViewDir,const in vec3 geometryClearcoatNormal,const in PhysicalMaterial material,inout ReflectedLight reflectedLight';
 C.lights_physical_pars_fragment+=`
void RE_Direct_Lite(const in IncidentLight directLight,${A}){float l=saturate(dot(geometryNormal,directLight.direction));reflectedLight.directDiffuse+=l*directLight.color*BRDF_Lambert(material.diffuseColor);vec3 h=normalize(directLight.direction+geometryViewDir);float s=saturate(dot(geometryNormal,h));s*=s;s*=s;s*=s;reflectedLight.directSpecular+=l*directLight.color*s*s*material.specularColor*(1.-material.roughness)*.8;}
void RE_IndirectSpecular_Lite(const in vec3 radiance,const in vec3 irradiance,const in vec3 clearcoatRadiance,${A}){}
#undef RE_Direct
#define RE_Direct RE_Direct_Lite
#undef RE_IndirectSpecular
#define RE_IndirectSpecular RE_IndirectSpecular_Lite
`;
 C.lights_physical_fragment=C.lights_physical_fragment.replace('( 1.0 - metalnessFactor )','( 1.0 - metalnessFactor * .4 )')}
// 進關前先把所有東西畫一次：著色器編譯與貼圖、幾何上傳都在載入畫面後面做完，開打時就不會頓
export function warm(R,G,extra=[]){const seen=new Set(),tex=m=>{for(const k in m){const t=m[k];if(t?.isTexture&&!seen.has(t)&&t.image&&(t.image.width||t.image.data)){seen.add(t);try{R.initTexture(t)}catch(e){}}}};
 const tmp=new T.Group();for(const e of extra)tmp.add(e);G.scene.add(tmp);const L=[];const go=root=>root.traverse(o=>{if(o.isLight)return;if(!o.visible){L.push([o,0,o.frustumCulled]);o.visible=true}else if(o.frustumCulled&&(o.isMesh||o.isPoints||o.isSprite))L.push([o,1,true]);if(o.isMesh||o.isPoints||o.isSprite||o.isLine){o.frustumCulled=false;for(const m of[].concat(o.material||[]))tex(m)}});
 const vis=new Map();G.scene.traverse(o=>{if(o.isMesh)vis.set(o,o.frustumCulled)});go(G.scene);const rt=new T.WebGLRenderTarget(8,8,{type:T.HalfFloatType}),o0=R.getRenderTarget(),ac=R.autoClear;
 try{R.setRenderTarget(rt);R.autoClear=true;R.render(G.scene,G.cam)}catch(e){console.warn('暖機',e.message)}R.autoClear=ac;R.setRenderTarget(o0);rt.dispose();for(const[o,v]of L)o.visible=!!v;for(const[o,f]of vis)o.frustumCulled=f;G.scene.remove(tmp);tmp.traverse(o=>o.skeleton?.dispose())}
