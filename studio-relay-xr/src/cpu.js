import * as T from "three";
export async function software(canvas) {
 const {instance:{exports:e}}=await WebAssembly.instantiate(await (await fetch('./raster.wasm')).arrayBuffer());
 let cursor=e.__heap_base.value; const alloc=bytes=>{const at=cursor;cursor=(cursor+bytes+15)&~15;
 if(cursor>e.memory.buffer.byteLength)e.memory.grow(Math.ceil((cursor-e.memory.buffer.byteLength)/65536)+32);
 return at};
 const copy=(a)=>{const n=alloc(a.byteLength);new Uint8Array(e.memory.buffer,n,a.byteLength).set(new Uint8Array(a.buffer,a.byteOffset,a.byteLength));return n};
 const texCache=new WeakMap(), geoCache=new WeakMap(), matAt=alloc(4*32);
 const mats=new Float32Array(32),norm=new T.Matrix3(),vp=new T.Matrix4(),mvp=new T.Matrix4(),frust=new T.Frustum(),vec=new T.Vector3(),col=new T.Color();
 const cap=1800*1152, fb=alloc(cap*4),zbuf=alloc(cap*4);
 const tmp=document.createElement('canvas'),texCtx=tmp.getContext('2d',{willReadFrequently:true});
 function texture(t){
  if(!t||!t.image?.width)return [0,0,0];
  const img=t.image;let rec=texCache.get(t);
  if(rec&&rec.version===t.version)return rec;
  let w=img.width,h=img.height;
  if(!rec||w!==rec[1]||h!==rec[2]){rec=[alloc(Math.ceil(w*h*1.35)*4),w,h];texCache.set(t,rec)}
  if(img.data){new Uint8Array(e.memory.buffer,rec[0],w*h*4).set(img.data)}
  else{tmp.width=w;tmp.height=h;texCtx.drawImage(img,0,0);
   new Uint8Array(e.memory.buffer,rec[0],w*h*4).set(texCtx.getImageData(0,0,w,h).data)}
  e.mips(...rec);rec.version=t.version;return rec;
 }
 function attribute(a){
  if(!a)return 0;
  if(a.array instanceof Float32Array&&!a.isInterleavedBufferAttribute)return copy(a.array);
  const buf=new Float32Array(a.count*a.itemSize);
  for(let i=0;i<a.count;i++)for(let k=0;k<a.itemSize;k++)buf[i*a.itemSize+k]=a.getComponent(i,k);
  return copy(buf);
 }
 const matSkin=alloc(16*4*256),tmpM=new T.Matrix4();let serial=0;
 const draw=(o)=>{
  let g=o.geometry,m=o.material;if(!g?.attributes?.position||!m?.color||m.opacity<.01)return;
  let data=geoCache.get(g);const {position:p,normal:n,uv}=g.attributes;
  if(!data){data=[attribute(p),attribute(n),attribute(uv),g.index?copy(new Uint32Array(g.index.array)):0,p.count,g.index?g.index.count:p.count];geoCache.set(g,data)}
  const map=texture(m.map);
  if(o.isSkinnedMesh&&data.serial!==serial){
   if(!data.source)data.source=[attribute(p),attribute(n),attribute(g.attributes.skinWeight),attribute(g.attributes.skinIndex)];
   const skeleton=o.skeleton,bones=skeleton.bones,block=new Float32Array(e.memory.buffer,matSkin,bones.length*16);
   for(let b=0;b<bones.length;b++)tmpM.multiplyMatrices(o.bindMatrixInverse,bones[b].matrixWorld).multiply(skeleton.boneInverses[b]).multiply(o.bindMatrix).toArray(block,16*b);
   e.skin(data[0],data[1],...data.source,matSkin,p.count);data.serial=serial
  }
  mvp.multiplyMatrices(vp,o.matrixWorld).toArray(mats);norm.getNormalMatrix(o.matrixWorld).toArray(mats,16);
  col.copy(m.color).convertLinearToSRGB().toArray(mats,25);
  mats[28]=m.userData.shine??.08;mats[29]=m.opacity;mats[30]=m.alphaTest||0;
  new Float32Array(e.memory.buffer,matAt,32).set(mats);
  e.mesh(matAt,...data,...map,m.side+(m.blending===T.AdditiveBlending?4:0)+(m.depthWrite?8:0)+(m.map?.flipY?16:0)+(m.isMeshBasicMaterial?32:0));
 };
 const ctx=canvas.getContext('2d',{alpha:false});
 return {newFrame(){serial++},render(scene,cam,target=canvas){
   const w=target.width,h=target.height;if(w*h>cap)throw Error('Frame too large');
   scene.updateMatrixWorld();cam.updateWorldMatrix(true,false);vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);frust.setFromProjectionMatrix(vp);
   e.begin(fb,zbuf,w,h);
   let list=[],fades=[];
   scene.traverseVisible(o=>{if(!o.isMesh||!o.layers.test(cam.layers)||!o.material.visible)return;
    if(!o.isSkinnedMesh&&o.frustumCulled&&!frust.intersectsObject(o))return;
    if(o.material.transparent){o._zd=vec.setFromMatrixPosition(o.matrixWorld).distanceToSquared(cam.position);fades.push(o)}
    else list.push(o);
   });
   list.forEach(draw);fades.sort((a,b)=>a.renderOrder-b.renderOrder||b._zd-a._zd).forEach(draw);
   let image=new ImageData(new Uint8ClampedArray(e.memory.buffer,fb,w*h*4),w,h);
   (target===canvas?ctx:target.getContext("2d")).putImageData(image,0,0)
 }};
}
