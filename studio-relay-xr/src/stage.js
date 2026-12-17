import * as T from "three";
import {PI,TAU,V,clamp,ease,group,mesh,metal,light,texture,picture,label,box,card,cyl,disc,ring,ball,bar,cable,black,rubber,body,steel,chrome,gold,brass,glass,white,warm,aqua,red,blue,amber,pink,gradient,glow,shadow,batch,text,roundRect,circle,seed} from './build.js';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js';
const digits=[7,2,4,1,3,2,8,4,7,1,2,3,8,2,1,4,7,2,8,3,1,2,4,3];
const segs=digits.length, step=TAU/segs;
// The numbered wedges run clockwise. The pointer is at twelve o'clock.
export function wheelResult(){return digits[(Math.round(wheelAngle(15)/step)%segs+segs)%segs]}
function face(c,w,h){
 const colors=[['#004844','#01c3a4'],['#192264','#4668d5'],['#810f39','#fb4c6b'],['#104877','#21aeda'],['#752f0b','#ffb738'],['#491482','#ac67ef']];
 const idx=[4,0,1,2,3,0,5,1,4,2,0,3,5,0,2,1,4,0,5,3,2,0,1,3];
 c.translate(w/2,h/2);c.scale(w/2048,h/2048);c.fillStyle='#141416';c.fillRect(-1024,-1024,2048,2048);
 for(let i=0;i<segs;i++){
  let [d,l]=colors[idx[i]];c.save();c.rotate(step*i);
  c.beginPath();c.moveTo(0,0);c.arc(0,0,1024,-PI/2-step*.5,-PI/2+step*.5);c.closePath();
  c.fillStyle=gradient(c,[0,0,190,0,0,1030],[l,d,[.72,l],d]);c.fill();
  c.strokeStyle='#451c11';c.lineWidth=20;c.stroke();
  c.strokeStyle='#f9d28a';c.lineWidth=11;c.stroke();
  c.strokeStyle='#fff5cb';c.lineWidth=3;c.stroke();
  c.beginPath();c.moveTo(-82,-916);c.lineTo(0,-942);c.lineTo(82,-916);c.lineTo(0,-900);c.closePath();c.fillStyle='#ffffef9c';c.fill();
  c.fillStyle='#ffffec33';c.beginPath();c.moveTo(0,-240);c.lineTo(-64,-623);c.lineTo(0,-580);c.lineTo(64,-623);c.fill();
  c.beginPath();c.moveTo(0,-398);c.lineTo(32,-550);c.lineTo(0,-530);c.lineTo(-32,-550);c.fillStyle='#fbd98f';c.fill();
  c.shadowBlur=11;c.shadowColor='#000c';c.shadowOffsetY=8;text(c,''+digits[i],0,-745,202,'#fff9e7','center','Arial','900',174);
  c.restore();
 }
 for(const radius of [960,974,990,1004]){c.beginPath();c.arc(0,0,radius,0,TAU);c.lineWidth=4;c.strokeStyle='#ffe8b4';c.stroke()}
}
function brand(c,w,h){
 c.translate(w/2,h/2);c.scale(w/512,h/512);
 circle(c,0,0,256,gradient(c,[-120,-200,132,228],['#285161','#041120','#0c2430']));
 for(let a=0;a<8;a++){
  c.save();c.rotate(a*TAU/8);c.beginPath();c.moveTo(0,-170);c.lineTo(49,-53);c.lineTo(0,-9);c.lineTo(-49,-53);c.closePath();
  c.fillStyle=gradient(c,[-42,0,42,0],['#c27729','#fff5b2','#dc883f']);c.fill();c.restore()
 }
 circle(c,0,0,39,'#fff4cc');circle(c,0,0,29,'#078c80');
}
function wheel(p){
 const fixture=group(p,0,1.79,-2.2),rotor=group(fixture),frame=group(fixture);
 const base=group(frame,0,-1.58,-.1);
 for(const sign of [-1,1]){
  bar(base,brass,[sign*.79,.04,.01],[sign*.14,1.6,-.16],.076,12);
  bar(base,gold,[sign*.79,.04,.09],[sign*.18,1.59,0],.023,12)
 }
 box(base,black,0,.06,0,1.95,.12,.63,.04);box(base,gold,0,.124,0,1.84,.023,.59,.01);
 box(base,body,0,.182,.015,1.68,.11,.45,.02);
 disc(frame,black,0,0,-.16,1.353,.172,120);ring(frame,gold,0,0,-.055,1.321,.051);
 ring(frame,brass,0,0,.004,1.265,.04);
 ring(frame,warm,0,0,-.012,1.342,.009);
 disc(rotor,brass,0,0,0,1.238,.142,128);
 mesh(rotor,new T.CircleGeometry(1.223,144),picture(2048,2048,face),0,0,.075);
 ring(rotor,gold,0,0,.078,1.206,.023);ring(rotor,warm,0,0,.08,1.17,.005);
 for(let i=0;i<segs;i++){
  let a=(i+.5)*step,x=Math.sin(a)*1.177,y=Math.cos(a)*1.177;
  disc(rotor,brass,x,y,.095,.033,.038,12);disc(rotor,chrome,x,y,.148,.018,.115,12);disc(rotor,gold,x,y,.212,.025,.019,12);
 }
 for(let i=0;i<72;i++){
  let a=TAU*i/72,x=Math.sin(a)*1.299,y=Math.cos(a)*1.299;
  disc(frame,brass,x,y,.005,.034,.072,10);
  ball(frame,white,x,y,.042,.023,8);
  glow(frame,x,y,.073,.18,'#ffb85a',.52);
 }
 for(let [r,z,m] of [[.327,.088,brass],[.312,.116,gold],[.29,.148,black],[.27,.17,gold]])disc(frame,m,0,0,z,r,.044,76);
 mesh(frame,new T.CircleGeometry(.254,72),picture(512,512,brand),0,0,.196);
 ring(frame,warm,0,0,.195,.257,.008,72);
 for(let i=0;i<24;i++)ball(frame,white,.299*Math.cos(i*step),.299*Math.sin(i*step),.143,.008,6);
 const pointer=group(fixture,0,1.378,.23);
 box(frame,brass,0,1.371,.02,.18,.153,.46,.035);
 cyl(pointer,gold,0,-.105,0,.095,.28,4,.003);
 cyl(pointer,red,0,-.104,.031,.063,.236,4,.003);
 disc(pointer,brass,0,0,.055,.084,.06);disc(pointer,warm,0,0,.096,.047,.031);
 batch(rotor);batch(frame);
 return {rotor,pointer,fixture}
}
function wallArt(c,w,h){
 const r=seed(9923);
 c.fillStyle=gradient(c,[0,0,0,h],['#051020','#052e3e','#07586a','#011a2d','#010812']);c.fillRect(0,0,w,h);
 for(let k=0;k<13;k++){
  let x=r()*w,y=h*r();
  c.fillStyle=gradient(c,[x,y,0,x,y,w*.22],[k%2?'#12ffe419':'#6055ee24','#03263a00']);c.fillRect(0,0,w,h)
 }
 for(let j=0;j<2000;j++){
  let x=r()*w,y=r()*h,s=.5+r()**6*3;
  circle(c,x,y,s,r()<.2?'#feeacb8a':'#73dcd960');
 }
 for(let i=0;i<78;i++){
  const t=i/77;c.beginPath();
  for(let x=0;x<=w;x+=4){
   let y=h*(.53+.18*Math.sin(x/w*2*PI+t*2.75)+.11*Math.cos(x/w*PI*4-t*2.75)+t*.21);
   c.lineTo(x,y)
  }
  c.lineWidth=i%12===0?2.8:1.25;c.strokeStyle=i%12===0?'#ffdf9cb0':'#57fff57a';c.stroke()
 }
 for(let x=0;x<w;x+=4){c.fillStyle='#0000001f';c.fillRect(x,0,1,h)}
 for(let y=0;y<h;y+=4){c.fillStyle='#0000001c';c.fillRect(0,y,w,1)}
}
function decking(c,w,h){
 c.fillStyle=gradient(c,[w/2,h/2,4,w/2,h/2,w*.5],['#28485a','#131b29','#090c16']);c.fillRect(0,0,w,h);
 let rand=seed(564);for(let i=0;i<20000;i++){
  c.fillStyle=rand()>.5?'#fff2ca07':'#04153510';c.fillRect(rand()*w,rand()*h,rand()*110,1)
 }
 for(let i=0;i<w;i+=128){c.fillStyle='#020819ab';c.fillRect(i,0,2,h);c.fillRect(0,i,w,2)}
}
function platform(p){
 const g=group(p,0,0,-2.15);
 for(let [y,r,h,m] of [[.037,3.17,.074,black],[.08,3.15,.016,warm],[.103,3.12,.033,brass],[.136,2.94,.04,black],[.164,2.92,.015,aqua],[.184,2.91,.027,gold],[.202,2.9,.014,black]])cyl(g,m,0,y,0,r,h,144);
 let top=mesh(g,new T.CircleGeometry(2.89,144),picture(1024,1024,(c,w,h)=>{
  c.fillStyle=gradient(c,[0,100,0,h],['#29526a','#143143','#112337','#050e18']);c.fillRect(0,0,w,h);
  for(let s of [-1,1]){
   c.save();c.translate(w/2+s*365,h/2);c.scale(.28,1.6);
   c.fillStyle=gradient(c,[0,0,0,0,0,300],['#12e9ce77','#2bafb733','#0a383400']);c.fillRect(-300,-300,600,600);c.restore()
  }
  c.translate(512,512);for(let i=0;i<80;i++){
   c.rotate(TAU/80);c.fillStyle=i%4===0?'#ffd897':'#aaa096';c.fillRect(0,455,2,i%4===0?26:11)
  }
 }),0,.211,0);top.rotation.x=-PI/2;
 for(let r of [1.7,1.745,2.08,2.56,2.76,2.82])ring(g,r===2.76?warm:gold,0,.213,0,r,.008,120).rotation.x=PI/2;
 shadow(g,0,.22,.18,3.85,1.12);shadow(g,1.69,.218,.53,1.16,.61);
 for(let x of [-2.05,-1.78,1.78,2.05,0]){
  let f=glow(g,x,.228,1.38,x===0?1.38:.6,x===0?'#f9aa58':'#50eddc',.27,2.73);f.rotation.x=-PI/2;
 }
 batch(g)
}
function truss(p,start,y,z,length){
 let g=group(p,start,y,z);
 for(let h of [0,.23])for(let d of [0,.26])bar(g,steel,[0,h,d],[length,h,d],.034,10);
 for(let i=0;i<length/.38;i++){
  bar(g,body,[i*.38,i%2*.23,.26],[(i+1)*.38,(1-i%2)*.23,.26],.019,6);
  bar(g,steel,[i*.38,0,i%2*.26],[(i+1)*.38,0,(1-i%2)*.26],.017,6)
 }
}
function lamp(p,x,y,z,side,hue){
 const g=group(p,x,y,z);g.rotation.z=side*.34;
 bar(g,black,[0,.05,0],[0,.31,0],.055);
 for(let s of [-1,1])box(g,steel,s*.161,-.063,0,.034,.31,.05);
 box(g,body,0,.054,0,.361,.053,.07);
 cyl(g,black,0,-.16,0,.13,.27,20,.161);cyl(g,steel,0,-.306,0,.158,.024);
 cyl(g,white,0,-.321,0,.143,.012);glow(g,0,-.34,.06,.98,hue,.78,.72);
 let beam=picture(96,384,(c,w,h)=>{
  c.fillStyle=gradient(c,[0,0,w,0],['#ffffff00','#ffffffaa','#fffffffc','#ffffffaa','#ffffff00']);c.fillRect(0,0,w,h);
  c.globalCompositeOperation='destination-in';c.fillStyle=gradient(c,[0,0,0,h],['#ffffffd9','#ffffff33','#ffffff00']);c.fillRect(0,0,w,h);
 },{color:hue,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.24,side:T.DoubleSide});
 const quad=new T.PlaneGeometry(1,3.55);quad.attributes.position.setX(0,-.136);quad.attributes.position.setX(1,.136);quad.attributes.position.setX(2,-1.22);quad.attributes.position.setX(3,1.22);
 mesh(g,quad,beam,0,-2.1,0);
}
export function studio(scene){
 const room=group(scene),stage=group(scene),set=group(stage),art=picture(2048,1024,wallArt),key=light('#16ac4a');
 let floor=card(room,picture(1536,1536,decking),0,0,2,20,20);floor.rotation.x=-PI/2;
 for(let [x,y,z,w,h,d] of [[0,2.8,-5.41,18,5.6,.2],[0,2.8,9.97,18,5.6,.2],[-9,2.8,2.3,.2,5.6,15.4],[9,2.8,2.3,.2,5.6,15.4],[0,5.54,2,18,.2,16]])box(room,rubber,x,y,z,w,h,d);
 for(let x=-8.5;x<=8.5;x+=.48){
  box(room,black,x,2.5,9.78,.46,4.94,.1);
  box(room,body,x,2.5,-5.23,.45,4.94,.1);
  if(Math.abs(x%2)<.25)box(room,light('#33728c'),x,2,9.66,.021,3.85,.09)
 }
 for(let s of [-1,1])for(let z=-5;z<10;z+=1.2){
  box(room,body,s*8.84,2.2,z,.1,4.38,1.16);box(room,steel,s*8.77,.25,z,.06,.1,1.19);
  box(room,light('#34928d'),s*8.73,3.9,z,.05,.05,1.2)
 }
 const backing=card(set,art,0,2.5,-4.94,9.2,5);
 for(const [radius,m,t,z] of [[2.65,gold,.07,-4.38],[2.74,warm,.024,-4.35],[2.88,black,.12,-4.44],[3.04,gold,.052,-4.35],[3.105,aqua,.025,-4.36],[3.19,brass,.025,-4.36]]){
  ring(set,m,0,.83,z,radius,t,100,PI);
  for(let s of [-1,1])cyl(set,m,radius*s,.415,z,t,.83,12);
 }
 for(let i=0;i<45;i++){let a=PI*i/44;ball(set,warm,Math.cos(a)*2.875,.83+Math.sin(a)*2.875,-4.30,.024,8)}
 for(let s of [-1,1]){
  for(let i=0;i<9;i++){
   let x=s*(3.26+i*.123),z=-4.36+.046*i;
   box(set,metal(i%2===0?'#174253':'#112736',.44),x,2.09,z,.106,4.18,.14,.021);
   box(set,i%3===0?warm:brass,x-.041*s,2.07,z+.085,.012,4.14,.014)
  }
  for(let i=0;i<5;i++){
   let x=s*(2.26+.145*i),z=-3.43+i*.13;
   let h=.62+i*.39;
   cyl(set,brass,x,h*.5,z,.052,h,12);cyl(set,i%2?warm:aqua,x,h*.5,z+.038,.024,h-.04,12);
   glow(set,x,h*.56,z+.07,.54,i%2?'#ffd995':'#0afff6',.35,h*1.35);
  }
  for(let x of [2.1,2.68,3.35]){
   cyl(set,black,x*s,.31,-3.69,.135,.27);cyl(set,aqua,x*s,.452,-3.69,.103,.03);
   glow(set,x*s,1.32,-3.67,1.39,'#10e8e3',.48,3.52)
  }
 }
 platform(stage);
 const wheelParts=wheel(stage);
 for(let z of [-3.08,-.2,2.9,6.2])truss(room,-8.45,4.49,z,16.9);
 for(let i=-3;i<=3;i++)if(i!==0)lamp(room,i*1.02,4.28,-2.16,Math.sign(-i),Math.abs(i)%2?'#66ebff':'#ffdfaa');
 for(let s of [-1,1])for(let z of [-.04,3.1,6.33]){
  for(let i=0;i<3;i++){let x=s*(2.34+i*2.44),g=group(room,x,4.24,z);
   g.rotation.z=.29*s;box(g,body,0,0,0,1.21,.16,.77);box(g,white,0,-.089,0,1.14,.026,.72);
   glow(g,0,-.12,0,1.75,'#faf4ff',.4,.7)
  }
 }
 batch(set);batch(room);
 return {room,stage,backing,art,key,...wheelParts}
}

export async function presenter(stage){
 const gltf=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('./host.glb');
 const person=gltf.scene;
 const centre=group(stage,1.69,.216,-1.65);
 centre.rotation.y=-.57;
 centre.add(person);
 person.traverse(o=>{if(o.isMesh){o.frustumCulled=false;const m=o.material;
   if(['Teeth','Tongue','Mouth'].includes(m.name))o.visible=false;
   if(m.name==='Skin')m.color.multiplyScalar(1.26);
   if(m.name==='Outfit'){m.color.set('#e1fdfc');m.roughness=.49}
 }});
 const mixer=new T.AnimationMixer(person);mixer.clipAction(gltf.animations[0]).play();mixer.update(.03);
 const bone=s=>person.getObjectByName(s);
 centre.updateWorldMatrix(true,true);
 const pos=b=>b.getWorldPosition(V()),arm=pos(bone('RightHand')).x<pos(bone('LeftHand')).x?'Right':'Left';
 const shoulder=bone(arm+'Arm'),elbow=bone(arm+'ForeArm'),wrist=bone(arm+'Hand'),head=bone('Head');
 const headQ=head.quaternion.clone();
 const q=new T.Quaternion();
 function turn(b,next,dir,amount){
  const from=pos(next).sub(pos(b)).normalize();
  q.setFromUnitVectors(from,dir.normalize());
  const par=b.parent.getWorldQuaternion(new T.Quaternion());
  const target=par.clone().invert().multiply(q).multiply(par).multiply(b.quaternion);
  b.quaternion.slerp(target,amount);b.updateWorldMatrix(false,true)
 }
 // Resolve a two-link arm toward a wheel peg. Blend back to the resting pose on release.
 return function pose(time,spintime){
  mixer.setTime(time%gltf.animations[0].duration);centre.updateWorldMatrix(true,true);
  const reach=.06+.94*ease((spintime+.05)/.93)*(1-ease((spintime-1.53)/.72));
  head.quaternion.slerp(headQ,.25);head.rotateY(-.35*reach+.18*(1-reach));head.rotateX(.09*reach);
  if(reach>.062){
   let a=pos(shoulder),b=pos(elbow),d=pos(wrist),l=a.distanceTo(b),f=b.distanceTo(d);
   const t=ease((spintime-1.08)/.53);
   let goal=V(1.225,1.9-.50*t,-1.918);
   let delta=goal.clone().sub(a);let r=clamp(delta.length(),Math.abs(l-f)+.002,l+f-.002);
   let dir=delta.normalize(),pole=V(.05,-1,.29);pole.addScaledVector(dir,-pole.dot(dir)).normalize();
   let u=(l*l+r*r-f*f)/(2*r),v=Math.sqrt(Math.max(0,l*l-u*u));
   const upper=dir.clone().multiplyScalar(u).addScaledVector(pole,v);
   turn(shoulder,elbow,upper,reach);turn(elbow,wrist,goal.sub(pos(elbow)),reach);
  }
  centre.updateWorldMatrix(true,true);
 }
}
export function wheelAngle(t){
 const u=Math.max(0,t-1.27),a=.43,v=4.88,coast=13.3;
 if(u<a)return -.5*v*u*u/a;
 const k=Math.min(1,(u-a)/coast);return -(.5*v*a+v*coast*(k-.5*k*k))
}

