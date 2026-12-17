import assert from 'node:assert/strict';
import * as T from 'three';
import {readFileSync,existsSync} from 'node:fs';
import {shots,starts,duration,stations} from './src/tour.js';

const ctx=new Proxy({measureText:s=>({width:s.length*15}),createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})},{get:(x,k)=>x[k]||(()=>{})});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
const {wheelAngle,wheelResult}=await import('./src/stage.js');
const {effects,racks}=await import('./src/gear.js');
const {installVR}=await import('./src/vr.js');
const {buildRoute,centers}=await import('./src/route.js');
const folder=existsSync('dist/index.html')?'dist/':'./';
const list=['studio.js','style.css','index.html','raster.wasm','host.glb','viewer.glb','manrope.woff2','plex.woff2','credits.txt'];
list.forEach(n=>assert(readFileSync(folder+n).length>500));
for(const name of ['host.glb','viewer.glb']){
 const glb=readFileSync(folder+name);
 assert.equal(glb.readUInt32LE(8),glb.length);
 assert.equal(glb.readUInt32LE(4),2);
 const obj=JSON.parse(glb.subarray(20,20+glb.readUInt32LE(12)));
 assert(obj.skins.length&&obj.animations.length);
 if(name==='viewer.glb')assert.match(obj.animations[0].name,/sit idle/i)
}
const raster=new WebAssembly.Instance(new WebAssembly.Module(readFileSync(folder+'raster.wasm'))).exports;
assert.ok(raster.mesh&&raster.mips&&raster.skin&&raster.begin);
assert.equal(stations.length,14);assert.equal(shots.length,14);
assert.deepEqual(starts,[0,10,21,32,44,56,68,79,89,101,113,124,135,146,164]);
assert.equal(duration,164);
let lastAngle=0;for(let j=0;j<=1000;j++){let a=wheelAngle(j*.021);assert(a<=lastAngle);lastAngle=a}
assert.equal(wheelAngle(15),wheelAngle(25));assert(wheelAngle(8)<-20);assert.equal(wheelResult(),7);
const room=new T.Group(),wires=new T.Group(),fx=effects(wires),led=racks(room,fx);
const program=new T.MeshBasicMaterial(),route=buildRoute(room,fx,program);
assert.equal(centers.length,6);
assert.equal(route.corridor.parent,room);assert.equal(route.desk.parent,route.corridor);
let screens=0;room.traverse(n=>{if(n.material===program)screens++});
assert.equal(screens,4); // A, B, origin and the player's screen share the same program texture.
const count=()=>{let c=0;wires.traverseVisible(o=>{if(o.isMesh)c++});return c};
led.offline(false);fx.tick(.9,5,false,false);const all=count();
led.offline(true);fx.tick(1.1,5,false,true);assert(count()<all);
led.offline(false);fx.tick(1.3,5,false,false);assert.equal(count(),all);
for(let i=7;i<14;i++){
 fx.tick(8.2,i,false,false);route.tick(6.2,i,4,false);assert(count()>all);
 route.tick(16.6,i,16,true)
}

const grouped=new T.Group(),instanced=effects(grouped,true);
instanced.line([[0,0,0],[1,0,0]],1,[7],.01,5,'route');
instanced.tick(0,7,false,false);
const batches=grouped.children.filter(m=>m.isInstancedMesh);
assert.equal(batches.length,2);assert(batches.every(m=>m.count===5&&m.visible));
const pulse=new T.Matrix4();batches[0].getMatrixAt(0,pulse);const initial=pulse.elements[12];
instanced.tick(.25,7,false,false);batches[0].getMatrixAt(0,pulse);assert(pulse.elements[12]>initial);
instanced.tick(.5,6,false,false);assert(batches.every(m=>!m.visible));

// Two independent xr-standard controllers and a head offset from the tracking origin.
const scene=new T.Scene(),rig=new T.Group(),camera=new T.PerspectiveCamera(),controllers=[new T.Group(),new T.Group()];
scene.add(rig);rig.add(camera);
const inputs=['left','right'].map(handedness=>({handedness,gamepad:{axes:[0,0,0,0],buttons:Array.from({length:6},()=>({pressed:false}))}}));
let end;const session={inputSources:inputs,addEventListener(name,f){if(name==='end')end=f},end:()=>end()};
const stub={isPresenting:true,getController:i=>controllers[i],getCamera:()=>camera,updateCamera:()=>{camera.position.set(.07,1.62,-.13);camera.updateMatrixWorld(true)},setSession:async()=>{}};
Object.defineProperty(globalThis,'navigator',{value:{xr:{requestSession:async()=>session}}});
let current=0,plays=0,overview=false,screenView=false,fiberPath=false;
const state=()=>({index:current,voice:'Default',overview,screenView,fiberPath});
function jump(i){current=i;screenView=fiberPath=false;vr.go(i)}
const vr=installVR({T,scene,rig,camera,gpu:{xr:stub},shots,state,change(){},play(){plays++},jump,
 toggleRoute(){overview=!overview;vr.go(current)},toggleScreen(){screenView=!screenView;vr.go(current)},toggleFiber(){fiberPath=!fiberPath;vr.go(current)}});
const step=()=>vr.frame(1/60),pos=()=>camera.getWorldPosition(new T.Vector3());
assert(await vr.enter());assert(!await vr.enter());
controllers.forEach((c,i)=>c.dispatchEvent({type:'connected',data:inputs[i]}));step();
const panel=scene.getObjectByName('Studio controls');
assert(panel.visible);assert(Math.abs(panel.position.y-.99)<.01);
function aim(i,x,y){
 const ctrl=controllers[i];
 const target=panel.localToWorld(new T.Vector3(x/1440-.5,.5-y/730,0));
 ctrl.position.set(i?.22:-.22,1.42,-.16);
 const quat=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,-1),target.sub(ctrl.getWorldPosition(new T.Vector3())).normalize());
 ctrl.quaternion.copy(rig.quaternion).invert().multiply(quat)
}
function pick(x,y,i=0){aim(i,x,y);step();controllers[i].dispatchEvent({type:'selectstart'});step()}
const press=(i,b,v)=>{inputs[i].gamepad.buttons[b].pressed=v;step()};
const grip=i=>controllers[i].dispatchEvent({type:'squeezestart'});
pick(446,380);assert.equal(plays,1);grip(0);assert(!panel.visible);grip(1);assert(panel.visible);
pick(1268,380);pick(544,480,1);assert.equal(current,9);
pick(896,488);assert(overview);assert(Math.abs(pos().z-1.63)<1e-5);
pick(896,488);assert(!overview);
jump(7);step();pick(544,488);assert(fiberPath);assert(pos().x<-7);pick(544,488);assert(!fiberPath);
jump(13);step();pick(544,488);assert(screenView);assert(pos().z>7);pick(544,488);assert(!screenView);
for(let i=0;i<shots.length;i++){
 jump(i);step();let a=pos();assert(Math.abs(a.y-1.62)<.001);
 assert(Math.hypot(a.x-stations[i][0],a.z-stations[i][1])<.001);
 const b=new T.Vector3(...shots[i].target).sub(a);b.y=0;assert(camera.getWorldDirection(new T.Vector3()).dot(b.normalize())>.99)
}
for(const i of [1,0]){
 jump(0);step();
 // Hold A / X anywhere, change depth, release. No movement or trigger while placing.
 const start=pos(),old=panel.position.clone();controllers[i].rotation.set(-.18,.54,0);
 press(i,4,true);assert(old.distanceTo(panel.position)>.29);
 const before=panel.position.clone();inputs[i].gamepad.axes[3]=-1;
 for(let j=0;j<24;j++)step();
 assert(panel.position.distanceTo(before)>.25);assert(pos().distanceTo(start)<1e-6);
 controllers[i].dispatchEvent({type:'selectstart'});assert.equal(plays,1);press(i,4,false);step();assert(pos().distanceTo(start)<1e-6);
 inputs[i].gamepad.axes[3]=0;step();
 const pinned=panel.position.clone(),orientation=panel.quaternion.clone();
 let yBefore=rig.rotation.y,zBefore=rig.position.z;inputs[0].gamepad.axes[3]=-1;inputs[1].gamepad.axes[2]=1;
 for(let j=0;j<8;j++)step();
 assert(rig.position.z<zBefore);assert(Math.abs(rig.rotation.y-yBefore+Math.PI/6)<.001);
 inputs[0].gamepad.axes[3]=inputs[1].gamepad.axes[2]=0;
 grip(i);assert(!panel.visible);grip(i);assert(panel.visible);
 for(const j of [7,9,10,12,13]){jump(j);step();assert(panel.position.equals(pinned));assert(panel.quaternion.equals(orientation))}
 grip(i);press(i,5,true);press(i,5,false);assert(panel.visible);
 assert(panel.position.distanceTo(pinned)>2);assert(pos().distanceTo(panel.position)<1.5)
}
pick(886,585);const pinned=panel.position.clone();jump(9);step();assert(panel.position.equals(pinned));
press(1,5,true);press(1,5,false);assert(panel.position.distanceTo(pinned)>2);
session.end();assert(!panel.visible);
console.log('Passed 14 tour shots, wheel result, A/B feeds, cloud stations, player assets and simulated WebXR including scenes, overrides, triggers, grips, movement, A/X placement and B/Y recall.');
