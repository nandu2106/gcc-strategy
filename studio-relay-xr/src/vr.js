import {V,clamp,PI,card,texture,text,roundRect,circle} from './build.js';
import {stations} from './tour.js';
import {routeView,fiberView} from './route.js';

// A panel belongs to the room, never to the camera or a moving controller.
// A/X (xr-standard 4) temporarily picks it up. B/Y (5) recalls it at any distance.
export function installVR({T,scene,rig,camera,gpu,shots,state,play,jump,sound,toggleTrace,toggleRoute,toggleScreen,toggleFiber,changeVoice,cut,change}){
 const xr=gpu.xr,ray=new T.Raycaster(),hands=[],fwd=V(),right=V(),head=V(),localHead=V(),quat=new T.Quaternion(),up=V(0,1,0),goal=V();
 let session=null,entering=false,turnLatch=false,needsPlacement=-1,shown=false,pinned=false,drag=null,reach=1.43;
 let page='main',hitAreas=[],hover=-1,owner=null,painted='',focusTime=0,elapsed=0,dragAt=0;
 const W=1440,H=730,width=1.21,height=width*H/W,mint='#78f4d1',ink='#08151d';
 const controls=texture(W,H,()=>{}),pen=controls.image.getContext('2d');
 controls.anisotropy=4;
 const panel=card(scene,new T.MeshBasicMaterial({map:controls,transparent:true,depthTest:false,depthWrite:false,toneMapped:false}),0,1,0,width,height);
 panel.name='Studio controls';panel.renderOrder=300;panel.visible=false;
 const draw=(s,x,y,size,col,align='left',max=1360,font='Manrope, Arial')=>text(pen,s,x,y,size,col,align,font,'bold',max);
 const num=n=>String(n).padStart(2,'0');
 function refresh(){
  if(!shown)return;
  const s=state(),ch=shots[s.index],keyState=[page,pinned,!!drag,hover,s.index,s.auto,s.trace,s.narration,s.voice,s.offline,s.overview,s.screenView,s.fiberPath,s.rawCompare].join('|');
  if(painted===keyState)return;
  painted=keyState;
  pen.clearRect(0,0,W,H);
  roundRect(pen,0,0,W,H,40,drag?mint:pinned?'#92bfff':'#486478');
  roundRect(pen,4,4,W-8,H-8,37,'#09131ffb');
  circle(pen,54,53,10,drag?'#ffc475':mint);
  draw('STUDIO RELAY    /    '+num(s.index+1)+' OF '+shots.length,83,54,28,mint,'left',550,'monospace');
  draw(drag?'MOVING   /   RELEASE TO PIN':pinned?'PINNED   /   B OR Y TO RECALL':'A / X   MOVE       B / Y   RECALL',1390,54,28,drag?'#ffd491':'#bbd2e6','right',670,'monospace');
  for(let i=0;i<shots.length;i++){
   const w=1352/shots.length;
   roundRect(pen,44+i*w,94,w-6,7,3,i===s.index?mint:i<s.index?'#3e998c':'#263849')
  }
  hitAreas=[];
  function button(x,y,w,h,label,act,on=false,size=33){
   const id=hitAreas.length,focus=id===hover;
   roundRect(pen,x,y,w,h,19,focus?'#f2ffff':on?mint:'#1d3043');
   draw(label,x+w/2,y+h/2,size,focus||on?ink:'#edf6ff','center',w-24);
   hitAreas.push({x,y,w,h,act});
  }
  const switchPage=k=>{page=k;hover=-1;owner=null;refresh()};
  if(page==='scenes'){
   draw('Choose a station',44,164,47,'#f5faff');
   button(1101,123,292,77,'Back',()=>switchPage('main'));
   const labels=['Wheel','Cameras','SDI','ATEM','Ultimatte','Encoders','Network','Router','Fiber','Gateways','Media VPC','Origin','CDN','Player'];
   shots.forEach((o,i)=>button(44+342*(i%4),223+106*Math.floor(i/4),325,91,num(i+1)+'   '+(labels[i]||o.short),()=>{
     page='main';if(s.overview)toggleRoute();jump(i)
   },s.index===i,32));
   button(728,541,667,91,'View the delivery wall',()=>{page='main';jump(8);if(!state().overview)toggleRoute()});
  }else{
   draw(ch.title,44,160,47,'#fff','left',1350);
   pen.font='30px Manrope, Arial';
   let words=(s.offline?'Encoder A is offline. Encoder B continues sending its own stream.':ch.plain).split(' '),lines=[],row='';
   for(let w of words){let line=row?row+' '+w:w;if(row&&pen.measureText(line).width>1334){lines.push(row);row=w}else row=line}
   lines.push(row);
   lines.slice(0,3).forEach((l,i)=>text(pen,l,46,222+38*i,30,'#c4d4e4','left','Manrope, Arial','normal',1347));
   const primary=(i,label,act,on=false)=>button(44+i*274,328,256,104,label,act,on,35);
   const turn=d=>jump((s.index+d+shots.length)%shots.length);
   primary(0,'Previous',()=>turn(-1));primary(1,s.auto?'Pause':'Play tour',play,true);
   primary(2,'Next',()=>turn(1));primary(3,'Replay',()=>jump(s.index));primary(4,'Scenes',()=>switchPage('scenes'));
   const secondary=(i,label,act,on=false)=>button(44+i*342,447,325,87,label,act,on,31);
   secondary(0,s.trace?'Paths on':'Signal paths',toggleTrace,s.trace);
   if([1,3,4,5].includes(s.index))secondary(1,s.index===4?(s.rawCompare?'Compare':'Raw only'):s.index===5?(s.offline?'Restore A':'Stop A'):'Switch shot',cut);
   else if((s.index===7||s.index===8)&&!s.overview)secondary(1,s.fiberPath?(s.index===7?'Rack view':'Port view'):'Fiber path',toggleFiber,s.fiberPath);
   else if(s.index===13&&!s.overview)secondary(1,s.screenView?'Player view':'Screen view',toggleScreen,s.screenView);
   else secondary(1,'Recenter',()=>go(s.index));
   if(s.index>=7)secondary(2,s.overview?'Close-up':'Full route',toggleRoute,s.overview);
   else secondary(2,pinned?'Release pin':'Pin here',togglePin,pinned);
   secondary(3,'Hide menu',()=>show(false));
   const tool=(i,label,act,on=false)=>button(44+i*342,549,325,82,label,act,on,29);
   tool(0,s.narration?'Mute voice':'Narrate',sound,s.narration);
   tool(1,'Voice · '+(s.voice||'Default').slice(0,15),changeVoice);
   if(s.index>=7)tool(2,pinned?'Release pin':'Pin here',togglePin,pinned);
   else tool(2,'Full route',()=>{jump(8);if(!state().overview)toggleRoute()});
   tool(3,'Exit VR',()=>session?.end())
  }
  draw(drag?'Aim to position   ·   Stick up / down adjusts distance':'Grip   Show / hide     ·     Trigger   Select     ·     Hold A or X to place',720,680,28,'#b2cadb','center',1332);
  controls.needsUpdate=true
 }
 function updatePose(){
  const c=xr.getCamera();
  head.setFromMatrixPosition(c.matrixWorld);fwd.set(0,0,-1).applyQuaternion(quat.setFromRotationMatrix(c.matrixWorld));fwd.y=0;
  if(fwd.lengthSq()<.01)fwd.set(0,0,-1);fwd.normalize();right.copy(fwd).cross(up)
 }
 function faceHead(){
  panel.lookAt(head);panel.updateMatrixWorld(true)
 }
 function anchor(){
  if(pinned||drag)return;
  panel.position.copy(head).addScaledVector(fwd,1.22).addScaledVector(right,-.18);
  panel.position.y=Math.max(.415,head.y-.63);faceHead()
 }
 function show(value){
  shown=value;panel.visible=value;hover=-1;owner=null;
  for(const hand of hands){hand.line.visible=false;hand.cursor.visible=false}
  if(value){anchor();refresh()}
 }
 function recall(){pinned=false;drag=null;page='main';show(true)}
 function togglePin(){pinned=!pinned;if(!pinned)anchor();refresh()}
 function go(i){if(session)needsPlacement=i}
 function place(i){
  updatePose();localHead.copy(head);rig.worldToLocal(localHead);
  let [x,z]=stations[i],a=shots[i].target;
  if(state().overview){x=0;z=1.63;a=routeView.target}
  else if(state().fiberPath){x=-7.84;z=5.21;a=fiberView.target}
  else if(i===13&&state().screenView){x=-6.277;z=7.135;a=[-6.484,1.34,8.525]}
  const turn=Math.atan2(-(a[0]-x),-(a[2]-z))-Math.atan2(-fwd.x,-fwd.z);
  rig.rotation.y+=turn;localHead.applyQuaternion(rig.quaternion);
  rig.position.set(x-localHead.x,0,z-localHead.z);
  rig.updateMatrixWorld(true);xr.updateCamera(camera);
  updatePose();anchor();needsPlacement=-1;hover=-1;owner=null;refresh()
 }
 function resolve(hand){
  const {ctrl,line,cursor}=hand;
  line.visible=cursor.visible=false;
  if(!shown||!ctrl.visible||drag)return -1;
  ctrl.updateWorldMatrix(true,false);ray.setFromXRController(ctrl);
  const hit=ray.intersectObject(panel,false)[0];
  if(!hit)return -1;
  line.visible=cursor.visible=true;line.scale.z=hit.distance;cursor.position.z=-hit.distance+.002;
  cursor.scale.setScalar(clamp(hit.distance*.0047,.005,.022));
  let x=hit.uv.x*W,y=(1-hit.uv.y)*H;
  if(!hitAreas.length)return -1;
  return hitAreas.findIndex(k=>x>=k.x&&x<=k.x+k.w&&y>=k.y&&y<=k.y+k.h)
 }
 for(let n=0;n<2;n++){
  const ctrl=xr.getController(n);rig.add(ctrl);
  const line=new T.Line(new T.BufferGeometry().setFromPoints([V(0,0,-.025),V(0,0,-1)]),new T.LineBasicMaterial({color:0x82ffe3,transparent:true,opacity:.7,depthTest:false,depthWrite:false}));
  const cursor=new T.Mesh(new T.SphereGeometry(1,10,6),new T.MeshBasicMaterial({color:0x53d9c5,transparent:true,depthTest:false,depthWrite:false}));
  line.renderOrder=302;cursor.renderOrder=303;line.visible=cursor.visible=false;ctrl.add(line,cursor);
  const h={ctrl,line,cursor,source:null,down:false,home:false,usedStick:false};
  hands.push(h);
  ctrl.addEventListener('connected',e=>{h.source=e.data;h.down=h.home=h.usedStick=false});
  ctrl.addEventListener('disconnected',()=>{if(drag===h){drag=null;pinned=true;refresh()}h.source=null;h.down=h.home=h.usedStick=false});
  ctrl.addEventListener('selectstart',()=>{
    if(!session||drag)return;
    if(!shown){show(true);return}
    const k=resolve(h);if(k<0)return;
    hover=-1;owner=null;hitAreas[k].act();refresh()
  });
  ctrl.addEventListener('squeezestart',()=>{if(session&&!drag)show(!shown)})
 }
 function placeByHand(h,dt,stick){
  h.ctrl.updateWorldMatrix(true,false);ray.setFromXRController(h.ctrl);
  if(Math.abs(stick)>.22)reach=clamp(reach-stick*dt*1.95,.67,4.9);
  ray.ray.at(reach,goal);goal.clamp(V(-8.15,.39,-4.56),V(8.15,4.81,9.25));
  if(goal.distanceTo(head)<.64)goal.copy(head).addScaledVector(fwd,.84);
  panel.position.lerp(goal,elapsed===dragAt?1:1-Math.exp(-dt*23));
  faceHead()
 }
 function frame(dt){
  if(!session||!xr.isPresenting)return;
  elapsed+=dt;rig.updateMatrixWorld(true);xr.updateCamera(camera);
  if(needsPlacement!==-1)place(needsPlacement);
  updatePose();
  const inputs=Array.from(session.inputSources);
  let x=0,y=0,turn=0,home=false,stepStick=0;
  for(const [n,h] of hands.entries()){
   const src=h.source||(inputs[n]&&!hands.some(d=>d.source===inputs[n])?inputs[n]:null);
   const pad=src?.gamepad,axes=pad?.axes||[],offset=axes.length>=4?2:0;
   const down=!!pad?.buttons?.[4]?.pressed,recallDown=!!pad?.buttons?.[5]?.pressed;
   if(recallDown&&!h.home)home=true;
   if(down&&!h.down&&!drag&&h.ctrl.visible){
    drag=h;dragAt=elapsed;pinned=false;show(true)
   }
   if(drag===h){
    stepStick=axes[offset+1]||0;
    h.usedStick=true;
    if(!down||!h.ctrl.visible){pinned=true;drag=null;refresh()}
   }
   h.down=down;h.home=recallDown;
   // A stick used for depth must return to neutral before it moves the person.
   if(h.usedStick){
    if(Math.hypot(axes[offset]||0,axes[offset+1]||0)>.17)continue;
    h.usedStick=false
   }
   if(src?.handedness==='right')turn=axes[offset]||0;
   if(src?.handedness==='left'){x=axes[offset]||0;y=axes[offset+1]||0}
  }
  if(home){recall();return}
  if(drag){placeByHand(drag,Math.min(dt,.06),stepStick);return}
  if(Math.hypot(x,y)>.17){
   const step=1.62*Math.min(dt,.055);
   rig.position.addScaledVector(fwd,-y*step).addScaledVector(right,x*step);
   rig.position.x=clamp(rig.position.x,-8.3,8.3);rig.position.z=clamp(rig.position.z,-4.47,9.4);
   rig.updateMatrixWorld(true);xr.updateCamera(camera);updatePose()
  }
  if(Math.abs(turn)>.68&&!turnLatch){
   const angle=-Math.sign(turn)*PI/6;turnLatch=true;
   rig.position.sub(head).applyAxisAngle(up,angle).add(head);rig.rotation.y+=angle;rig.updateMatrixWorld(true);xr.updateCamera(camera);updatePose();anchor()
  }else if(Math.abs(turn)<.31)turnLatch=false;
  if(!shown)return;
  // Keep one owner until they leave a button. Suppress edge chatter without delaying trigger hits.
  const h0=resolve(hands[0]),h1=resolve(hands[1]);
  const preferred=owner===hands[1]&&h1>=0||h0<0?1:0;
  const hit=preferred?h1:h0;
  if(hit>=0){owner=hands[preferred];focusTime=elapsed}
  if(hit!==hover&&(hit>=0||elapsed-focusTime>.085)){hover=hit;refresh()}
 }
 function finish(){
  session=null;show(false);drag=null;pinned=false;turnLatch=false;page='main';needsPlacement=-1;painted='';
  for(const h of hands){h.source=null;h.down=h.home=h.usedStick=false}
  queueMicrotask(()=>change(false))
 }
 async function enter(){
  if(!navigator.xr||session||entering)return false;
  entering=true;
  try{
   const active=await navigator.xr.requestSession('immersive-vr',{requiredFeatures:['local-floor'],optionalFeatures:['bounded-floor']});
   session=active;change(true);rig.rotation.set(0,0,0);camera.position.set(0,0,0);camera.rotation.set(0,0,0);
   active.addEventListener('end',finish,{once:true});
   await xr.setSession(active);if(session!==active)return false;
   shown=panel.visible=true;go(state().index);return true
  }catch(e){console.warn('Immersive session did not start.',e);if(session){try{await session.end()}catch{}if(session)finish()}return false}
  finally{entering=false}
 }
 return {enter,frame,refresh,go};
}
