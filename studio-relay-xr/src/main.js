import * as T from 'three';
import {V,PI,clamp,ease,group,lights,aqua,red,metal,light,card,texture,bar,box} from './build.js';
import {shots,starts,duration,icon} from './tour.js';
import {studio,presenter,wheelAngle} from './stage.js';
import {effects,cameras,control,racks,cloud} from './gear.js';
import {software} from './cpu.js';
import {installVR} from './vr.js';
const $=id=>document.getElementById(id),canvas=$('world'),seek=$('seek'),track=$('track'),dialog=$('dialog');
for(let el of document.querySelectorAll('[data-icon]'))el.innerHTML=icon(el.dataset.icon);
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let gpu,sw,host,immersive=false,xr=null;
let index=0,t=0,auto=false,free=false,solo=false,trace=false,manualCam=-1,rawCompare=false,offline=false,dirty=true;
let master=0,spin=0,prevMs=0,refresh=-2,lastDraw=-1,low=false,first=true;
let yaw=0,pitch=0,zoom=1,panX=0,panY=0,freePos=V(),down=null,joy=[0,0],keys=new Set(),transition=null,updateTimer;
const scene=new T.Scene(),rig=group(scene),camera=new T.PerspectiveCamera(34,1,.027,60);rig.add(camera);camera.rotation.order='YXZ';
scene.background=new T.Color('#090e14');
let world,fx,cams,cuts,leds,targets=[],mat=[],raw,pgm,inputs,deskGroup;
const screen=(w,h)=>{
 let dst,m;
 if(gpu){dst=new T.WebGLRenderTarget(w,h,{depthBuffer:true,colorSpace:T.SRGBColorSpace});m=new T.MeshBasicMaterial({map:dst.texture})}
 else {dst=document.createElement('canvas');dst.width=w;dst.height=h;m=new T.MeshBasicMaterial({map:new T.CanvasTexture(dst)});m.map.colorSpace=T.SRGBColorSpace}
 targets.push(dst);mat.push(m);
 return m
};
function notify(msg,ms=2700){clearTimeout(updateTimer);$('toast').hidden=!msg;$('toast').textContent=msg;updateTimer=setTimeout(()=>$('toast').hidden=true,ms)}
function errorMessage(e){
 console.error(e);$('loading').hidden=false;$('loading').innerHTML='<p>Studio setup was interrupted. '+String(e?.message||'Please reload the page.').replace(/[<>]/g,'')+'</p><button class="primary">Reload studio</button>';$('loading').querySelector('button').onclick=()=>location.reload()
}

const pad=n=>String(n).padStart(2,'0');
let narration=false,voiceId='',voices=[],speed=1,spoken='';
const speech=window.speechSynthesis;
function voiceList(){voices=(speech?.getVoices()||[]).filter(v=>/^en([-_]|$)/i.test(v.lang))}
voiceList();speech?.addEventListener?.('voiceschanged',voiceList);
function stopSpeaking(){speech?.cancel();spoken=''}
function speak(){
 stopSpeaking();
 if(!narration||!speech)return;
 let line=shots[index].plain.replace('ATEM','A tem').replace('SDI','S D I').replace('VPC','V P C').replace('BGP','B G P').replace('CDN','C D N').replace('AWS','A W S').replace('IP ','I P ');
 const u=new SpeechSynthesisUtterance(line);u.lang='en-US';u.rate=speed;u.voice=voices.find(v=>v.voiceURI===voiceId)||null;spoken=line;
 u.onerror=e=>{if(e.error!=='interrupted'&&e.error!=='canceled')notify('This voice is unavailable. Choose another voice in settings.')};speech.speak(u)
}
function sound(){
 if(!speech){notify('Voice playback is unavailable in this browser. Captions remain on.');return}
 narration=!narration;$('sound').innerHTML=icon(narration?'sound':'mute');$('sound').setAttribute('aria-pressed',narration);
 $('sound').title=narration?'Mute narration':'Turn on narration';$('sound').setAttribute('aria-label',$('sound').title);
 if(narration)speak();else stopSpeaking();xr?.refresh()
}
function setChoice(){
 let c=$('choices');c.replaceChildren();c.hidden=free||![1,3,4,5].includes(index);
 if(c.hidden)return;
 if(index===5){
  let b=document.createElement('button');b.textContent=offline?'Restore A':'Take A offline';b.setAttribute('aria-pressed',offline);b.onclick=failA;c.append(b);return
 }
 let opts=index===4?['Compare','Raw only']:['Cam 01','Cam 02','High'];
 opts.forEach((s,i)=>{
  let b=document.createElement('button');b.textContent=s;b.setAttribute('aria-pressed',index===4?i===Number(rawCompare):i===chosen());
  b.onclick=()=>{if(index===4)rawCompare=!!i;else manualCam=i;setChoice();refresh=-1;dirty=true;xr?.refresh()};c.append(b)
 })
}
function failA(){
 offline=!offline;refreshUI();
 if(offline)notify('Encoder A offline · B is still sending video',3300);
 else notify('Both encoder outputs are active')
}
function chosen(){return manualCam>=0?manualCam:(index===3?Math.floor((t-starts[index])/3.9)%3:index===1?Math.floor((t-starts[1])/3.7)%3:0)}
function refreshUI(){
 let s=shots[index];$('title').textContent=s.title;$('counter').textContent=pad(index+1)+' / '+shots.length;
 $('location').textContent=s.location;
 $('body').innerHTML=(index===5&&offline?'Encoder A has stopped sending packets. **Encoder B** still receives the same program and keeps its IP stream active.':s.body).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>');
 $('tour').setAttribute('aria-pressed',!free);$('roam').setAttribute('aria-pressed',free);$('trace').setAttribute('aria-pressed',trace);
 $('joy').hidden=!(free&&matchMedia('(pointer:coarse)').matches);$('reset').hidden=!(free||Math.abs(panX)+Math.abs(panY)>.001||zoom!==1);
 $('prev').disabled=index===0;$('next').disabled=index===shots.length-1;
 $('play').innerHTML=icon(auto||solo?'pause':t>=duration?'loop':'play',19)+(auto||solo?'Pause':t>=duration?'Replay tour':t===0?'Start tour':free?'Resume tour':'Play tour');
 [...track.children].forEach((b,i)=>{if(i===index)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')});
 setChoice();seekUI();xr?.refresh();dirty=true;
}
function seekUI(){
 seek.value=t;seek.setAttribute('aria-valuetext',shots[index].title+' · '+Math.floor(t)+' seconds');
 [...track.children].forEach((b,i)=>b.style.setProperty('--progress',100*clamp((t-starts[i])/shots[i].seconds)+'%'))
}
function poseShot(i,time=t){
 const s=shots[i],u=clamp((time-starts[i])/s.seconds);
 let eye=V(...s.eye),look=V(...s.target),fov=s.fov;
 if(!reduced){
  let l=ease(u);
  if(i===0){eye.x+=.46*l;eye.z-=1.96*l;eye.y-=.21*l;look.y+=.025*l;fov+=3*l}
  else if(i===1){
   if(chosen()===2){eye.set(-2.17,3.127,.26);look.set(-.88,3.763,-.066);fov=49}
   else if(chosen()===1){eye.set(2.415,2.04,3.795);look.set(1.53,1.786,2.32);fov=44}
   else{eye.x+=.22*l;eye.z-=.1*l}
  }
  else if(i===2){eye.lerp(V(-4.36,1.62,2.45),l);look.lerp(V(-5.75,.94,.1),l)}
  else if(i===3){eye.z-=.145*l;look.y+=.061*l}
  else if(i===4){eye.x+=.1*l;look.x+=.05*l;eye.z-=.074*l}
  else if(i===5){eye.x+=.33*l;eye.y-=.17*l}
  else if(i===6||i===7){eye.x+=.17*l;eye.y-=.138*l;look.y-=.071*l}
  else if(i===8){eye.x+=.22*l;eye.z-=.15*l}
  else if(i===9){eye.x-=.125*l;eye.z-=.087*l;look.y+=.033*l}
 }
 let fit=[1.08,1.26,1.65,1.78,2.75,1.2,1.18,1.36,1.66,1.3][i];
 if(camera.aspect<fit)fov=2*Math.atan(Math.tan(fov*PI/360)*fit/camera.aspect)*180/PI;
 return {eye,look,fov:Math.min(96,fov)}
}
function cameraUpdate(){
 if(immersive)return;
 if(free){camera.position.copy(freePos);camera.rotation.set(pitch,yaw,0,'YXZ');camera.fov=66/zoom}
 else{
  let {eye,look,fov}=poseShot(index);
  if(transition){
   let a=clamp((master-transition.at)/transition.length);
   if(transition.fade){
    if(a<.5){eye.copy(transition.eye);look.copy(transition.look);fov=transition.fov}
    $('curtain').style.opacity=String(Math.sin(a*PI)**2)
   }else{
    let k=1-ease(a);eye.lerp(transition.eye,k);look.lerp(transition.look,k);fov+=(transition.fov-fov)*k;
   }
   if(a===1){transition=null;$('curtain').style.opacity=0}
  }
  camera.position.copy(eye);camera.lookAt(look);camera.rotateY(panX);camera.rotateX(panY);camera.fov=fov/zoom;
 }
 camera.updateProjectionMatrix();camera.updateWorldMatrix(true,false)
}
function onChange(old,withMotion){
 $('curtain').style.opacity=0;
 if(!immersive&&!reduced&&withMotion&&old>=0){
  transition={eye:camera.position.clone(),look:camera.position.clone().addScaledVector(camera.getWorldDirection(V()),camera.position.distanceTo(V(...shots[old].target))),fov:camera.fov,at:master,length:1.17,fade:false};
  if(Math.abs(old-index)>1||[1,2,5,8,9].includes(Math.max(old,index))){transition.length=.62;transition.fade=true}
 }else{transition=null;$('curtain').style.opacity=0}
 panX=panY=0;zoom=1;manualCam=-1;rawCompare=false;offline=false;refresh=-1;free=false;
 if(!immersive)cameraUpdate();else xr?.go(index);
 refreshUI();if(withMotion)speak();
}
function jump(i,play=false){
 i=clamp(i,0,shots.length-1);let old=index;index=i;t=starts[i];auto=play;solo=!play;
 onChange(old,i!==old||free);if(i===old&&narration)speak()
}
function play(){
 if(auto||solo){auto=solo=false;stopSpeaking();$('curtain').style.opacity=0}
 else{if(free)mode(false);if(t>=duration){jump(0,true);return}auto=true;solo=false;speak()}
 refreshUI()
}
function mode(toFree){
 if(toFree===free)return;
 if(toFree){
  transition=null;$('curtain').style.opacity=0;freePos.copy(camera.position);let r=new T.Euler().setFromQuaternion(camera.quaternion,'YXZ');yaw=r.y;pitch=r.x;auto=false;solo=false;free=true;zoom=1;stopSpeaking();
  if(!immersive)notify(matchMedia('(pointer:coarse)').matches?'Drag to look around. Use the thumbstick to walk.':'Drag to look around. Use W A S D to walk and Q / E to change height.',3600)
 }else{free=false;panX=panY=0;zoom=1;cameraUpdate();if(immersive)xr?.go(index);notify('')}
 refreshUI()
}
function toggleTrace(){trace=!trace;refreshUI();notify(trace?'Amber · SDI and fiber     Teal · LAN     Blue · routed IP':'Only the current signal is highlighted')}
function configure(){
 seek.max=duration;
 for(let s of shots){let b=document.createElement('button');b.textContent=s.short;b.title=s.title;b.style.flexGrow=s.seconds;b.onclick=()=>jump(s.i);track.append(b)}
 seek.oninput=()=>{
  let old=index;t=+seek.value;index=Math.min(shots.length-1,starts.findLastIndex(n=>n<=t));auto=solo=false;stopSpeaking();
  onChange(old,false)
 };
 seek.onchange=()=>{if(narration)speak()};
 $('play').onclick=play;$('next').onclick=()=>jump(index+1);$('prev').onclick=()=>jump(index-1);
 $('replay').onclick=()=>jump(index,auto);$('reset').onclick=()=>{if(free){mode(false);mode(true)}else{panX=panY=0;zoom=1;refreshUI()}};
 $('tour').onclick=()=>mode(false);$('roam').onclick=()=>mode(true);$('sound').onclick=sound;$('trace').onclick=toggleTrace;
 $('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{notify('Full screen is unavailable in this browser.')}};
 document.onfullscreenchange=()=>{$('full').innerHTML=icon(document.fullscreenElement?'crop':'fit');$('full').title=document.fullscreenElement?'Exit full screen':'Full screen'};
 $('vr').onclick=async()=>{if(!xr||!await xr.enter())panel('vr')};$('close').onclick=()=>dialog.close();
 $('help').onclick=()=>panel('help');$('chapters').onclick=()=>panel('chapters');
 dialog.addEventListener('click',e=>{if(e.target===dialog){let r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);down=[e.clientX,e.clientY,e.clientX,e.clientY]};
 canvas.onpointermove=e=>{
  if(!down)return;let dx=(e.clientX-down[0])*.004,dy=(e.clientY-down[1])*.004;down[0]=e.clientX;down[1]=e.clientY;
  if(free){yaw-=dx;pitch=clamp(pitch-dy,-1.43,1.43)}
  else{panX=clamp(panX-dx,-1.55,1.55);panY=clamp(panY-dy,-1.23,1.23);$('reset').hidden=false}dirty=true
 };
 canvas.onpointerup=e=>{
  if(down&&Math.hypot(e.clientX-down[2],e.clientY-down[3])<5&&index===0&&!free){
   const r=canvas.getBoundingClientRect(),ray=new T.Raycaster();
   ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),camera);
   if(ray.intersectObject(world.fixture,true).length)jump(0,true)
  }down=null
 };
 canvas.onpointercancel=()=>down=null;
 canvas.onwheel=e=>{zoom=clamp(zoom*Math.exp(-e.deltaY*.001),.78,2.65);$('reset').hidden=false;dirty=true;e.preventDefault()};
 const joypad=$('joy');joypad.onpointerdown=e=>{joypad.setPointerCapture(e.pointerId);stick(e)};joypad.onpointermove=e=>{if(joypad.hasPointerCapture(e.pointerId))stick(e)};
 function stick(e){const r=joypad.getBoundingClientRect();joy=[clamp((e.clientX-r.left-46)/33,-1,1),clamp((e.clientY-r.top-46)/33,-1,1)];joypad.firstChild.style.transform='translate('+joy[0]*25+'px,'+joy[1]*25+'px)'}
 joypad.onpointerup=joypad.onpointercancel=()=>{joy=[0,0];joypad.firstChild.style.transform='none'};
 window.onkeydown=e=>{
  if(dialog.open||e.metaKey||e.ctrlKey||e.altKey)return;let k=e.key.toLowerCase();
  if(k===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();if(!e.repeat)play()}
  if(k==='arrowright'&&e.target!==seek)jump(index+1);
  if(k==='arrowleft'&&e.target!==seek)jump(index-1);
  if(k==='escape'&&free)mode(false);if(k==='r'&&!e.repeat)jump(index);
  if(k==='m'&&!e.repeat)sound();if(k==='f'&&!e.repeat)mode(!free);
  if(k==='?'&&!e.repeat)panel('help');
  if('wasdqe'.includes(k)&&k.length===1&&!free)mode(true);keys.add(k)
 };
 window.onkeyup=e=>keys.delete(e.key.toLowerCase());window.onblur=()=>keys.clear();
 document.onvisibilitychange=()=>{prevMs=0;if(document.hidden&&!immersive){auto=solo=false;stopSpeaking();refreshUI()}};
 window.addEventListener('resize',resize)
}

function panel(kind){
 if(auto||solo){auto=solo=false;stopSpeaking();refreshUI()}
 const content=$('inside');dialog.querySelector('h2').textContent=kind==='help'?'Studio controls':kind==='vr'?'Viewing in VR':'Tour scenes';
 content.replaceChildren();
 if(kind==='chapters')for(let s of shots){
  const btn=document.createElement('button');btn.className='chapter'+(s.i===index?' active':'');btn.innerHTML='<span>'+pad(s.i+1)+'</span>'+s.title;btn.onclick=()=>{dialog.close();jump(s.i)};content.append(btn)
 }else{
  const guide='<p>Open this page in a WebXR headset browser, such as the Meta Quest browser, and select <strong>Enter VR</strong>. Allow immersive mode when prompted.</p><p>Use the left stick to walk, the right stick to turn, and either trigger to select. Squeeze the grip to show or hide the control panel.</p>';
  if(kind==='vr')content.innerHTML='<p>This browser did not start an immersive VR session. You can still take the tour or explore in 3D.</p>'+guide;
  else{
   content.innerHTML='<p>Choose a scene to see it once, or select <strong>Start tour</strong> to play all ten scenes. Drag the timeline to review a handoff.</p><h3>Explore</h3><p>Drag to look around. Scroll to zoom. Use <strong>W A S D</strong> to move and <strong>Q / E</strong> to change height. On a touch screen, use the thumbstick.</p><p><strong>Space</strong> plays or pauses. Left and right skip scenes. Press <strong>R</strong> to replay, <strong>F</strong> to change modes and <strong>M</strong> for narration.</p><h3>Narration</h3><label>English voice<select id="voices"></select></label><button id="testVoice" class="primary">Hear this scene</button><h3>Headset</h3>'+guide+'<h3>About this simulation</h3><p>This fictional studio uses a sample ATEM-first signal path. The playback speed, signal pulses, camera cuts and screen data are illustrative. The green backing is shown in the production views. The tour replays the spin so each device can be inspected.</p><p><a target="_blank" rel="noopener" href="https://docs.aws.amazon.com/directconnect/latest/UserGuide/direct-connect-transit-gateways.html">AWS routing reference</a> · <a target="_blank" rel="noopener" href="./credits.txt">Credits</a></p>';
   let v=$('voices');v.add(new Option('Browser default',''));voiceList();for(let q of voices)v.add(new Option(q.name+' · '+q.lang,q.voiceURI));v.value=voiceId;
   v.onchange=()=>voiceId=v.value;$('testVoice').onclick=()=>{if(!narration)sound();else speak()}
  }
 }
 dialog.showModal();dialog.scrollTop=0
}
function resize(){
 if(immersive)return;
 const w=canvas.clientWidth,h=canvas.clientHeight;
 if(!w||!h)return;
 camera.aspect=w/h;camera.updateProjectionMatrix();
 if(gpu){gpu.setPixelRatio(Math.min(devicePixelRatio,1.6));gpu.setSize(w,h,false)}
 else{const ratio=Math.min(devicePixelRatio,low?.87:1.5,(low?1070:1780)/w,(low?720:1120)/h);canvas.width=w*ratio|0;canvas.height=h*ratio|0}
 dirty=true
}
function move(dt){
 let f=Number(keys.has('w'))-Number(keys.has('s'))-joy[1],r=Number(keys.has('d'))-Number(keys.has('a'))+joy[0],u=Number(keys.has('e'))-Number(keys.has('q'));
 if(!f&&!r&&!u)return;
 let d=dt*(keys.has('shift')?3.5:1.76);freePos.x+=d*(r*Math.cos(yaw)-f*Math.sin(yaw));freePos.z-=d*(f*Math.cos(yaw)+r*Math.sin(yaw));freePos.y+=u*d;
 freePos.clamp(V(-8.49,.41,-4.65),V(8.49,4.38,9.35));dirty=true
}
let feedCursor=0;
function updateFeeds(){
 const active=chosen(),need=free||immersive||index===3||index===4;
 let all=need||refresh<0?[0,1,2,3]:index===0||index===1?[0,1]:index===9?[3]:[0,3];
 if(immersive){feedCursor=(feedCursor+1)%4;all=[feedCursor]}
 let showKey=[3,4].includes(index),orig=world.backing.material;
 world.backing.scale.set(18,8.7,1);
 const previousTarget=gpu?.getRenderTarget();
 if(gpu)gpu.xr.enabled=false;
 for(let n of all){
  const eye=cams[n===3?active:n].feedCamera;
  world.backing.material=showKey&&n!==3?world.key:world.art;
  if(gpu){gpu.setRenderTarget(targets[n]);gpu.render(world.stage,eye)}
  else{sw.render(world.stage,eye,targets[n]);mat[n].map.needsUpdate=true}
 }
 world.backing.material=orig;world.backing.scale.set(9.2,5,1);
 if(gpu){gpu.setRenderTarget(previousTarget);gpu.xr.enabled=true}
 raw.map=mat[active].map;pgm.map=rawCompare?raw.map:mat[3].map
}
let lastCut=-1,pausedAt=0;
function frame(ms){
 const dt=prevMs?Math.min(.38,Math.max(0,(ms-prevMs)*.001)):0;prevMs=ms;master+=dt;
 if(!immersive&&document.hidden)return;
 const last=index;
 if((auto||solo)&&!dialog.open){
  t+=dt;
  if(t>=starts[index+1]){
   if(auto&&index<shots.length-1){index++;onChange(last,true)}
   else {auto=solo=false;t=index===shots.length-1?duration:starts[index+1]-.001;refreshUI()}
  }
  seekUI();dirty=true
 }
 if(free&&!immersive)move(dt);if(immersive)xr.frame(dt);
 let moving=auto||solo||transition||keys.size>0||down||joy[0]||joy[1];
 if(!gpu){
  if(moving)pausedAt=master;
  if(!low&&moving||low&&!moving&&master-pausedAt>.24){low=!low;resize()}
 }
 if(!immersive&&!dirty&&!transition&&master-lastDraw<(reduced?100:trace?.07:index===0?.5:.11))return;
 dirty=false;lastDraw=master;
 const cut=chosen();
 if(cut!==lastCut){setChoice();lastCut=cut;refresh=-1;xr?.refresh()}
 if(!immersive&&index===1&&!reduced&&!transition&&!free){
  const x=t-starts[index];
  const dist=Math.min(Math.abs(x-3.7),Math.abs(x-7.4));
  $('curtain').style.opacity=String((auto||solo)&&manualCam<0?ease(1-dist/.22):0)
 }
 cameraUpdate();
 spin=t%16.8;
 if(index===9)spin=t-starts[index];
 if(index===0)spin=t;
 if(index===1)spin=t;
 if(index===3||index===4)spin=1.2+(t-starts[index])*.93;
 world.rotor.rotation.z=wheelAngle(spin);
 world.pointer.rotation.z=-.18*Math.sin(world.rotor.rotation.z*24)*clamp((14.95-spin)*2);
 host(reduced?t:master,spin);sw?.newFrame();
 fx.tick(master,index,trace,offline);leds.offline(offline);
 for(let k=0;k<3;k++){cuts.indicators[k].material=k===cut?red:aqua;cuts[k].material=k===cut?red:metal('#bcc9d3',.15);cams[k].tally.material=k===cut?red:metal('#491921');cams[k].lamp.visible=k===cut}
 for(let j=0;j<leds.length;j++)leds[j].material=Math.sin(master*13+j*27)>.32?light('#285149'):aqua;
 if(refresh<0||master-refresh>(gpu?(immersive?.031:.074):.235)&&([0,1,3,4,9].includes(index)||free||immersive)){updateFeeds();refresh=master}
 if(gpu)gpu.render(scene,camera);else sw.render(scene,camera);
 if(first){first=false;$('loading').hidden=true}
}
async function start(){
 let context=canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});
 if(context){gpu=new T.WebGLRenderer({canvas,context,antialias:true});gpu.xr.enabled=true;gpu.xr.setReferenceSpaceType('local-floor')}
 else sw=await software(canvas);
 resize();
 world=studio(scene);lights(world.stage);
 // The studio subset is also rendered as a separate source for the production monitors.
 const load=presenter(world.stage);
 inputs=[screen(384,216),screen(384,216),screen(384,216)];screen(gpu?768:480,gpu?432:270);
 raw=new T.MeshBasicMaterial({map:inputs[0].map});pgm=new T.MeshBasicMaterial({map:mat[3].map});
 fx=effects(scene);cams=cameras(scene,inputs,fx);deskGroup=group(scene);cuts=control(deskGroup,inputs,raw,pgm,fx);leds=racks(scene,fx);cloud(scene,fx,pgm);
 host=await load;configure();refreshUI();resize();
 const state=()=>({index,auto:auto||solo,narration,trace,free,offline,voice:voices.find(q=>q.voiceURI===voiceId)?.name||'Default',cut:chosen()});
 if(gpu)xr=installVR({T,scene,rig,camera,gpu,shots,state,play,jump,sound,mode,toggleTrace,
  changeVoice:()=>{voiceList();voiceId=voices[(voices.findIndex(q=>q.voiceURI===voiceId)+1)%Math.max(1,voices.length)]?.voiceURI||'';if(narration)speak();else sound()},
  cut:()=>{if(index===5){failA();return}if(index===4)rawCompare=!rawCompare;else manualCam=(chosen()+1)%3;setChoice();refresh=-1},
  change:flag=>{immersive=flag;transition=null;auto=solo=false;free=false;stopSpeaking();if(!flag){rig.position.set(0,0,0);rig.rotation.set(0,0,0);resize();cameraUpdate()}refreshUI()}
 });
 frame(performance.now());
 if(gpu)gpu.setAnimationLoop(frame);else {const tick=time=>{try{frame(time);requestAnimationFrame(tick)}catch(e){errorMessage(e)}};requestAnimationFrame(tick)}
}
start().catch(errorMessage);

