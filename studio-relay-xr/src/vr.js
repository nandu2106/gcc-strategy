import {V,clamp,PI,card,texture,text,roundRect} from './build.js';
// Stand at each station. Never animate the user's tracked head between stations.
export function installVR({T,scene,rig,camera,gpu,shots,state,play,jump,sound,mode,toggleTrace,changeVoice,cut,change}){
 const xr=gpu.xr,up=V(0,1,0),ray=new T.Raycaster(),hands=[],fwd=V(),right=V(),head=V(),localHead=V(),quat=new T.Quaternion();
 let session=null,turnLatch=false,needsPlacement=-1,shown=true,hitAreas=[],highlight=-1;
 const controls=texture(1280,528,()=>{}),pen=controls.image.getContext('2d');
 const panel=card(scene,new T.MeshBasicMaterial({map:controls,transparent:true,depthTest:false,depthWrite:false,toneMapped:false}),0,1,0,1.02,.421);
 panel.renderOrder=300;panel.visible=false;
 function refresh(){
  const s=state(),ch=shots[s.index];
  pen.clearRect(0,0,1280,528);roundRect(pen,0,0,1280,528,37,'#547078');roundRect(pen,3,3,1274,522,35,'#0b121af7');
  text(pen,'OBSIDIAN  XR     /     '+String(s.index+1).padStart(2,'0')+'  OF  10',40,47,26,'#7debd1','left','monospace');
  text(pen,'GRIP    Show / hide',1236,47,24,'#a9bece','right','monospace');
  text(pen,ch.title,40,108,46,'#fff','left','Arial','bold',1190);
  let row='',y=165;pen.font='30px Arial';
  for(const word of (s.offline?'A is offline. The independent IP output from encoder B remains active.':ch.plain).split(' ')){
   if(pen.measureText(row+word).width>1190){text(pen,row,40,y,30,'#c6d2df','left','Arial','normal');row='';y+=37}
   row+=word+' '
  }
  text(pen,row,40,y,30,'#c6d2df','left','Arial','normal');hitAreas=[];
  function key(x,y,w,label,act,on=false){
   let over=hitAreas.length===highlight;
   roundRect(pen,x,y,w,82,15,over?'#fff':on?'#76f1ce':'#23313d');
   text(pen,label,x+w/2,y+42,29,on||over?'#081119':'#edf6fc','center','Arial','bold',w-20);
   hitAreas.push({x,y,w,act})
  }
  key(38,254,217,'Previous',()=>jump((s.index+9)%10));
  key(265,254,246,s.auto?'Pause':'Play tour',play,true);
  key(521,254,196,'Next',()=>jump((s.index+1)%10));
  key(727,254,228,'Replay',()=>jump(s.index));
  key(965,254,272,s.trace?'Paths on':'Signal paths',toggleTrace,s.trace);
  key(38,350,228,s.narration?'Mute voice':'Narrate',sound,s.narration);
  key(276,350,293,'Voice · '+s.voice.slice(0,12),changeVoice);
  key(579,350,231,[1,3].includes(s.index)?'Switch shot':s.index===4?'Toggle key':s.index===5?(s.offline?'Restore A':'Stop A'):'Recenter',()=>[1,3,4,5].includes(s.index)?cut():go(s.index));
  key(820,350,211,'Hide menu',()=>{shown=false;panel.visible=false});
  key(1041,350,196,'Exit VR',()=>session?.end());
  text(pen,'Left stick to walk     •     Right stick to turn     •     Trigger to select',639,477,25,'#afc1d1')
  controls.needsUpdate=true;
 }
 function updatePose(){
  const c=xr.getCamera();
  head.setFromMatrixPosition(c.matrixWorld);fwd.set(0,0,-1).applyQuaternion(quat.setFromRotationMatrix(c.matrixWorld));fwd.y=0;
  if(fwd.lengthSq()<.01)fwd.set(0,0,-1);fwd.normalize();right.copy(fwd).cross(up)
 }
 function anchor(){
  updatePose();panel.position.copy(head).addScaledVector(fwd,.99).addScaledVector(right,-.24);panel.position.y-=.62;
  panel.lookAt(head);panel.updateMatrixWorld(true);panel.visible=shown;refresh()
 }
 const stations=[[0,4.52],[-2.19,3.52],[-2.97,4.00],[-5.65,1.67],[-5.65,1.14],[-3.86,.84],[-3.26,.79],[-3.23,.84],[-5.87,6.05],[-3.31,4.28]];
 function go(i){if(session)needsPlacement=i}
 function place(i){
  updatePose();localHead.copy(head);rig.worldToLocal(localHead);
  let [x,z]=stations[i],a=shots[i].target;
  const turn=Math.atan2(-(a[0]-x),-(a[2]-z))-Math.atan2(-fwd.x,-fwd.z);
  rig.rotation.y+=turn;localHead.applyQuaternion(rig.quaternion);
  rig.position.set(x-localHead.x,0,z-localHead.z);
  rig.updateMatrixWorld(true);xr.updateCamera(camera);anchor();needsPlacement=-1;turnLatch=false
 }
 function resolve(ctrl){
  if(!shown||!ctrl.visible)return -1;
  ctrl.updateWorldMatrix(true,false);ray.setFromXRController(ctrl);
  const hit=ray.intersectObject(panel,false)[0];if(!hit)return -1;
  const {x,y}=hit.uv;
  return hitAreas.findIndex(k=>x*1280>=k.x&&x*1280<=k.x+k.w&&(1-y)*528>=k.y&&(1-y)*528<=k.y+82)
 }
 for(let n=0;n<2;n++){
  const ctrl=xr.getController(n);rig.add(ctrl);
  const line=new T.Line(new T.BufferGeometry().setFromPoints([V(0,0,-.03),V(0,0,-1.65)]),new T.LineBasicMaterial({color:0x80ffdc,transparent:true,opacity:.72,depthTest:false}));
  line.renderOrder=302;ctrl.add(line);hands.push({ctrl,line});
  ctrl.addEventListener('selectstart',()=>{
   let k=resolve(ctrl);if(k>=0){hitAreas[k].act();refresh()}else if(!shown){shown=true;anchor()}
  });
  ctrl.addEventListener('squeezestart',()=>{shown=!shown;if(shown)anchor();else panel.visible=false})
 }
 function frame(dt){
  if(!session||!xr.isPresenting)return;
  rig.updateMatrixWorld(true);xr.updateCamera(camera);
  if(needsPlacement!==-1)place(needsPlacement);
  updatePose();
  let x=0,y=0,turn=0;
  for(let src of session.inputSources){
   const axes=src.gamepad?.axes;if(!axes?.length)continue;
   let a=axes.length>=4?2:0;
   if(src.handedness==='right')turn=axes[a]||0;else{x=axes[a]||0;y=axes[a+1]||0}
  }
  if(Math.hypot(x,y)>.17){
   const step=1.62*Math.min(dt,.055);
   rig.position.addScaledVector(fwd,-y*step).addScaledVector(right,x*step);
   rig.position.x=clamp(rig.position.x,-8.3,8.3);rig.position.z=clamp(rig.position.z,-4.47,9.4);
   rig.updateMatrixWorld(true);xr.updateCamera(camera)
  }
  if(Math.abs(turn)>.68&&!turnLatch){
   let angle=-Math.sign(turn)*PI/6;turnLatch=true;
   rig.position.sub(head).applyAxisAngle(up,angle).add(head);rig.rotation.y+=angle;rig.updateMatrixWorld(true);xr.updateCamera(camera);anchor()
  }else if(Math.abs(turn)<.31)turnLatch=false;
  let hover=-1;
  for(const {ctrl,line} of hands){line.visible=shown;const k=resolve(ctrl);if(k>=0)hover=k;line.material.opacity=k>=0?1:.37}
  if(hover!==highlight){highlight=hover;refresh()}
 }
 async function enter(){
  if(!navigator.xr||session)return false;
  try{
   const active=await navigator.xr.requestSession('immersive-vr',{requiredFeatures:['local-floor'],optionalFeatures:['bounded-floor']});
   session=active;shown=true;change(true);rig.rotation.set(0,0,0);camera.position.set(0,0,0);camera.rotation.set(0,0,0);
   active.addEventListener('end',()=>{session=null;panel.visible=false;needsPlacement=-1;queueMicrotask(()=>change(false))},{once:true});
   await xr.setSession(active);go(state().index);return true;
  }catch(e){console.warn('Immersive session did not start.',e);if(session)await session.end().catch(()=>{});session=null;return false}
 }
 return {enter,frame,refresh,go};
}
