import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export const PI=Math.PI, TAU=PI*2, V=(...args)=>new T.Vector3(...args);
export const clamp=(t,a=0,b=1)=>Math.min(b,Math.max(a,t)),ease=t=>{t=clamp(t);return t*t*(3-2*t)};
const add=(p,o,x=0,y=0,z=0)=>{o.position.set(x,y,z);p.add(o);return o};
export const group=(p,x,y,z)=>add(p,new T.Group(),x,y,z);
export const mesh=(p,g,m,x,y,z)=>add(p,new T.Mesh(g,m),x,y,z);
const paint=new Map();
export function metal(color,shine=.23){
 let k=color+'_'+shine;
 if(!paint.has(k)){
  const m=new T.MeshPhongMaterial({color,specular:new T.Color(shine,shine*.95,shine*.9),shininess:36,emissive:new T.Color(color).multiplyScalar(.075)});
  m.userData.shine=shine;paint.set(k,m);
 }return paint.get(k)
}
export function light(color){
 if(!paint.has(color))paint.set(color,new T.MeshBasicMaterial({color}));
 return paint.get(color)
}
export function texture(w,h,fn){
 let c=document.createElement("canvas");c.width=w;c.height=h;
 let ctx=c.getContext('2d');fn(ctx,w,h);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
 return t;
}
export function label(str,w=512,h=96,fg='#f2f6fc',bg='#10141b',font='',size=.59){
 return picture(w,h,(c,w,h)=>{c.fillStyle=bg;c.fillRect(0,0,w,h);c.fillStyle=fg;
 c.textAlign='center';c.textBaseline='middle';c.font=font||('bold '+h*size+'px Arial');c.fillText(str,w*.5,h*.53,w*.92)});
}
export function picture(w,h,fn,props={}){return new T.MeshBasicMaterial({map:texture(w,h,fn),...props})}
const b=new T.BoxGeometry(),pl=new T.PlaneGeometry(),cyls={},balls={};
export const box=(p,m,x,y,z,w,h,d,r=0)=>{
 if(r>0)return mesh(p,new RoundedBoxGeometry(w,h,d,1,r),m,x,y,z);
 const a=mesh(p,b,m,x,y,z);a.scale.set(w,h,d);return a
};
export const card=(p,m,x,y,z,w,h)=>{const a=mesh(p,pl,m,x,y,z);a.scale.set(w,h,1);return a};
export function cyl(p,m,x,y,z,r,l,n=24,r2=r){
 if(!cyls[n])cyls[n]=new T.CylinderGeometry(1,1,1,n);
 if(r2!==r)return mesh(p,new T.CylinderGeometry(r,r2,l,n),m,x,y,z);
 let a=mesh(p,cyls[n],m,x,y,z);a.scale.set(r,l,r);return a
}
export function disc(p,m,x,y,z,r,l,n=64){const a=cyl(p,m,x,y,z,r,l,n);a.rotation.x=PI/2;return a}
export function ring(p,m,x,y,z,r,t,n=100,arc=TAU){return mesh(p,new T.TorusGeometry(r,t,8,n,arc),m,x,y,z)}
export function ball(p,m,x,y,z,r,n=10){balls[n]??=new T.SphereGeometry(1,n,Math.max(5,n*.65|0));const a=mesh(p,balls[n],m,x,y,z);a.scale.setScalar(r);return a}
export function bar(p,m,u,v,r=.015,n=8){
 const a=V(...u),d=V(...v).sub(a),o=cyl(p,m,...a.clone().addScaledVector(d,.5),r,d.length(),n);
 o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o;
}
export function cable(p,m,path,r=.012,segments=40){
 const spline=new T.CatmullRomCurve3(path.map(a=>V(...a)));let o=mesh(p,new T.TubeGeometry(spline,segments,r,6,false),m);o.userData.curve=spline;return o
}
export const black=metal('#10151e',.16),rubber=metal('#0c1015',.038),body=metal('#242c39',.18),steel=metal('#677588',.54),chrome=metal('#a4b6c7',.88),gold=metal('#dfa358',.78),brass=metal('#955225',.6),glass=metal('#112e42',.66);
export const white=light('#fff7e6'),warm=light('#ffdf9c'),aqua=light('#67f8ee'),red=light('#ff404a'),blue=light('#64bdff'),amber=light('#ffac40'),pink=light('#ff6abb');
export function gradient(ctx,coords,stops){
 let g=coords.length>4?ctx.createRadialGradient(...coords):ctx.createLinearGradient(...coords);
 stops.forEach((col,i)=>{if(Array.isArray(col))g.addColorStop(...col);else g.addColorStop(i/(stops.length-1),col)});return g
}
const glowTex=texture(128,128,c=>{c.fillStyle=gradient(c,[64,64,0,64,64,64],['#ffffffff',[.11,'#ffffffa0'],[.35,'#ffffff44'],'#ffffff00']);c.fillRect(0,0,128,128)});
const glows={};
export function glow(p,x,y,z,size,color='#ffcb78',strength=.6,h=size){
 let k=color+strength;
 glows[k]??=new T.MeshBasicMaterial({map:glowTex,color,opacity:strength,blending:T.AdditiveBlending,transparent:true,depthWrite:false,side:T.DoubleSide});
 return card(p,glows[k],x,y,z,size,h)
}
const sha=picture(128,128,c=>{c.fillStyle=gradient(c,[64,64,4,64,64,64],['#000000f5','#000000aa','#00000000']);c.fillRect(0,0,128,128)},{transparent:true,depthWrite:false});
export function shadow(p,x,y,z,w,d){let o=card(p,sha,x,y,z,w,d);o.rotation.x=-PI/2;return o}
// Batch fixed parts while leaving animated assemblies on independent pivots.
export function batch(root){
 root.updateWorldMatrix(true,true);const inv=root.matrixWorld.clone().invert(),sets=new Map();
 root.traverseVisible(o=>{if(!o.isMesh||o.isSkinnedMesh||o.userData.keep)return;
 const key=o.material.uuid; if(!sets.has(key))sets.set(key,[]);sets.get(key).push(o)});
 for(let arr of sets.values()){
  if(arr.length<3)continue;
  const gs=arr.map(o=>{let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
   g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));o.removeFromParent();return g});
  const g=mergeGeometries(gs);if(g)mesh(root,g,arr[0].material);
 }
}
export function lights(p){
 p.add(new T.HemisphereLight('#eff5ff','#7782a6',1.43));
 function sun(x,y,z,c,f){const a=new T.DirectionalLight(c,f);a.position.set(x,y,z);p.add(a)}
 sun(-4.1,7.6,5,'#fff1db',2.06);sun(8,5,-4,'#7ee7ff',1.9);sun(-2,2,-4,'#ffc16b',1.38);
}
export function text(c,txt,x,y,size,color,align='center',font='Arial',weight='bold',max=2000){
 c.fillStyle=color;c.textBaseline='middle';c.textAlign=align;c.font=weight+' '+size+'px '+font;c.fillText(txt,x,y,max)
}
export function roundRect(c,x,y,w,h,r,color){c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
export function circle(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
export function seed(n=1){return()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)}
